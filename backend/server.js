const express = require('express');
const { Web3 } = require('web3');
const axios = require('axios');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const dotenv = require('dotenv');
dotenv.config();

// Database imports
const db = require('./database/database');
const User = require('./database/models/User');
const Consent = require('./database/models/Consent');
const DataUsage = require('./database/models/DataUsage');
const Auth = require('./database/models/Auth');
const ZKP = require('./database/models/ZKP');

// Express.js app
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Setup Web3 local node
const web3 = new Web3(process.env.RPC_URL || 'http://localhost:8545');

// Set default gas limit for transactions
web3.eth.defaultGasPrice = '20000000000'; // 20 gwei
web3.eth.defaultGas = 6721975;

// PatientConsent smart contract details
const fs = require('fs');
const path = require('path');

// Load deployment info
const deploymentInfoPath = path.join(__dirname, 'deployment-info.json');
let contractABI, contractAddress, contract;

try {
    const deploymentInfo = JSON.parse(fs.readFileSync(deploymentInfoPath, 'utf8'));
    contractABI = deploymentInfo.abi;
    contractAddress = deploymentInfo.contractAddress;
    contract = new web3.eth.Contract(contractABI, contractAddress);
} catch (error) {
    console.warn('Contract deployment info not found. Some features may not work.');
    contractABI = [];
    contractAddress = null;
    contract = null;
}

// Authentication middleware
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    try {
        // Try JWT first
        const decoded = await Auth.verifyJWT(token);
        if (decoded) {
            const user = await User.findByAddress(decoded.address);
            if (user) {
                req.user = user;
                return next();
            }
        }

        // Try session token
        const session = await Auth.getSession(token);
        if (session) {
            await Auth.updateSessionAccess(token);
            req.user = session;
            return next();
        }

        // Try API token
        const apiToken = await Auth.verifyAPIToken(token);
        if (apiToken) {
            req.user = apiToken;
            req.isAPIToken = true;
            return next();
        }

        return res.status(403).json({ error: 'Invalid or expired token' });
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(403).json({ error: 'Token verification failed' });
    }
};

// optional auth
const optionalAuth = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        try {
            const session = await Auth.getSession(token);
            if (session) {
                req.user = session;
            }
        } catch (error) {
            // Ignore auth errors for optional auth
        }
    }
    next();
};

// audit logging middleware
const auditLog = (action, resourceType) => {
    return async (req, res, next) => {
        const originalSend = res.json;
        res.json = function(data) {
            // Log the action after response
            setImmediate(async () => {
                try {
                    await db.query(`
                        INSERT INTO audit_logs 
                        (user_address, action, resource_type, resource_id, ip_address, user_agent, success, new_values)
                        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    `, [
                        req.user ? req.user.address : null,
                        action,
                        resourceType,
                        req.params.patientAddress || req.params.id || null,
                        req.ip,
                        req.get('User-Agent'),
                        res.statusCode < 400,
                        JSON.stringify(data)
                    ]);
                } catch (error) {
                    console.error('Audit logging error:', error);
                }
            });
            originalSend.call(this, data);
        };
        next();
    };
};

// ==================== HEALTH & INFO ROUTES ====================

app.get('/', (req, res) => {
    res.json({ 
        message: 'Zenith Patient Consent API', 
        version: '2.0.0',
        timestamp: new Date().toISOString(),
        features: ['consent_management', 'data_usage_tracking', 'zkp_support', 'user_authentication']
    });
});

