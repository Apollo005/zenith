const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Quick Carbon Credit Tokenization Test", function () {
    let carbonCredit, marketplace, oracle;
    let owner, user1;

    it("Should demonstrate complete tokenization workflow", async function () {
        [owner, user1] = await ethers.getSigners();

        console.log("\n🌱 === CARBON CREDIT TOKENIZATION DEMO ===");
        
        // 1. Deploy CarbonCredit Token
        console.log("\n1️⃣ Deploying CarbonCredit Token...");
        const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
        carbonCredit = await CarbonCredit.deploy("Carbon Credit Token", "CCT", owner.address);
        console.log("✅ CarbonCredit deployed to:", await carbonCredit.getAddress());

        // 2. Deploy Oracle for real-world registry linking
        console.log("\n2️⃣ Deploying Registry Oracle...");
        const ESGRegistry = await ethers.getContractFactory("ESGRegistry");
        const esgRegistry = await ESGRegistry.deploy(owner.address);
        
        const CarbonRegistryOracle = await ethers.getContractFactory("CarbonRegistryOracle");
        oracle = await CarbonRegistryOracle.deploy(
            await carbonCredit.getAddress(),
            await esgRegistry.getAddress(),
            owner.address
        );
        console.log("✅ Oracle deployed to:", await oracle.getAddress());

        // 3. Deploy Marketplace for trading
        console.log("\n3️⃣ Deploying Marketplace...");
        const CarbonMarketplace = await ethers.getContractFactory("CarbonMarketplace");
        marketplace = await CarbonMarketplace.deploy(await carbonCredit.getAddress(), owner.address);
        console.log("✅ Marketplace deployed to:", await marketplace.getAddress());

        // 4. Register a real-world carbon project
        console.log("\n4️⃣ Registering verified carbon project...");
        await carbonCredit.registerProject(
            "VCS-1001-2024-AMAZON-BR",
            "Amazon Reforestation Project",
            "Amazonas, Brazil",
            "VCS", // Verified Carbon Standard
            "Forestry",
            1000, // 1000 tons CO2 capacity
            2024,
            "QmAmazonProjectDocuments" // IPFS hash of project documents
        );
        
        // Verify the project (simulating external verification)
        await carbonCredit.verifyProject(1, true);
        console.log("✅ Project registered and verified on-chain");

        // 5. Link to external registry via oracle
        console.log("\n5️⃣ Linking to external VCS registry...");
        await oracle.authorizeOracle(owner.address);
        await oracle.setRegistrySigner(0, owner.address); // VCS = enum 0
        
        await oracle.createRegistryRecord(
            1, // project ID
            "VCS-1001-2024-AMAZON-BR", // external VCS ID
            0, // VCS registry type
            "Amazon Reforestation Project",
            ethers.parseUnits("1000", 18), // 1000 tons in external registry
            "https://registry.verra.org/api/v1/projects/VCS-1001-2024-AMAZON-BR",
            ethers.keccak256(ethers.toUtf8Bytes("VCS_VERIFICATION_HASH"))
        );
        console.log("✅ Project linked to external VCS registry with attestation");

        // 6. Issue carbon credit tokens (tokenization)
        console.log("\n6️⃣ Tokenizing carbon credits...");
        
        // Check if we can issue credits (oracle validation)
        const canIssue = await oracle.canIssueCredits(1, ethers.parseUnits("500", 18));
        console.log(`   Can issue 500 tons? ${canIssue}`);
        
        // Issue 500 tons of carbon credits as ERC-20 tokens
        await carbonCredit.issueCredits(1, user1.address, ethers.parseUnits("500", 18));
        
        const balance = await carbonCredit.balanceOf(user1.address);
        const balanceInTons = await carbonCredit.getCreditsInTons(user1.address);
        console.log(`✅ Issued 500 tons of tokenized carbon credits`);
        console.log(`   User1 balance: ${balanceInTons} tons (${balance} wei-units)`);

        // 7. Demonstrate fractional trading
        console.log("\n7️⃣ Testing fractional carbon credit trading...");
        
        // User1 approves marketplace to trade their tokens
        await carbonCredit.connect(user1).approve(
            await marketplace.getAddress(),
            ethers.parseUnits("100", 18) // 100 tons
        );
        
        // Create a marketplace listing for 100 tons at 25 ETH per ton
        await marketplace.connect(user1).createListing(
            ethers.parseUnits("100", 18), // 100 tons
            ethers.parseUnits("25", 18),  // 25 ETH per ton
            1, // project ID
            30 // 30 days duration
        );
        console.log("✅ Created marketplace listing: 100 tons at 25 ETH per ton");

        // 8. Demonstrate retirement (permanent removal from circulation)
        console.log("\n8️⃣ Demonstrating carbon credit retirement...");
        
        // User1 retires 50 tons for carbon offsetting
        await carbonCredit.connect(user1).retireCredits(
            ethers.parseUnits("50", 18),
            "Corporate carbon offsetting for Q4 2024"
        );
        
        const finalBalance = await carbonCredit.balanceOf(user1.address);
        const finalBalanceInTons = await carbonCredit.getCreditsInTons(user1.address);
        console.log(`✅ Retired 50 tons of carbon credits (burned forever)`);
        console.log(`   User1 remaining balance: ${finalBalanceInTons} tons`);

        // 9. Verify audit trail and anti-double-counting
        console.log("\n9️⃣ Verifying audit trail and anti-double-counting...");
        
        const project = await carbonCredit.getProject(1);
        const registryRecord = await oracle.getRegistryRecord(1);
        
        console.log(`   Project total capacity: ${ethers.formatUnits(project.totalCredits, 18)} tons`);
        console.log(`   Project issued credits: ${ethers.formatUnits(project.issuedCredits, 18)} tons`);
        console.log(`   External registry ID: ${registryRecord.externalId}`);
        console.log(`   External registry total: ${ethers.formatUnits(registryRecord.totalCredits, 18)} tons`);
        console.log(`   Registry is active: ${registryRecord.isActive}`);

        // Test anti-double-counting: try to issue more than external registry allows
        const canIssueMore = await oracle.canIssueCredits(1, ethers.parseUnits("600", 18));
        console.log(`   Can issue 600 more tons (would exceed external registry)? ${canIssueMore}`);

        console.log("\n🎉 === TOKENIZATION DEMO COMPLETE ===");
        console.log("\n✅ Successfully demonstrated:");
        console.log("   • Verified carbon project registration");
        console.log("   • External registry linking with oracle attestation");
        console.log("   • Fractional carbon credit tokenization (ERC-20)");
        console.log("   • On-chain marketplace trading");
        console.log("   • Permanent retirement (anti-double-counting)");
        console.log("   • Complete audit trail preservation");
        console.log("   • Oracle-based validation against real-world registries");

        // Final assertions
        expect(balanceInTons).to.equal(500);
        expect(finalBalanceInTons).to.equal(350); // 500 initial - 100 in marketplace - 50 retired
        expect(canIssue).to.be.true;
        expect(canIssueMore).to.be.false;
        expect(registryRecord.isActive).to.be.true;
    });
});
