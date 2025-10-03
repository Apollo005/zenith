const express = require('express');
const { Web3 } = require('web3');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

// Database imports
const db = require('./database/database');
const SME = require('./database/models/SME');
const CarbonProject = require('./database/models/CarbonProject');
const Marketplace = require('./database/models/Marketplace');
const ESG = require('./database/models/ESG');
const User = require('./database/models/User');
const Auth = require('./database/models/Auth');

// Express.js app
const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve static data files (CSV, JSON, GeoJSON, Parquet) from backend/data
const path = require('path');
app.use('/static-data', express.static(path.join(__dirname, 'data')));

// Lightweight CSV reader (no external deps). Assumes comma-separated with header row.
const readCSV = (filePath) => {
    try {
        const raw = fs.readFileSync(filePath, 'utf8');
        const lines = raw.split(/\r?\n/).filter(l => l.trim().length > 0);
        if (lines.length === 0) return [];
        const headers = lines[0].split(',').map(h => h.trim());
        const rows = [];
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',');
            if (cols.length !== headers.length) continue;
            const obj = {};
            for (let j = 0; j < headers.length; j++) {
                const key = headers[j];
                const val = cols[j];
                const num = Number(val);
                obj[key] = isNaN(num) ? val : num;
            }
            rows.push(obj);
        }
        return rows;
    } catch (e) {
        return [];
    }
};

// CSV endpoints (served as JSON arrays)
app.get('/static-data/iou-backbone', (req, res) => {
    const data = readCSV(path.join(__dirname, 'data', 'iou_backbone.csv'));
    res.json({ data });
});

app.get('/static-data/owner-conditions', (req, res) => {
    const data = readCSV(path.join(__dirname, 'data', 'owner_conditions.csv'));
    res.json({ data });
});

app.get('/static-data/regulatory-conditions', (req, res) => {
    const data = readCSV(path.join(__dirname, 'data', 'regulatory_conditions.csv'));
    res.json({ data });
});

app.get('/static-data/utility-conditions', (req, res) => {
    const data = readCSV(path.join(__dirname, 'data', 'utility_conditions.csv'));
    res.json({ data });
});

app.get('/static-data/utilitygenic-harms', (req, res) => {
    const data = readCSV(path.join(__dirname, 'data', 'utilitygenic_harms.csv'));
    res.json({ data });
});

// Filtered territories endpoint to avoid sending the 43MB file to the client by default
app.get('/static-data/territories', (req, res) => {
    try {
        const field = req.query.field || 'STATE';
        const value = (req.query.value || '').toString().toLowerCase();
        const limit = parseInt(req.query.limit || '1000', 10);
        const filePath = path.join(__dirname, 'data', 'iou_retail_service_territories.geojson');
        const raw = fs.readFileSync(filePath, 'utf8');
        const gj = JSON.parse(raw);
        const feats = (gj.features || []).filter(f => {
            if (!value) return true;
            const v = f.properties && f.properties[field];
            return v && v.toString().toLowerCase().includes(value);
        }).slice(0, Math.max(1, limit));
        res.json({ type: 'FeatureCollection', features: feats });
    } catch (e) {
        res.status(500).json({ error: 'Failed to filter territories', message: e.message });
    }
});

// Setup Web3 for blockchain interaction
const web3 = new Web3(process.env.RPC_URL || 'http://localhost:8545');
web3.eth.defaultGasPrice = '20000000000';
web3.eth.defaultGas = 6721975;

// Load smart contract deployment info
const fs = require('fs');

let carbonCreditContract, marketplaceContract, esgRegistryContract;
let contractAddresses = {};

