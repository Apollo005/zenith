const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
    console.log("🌐 Deploying Carbon Credit Marketplace to public testnet...");
    
    // Get deployer account
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);
    
    // Check balance
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH");
    
    if (balance < ethers.parseEther("0.1")) {
        console.log("⚠️  WARNING: Low balance! Get testnet ETH from:");
        console.log("   Sepolia: https://sepoliafaucet.com/");
        console.log("   Polygon Mumbai: https://faucet.polygon.technology/");
        console.log("   Base Sepolia: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet");
    }

    console.log("\n📋 Testnet Deployment Summary:");
    console.log("=".repeat(50));

    // 1. Deploy CarbonCredit Token
    console.log("\n1️⃣ Deploying CarbonCredit Token...");
    const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
    const carbonCredit = await CarbonCredit.deploy(
        "Zenith Carbon Credit", // name
        "ZCC",                  // symbol
        deployer.address        // initial owner
    );
    await carbonCredit.waitForDeployment();
    const carbonCreditAddress = await carbonCredit.getAddress();
    console.log("✅ CarbonCredit deployed to:", carbonCreditAddress);

    // 2. Deploy ESGRegistry
    console.log("\n2️⃣ Deploying ESG Registry...");
    const ESGRegistry = await ethers.getContractFactory("ESGRegistry");
    const esgRegistry = await ESGRegistry.deploy(deployer.address);
    await esgRegistry.waitForDeployment();
    const esgRegistryAddress = await esgRegistry.getAddress();
    console.log("✅ ESGRegistry deployed to:", esgRegistryAddress);

    // 3. Deploy CarbonMarketplace
    console.log("\n3️⃣ Deploying Carbon Marketplace...");
    const CarbonMarketplace = await ethers.getContractFactory("CarbonMarketplace");
    const carbonMarketplace = await CarbonMarketplace.deploy(
        carbonCreditAddress,  // carbon credit token address
        deployer.address      // owner
    );
    await carbonMarketplace.waitForDeployment();
    const carbonMarketplaceAddress = await carbonMarketplace.getAddress();
    console.log("✅ CarbonMarketplace deployed to:", carbonMarketplaceAddress);

    // 4. Deploy CarbonRegistryOracle
    console.log("\n4️⃣ Deploying Carbon Registry Oracle...");
    const CarbonRegistryOracle = await ethers.getContractFactory("CarbonRegistryOracle");
    const carbonRegistryOracle = await CarbonRegistryOracle.deploy(
        carbonCreditAddress,  // carbon credit token address
        esgRegistryAddress,   // ESG registry address
        deployer.address      // owner
    );
    await carbonRegistryOracle.waitForDeployment();
    const carbonRegistryOracleAddress = await carbonRegistryOracle.getAddress();
    console.log("✅ CarbonRegistryOracle deployed to:", carbonRegistryOracleAddress);

    // Get network info
    const network = await ethers.provider.getNetwork();
    const networkName = network.name === 'unknown' ? 'testnet' : network.name;
    const chainId = network.chainId;

    // Save deployment information
    const deploymentInfo = {
        network: networkName,
        chainId: chainId.toString(),
        timestamp: new Date().toISOString(),
        deployer: deployer.address,
        explorerBaseUrl: getExplorerUrl(chainId),
        rpcUrl: process.env.RPC_URL || 'http://localhost:8545',
        contracts: {
            CarbonCredit: {
                address: carbonCreditAddress,
                name: "Zenith Carbon Credit",
                symbol: "ZCC",
                explorerUrl: `${getExplorerUrl(chainId)}/address/${carbonCreditAddress}`
            },
            ESGRegistry: {
                address: esgRegistryAddress,
                explorerUrl: `${getExplorerUrl(chainId)}/address/${esgRegistryAddress}`
            },
            CarbonMarketplace: {
                address: carbonMarketplaceAddress,
                marketplaceFee: "2.5%",
                explorerUrl: `${getExplorerUrl(chainId)}/address/${carbonMarketplaceAddress}`
            },
            CarbonRegistryOracle: {
                address: carbonRegistryOracleAddress,
                supportedRegistries: ["VCS", "Gold Standard", "CDM", "CAR", "California Compliance"],
                explorerUrl: `${getExplorerUrl(chainId)}/address/${carbonRegistryOracleAddress}`
            }
        },
        abis: {
            CarbonCredit: CarbonCredit.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f)),
            ESGRegistry: ESGRegistry.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f)),
            CarbonMarketplace: CarbonMarketplace.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f)),
            CarbonRegistryOracle: CarbonRegistryOracle.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f))
        }
    };

    const deploymentPath = path.join(__dirname, '..', `testnet-deployment-${chainId}.json`);
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
    console.log("\n💾 Deployment info saved to:", deploymentPath);

    console.log("\n🧪 Setting up test data...");
    console.log("=".repeat(50));

    try {
        // Setup oracle
        console.log("\n1️⃣ Setting up oracle authorization...");
        await carbonRegistryOracle.authorizeOracle(deployer.address);
        await carbonRegistryOracle.setRegistrySigner(0, deployer.address); // VCS = 0
        console.log("✅ Oracle configured");

        // Register test company
        console.log("\n2️⃣ Registering test company...");
        await esgRegistry.registerCompany(
            "Zenith Carbon Solutions",
            "ZCS-2024-001",
            "Carbon Technology",
            2024,
            "US",
            25,
            1000000, // $1M annual revenue
            "Carbon neutrality by 2025",
            500,     // 500 tons CO2 target reduction
            1000,    // 1000 tons CO2 baseline
            "QmZenithCompanyHash" // IPFS hash
        );
        console.log("✅ Test company registered");

        // Submit carbon project
        console.log("\n3️⃣ Submitting carbon project...");
        await esgRegistry.submitProject(
            "Amazon Reforestation Initiative",
            "Amazonas, Brazil",
            "AR-ACM0003 Afforestation and Reforestation",
            0, // VCS standard
            1000, // 1000 tons CO2 estimated
            2024,
            "QmAmazonProjectHash"
        );
        console.log("✅ Carbon project submitted");

        // Register and tokenize credits
        console.log("\n4️⃣ Registering carbon project for tokenization...");
        await carbonCredit.registerProject(
            "VCS-1001-2024-AMAZON-BR",
            "Amazon Reforestation Initiative",
            "Amazonas, Brazil",
            "VCS",
            "Forestry",
            1000, // 1000 tons CO2
            2024,
            "QmAmazonProjectDocs"
        );
        
        // Verify the project
        await carbonCredit.verifyProject(1, true);
        console.log("✅ Project verified on-chain");

        // Link to external registry
        await carbonRegistryOracle.createRegistryRecord(
            1, // project ID
            "VCS-1001-2024-AMAZON-BR", // external VCS ID
            0, // VCS registry type
            "Amazon Reforestation Initiative",
            ethers.parseUnits("1000", 18), // 1000 tons in external registry
            "https://registry.verra.org/api/v1/projects/VCS-1001-2024-AMAZON-BR",
            ethers.keccak256(ethers.toUtf8Bytes("VCS_VERIFICATION_HASH"))
        );
        console.log("✅ Project linked to external VCS registry");

        // Issue tokenized credits
        await carbonCredit.issueCredits(1, deployer.address, ethers.parseUnits("500", 18)); // 500 tons
        console.log("✅ 500 tons of carbon credits tokenized");

        // Create marketplace listing
        await carbonCredit.approve(carbonMarketplaceAddress, ethers.parseUnits("100", 18));
        await carbonMarketplace.createListing(
            ethers.parseUnits("100", 18), // 100 tons
            ethers.parseUnits("25", 18),  // 25 ETH per ton
            1, // project ID
            30 // 30 days duration
        );
        console.log("✅ Marketplace listing created: 100 tons at 25 ETH per ton");

    } catch (error) {
        console.error("❌ Error during setup:", error.message);
    }

    console.log("\n🎉 Testnet deployment completed successfully!");
    console.log("=".repeat(60));
    console.log("\n📊 Contract Summary:");
    console.log(`🌐 Network: ${networkName} (Chain ID: ${chainId})`);
    console.log(`🔗 Explorer: ${getExplorerUrl(chainId)}`);
    console.log(`🪙 CarbonCredit Token: ${carbonCreditAddress}`);
    console.log(`📋 ESG Registry: ${esgRegistryAddress}`);
    console.log(`🏪 Carbon Marketplace: ${carbonMarketplaceAddress}`);
    console.log(`🔗 Registry Oracle: ${carbonRegistryOracleAddress}`);
    console.log(`👤 Owner/Deployer: ${deployer.address}`);
    
    console.log("\n🚀 Your Carbon Credit Tokenization System is now LIVE!");
    console.log("\n📱 Test the system at:");
    console.log(`   • Add network to MetaMask: Chain ID ${chainId}`);
    console.log(`   • Import token: ${carbonCreditAddress}`);
    console.log(`   • View on explorer: ${getExplorerUrl(chainId)}/address/${carbonCreditAddress}`);
    
    console.log("\n💡 Frontend Environment Variables:");
    console.log(`REACT_APP_CARBON_CREDIT_ADDRESS=${carbonCreditAddress}`);
    console.log(`REACT_APP_MARKETPLACE_ADDRESS=${carbonMarketplaceAddress}`);
    console.log(`REACT_APP_ORACLE_ADDRESS=${carbonRegistryOracleAddress}`);
    console.log(`REACT_APP_NETWORK_ID=${chainId}`);
    console.log(`REACT_APP_RPC_URL=${process.env.RPC_URL || 'YOUR_RPC_URL'}`);
}

function getExplorerUrl(chainId) {
    const explorers = {
        1: 'https://etherscan.io',
        11155111: 'https://sepolia.etherscan.io',
        137: 'https://polygonscan.com',
        80001: 'https://mumbai.polygonscan.com',
        8453: 'https://basescan.org',
        84532: 'https://sepolia.basescan.org',
        43114: 'https://snowtrace.io',
        43113: 'https://testnet.snowtrace.io'
    };
    return explorers[chainId] || 'https://etherscan.io';
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Deployment failed:", error);
        process.exit(1);
    });

