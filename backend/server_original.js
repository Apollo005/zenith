const express = require('express');
const { Web3 } = require('web3');
const axios = require('axios');

const dotenv = require('dotenv');
dotenv.config();

// express.js app
const app = express();
const port = process.env.PORT || 3000;  // Default to 3000 if no port is specified z

// setup Web3 local node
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
    contractABI = [];
    contractAddress = null;
    contract = null;
}

// parse incoming JSON requests
app.use(express.json());

// Health check route
app.get('/', (req, res) => {
    res.json({ message: 'Zenith API is running!', timestamp: new Date().toISOString() });
});

app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Server is healthy',
        contractDeployed: contract !== null,
        contractAddress: contractAddress || 'Not deployed'
    });
});

// Route to check patient consent
app.get('/check-consent/:patientAddress', async (req, res) => {
    const { patientAddress } = req.params;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        const consentStatus = await contract.methods.checkConsent(patientAddress).call({
            gas: 100000
        });
        res.json({ 
            patient: patientAddress,
            consent: consentStatus,
            contractAddress: contractAddress 
        });
    } catch (error) {
        console.error('Error checking consent:', error);
        res.status(500).json({ error: 'Error checking consent status', details: error.message });
    }
});

// Route to grant consent
app.post('/grant-consent/:patientAddress', async (req, res) => {
    const { patientAddress } = req.params;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        // production note, i would need proper account management and signing
        const accounts = await web3.eth.getAccounts();
        const fromAccount = accounts[0];
        
        const result = await contract.methods.grantConsent(patientAddress).send({
            from: fromAccount,
            gas: 200000
        });

        res.json({ 
            success: true,
            patient: patientAddress,
            transactionHash: result.transactionHash,
            message: 'Consent granted successfully'
        });
    } catch (error) {
        console.error('Error granting consent:', error);
        res.status(500).json({ error: 'Error granting consent', details: error.message });
    }
});

// Route to revoke consent
app.post('/revoke-consent/:patientAddress', async (req, res) => {
    const { patientAddress } = req.params;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        const accounts = await web3.eth.getAccounts();
        const fromAccount = accounts[0];
        
        const result = await contract.methods.revokeConsent(patientAddress).send({
            from: fromAccount,
            gas: 100000
        });

        res.json({ 
            success: true,
            patient: patientAddress,
            transactionHash: result.transactionHash,
            message: 'Consent revoked successfully'
        });
    } catch (error) {
        console.error('Error revoking consent:', error);
        res.status(500).json({ error: 'Error revoking consent', details: error.message });
    }
});

// Route to get data usage
app.get('/data-usage/:patientAddress', async (req, res) => {
    const { patientAddress } = req.params;

    if (!contract) {
        return res.status(503).json({ 
            error: 'Contract not deployed. Please deploy the contract first.',
            instruction: 'Run: npx hardhat run scripts/deploy-patient-consent.js'
        });
    }

    try {
        const usage = await contract.methods.getDataUsage(patientAddress).call({
            gas: 100000
        });
        res.json({ 
            patient: patientAddress,
            dataUsageCount: usage.toString(),
            contractAddress: contractAddress 
        });
    } catch (error) {
        console.error('Error getting data usage:', error);
        res.status(500).json({ error: 'Error getting data usage', details: error.message });
    }
});

// Example: Route to interact with a healthcare API (FHIR)
app.get('/patient-data/:patientId', async (req, res) => {
    const { patientId } = req.params;

    try {
        const response = await axios.get(`https://fhir-server-url/Patient/${patientId}`, {
            headers: {
                'Authorization': `Bearer ${process.env.FHIR_API_KEY}`  // Use your FHIR API key from .env file
            }
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching patient data' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});