app.get('/health', async (req, res) => {
    try {
        // Test database connection
        await db.query('SELECT 1');
        
        res.json({ 
            status: 'OK', 
            message: 'Server is healthy',
            contractDeployed: contract !== null,
            contractAddress: contractAddress || 'Not deployed',
            database: 'connected',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(503).json({
            status: 'ERROR',
            message: 'Database connection failed',
            contractDeployed: contract !== null,
            database: 'disconnected',
            error: error.message
        });
    }
});

// ==================== USER AUTHENTICATION ROUTES ====================

// User registration
app.post('/auth/register', async (req, res) => {
    try {
        const { address, name, email, phone, role, password } = req.body;

        // Validate required fields
        if (!address || !email || !password) {
            return res.status(400).json({ error: 'Address, email, and password are required' });
        }

        // Check if user already exists
        const existingUser = await User.findByAddress(address);
        if (existingUser) {
            return res.status(409).json({ error: 'User already exists' });
        }

        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        // Create user profile
        const user = await User.create({ address, name, email, phone, role: role || 'patient' });
        
        // Create authentication record
        await User.createAuth(address, password);

        // Create session
        const sessionData = await Auth.createSession({
            user_address: address,
            ip_address: req.ip,
            user_agent: req.get('User-Agent')
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                address: user.address,
                name: user.name,
                email: user.email,
                role: user.role,
                created_at: user.created_at
            },
            session_token: sessionData.sessionToken,
            refresh_token: sessionData.refreshToken
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed', details: error.message });
    }
});

// User login
app.post('/auth/login', async (req, res) => {
    try {
        const { address, email, password } = req.body;

        if (!password || (!address && !email)) {
            return res.status(400).json({ error: 'Address/email and password are required' });
        }

        // Find user
        const user = address ? await User.findByAddress(address) : await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check if account is locked
        const isLocked = await User.isAccountLocked(user.address);
        if (isLocked) {
            return res.status(423).json({ error: 'Account temporarily locked. Please try again later.' });
        }

        // Verify password
        const isValid = await User.verifyPassword(user.address, password);
        if (!isValid) {
            await User.incrementLoginAttempts(user.address);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Reset login attempts on successful login
        await User.resetLoginAttempts(user.address);

        // Create session
        const sessionData = await Auth.createSession({
            user_address: user.address,
            ip_address: req.ip,
            user_agent: req.get('User-Agent')
        });

        res.json({
            message: 'Login successful',
            user: {
                address: user.address,
                name: user.name,
                email: user.email,
                role: user.role
            },
            session_token: sessionData.sessionToken,
            refresh_token: sessionData.refreshToken
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed', details: error.message });
    }
});

// Refresh session
app.post('/auth/refresh', async (req, res) => {
    try {
        const { refresh_token } = req.body;

        if (!refresh_token) {
            return res.status(400).json({ error: 'Refresh token required' });
        }

        const sessionData = await Auth.refreshSession(refresh_token);
        if (!sessionData) {
            return res.status(401).json({ error: 'Invalid or expired refresh token' });
        }

        res.json({
            message: 'Session refreshed',
            session_token: sessionData.sessionToken,
            refresh_token: sessionData.refreshToken
        });
    } catch (error) {
        console.error('Refresh error:', error);
        res.status(500).json({ error: 'Session refresh failed', details: error.message });
    }
});

// Logout
app.post('/auth/logout', authenticateToken, async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            await Auth.invalidateSession(token);
        }

        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ error: 'Logout failed', details: error.message });
    }
});

// ==================== USER MANAGEMENT ROUTES ====================

// Get user profile
app.get('/user/profile', authenticateToken, async (req, res) => {
    try {
        const user = await User.findByAddress(req.user.address);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            user: {
                address: user.address,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                created_at: user.created_at,
                updated_at: user.updated_at
            }
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch profile', details: error.message });
    }
});

// Update user profile
app.put('/user/profile', authenticateToken, async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        const updateData = {};

        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (phone) updateData.phone = phone;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ error: 'No update data provided' });
        }

        const updatedUser = await User.update(req.user.address, updateData);
        if (!updatedUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            message: 'Profile updated successfully',
            user: {
                address: updatedUser.address,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                role: updatedUser.role,
                updated_at: updatedUser.updated_at
            }
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Failed to update profile', details: error.message });
    }
});

// ==================== CONSENT MANAGEMENT ROUTES ====================

