import { expect } from "chai";
import { ethers } from "hardhat";
import { PatientConsent } from "../typechain-types";
import { Signer } from "ethers";

describe("PatientConsent Contract", function () {
    let PatientConsentFactory: any;
    let consent: PatientConsent;
    let owner: Signer;
    let patient1: Signer;
    let patient2: Signer;
    let healthcare: Signer;

    beforeEach(async function () {
        PatientConsentFactory = await ethers.getContractFactory("PatientConsent");
        [owner, patient1, patient2, healthcare] = await ethers.getSigners();
        consent = await PatientConsentFactory.deploy();
        await consent.waitForDeployment();
    });

    describe("Consent Management", function () {
        it("should initially have no consent for any patient", async function () {
            const patient1Address = await patient1.getAddress();
            const patient2Address = await patient2.getAddress();
            
            expect(await consent.checkConsent(patient1Address)).to.equal(false);
            expect(await consent.checkConsent(patient2Address)).to.equal(false);
            expect(await consent.consentStatus(patient1Address)).to.equal(false);
            expect(await consent.consentStatus(patient2Address)).to.equal(false);
    });

    it("should grant consent to a patient", async function () {
            const patient1Address = await patient1.getAddress();
            
            await consent.grantConsent(patient1Address);
            
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
            expect(await consent.consentStatus(patient1Address)).to.equal(true);
        });

        it("should emit ConsentGranted event when granting consent", async function () {
            const patient1Address = await patient1.getAddress();
            
            await expect(consent.grantConsent(patient1Address))
                .to.emit(consent, "ConsentGranted")
                .withArgs(patient1Address);
        });

        it("should revoke consent from a patient", async function () {
            const patient1Address = await patient1.getAddress();
            
            // First grant consent
            await consent.grantConsent(patient1Address);
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
            
            // Then revoke it
            await consent.revokeConsent(patient1Address);
            expect(await consent.checkConsent(patient1Address)).to.equal(false);
            expect(await consent.consentStatus(patient1Address)).to.equal(false);
        });

        it("should emit ConsentRevoked event when revoking consent", async function () {
            const patient1Address = await patient1.getAddress();
            
            // First grant consent
            await consent.grantConsent(patient1Address);
            
            // Then revoke and check event
            await expect(consent.revokeConsent(patient1Address))
                .to.emit(consent, "ConsentRevoked")
                .withArgs(patient1Address);
        });

        it("should handle multiple patients independently", async function () {
            const patient1Address = await patient1.getAddress();
            const patient2Address = await patient2.getAddress();
            
            // Grant consent to patient1 only
            await consent.grantConsent(patient1Address);
            
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
            expect(await consent.checkConsent(patient2Address)).to.equal(false);
            
            // Grant consent to patient2
            await consent.grantConsent(patient2Address);
            
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
            expect(await consent.checkConsent(patient2Address)).to.equal(true);
            
            // Revoke consent from patient1 only
            await consent.revokeConsent(patient1Address);
            
            expect(await consent.checkConsent(patient1Address)).to.equal(false);
            expect(await consent.checkConsent(patient2Address)).to.equal(true);
        });
    });

    describe("Data Access", function () {
        it("should allow data access when consent is granted", async function () {
            const patient1Address = await patient1.getAddress();
            
            // Grant consent first
            await consent.grantConsent(patient1Address);
            
            // Access data should work
            await consent.accessData(patient1Address);
            
            // Check that usage was tracked
            expect(await consent.getDataUsage(patient1Address)).to.equal(1);
            expect(await consent.dataUsage(patient1Address)).to.equal(1);
        });

        it("should emit DataAccessed event when accessing data", async function () {
            const patient1Address = await patient1.getAddress();
            
            await consent.grantConsent(patient1Address);
            
            await expect(consent.accessData(patient1Address))
                .to.emit(consent, "DataAccessed")
                .withArgs(patient1Address);
        });

        it("should track multiple data accesses", async function () {
            const patient1Address = await patient1.getAddress();
            
            await consent.grantConsent(patient1Address);
            
            // Access data multiple times
            await consent.accessData(patient1Address);
            await consent.accessData(patient1Address);
            await consent.accessData(patient1Address);
            
            expect(await consent.getDataUsage(patient1Address)).to.equal(3);
        });

        it("should revert when trying to access data without consent", async function () {
            const patient1Address = await patient1.getAddress();
            
            await expect(consent.accessData(patient1Address))
                .to.be.revertedWith("Patient has not granted consent");
        });

        it("should revert when trying to access data after consent is revoked", async function () {
            const patient1Address = await patient1.getAddress();
            
            // Grant consent and access data
            await consent.grantConsent(patient1Address);
            await consent.accessData(patient1Address);
            expect(await consent.getDataUsage(patient1Address)).to.equal(1);
            
            // Revoke consent
            await consent.revokeConsent(patient1Address);
            
            // Should not be able to access data anymore
            await expect(consent.accessData(patient1Address))
                .to.be.revertedWith("Patient has not granted consent");
        });

        it("should preserve data usage count after consent is revoked and granted again", async function () {
            const patient1Address = await patient1.getAddress();
            
            // Grant consent and access data
            await consent.grantConsent(patient1Address);
            await consent.accessData(patient1Address);
            await consent.accessData(patient1Address);
            expect(await consent.getDataUsage(patient1Address)).to.equal(2);
            
            // Revoke consent
            await consent.revokeConsent(patient1Address);
            
            // Grant consent again
            await consent.grantConsent(patient1Address);
            
            // Usage count should be preserved
            expect(await consent.getDataUsage(patient1Address)).to.equal(2);
            
            // Access data again
            await consent.accessData(patient1Address);
            expect(await consent.getDataUsage(patient1Address)).to.equal(3);
        });

        it("should track data usage independently for different patients", async function () {
            const patient1Address = await patient1.getAddress();
            const patient2Address = await patient2.getAddress();
            
            // Grant consent to both patients
            await consent.grantConsent(patient1Address);
            await consent.grantConsent(patient2Address);
            
            // Access data different number of times for each patient
            await consent.accessData(patient1Address);
            await consent.accessData(patient1Address);
            
            await consent.accessData(patient2Address);
            await consent.accessData(patient2Address);
            await consent.accessData(patient2Address);
            
            expect(await consent.getDataUsage(patient1Address)).to.equal(2);
            expect(await consent.getDataUsage(patient2Address)).to.equal(3);
        });
    });

    describe("View Functions", function () {
        it("should return zero usage for patients who never had data accessed", async function () {
            const patient1Address = await patient1.getAddress();
            expect(await consent.getDataUsage(patient1Address)).to.equal(0);
            expect(await consent.dataUsage(patient1Address)).to.equal(0);
        });

        it("should return correct consent status through both functions", async function () {
            const patient1Address = await patient1.getAddress();
            
            // Both should return false initially
            expect(await consent.checkConsent(patient1Address)).to.equal(false);
            expect(await consent.consentStatus(patient1Address)).to.equal(false);
            
            // Grant consent
            await consent.grantConsent(patient1Address);
            
            // Both should return true
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
            expect(await consent.consentStatus(patient1Address)).to.equal(true);
        });
    });

    describe("Access Control and Edge Cases", function () {
        it("should allow anyone to grant/revoke consent (no access control)", async function () {
            const patient1Address = await patient1.getAddress();
            
            // Healthcare provider grants consent
            await consent.connect(healthcare).grantConsent(patient1Address);
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
            
            // Owner revokes consent
            await consent.connect(owner).revokeConsent(patient1Address);
            expect(await consent.checkConsent(patient1Address)).to.equal(false);
            
            // Patient grants consent to themselves
            await consent.connect(patient1).grantConsent(patient1Address);
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
        });

        it("should allow anyone to access data if consent is granted", async function () {
            const patient1Address = await patient1.getAddress();
            
            await consent.grantConsent(patient1Address);
            
            // Different accounts can access the data
            await consent.connect(owner).accessData(patient1Address);
            await consent.connect(healthcare).accessData(patient1Address);
            await consent.connect(patient2).accessData(patient1Address);
            
            expect(await consent.getDataUsage(patient1Address)).to.equal(3);
        });

        it("should handle granting consent multiple times (idempotent)", async function () {
            const patient1Address = await patient1.getAddress();
            
            await consent.grantConsent(patient1Address);
            await consent.grantConsent(patient1Address);
            await consent.grantConsent(patient1Address);
            
            expect(await consent.checkConsent(patient1Address)).to.equal(true);
        });

        it("should handle revoking consent multiple times (idempotent)", async function () {
            const patient1Address = await patient1.getAddress();
            
            // Grant consent first
            await consent.grantConsent(patient1Address);
            
            // Revoke multiple times
            await consent.revokeConsent(patient1Address);
            await consent.revokeConsent(patient1Address);
            await consent.revokeConsent(patient1Address);
            
            expect(await consent.checkConsent(patient1Address)).to.equal(false);
        });
    });
});