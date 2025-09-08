const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Carbon Credit Tokenization with Oracle Integration", function () {
    let carbonCredit, esgRegistry, carbonMarketplace, carbonRegistryOracle;
    let owner, user1, user2, oracle;
    let projectId;

    beforeEach(async function () {
        [owner, user1, user2, oracle] = await ethers.getSigners();

        // Deploy contracts
        const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
        carbonCredit = await CarbonCredit.deploy("Carbon Credit Token", "CCT", owner.address);

        const ESGRegistry = await ethers.getContractFactory("ESGRegistry");
        esgRegistry = await ESGRegistry.deploy(owner.address);

        const CarbonMarketplace = await ethers.getContractFactory("CarbonMarketplace");
        carbonMarketplace = await CarbonMarketplace.deploy(await carbonCredit.getAddress(), owner.address);

        const CarbonRegistryOracle = await ethers.getContractFactory("CarbonRegistryOracle");
        carbonRegistryOracle = await CarbonRegistryOracle.deploy(
            await carbonCredit.getAddress(),
            await esgRegistry.getAddress(),
            owner.address
        );

        // Setup oracle authorization
        await carbonRegistryOracle.authorizeOracle(oracle.address);
        await carbonRegistryOracle.setRegistrySigner(0, oracle.address); // VCS = 0
    });

    describe("Complete Tokenization Workflow", function () {
        it("Should tokenize verified carbon credits with oracle attestation", async function () {
            // 1. Register a carbon project
            await carbonCredit.registerProject(
                "VCS-1001-2024",
                "Reforestation Project Brazil",
                "Amazon, Brazil",
                "VCS",
                "Forestry",
                1000, // 1000 tons CO2
                2024,
                "QmTestIPFSHash"
            );
            projectId = 1;

            // 2. Verify the project
            await carbonCredit.verifyProject(projectId, true);

            // 3. Link to external registry via oracle
            await carbonRegistryOracle.connect(oracle).createRegistryRecord(
                projectId,
                "VCS-1001-2024-AMAZON-BR",
                0, // VCS registry
                "Reforestation Project Brazil",
                ethers.parseUnits("1000", 18),
                "https://registry.verra.org/api/v1/projects/VCS-1001-2024-AMAZON-BR",
                ethers.keccak256(ethers.toUtf8Bytes("EXTERNAL_REGISTRY_ATTESTATION"))
            );

            // 4. Verify we can check credit issuance limits
            const canIssue = await carbonRegistryOracle.canIssueCredits(
                projectId, 
                ethers.parseUnits("500", 18)
            );
            expect(canIssue).to.be.true;

            // 5. Issue carbon credits (tokenization)
            await carbonCredit.issueCredits(
                projectId,
                user1.address,
                ethers.parseUnits("500", 18) // 500 tons
            );

            // 6. Verify tokenization
            const balance = await carbonCredit.balanceOf(user1.address);
            expect(balance).to.equal(ethers.parseUnits("500", 18));

            const balanceInTons = await carbonCredit.getCreditsInTons(user1.address);
            expect(balanceInTons).to.equal(500);
        });

        it("Should prevent double-counting with oracle validation", async function () {
            // Setup project with limited external credits
            await carbonCredit.registerProject(
                "VCS-2001-2024",
                "Solar Project California",
                "California, USA",
                "VCS",
                "Solar Energy",
                100, // 100 tons CO2
                2024,
                "QmSolarIPFSHash"
            );
            projectId = 1;

            await carbonCredit.verifyProject(projectId, true);

            // Link to external registry with only 50 tons available
            await carbonRegistryOracle.connect(oracle).createRegistryRecord(
                projectId,
                "VCS-2001-2024-SOLAR-CA",
                0,
                "Solar Project California",
                ethers.parseUnits("50", 18), // Only 50 tons in external registry
                "https://registry.verra.org/api/v1/projects/VCS-2001-2024-SOLAR-CA",
                ethers.keccak256(ethers.toUtf8Bytes("SOLAR_ATTESTATION"))
            );

            // Should be able to issue up to 50 tons
            const canIssue50 = await carbonRegistryOracle.canIssueCredits(
                projectId, 
                ethers.parseUnits("50", 18)
            );
            expect(canIssue50).to.be.true;

            // Should NOT be able to issue 60 tons (exceeds external registry)
            const canIssue60 = await carbonRegistryOracle.canIssueCredits(
                projectId, 
                ethers.parseUnits("60", 18)
            );
            expect(canIssue60).to.be.false;

            // Issue 50 tons
            await carbonCredit.issueCredits(
                projectId,
                user1.address,
                ethers.parseUnits("50", 18)
            );

            // Now should not be able to issue any more
            const canIssueMore = await carbonRegistryOracle.canIssueCredits(
                projectId, 
                ethers.parseUnits("1", 18)
            );
            expect(canIssueMore).to.be.false;
        });

        it("Should handle token trading and marketplace integration", async function () {
            // Setup and issue credits
            await carbonCredit.registerProject(
                "VCS-3001-2024",
                "Wind Farm Texas",
                "Texas, USA",
                "VCS",
                "Wind Energy",
                200,
                2024,
                "QmWindIPFSHash"
            );
            projectId = 1;

            await carbonCredit.verifyProject(projectId, true);
            await carbonCredit.issueCredits(projectId, user1.address, ethers.parseUnits("100", 18));

            // Link to oracle
            await carbonRegistryOracle.connect(oracle).createRegistryRecord(
                projectId,
                "VCS-3001-2024-WIND-TX",
                0,
                "Wind Farm Texas",
                ethers.parseUnits("200", 18),
                "https://registry.verra.org/api/v1/projects/VCS-3001-2024-WIND-TX",
                ethers.keccak256(ethers.toUtf8Bytes("WIND_ATTESTATION"))
            );

            // User1 creates marketplace listing
            await carbonCredit.connect(user1).approve(
                await carbonMarketplace.getAddress(),
                ethers.parseUnits("50", 18)
            );

            await carbonMarketplace.connect(user1).createListing(
                ethers.parseUnits("50", 18), // 50 tons
                ethers.parseUnits("20", 18), // 20 ETH per ton
                projectId,
                30 // 30 days
            );

            // User2 purchases credits
            const totalPrice = ethers.parseUnits("50", 18) * ethers.parseUnits("20", 18) / ethers.parseUnits("1", 18);
            const fee = totalPrice * BigInt(250) / BigInt(10000); // 2.5% fee
            const paymentAmount = totalPrice + fee;

            await carbonMarketplace.connect(user2).purchaseCredits(1, ethers.parseUnits("50", 18), {
                value: paymentAmount
            });

            // Verify transfer
            const user2Balance = await carbonCredit.balanceOf(user2.address);
            expect(user2Balance).to.equal(ethers.parseUnits("50", 18));

            // Verify trading is recorded and auditable
            const registryRecord = await carbonRegistryOracle.getRegistryRecord(projectId);
            expect(registryRecord.externalId).to.equal("VCS-3001-2024-WIND-TX");
            expect(registryRecord.isActive).to.be.true;
        });

        it("Should handle retirement attestations with cryptographic proof", async function () {
            // Setup project and issue credits
            await carbonCredit.registerProject(
                "VCS-4001-2024",
                "Biomass Project India",
                "Maharashtra, India",
                "VCS",
                "Biomass",
                300,
                2024,
                "QmBiomassIPFSHash"
            );
            projectId = 1;

            await carbonCredit.verifyProject(projectId, true);
            await carbonCredit.issueCredits(projectId, user1.address, ethers.parseUnits("100", 18));

            // Link to oracle
            await carbonRegistryOracle.connect(oracle).createRegistryRecord(
                projectId,
                "VCS-4001-2024-BIOMASS-IN",
                0,
                "Biomass Project India",
                ethers.parseUnits("300", 18),
                "https://registry.verra.org/api/v1/projects/VCS-4001-2024-BIOMASS-IN",
                ethers.keccak256(ethers.toUtf8Bytes("BIOMASS_ATTESTATION"))
            );

            // Retire 50 tons
            await carbonCredit.connect(user1).retireCredits(
                ethers.parseUnits("50", 18),
                "Corporate carbon offsetting for Q4 2024"
            );

            // Create retirement attestation with oracle signature
            const retirementAmount = ethers.parseUnits("50", 18);
            const externalTxId = "VCS-RET-2024-001234";
            
            // Create message hash for signing
            const attestationId = ethers.keccak256(
                ethers.AbiCoder.defaultAbiCoder().encode(
                    ["uint256", "uint256", "string", "address", "uint256"],
                    [projectId, retirementAmount, externalTxId, user1.address, await ethers.provider.getBlockNumber()]
                )
            );

            const messageHash = ethers.keccak256(
                ethers.solidityPacked(
                    ["string", "bytes32"],
                    ["\x19Ethereum Signed Message:\n32", attestationId]
                )
            );

            const signature = await oracle.signMessage(ethers.getBytes(messageHash));

            // Create retirement attestation
            await carbonRegistryOracle.connect(oracle).createRetirementAttestation(
                projectId,
                retirementAmount,
                externalTxId,
                "Corporate carbon offsetting for Q4 2024",
                user1.address,
                signature
            );

            // Verify retirement attestation exists and is valid
            const attestationData = await carbonRegistryOracle.retirementAttestations(attestationId);
            expect(attestationData.isVerified).to.be.true;
            expect(attestationData.amount).to.equal(retirementAmount);
            expect(attestationData.externalTxId).to.equal(externalTxId);

            // Verify user balance after retirement
            const finalBalance = await carbonCredit.balanceOf(user1.address);
            expect(finalBalance).to.equal(ethers.parseUnits("50", 18)); // 100 - 50 retired
        });

        it("Should provide complete audit trail for tokenized credits", async function () {
            // Setup project
            await carbonCredit.registerProject(
                "VCS-5001-2024",
                "Geothermal Project Iceland",
                "Reykjavik, Iceland",
                "VCS",
                "Geothermal",
                500,
                2024,
                "QmGeothermalIPFSHash"
            );
            projectId = 1;

            await carbonCredit.verifyProject(projectId, true);

            // Link to external registry
            await carbonRegistryOracle.connect(oracle).createRegistryRecord(
                projectId,
                "VCS-5001-2024-GEOTHERMAL-IS",
                0,
                "Geothermal Project Iceland",
                ethers.parseUnits("500", 18),
                "https://registry.verra.org/api/v1/projects/VCS-5001-2024-GEOTHERMAL-IS",
                ethers.keccak256(ethers.toUtf8Bytes("GEOTHERMAL_ATTESTATION"))
            );

            // Issue and track credits
            await carbonCredit.issueCredits(projectId, user1.address, ethers.parseUnits("200", 18));

            // Verify complete audit trail
            const project = await carbonCredit.getProject(projectId);
            expect(project.projectId).to.equal("VCS-5001-2024");
            expect(project.isVerified).to.be.true;
            expect(project.totalCredits).to.equal(ethers.parseUnits("500", 18));
            expect(project.issuedCredits).to.equal(ethers.parseUnits("200", 18));

            const registryRecord = await carbonRegistryOracle.getRegistryRecord(projectId);
            expect(registryRecord.externalId).to.equal("VCS-5001-2024-GEOTHERMAL-IS");
            expect(registryRecord.totalCredits).to.equal(ethers.parseUnits("500", 18));
            expect(registryRecord.isActive).to.be.true;

            // Verify remaining credits can be tracked
            const remaining = await carbonCredit.getProjectAvailability(projectId);
            expect(remaining).to.equal(ethers.parseUnits("300", 18)); // 500 - 200 issued
        });
    });
});
