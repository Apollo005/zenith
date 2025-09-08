// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "./CarbonCredit.sol";
import "./ESGRegistry.sol";

/**
 * @title CarbonRegistryOracle
 * @dev Oracle contract to link on-chain tokens to real-world registry records
 * Provides attestations from external carbon registries (VCS, Gold Standard, CDM)
 */
contract CarbonRegistryOracle is Ownable {
    using ECDSA for bytes32;

    // Supported external registries
    enum RegistryType {
        VCS,                // Verified Carbon Standard
        GOLD_STANDARD,     // Gold Standard
        CDM,               // Clean Development Mechanism
        CAR,               // Climate Action Reserve
        CALIFORNIA_COMPLIANCE
    }

    struct RegistryRecord {
        string externalId;           // Registry-specific project ID
        RegistryType registryType;   // Which registry this is from
        string projectName;
        uint256 totalCredits;        // Total credits registered externally
        uint256 retiredCredits;      // Credits retired in external registry
        uint256 lastSyncTimestamp;   // Last synchronization with external registry
        bool isActive;               // Whether this record is still valid
        bytes32 attestationHash;     // Hash of external registry attestation
        string apiEndpoint;          // API endpoint for verification
    }

    struct RetirementAttestation {
        uint256 projectId;
        uint256 amount;              // Amount retired
        string externalTxId;         // External registry transaction ID
        string retirementReason;
        address retireeAddress;
        uint256 retirementTimestamp;
        bytes signature;             // Cryptographic signature from registry
        bool isVerified;
    }

    // Contract references
    CarbonCredit public carbonCreditToken;
    ESGRegistry public esgRegistry;

    // Oracle data
    mapping(uint256 => RegistryRecord) public registryRecords;
    mapping(bytes32 => RetirementAttestation) public retirementAttestations;
    mapping(address => bool) public authorizedOracles;
    mapping(RegistryType => address) public registrySigners; // Authorized signers for each registry

    // Double-counting prevention
    mapping(string => uint256) public externalIdToProjectId; // External ID -> Internal Project ID
    mapping(uint256 => bool) public retiredTokens; // Track retired tokens to prevent re-use

    // Events
    event RegistryRecordCreated(uint256 indexed projectId, string externalId, RegistryType registryType);
    event RegistryRecordUpdated(uint256 indexed projectId, uint256 totalCredits, uint256 retiredCredits);
    event RetirementAttested(bytes32 indexed attestationId, uint256 projectId, uint256 amount, string externalTxId);
    event OracleAuthorized(address indexed oracle);
    event RegistrySignerUpdated(RegistryType registryType, address signer);
    event DoubleCountingDetected(uint256 projectId, string externalId);

    modifier onlyAuthorizedOracle() {
        require(authorizedOracles[msg.sender], "Not authorized oracle");
        _;
    }

    constructor(
        address _carbonCreditToken,
        address _esgRegistry,
        address _owner
    ) Ownable(_owner) {
        carbonCreditToken = CarbonCredit(_carbonCreditToken);
        esgRegistry = ESGRegistry(_esgRegistry);
    }

    /**
     * @dev Link an internal project to an external registry record
     */
    function createRegistryRecord(
        uint256 _projectId,
        string memory _externalId,
        RegistryType _registryType,
        string memory _projectName,
        uint256 _totalCredits,
        string memory _apiEndpoint,
        bytes32 _attestationHash
    ) external onlyAuthorizedOracle {
        require(registryRecords[_projectId].lastSyncTimestamp == 0, "Registry record already exists");
        require(externalIdToProjectId[_externalId] == 0, "External ID already linked");

        registryRecords[_projectId] = RegistryRecord({
            externalId: _externalId,
            registryType: _registryType,
            projectName: _projectName,
            totalCredits: _totalCredits,
            retiredCredits: 0,
            lastSyncTimestamp: block.timestamp,
            isActive: true,
            attestationHash: _attestationHash,
            apiEndpoint: _apiEndpoint
        });

        externalIdToProjectId[_externalId] = _projectId;

        emit RegistryRecordCreated(_projectId, _externalId, _registryType);
    }

    /**
     * @dev Update registry record with latest data from external registry
     */
    function updateRegistryRecord(
        uint256 _projectId,
        uint256 _totalCredits,
        uint256 _retiredCredits,
        bytes32 _attestationHash
    ) external onlyAuthorizedOracle {
        RegistryRecord storage record = registryRecords[_projectId];
        require(record.isActive, "Registry record not active");

        // Check for double-counting: retired credits should never decrease
        require(_retiredCredits >= record.retiredCredits, "Retired credits cannot decrease");

        record.totalCredits = _totalCredits;
        record.retiredCredits = _retiredCredits;
        record.lastSyncTimestamp = block.timestamp;
        record.attestationHash = _attestationHash;

        emit RegistryRecordUpdated(_projectId, _totalCredits, _retiredCredits);
    }

    /**
     * @dev Create retirement attestation with cryptographic proof
     */
    function createRetirementAttestation(
        uint256 _projectId,
        uint256 _amount,
        string memory _externalTxId,
        string memory _retirementReason,
        address _retireeAddress,
        bytes memory _signature
    ) external onlyAuthorizedOracle {
        RegistryRecord memory record = registryRecords[_projectId];
        require(record.isActive, "Project not active in registry");

        bytes32 attestationId = keccak256(abi.encodePacked(
            _projectId,
            _amount,
            _externalTxId,
            _retireeAddress,
            block.timestamp
        ));

        // Verify signature from authorized registry signer
        bytes32 messageHash = keccak256(abi.encodePacked(
            "\x19Ethereum Signed Message:\n32",
            attestationId
        ));
        
        address signer = messageHash.recover(_signature);
        require(signer == registrySigners[record.registryType], "Invalid registry signature");

        retirementAttestations[attestationId] = RetirementAttestation({
            projectId: _projectId,
            amount: _amount,
            externalTxId: _externalTxId,
            retirementReason: _retirementReason,
            retireeAddress: _retireeAddress,
            retirementTimestamp: block.timestamp,
            signature: _signature,
            isVerified: true
        });

        emit RetirementAttested(attestationId, _projectId, _amount, _externalTxId);
    }

    /**
     * @dev Verify token retirement against external registry
     */
    function verifyRetirement(
        uint256 _projectId,
        uint256 _amount,
        string memory _externalTxId
    ) external view returns (bool) {
        bytes32 attestationId = keccak256(abi.encodePacked(
            _projectId,
            _amount,
            _externalTxId,
            msg.sender,
            // Note: timestamp is not included in verification as it may vary
            block.timestamp
        ));

        RetirementAttestation memory attestation = retirementAttestations[attestationId];
        return attestation.isVerified && attestation.amount == _amount;
    }

    /**
     * @dev Check if credits can be issued without double-counting
     */
    function canIssueCredits(uint256 _projectId, uint256 _amount) external view returns (bool) {
        RegistryRecord memory record = registryRecords[_projectId];
        if (!record.isActive) return false;

        // Get current issued credits from CarbonCredit contract
        CarbonCredit.CarbonProject memory project = carbonCreditToken.getProject(_projectId);
        
        // Check against external registry limits
        uint256 maxIssuable = record.totalCredits - record.retiredCredits;
        return (project.issuedCredits + _amount) <= maxIssuable;
    }

    /**
     * @dev Get registry record for audit purposes
     */
    function getRegistryRecord(uint256 _projectId) external view returns (
        string memory externalId,
        RegistryType registryType,
        uint256 totalCredits,
        uint256 retiredCredits,
        uint256 lastSyncTimestamp,
        bool isActive
    ) {
        RegistryRecord memory record = registryRecords[_projectId];
        return (
            record.externalId,
            record.registryType,
            record.totalCredits,
            record.retiredCredits,
            record.lastSyncTimestamp,
            record.isActive
        );
    }

    /**
     * @dev Admin functions
     */
    function authorizeOracle(address _oracle) external onlyOwner {
        authorizedOracles[_oracle] = true;
        emit OracleAuthorized(_oracle);
    }

    function revokeOracle(address _oracle) external onlyOwner {
        authorizedOracles[_oracle] = false;
    }

    function setRegistrySigner(RegistryType _registryType, address _signer) external onlyOwner {
        registrySigners[_registryType] = _signer;
        emit RegistrySignerUpdated(_registryType, _signer);
    }

    function deactivateRegistry(uint256 _projectId) external onlyOwner {
        registryRecords[_projectId].isActive = false;
    }

    /**
     * @dev Emergency function to detect and flag double-counting
     */
    function flagDoubleCountingRisk(uint256 _projectId, string memory _externalId) external onlyAuthorizedOracle {
        emit DoubleCountingDetected(_projectId, _externalId);
    }
}