// Check patient consent (enhanced with database logging)
app.get('/check-consent/:patientAddress', optionalAuth, auditLog('check_consent', 'consent'), async (req, res) => {
    const { patientAddress } = req.params;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        // Check blockchain consent status
        const consentStatus = await contract.methods.checkConsent(patientAddress).call({
            gas: 100000
        });

        // Get consent history from database
        const consentHistory = await Consent.getConsentHistory(patientAddress, 5);
        const currentConsent = await Consent.getCurrentConsent(patientAddress);

        // Log data access if user is authenticated
        if (req.user) {
            await DataUsage.logDataAccess({
                patient_address: patientAddress,
                accessed_by: req.user.address,
                purpose: 'consent_check',
                action: 'view',
                details: 'Checked consent status via API'
            });
        }

        res.json({ 
            patient: patientAddress,
            consent: consentStatus,
            contractAddress: contractAddress,
            database_consent: currentConsent,
            recent_history: consentHistory
        });
    } catch (error) {
        console.error('Error checking consent:', error);
        res.status(500).json({ error: 'Error checking consent status', details: error.message });
    }
});

// Grant consent (enhanced with database logging)
app.post('/grant-consent/:patientAddress', authenticateToken, auditLog('grant_consent', 'consent'), async (req, res) => {
    const { patientAddress } = req.params;
    const { consent_scope, consent_purpose, end_time } = req.body;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        // Execute blockchain transaction
        const accounts = await web3.eth.getAccounts();
        const fromAccount = accounts[0];
        
        const result = await contract.methods.grantConsent(patientAddress).send({
            from: fromAccount,
            gas: 200000
        });

        // Record in database
        await Consent.createConsentRecord({
            patient_address: patientAddress,
            granted: true,
            consent_scope: consent_scope || 'general',
            consent_purpose: consent_purpose || 'medical_care',
            granted_by: req.user.address,
            end_time: end_time ? new Date(end_time) : null
        });

        // Log the action
        await DataUsage.logDataAccess({
            patient_address: patientAddress,
            accessed_by: req.user.address,
            purpose: 'consent_management',
            action: 'grant_consent',
            details: `Consent granted. TX: ${result.transactionHash}`
        });

        res.json({ 
            success: true,
            patient: patientAddress,
            transactionHash: result.transactionHash,
            message: 'Consent granted successfully',
            granted_by: req.user.address,
            consent_scope: consent_scope || 'general'
        });
    } catch (error) {
        console.error('Error granting consent:', error);
        res.status(500).json({ error: 'Error granting consent', details: error.message });
    }
});

// Revoke consent (enhanced with database logging)
app.post('/revoke-consent/:patientAddress', authenticateToken, auditLog('revoke_consent', 'consent'), async (req, res) => {
    const { patientAddress } = req.params;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        // Execute blockchain transaction
        const accounts = await web3.eth.getAccounts();
        const fromAccount = accounts[0];
        
        const result = await contract.methods.revokeConsent(patientAddress).send({
            from: fromAccount,
            gas: 100000
        });

        // Record in database
        await Consent.revokeConsent(patientAddress, req.user.address);

        // Log the action
        await DataUsage.logDataAccess({
            patient_address: patientAddress,
            accessed_by: req.user.address,
            purpose: 'consent_management',
            action: 'revoke_consent',
            details: `Consent revoked. TX: ${result.transactionHash}`
        });

        res.json({ 
            success: true,
            patient: patientAddress,
            transactionHash: result.transactionHash,
            message: 'Consent revoked successfully',
            revoked_by: req.user.address
        });
    } catch (error) {
        console.error('Error revoking consent:', error);
        res.status(500).json({ error: 'Error revoking consent', details: error.message });
    }
});

// Get consent history
app.get('/consent-history/:patientAddress', authenticateToken, async (req, res) => {
    try {
        const { patientAddress } = req.params;
        const { limit = 50, offset = 0 } = req.query;

        // Check if user has permission to view this patient's data
        if (req.user.role !== 'admin' && req.user.address !== patientAddress) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const history = await Consent.getConsentHistory(patientAddress, parseInt(limit), parseInt(offset));
        
        res.json({
            patient: patientAddress,
            consent_history: history,
            total_records: history.length
        });
    } catch (error) {
        console.error('Error fetching consent history:', error);
        res.status(500).json({ error: 'Failed to fetch consent history', details: error.message });
    }
});

// ==================== DATA USAGE ROUTES ====================

