const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
    console.log("🌱 Deploying Carbon Credit Marketplace contracts...");
    
    // Get deployer account
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);
    console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

    console.log("\n📋 Deployment Summary:");
    console.log("=".repeat(50));

    // 1. Deploy CarbonCredit Token
    console.log("\n1️⃣ Deploying CarbonCredit Token...");
    const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
    const carbonCredit = await CarbonCredit.deploy(
        "Carbon Credit Token", // name
        "CCT",                 // symbol
        deployer.address       // initial owner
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

    // Save deployment information
    const deploymentInfo = {
        network: "hardhat",
        timestamp: new Date().toISOString(),
        deployer: deployer.address,
        contracts: {
            CarbonCredit: {
                address: carbonCreditAddress,
                name: "Carbon Credit Token",
                symbol: "CCT"
            },
            ESGRegistry: {
                address: esgRegistryAddress
            },
            CarbonMarketplace: {
                address: carbonMarketplaceAddress,
                marketplaceFee: "2.5%"
            },
            CarbonRegistryOracle: {
                address: carbonRegistryOracleAddress,
                supportedRegistries: ["VCS", "Gold Standard", "CDM", "CAR", "California Compliance"]
            }
        },
        abis: {
            CarbonCredit: CarbonCredit.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f)),
            ESGRegistry: ESGRegistry.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f)),
            CarbonMarketplace: CarbonMarketplace.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f)),
            CarbonRegistryOracle: CarbonRegistryOracle.interface.fragments.map(f => f.format('json')).map(f => JSON.parse(f))
        }
    };

    const deploymentPath = path.join(__dirname, '..', 'carbon-marketplace-deployment.json');
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
    console.log("\n💾 Deployment info saved to:", deploymentPath);

    console.log("\n🧪 Testing basic functionality...");
    console.log("=".repeat(50));

    try {
        // Test 1: Register a sample company in ESG Registry
        console.log("\n1️⃣ Registering test company...");
        await esgRegistry.registerCompany(
            "GreenTech Solutions",
            "GTS-2024-001",
            "Renewable Energy",
            2020,
            "US",
            50,
            5000000, // $5M annual revenue
            "Achieve carbon neutrality by 2030",
            1000,    // 1000 tons CO2 target reduction
            2000,    // 2000 tons CO2 baseline
            "QmTestHash123" // IPFS hash
        );
        console.log("✅ Test company registered successfully");

        // Test 2: Submit a carbon project
        console.log("\n2️⃣ Submitting test carbon project...");
        const projectTx = await esgRegistry.submitProject(
            "Solar Farm Project Alpha",
            "California, USA",
            "AMS-I.D. Grid Connected Renewable Electricity Generation",
            0, // VCS standard
            500, // 500 tons CO2 estimated
            2024,
            "QmProjectHash456"
        );
        console.log("✅ Test project submitted successfully");

        // Test 3: Register and issue some carbon credits
        console.log("\n3️⃣ Registering carbon project and issuing credits...");
        await carbonCredit.registerProject(
            "PROJ-001",
            "Solar Farm Project Alpha",
            "California, USA",
            "VCS",
            "Renewable Energy",
            500, // 500 tons CO2
            2024,
            "QmProjectHash456"
        );
        
        // Verify the project
        await carbonCredit.verifyProject(1, true);
        
        // Issue some credits to deployer
        await carbonCredit.issueCredits(1, deployer.address, ethers.parseUnits("100", 18)); // 100 tons
        console.log("✅ 100 tons of carbon credits issued to deployer");

        // Test 4: Check balances
        const balance = await carbonCredit.balanceOf(deployer.address);
        const balanceInTons = await carbonCredit.getCreditsInTons(deployer.address);
        console.log(`✅ Deployer balance: ${balanceInTons} tons (${balance} wei-units)`);

        // Test 5: Create a test marketplace listing
        console.log("\n4️⃣ Creating test marketplace listing...");
        // First approve marketplace to spend credits
        await carbonCredit.approve(carbonMarketplaceAddress, ethers.parseUnits("50", 18));
        
        // Create listing for 50 tons at 10 ETH per ton
        await carbonMarketplace.createListing(
            ethers.parseUnits("50", 18), // 50 tons
            ethers.parseUnits("10", 18), // 10 ETH per ton
            1, // project ID
            30 // 30 days duration
        );
        console.log("✅ Test listing created: 50 tons at 10 ETH per ton");

        // Test 6: Check marketplace stats
        const stats = await carbonMarketplace.getMarketplaceStats();
        console.log(`✅ Marketplace stats: ${stats[0]} listings, ${stats[1]} auctions`);

        // Test 7: Setup Oracle integration
        console.log("\n5️⃣ Setting up Oracle integration...");
        
        // Authorize deployer as oracle (for testing)
        await carbonRegistryOracle.authorizeOracle(deployer.address);
        console.log("✅ Deployer authorized as oracle");

        // Set up a mock registry signer (in production, this would be the actual registry's signing key)
        await carbonRegistryOracle.setRegistrySigner(0, deployer.address); // VCS = 0
        console.log("✅ Mock VCS registry signer configured");

        // Create a registry record linking project to external VCS registry
        await carbonRegistryOracle.createRegistryRecord(
            1, // project ID
            "VCS-1001-2024-SOLAR-CA", // external VCS ID
            0, // VCS registry type
            "Solar Farm Project Alpha",
            ethers.parseUnits("500", 18), // 500 tons total in external registry
            "https://registry.verra.org/api/v1/projects/VCS-1001-2024-SOLAR-CA",
            ethers.keccak256(ethers.toUtf8Bytes("VCS_ATTESTATION_HASH_PLACEHOLDER"))
        );
        console.log("✅ Project linked to external VCS registry");

        // Test credit issuance validation against external registry
        const canIssue = await carbonRegistryOracle.canIssueCredits(1, ethers.parseUnits("50", 18));
        console.log(`✅ Can issue 50 more tons: ${canIssue}`);

    } catch (error) {
        console.error("❌ Error during testing:", error.message);
    }

    console.log("\n🎉 Carbon Credit Marketplace deployment completed successfully!");
    console.log("=".repeat(50));
    console.log("\n📊 Contract Summary:");
    console.log(`🪙 CarbonCredit Token: ${carbonCreditAddress}`);
    console.log(`📋 ESG Registry: ${esgRegistryAddress}`);
    console.log(`🏪 Carbon Marketplace: ${carbonMarketplaceAddress}`);
    console.log(`🔗 Registry Oracle: ${carbonRegistryOracleAddress}`);
    console.log(`👤 Owner/Deployer: ${deployer.address}`);
    
    console.log("\n🚀 Ready for carbon credit trading!");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("Deployment failed:", error);
        process.exit(1);
    });
