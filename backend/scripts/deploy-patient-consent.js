const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
    console.log("Deploying PatientConsent contract...");
    
    // Get the signers
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);
    console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());
    
    // Get the contract factory
    const PatientConsent = await ethers.getContractFactory("PatientConsent");
    
    // Deploy the contract
    const patientConsent = await PatientConsent.deploy();
    await patientConsent.waitForDeployment();
    
    const contractAddress = await patientConsent.getAddress();
    console.log("PatientConsent deployed to:", contractAddress);
    
    // Get the ABI from artifacts
    const artifactPath = path.join(__dirname, '../artifacts/contracts/PatientConsent.sol/PatientConsent.json');
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    const abi = artifact.abi;
    
    // Save deployment info
    const deploymentInfo = {
        contractAddress: contractAddress,
        abi: abi,
        network: "hardhat", // or whatever network you're deploying to
        timestamp: new Date().toISOString()
    };
    
    // Write deployment info to a file
    const deploymentPath = path.join(__dirname, '../deployment-info.json');
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
    
    console.log("Deployment info saved to:", deploymentPath);
    console.log("\nContract details:");
    console.log("Address:", contractAddress);
    console.log("Network: Hardhat local network");
    
    // Test basic functionality
    console.log("\nTesting basic contract functionality...");
    const [owner, patient] = await ethers.getSigners();
    
    // Grant consent
    await patientConsent.grantConsent(patient.address);
    console.log("granted consent to patient:", patient.address);
    
    // Check consent
    const hasConsent = await patientConsent.checkConsent(patient.address);
    console.log("patient consent status:", hasConsent);
    
    // Access data
    await patientConsent.accessData(patient.address);
    const usage = await patientConsent.getDataUsage(patient.address);
    console.log("data usage count:", usage.toString());
    
    console.log("\ncontract deployed and tested successfully!");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

