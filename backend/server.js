// Import required libraries
import express from 'express';
import { Web3 } from 'web3';
import axios from 'axios';

import dotenv from 'dotenv';
dotenv.config();

// Initialize Express.js app
const app = express();
const port = process.env.PORT || 3000;  // Default to 3000 if no port is specified z

// Setup Web3 provider (connect to Ethereum via Alchemy or local node)
const web3 = new Web3('https://eth-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}');

// Example: Smart contract ABI and address (replace with your contract details)
const contractABI = [ /* Your contract ABI here */ ];
const contractAddress = '0xYourContractAddress';  // Replace with your contract address
const contract = new web3.eth.Contract(contractABI, contractAddress);

// Middleware to parse incoming JSON requests
app.use(express.json());

// Example: Route to check patient consent
app.get('/check-consent/:patientAddress', async (req, res) => {
    const { patientAddress } = req.params;

    try {
        const consentStatus = await contract.methods.checkConsent(patientAddress).call();
        res.json({ consent: consentStatus });
    } catch (error) {
        res.status(500).json({ error: 'Error checking consent status' });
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