try {
    const deploymentInfo = JSON.parse(fs.readFileSync(
        path.join(__dirname, 'carbon-marketplace-deployment.json'), 'utf8'
    ));
    
    contractAddresses = {
        carbonCredit: deploymentInfo.contracts.CarbonCredit.address,
        marketplace: deploymentInfo.contracts.CarbonMarketplace.address,
        esgRegistry: deploymentInfo.contracts.ESGRegistry.address
    };

    // Initialize contract instances
    carbonCreditContract = new web3.eth.Contract(
        deploymentInfo.abis.CarbonCredit, 
        contractAddresses.carbonCredit
    );
    marketplaceContract = new web3.eth.Contract(
        deploymentInfo.abis.CarbonMarketplace, 
        contractAddresses.marketplace
    );
    esgRegistryContract = new web3.eth.Contract(
        deploymentInfo.abis.ESGRegistry, 
        contractAddresses.esgRegistry
    );

    console.log('Smart contracts loaded successfully');
} catch (error) {
    console.warn('Smart contract deployment info not found. Some features may not work.');
    console.warn('Run: npx hardhat run scripts/deploy-carbon-marketplace.js --network localhost');
}

// Authentication middleware (reuse from existing system)
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    try {
        const decoded = await Auth.verifyJWT(token);
        if (decoded) {
            const user = await User.findByAddress(decoded.address);
            if (user) {
                req.user = user;
                return next();
            }
        }

        const session = await Auth.getSession(token);
        if (session) {
            await Auth.updateSessionAccess(token);
            req.user = session;
            return next();
        }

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

// Optional authentication middleware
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

// Activity logging middleware
const logActivity = (activity_type) => {
    return async (req, res, next) => {
        const originalSend = res.json;
        res.json = function(data) {
            // Log activity after response
            setImmediate(async () => {
                if (req.user && res.statusCode < 400) {
                    try {
                        await db.query(`
                            INSERT INTO trading_activity_logs 
                            (user_address, activity_type, project_id, amount, price, details, ip_address, user_agent)
                            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                        `, [
                            req.user.address,
                            activity_type,
                            req.body.project_id || req.params.projectId || null,
                            req.body.amount || null,
                            req.body.price || req.body.price_per_credit || null,
                            JSON.stringify({ endpoint: req.path, method: req.method }),
                            req.ip,
                            req.get('User-Agent')
                        ]);
                    } catch (error) {
                        console.error('Activity logging error:', error);
                    }
                }
            });
            originalSend.call(this, data);
        };
        next();
    };
};

// ============================================================================
// HEALTH & INFO ROUTES
// ============================================================================

app.get('/', (req, res) => {
    res.json({ 
        message: 'Zenith Carbon Credit Marketplace API',
        version: '3.0.0',
        timestamp: new Date().toISOString(),
        features: [
            'carbon_credit_trading',
            'esg_compliance_tracking', 
            'automated_marketplace',
            'real_time_auctions',
            'fractional_credits',
            'sme_focused'
        ],
        contracts: contractAddresses
    });
});

app.get('/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        
        // Check blockchain connectivity
        let blockchainStatus = 'disconnected';
        try {
            await web3.eth.getBlockNumber();
            blockchainStatus = 'connected';
        } catch (error) {
            console.error('Blockchain connection error:', error.message);
        }

        res.json({
            status: 'OK',
            message: 'Carbon Credit Marketplace is healthy',
            database: 'connected',
            blockchain: blockchainStatus,
            contracts: {
                deployed: Object.keys(contractAddresses).length > 0,
                addresses: contractAddresses
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(503).json({
            status: 'ERROR',
            message: 'Database connection failed',
            database: 'disconnected',
            error: error.message
        });
    }
});

// ============================================================================
// USER AUTHENTICATION ROUTES (Keep existing system)
// ============================================================================

// User registration (enhanced for SMEs)
app.post('/auth/register', async (req, res) => {
    try {
        const { 
            address, email, password, 
            company_name, industry, country_code, company_size 
        } = req.body;

        if (!address || !email || !password) {
            return res.status(400).json({ error: 'Address, email, and password are required' });
        }

        // Check if user already exists
        const existingUser = await User.findByAddress(address);
        if (existingUser) {
            return res.status(409).json({ error: 'User already exists' });
        }

        // Create user authentication
        const user = await User.create({ 
            address, 
            name: company_name || email, 
            email, 
            role: 'company' 
        });
        await User.createAuth(address, password);

        // Create SME profile if company details provided
        if (company_name) {
            await SME.create({
                company_address: address,
                company_name,
                industry,
                country_code,
                company_size,
                contact_email: email
            });
        }

        // Create session
        const sessionData = await Auth.createSession({
            user_address: address,
            ip_address: req.ip,
            user_agent: req.get('User-Agent')
        });

        res.status(201).json({
            message: 'Company registered successfully',
            user: {
                address: user.address,
                name: user.name,
                email: user.email,
                role: user.role
            },
            company_profile_created: !!company_name,
            session_token: sessionData.sessionToken,
            refresh_token: sessionData.refreshToken
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed', details: error.message });
    }
});

// User login (reuse existing)
app.post('/auth/login', async (req, res) => {
    try {
        const { address, email, password } = req.body;

        if (!password || (!address && !email)) {
            return res.status(400).json({ error: 'Address/email and password are required' });
        }

        const user = address ? await User.findByAddress(address) : await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isLocked = await User.isAccountLocked(user.address);
        if (isLocked) {
            return res.status(423).json({ error: 'Account temporarily locked' });
        }

        const isValid = await User.verifyPassword(user.address, password);
        if (!isValid) {
            await User.incrementLoginAttempts(user.address);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        await User.resetLoginAttempts(user.address);

        // Get SME profile if exists
        const smeProfile = await SME.findByAddress(user.address);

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
            sme_profile: smeProfile,
            session_token: sessionData.sessionToken,
            refresh_token: sessionData.refreshToken
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed', details: error.message });
    }
});

// ============================================================================
// SME PROFILE MANAGEMENT
// ============================================================================

// Create/Update SME profile
app.post('/sme/profile', authenticateToken, logActivity('profile_update'), async (req, res) => {
    try {
        const profileData = {
            company_address: req.user.address,
            ...req.body
        };

        const profile = await SME.create(profileData);
        
        res.status(201).json({
            message: 'SME profile created successfully',
            profile
        });
    } catch (error) {
        console.error('SME profile creation error:', error);
        res.status(500).json({ error: 'Failed to create SME profile', details: error.message });
    }
});

// Get SME profile (with address parameter)
app.get('/sme/profile/:address', optionalAuth, async (req, res) => {
    try {
        const address = req.params.address;
        const profile = await SME.getPortfolioSummary(address);
        
        if (!profile) {
            return res.status(404).json({ error: 'SME profile not found' });
        }

        res.json({ profile });
    } catch (error) {
        console.error('SME profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch SME profile', details: error.message });
    }
});

// Get own SME profile
app.get('/sme/profile', authenticateToken, async (req, res) => {
    try {
        const profile = await SME.getPortfolioSummary(req.user.address);
        
        if (!profile) {
            return res.status(404).json({ error: 'SME profile not found' });
        }

        res.json({ profile });
    } catch (error) {
        console.error('SME profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch SME profile', details: error.message });
    }
});

// Search SMEs
app.get('/sme/search', async (req, res) => {
    try {
        const { q, industry, country_code, company_size, verified, limit = 50, offset = 0 } = req.query;
        
        const filters = {
            industry,
            country_code,
            company_size,
            is_verified: verified === 'true' ? true : verified === 'false' ? false : undefined
        };

        const smes = q 
            ? await SME.search(q, filters, parseInt(limit), parseInt(offset))
            : await SME.getVerified(parseInt(limit), parseInt(offset));

        res.json({
            smes,
            total: smes.length,
            query: q,
            filters
        });
    } catch (error) {
        console.error('SME search error:', error);
        res.status(500).json({ error: 'SME search failed', details: error.message });
    }
});

// ============================================================================
// CARBON PROJECT MANAGEMENT
// ============================================================================

// Submit new carbon project
app.post('/projects', authenticateToken, logActivity('project_submission'), async (req, res) => {
    try {
        const projectData = {
            project_developer: req.user.address,
            ...req.body
        };

        // Ensure SME profile exists
        const smeProfile = await SME.findByAddress(req.user.address);
        if (!smeProfile) {
            return res.status(400).json({ 
                error: 'SME profile required to submit projects',
                action: 'Create SME profile first'
            });
        }

        const project = await CarbonProject.create(projectData);

        // Also submit to blockchain registry if available
        if (esgRegistryContract) {
            try {
        const accounts = await web3.eth.getAccounts();
                const tx = await esgRegistryContract.methods.submitProject(
                    project.project_name,
                    project.location,
                    project.methodology,
                    0, // VCS standard (enum index)
                    Math.floor(project.estimated_credits),
                    project.vintage_year,
                    project.project_documents_hash || ''
                ).send({
                    from: accounts[0],
                    gas: 500000
                });

                console.log('Project submitted to blockchain:', tx.transactionHash);
            } catch (blockchainError) {
                console.error('Blockchain submission failed:', blockchainError);
                // Continue with database-only creation
            }
        }

        res.status(201).json({
            message: 'Carbon project submitted successfully',
            project
        });
    } catch (error) {
        console.error('Project submission error:', error);
        res.status(500).json({ error: 'Failed to submit project', details: error.message });
    }
});

// Get project details
app.get('/projects/:id', async (req, res) => {
    try {
        const project = await CarbonProject.getProjectWithVerifications(req.params.id);
        
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json({ project });
    } catch (error) {
        console.error('Project fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch project', details: error.message });
    }
});

// Search carbon projects
app.get('/projects', async (req, res) => {
    try {
        const { 
            q, project_type, verification_standard, country_code, 
            vintage_year, status, limit = 50, offset = 0 
        } = req.query;

        const filters = {
            project_type,
            verification_standard,
            country_code,
            vintage_year: vintage_year ? parseInt(vintage_year) : undefined,
            status
        };

        const projects = q 
            ? await CarbonProject.search(q, filters, parseInt(limit), parseInt(offset))
            : await CarbonProject.getByStatus(status || 'verified', parseInt(limit), parseInt(offset));

        res.json({
            projects,
            total: projects.length,
            query: q,
            filters
        });
    } catch (error) {
        console.error('Project search error:', error);
        res.status(500).json({ error: 'Project search failed', details: error.message });
    }
});

// Get available credits
app.get('/projects/available-credits', async (req, res) => {
    try {
        const { limit = 50, offset = 0 } = req.query;
        const projects = await CarbonProject.getAvailableCredits(parseInt(limit), parseInt(offset));

        res.json({
            projects,
            total: projects.length
        });
    } catch (error) {
        console.error('Available credits fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch available credits', details: error.message });
    }
});

// ============================================================================
// MARKETPLACE OPERATIONS
// ============================================================================

// Get marketplace listings
app.get('/marketplace/listings', async (req, res) => {
    try {
        const { 
            listing_type, project_type, verification_standard, vintage_year,
            min_price, max_price, currency, limit = 50, offset = 0 
        } = req.query;

        const filters = {
            listing_type,
            project_type,
            verification_standard,
            vintage_year: vintage_year ? parseInt(vintage_year) : undefined,
            min_price: min_price ? parseFloat(min_price) : undefined,
            max_price: max_price ? parseFloat(max_price) : undefined,
            currency
        };

        const listings = await Marketplace.getActiveListings(filters, parseInt(limit), parseInt(offset));

        res.json({ 
            listings,
            total: listings.length,
            filters
        });
    } catch (error) {
        console.error('Marketplace listings error:', error);
        res.status(500).json({ error: 'Failed to fetch listings', details: error.message });
    }
});

// Create marketplace listing
app.post('/marketplace/listings', authenticateToken, logActivity('listing'), async (req, res) => {
    try {
        const { project_id, amount, price_per_credit, listing_type, expiry_days } = req.body;

        if (!project_id || !amount || !price_per_credit) {
            return res.status(400).json({ 
                error: 'project_id, amount, and price_per_credit are required' 
            });
        }

        // Verify user owns the project or has credits to sell
        const project = await CarbonProject.findById(project_id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        // For now, allow any verified SME to list (in real implementation, check token balance)
        const smeProfile = await SME.findByAddress(req.user.address);
        if (!smeProfile?.is_verified) {
            return res.status(403).json({ error: 'Verified SME profile required' });
        }

        const listingData = {
            listing_id: Date.now(), // Temporary ID (should come from smart contract)
            seller_address: req.user.address,
            project_id,
            amount,
            price_per_credit,
            listing_type: listing_type || 'fixed',
            currency: 'ETH',
            expiry_date: expiry_days ? new Date(Date.now() + expiry_days * 24 * 60 * 60 * 1000) : null
        };

        const listing = await Marketplace.createListing(listingData);

        res.status(201).json({
            message: 'Listing created successfully',
            listing
        });
    } catch (error) {
        console.error('Create listing error:', error);
        res.status(500).json({ error: 'Failed to create listing', details: error.message });
    }
});

// Purchase carbon credits
app.post('/marketplace/purchase/:listingId', authenticateToken, logActivity('purchase'), async (req, res) => {
    try {
        const { listingId } = req.params;
        const { amount } = req.body;

        const listing = await Marketplace.getListingById(listingId);
        if (!listing) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        if (!listing.is_active) {
            return res.status(400).json({ error: 'Listing is not active' });
        }

        if (amount > listing.amount) {
            return res.status(400).json({ error: 'Insufficient credits available' });
        }

        const total_price = amount * listing.price_per_credit;
        const marketplace_fee = total_price * 0.025; // 2.5% fee

        // Record transaction
        const transaction = await Marketplace.recordTransaction({
            transaction_hash: `0x${Date.now().toString(16)}`, // Temporary hash
            listing_id: listing.id,
            buyer_address: req.user.address,
            seller_address: listing.seller_address,
            project_id: listing.project_id,
            amount,
            price_per_credit: listing.price_per_credit,
            total_price,
            marketplace_fee,
            transaction_type: 'purchase',
            status: 'confirmed' // In real implementation, this would be 'pending' until blockchain confirmation
        });

        // Update listing amount
        const remaining_amount = listing.amount - amount;
        if (remaining_amount <= 0) {
            await Marketplace.updateListingStatus(listingId, false);
        } else {
            await Marketplace.updateListingAmount(listingId, remaining_amount);
        }

        res.json({
            message: 'Purchase completed successfully',
            transaction,
            remaining_credits: remaining_amount
        });
    } catch (error) {
        console.error('Purchase error:', error);
        res.status(500).json({ error: 'Purchase failed', details: error.message });
    }
});

// Get user's trading history
app.get('/marketplace/history', authenticateToken, async (req, res) => {
    try {
        const { limit = 50, offset = 0 } = req.query;
        const transactions = await Marketplace.getTransactionsByUser(
            req.user.address, parseInt(limit), parseInt(offset)
        );

        res.json({
            transactions,
            total: transactions.length
        });
    } catch (error) {
        console.error('Trading history error:', error);
        res.status(500).json({ error: 'Failed to fetch trading history', details: error.message });
    }
});

// ============================================================================
// AUCTION SYSTEM
// ============================================================================

// Get active auctions
app.get('/marketplace/auctions', async (req, res) => {
    try {
        const { limit = 50, offset = 0 } = req.query;
        const auctions = await Marketplace.getActiveAuctions(parseInt(limit), parseInt(offset));

        res.json({
            auctions,
            total: auctions.length
        });
    } catch (error) {
        console.error('Auctions fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch auctions', details: error.message });
    }
});

// Place bid on auction
app.post('/marketplace/auctions/:auctionId/bid', authenticateToken, logActivity('bid'), async (req, res) => {
    try {
        const { auctionId } = req.params;
        const { bid_amount } = req.body;

        if (!bid_amount || bid_amount <= 0) {
            return res.status(400).json({ error: 'Valid bid amount required' });
        }

        const bidData = {
            auction_id: parseInt(auctionId),
            bidder_address: req.user.address,
            bid_amount,
            bid_hash: `0x${Date.now().toString(16)}` // Temporary hash
        };

        const result = await Marketplace.placeBid(bidData);

        res.json({
            message: 'Bid placed successfully',
            auction: result.auction,
            bid: result.bid
        });
    } catch (error) {
        console.error('Bid placement error:', error);
        res.status(500).json({ error: 'Failed to place bid', details: error.message });
    }
});

// ============================================================================
// ESG COMPLIANCE & REPORTING
// ============================================================================

// Create/Update ESG profile
app.post('/esg/profile', authenticateToken, async (req, res) => {
    try {
        const profileData = {
            company_address: req.user.address,
            ...req.body
        };

        const profile = await ESG.createProfile(profileData);

        res.json({
            message: 'ESG profile updated successfully',
            profile
        });
    } catch (error) {
        console.error('ESG profile error:', error);
        res.status(500).json({ error: 'Failed to update ESG profile', details: error.message });
    }
});

// Get ESG profile and metrics (with address parameter)
app.get('/esg/profile/:address', optionalAuth, async (req, res) => {
    try {
        const address = req.params.address;

        const [profile, metrics, progress] = await Promise.all([
            ESG.getProfile(address),
            ESG.getLatestMetrics(address),
            ESG.calculateProgress(address)
        ]);

        res.json({
            esg_profile: profile,
            latest_metrics: metrics,
            progress
        });
    } catch (error) {
        console.error('ESG profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch ESG profile', details: error.message });
    }
});