// Get data usage (enhanced with database integration)
app.get('/data-usage/:patientAddress', optionalAuth, auditLog('check_data_usage', 'data_usage'), async (req, res) => {
    const { patientAddress } = req.params;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        // Get blockchain usage count
        const usage = await contract.methods.getDataUsage(patientAddress).call({
            gas: 100000
        });

        // Get detailed usage from database
        const detailedUsage = await DataUsage.getUsageByPatient(patientAddress, 20);
        const totalUsageCount = await DataUsage.getUsageCount(patientAddress);

        // Log this access if user is authenticated
        if (req.user) {
            await DataUsage.logDataAccess({
                patient_address: patientAddress,
                accessed_by: req.user.address,
                purpose: 'usage_analytics',
                action: 'view',
                details: 'Viewed data usage statistics'
            });
        }

        res.json({ 
            patient: patientAddress,
            dataUsageCount: usage.toString(),
            contractAddress: contractAddress,
            database_usage_count: totalUsageCount,
            recent_usage: detailedUsage
        });
    } catch (error) {
        console.error('Error getting data usage:', error);
        res.status(500).json({ error: 'Error getting data usage', details: error.message });
    }
});

// Get detailed usage logs
app.get('/usage-logs/:patientAddress', authenticateToken, async (req, res) => {
    try {
        const { patientAddress } = req.params;
        const { limit = 50, offset = 0 } = req.query;

        // Check permission
        if (req.user.role !== 'admin' && req.user.address !== patientAddress) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const logs = await DataUsage.getUsageByPatient(patientAddress, parseInt(limit), parseInt(offset));
        
        res.json({
            patient: patientAddress,
            usage_logs: logs,
            total_records: logs.length
        });
    } catch (error) {
        console.error('Error fetching usage logs:', error);
        res.status(500).json({ error: 'Failed to fetch usage logs', details: error.message });
    }
});

// ==================== ZKP ROUTES ====================

// Create ZKP proof
app.post('/zkp/create-proof', authenticateToken, async (req, res) => {
    try {
        const { verifier_address, proof_type, proof_data, public_inputs, circuit_name, expires_at, metadata } = req.body;

        if (!proof_type || !proof_data) {
            return res.status(400).json({ error: 'proof_type and proof_data are required' });
        }

        const proof = await ZKP.createProof({
            prover_address: req.user.address,
            verifier_address,
            proof_type,
            proof_data,
            public_inputs,
            circuit_name,
            expires_at: expires_at ? new Date(expires_at) : null,
            metadata
        });

        res.status(201).json({
            message: 'ZKP proof created successfully',
            proof: {
                proof_id: proof.proof_id,
                proof_type: proof.proof_type,
                commitment_hash: proof.commitment_hash,
                status: proof.status,
                created_at: proof.created_at,
                expires_at: proof.expires_at
            }
        });
    } catch (error) {
        console.error('Error creating ZKP proof:', error);
        res.status(500).json({ error: 'Failed to create ZKP proof', details: error.message });
    }
});

// Get ZKP proof
app.get('/zkp/proof/:proofId', authenticateToken, async (req, res) => {
    try {
        const { proofId } = req.params;
        const proof = await ZKP.getProofById(proofId);

        if (!proof) {
            return res.status(404).json({ error: 'Proof not found' });
        }

        // Check if user has permission to view this proof
        if (req.user.role !== 'admin' && 
            req.user.address !== proof.prover_address && 
            req.user.address !== proof.verifier_address) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json({ proof });
    } catch (error) {
        console.error('Error fetching ZKP proof:', error);
        res.status(500).json({ error: 'Failed to fetch ZKP proof', details: error.message });
    }
});

// Verify ZKP proof
app.post('/zkp/verify/:proofId', authenticateToken, async (req, res) => {
    try {
        const { proofId } = req.params;
        const { verification_result, error_message, verification_method = 'off-chain' } = req.body;

        const proof = await ZKP.getProofById(proofId);
        if (!proof) {
            return res.status(404).json({ error: 'Proof not found' });
        }

        // Check if user has permission to verify this proof
        if (req.user.role !== 'admin' && req.user.address !== proof.verifier_address) {
            return res.status(403).json({ error: 'Only the designated verifier can verify this proof' });
        }

        // Log verification attempt
        await ZKP.logVerification({
            proof_id: proofId,
            verifier_address: req.user.address,
            verification_result: verification_result === true,
            error_message,
            verification_method
        });

        // Update proof status
        const newStatus = verification_result ? 'verified' : 'rejected';
        const updatedProof = await ZKP.updateProofStatus(proofId, newStatus);

        res.json({
            message: `Proof ${newStatus} successfully`,
            proof: updatedProof,
            verification_result
        });
    } catch (error) {
        console.error('Error verifying ZKP proof:', error);
        res.status(500).json({ error: 'Failed to verify ZKP proof', details: error.message });
    }
});