// Get own ESG profile and metrics
app.get('/esg/profile', authenticateToken, async (req, res) => {
    try {
        const [profile, metrics, progress] = await Promise.all([
            ESG.getProfile(req.user.address),
            ESG.getLatestMetrics(req.user.address),
            ESG.calculateProgress(req.user.address)
        ]);

        res.json({ 
            esg_profile: profile,
            latest_metrics: metrics,
            progress
        });
    } catch (error) {
        console.error('ESG profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch ESG profile', details: error.message });
    }
});

// Submit ESG metrics
app.post('/esg/metrics', authenticateToken, async (req, res) => {
    try {
        const metricsData = {
            company_address: req.user.address,
            auditor_address: req.user.address, // Self-reported for now
            ...req.body
        };

        const metrics = await ESG.recordMetrics(metricsData);

        res.status(201).json({
            message: 'ESG metrics submitted successfully',
            metrics
        });
    } catch (error) {
        console.error('ESG metrics submission error:', error);
        res.status(500).json({ error: 'Failed to submit ESG metrics', details: error.message });
    }
});

// Get ESG leaderboard
app.get('/esg/leaderboard', async (req, res) => {
    try {
        const { limit = 50 } = req.query;
        const leaderboard = await ESG.getESGLeaderboard(parseInt(limit));

        res.json({ 
            leaderboard,
            total: leaderboard.length
        });
    } catch (error) {
        console.error('ESG leaderboard error:', error);
        res.status(500).json({ error: 'Failed to fetch ESG leaderboard', details: error.message });
    }
});

// ============================================================================
// ANALYTICS & DASHBOARD
// ============================================================================

// Get marketplace statistics
app.get('/analytics/marketplace', async (req, res) => {
    try {
        const [stats, trends, projectStats] = await Promise.all([
            Marketplace.getMarketplaceStats(),
            Marketplace.getPriceTrends(30),
            CarbonProject.getProjectTypeStats()
        ]);

        res.json({
            marketplace_stats: stats,
            price_trends: trends,
            project_type_stats: projectStats
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({ error: 'Failed to fetch analytics', details: error.message });
    }
});

// Get user dashboard data
app.get('/dashboard', authenticateToken, async (req, res) => {
    try {
        const [smeProfile, projects, transactions, esgMetrics] = await Promise.all([
            SME.getPortfolioSummary(req.user.address),
            CarbonProject.getByDeveloper(req.user.address, 10),
            Marketplace.getTransactionsByUser(req.user.address, 10),
            ESG.getLatestMetrics(req.user.address)
        ]);

        res.json({
            sme_profile: smeProfile,
            my_projects: projects,
            recent_transactions: transactions,
            esg_metrics: esgMetrics
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data', details: error.message });
    }
});

// ============================================================================
// ERROR HANDLING & 404
// ============================================================================

app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(port, async () => {
    console.log(`Public Grid API running on port ${port}`);
    console.log(`Blockchain: ${web3.eth.currentProvider.host}`);
    console.log(`Features: Automated Trading, ESG Compliance, Real-time Auctions`);
    
    // Test database connection
    try {
        await db.query('SELECT 1');
        console.log('Database connected successfully');
    } catch (error) {
        console.error('Database connection failed:', error.message);
    }
    
    // Run database migrations
    try {
        const { runMigrations } = require('./database/migrate');
        await runMigrations();
    } catch (error) {
        console.error('Migration failed:', error.message);
    }

    console.log('\nCarbon Credit Marketplace is ready for SME trading!');
});

module.exports = app;