// Get user's ZKP proofs
app.get('/zkp/my-proofs', authenticateToken, async (req, res) => {
    try {
        const { type, limit = 50, offset = 0 } = req.query;

        let proofs;
        if (type === 'created') {
            proofs = await ZKP.getProofsByProver(req.user.address, parseInt(limit), parseInt(offset));
        } else if (type === 'to-verify') {
            proofs = await ZKP.getProofsByVerifier(req.user.address, parseInt(limit), parseInt(offset));
        } else {
            // Get both
            const created = await ZKP.getProofsByProver(req.user.address, parseInt(limit)/2, parseInt(offset));
            const toVerify = await ZKP.getProofsByVerifier(req.user.address, parseInt(limit)/2, parseInt(offset));
            proofs = { created, to_verify: toVerify };
        }

        res.json({ proofs });
    } catch (error) {
        console.error('Error fetching user proofs:', error);
        res.status(500).json({ error: 'Failed to fetch proofs', details: error.message });
    }
});

// ==================== DASHBOARD & ANALYTICS ROUTES ====================

// Dashboard summary
app.get('/dashboard/summary', authenticateToken, async (req, res) => {
    try {
        let summary = {};

        if (req.user.role === 'admin') {
            // Admin dashboard
            const consentStats = await Consent.getConsentStats();
            const usageStats = await DataUsage.getUsageStats();
            const zkpStats = await ZKP.getZKPStats();
            const recentActivity = await DataUsage.getRecentActivity(10);

            summary = {
                consent_statistics: consentStats,
                usage_statistics: usageStats,
                zkp_statistics: zkpStats,
                recent_activity: recentActivity
            };
        } else {
            // User dashboard
            const consentHistory = await Consent.getConsentHistory(req.user.address, 5);
            const usageCount = await DataUsage.getUsageCount(req.user.address);
            const recentUsage = await DataUsage.getUsageByPatient(req.user.address, 5);
            const myProofs = await ZKP.getProofsByProver(req.user.address, 5);

            summary = {
                consent_history: consentHistory,
                total_usage_count: usageCount,
                recent_usage: recentUsage,
                my_proofs: myProofs
            };
        }

        res.json({ summary });
    } catch (error) {
        console.error('Error fetching dashboard summary:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard summary', details: error.message });
    }
});

// ==================== LEGACY ROUTES (for backward compatibility) ====================

// Example: Route to interact with a healthcare API (FHIR)
app.get('/patient-data/:patientId', authenticateToken, async (req, res) => {
    const { patientId } = req.params;

    try {
        // Log data access
        await DataUsage.logDataAccess({
            patient_address: patientId,
            accessed_by: req.user.address,
            purpose: 'fhir_data_access',
            action: 'view',
            details: 'Accessed FHIR patient data'
        });

        const response = await axios.get(`https://fhir-server-url/Patient/${patientId}`, {
            headers: {
                'Authorization': `Bearer ${process.env.FHIR_API_KEY}`
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error('FHIR API error:', error);
        res.status(500).json({ error: 'Error fetching patient data' });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({ 
        error: 'Internal server error', 
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start the server
app.listen(port, async () => {
    console.log(`🚀 Zenith API Server running on port ${port}`);
    console.log(`📊 Features: Consent Management, Data Usage Tracking, ZKP Support, User Authentication`);
    
    // Test database connection
    try {
        await db.query('SELECT 1');
        console.log('✅ Database connected successfully');
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
    }
    
    // Run database migrations
    try {
        const { runMigrations } = require('./database/migrate');
        await runMigrations();
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    }
});

module.exports = app;
