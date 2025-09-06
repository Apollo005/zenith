// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract ESGRegistry is Ownable, AccessControl {
    // Role definitions
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR_ROLE");

    // ESG Framework standards
    enum ESGStandard {
        VCS, // Verified Carbon Standard
        GOLD_STANDARD,
        CDM, // Clean Development Mechanism
        CALIFORNIA_COMPLIANCE,
        VOLUNTARY_CARBON_STANDARD,
        CLIMATE_ACTION_RESERVE
    }

    enum ProjectStatus {
        SUBMITTED,
        UNDER_REVIEW,
        VERIFIED,
        REJECTED,
        SUSPENDED,
        RETIRED
    }

    // Company ESG Profile
    struct ESGProfile {
        string companyName;
        string registrationNumber;
        string industry;
        uint256 establishedYear;
        string countryCode;
        uint256 employeeCount;
        uint256 annualRevenue; // in USD
        string esgGoals;
        uint256 targetEmissions; // Target reduction in tons CO2
        uint256 baselineEmissions; // Baseline emissions in tons CO2
        bool isVerified;
        uint256 lastAuditDate;
        string ipfsDocumentHash;
    }

    // Carbon Project Registration
    struct CarbonProject {
        uint256 projectId;
        string projectName;
        string location;
        string methodology;
        ESGStandard standard;
        ProjectStatus status;
        address projectDeveloper;
        uint256 estimatedCredits; // Estimated tons CO2
        uint256 verifiedCredits; // Verified tons CO2
        uint256 vintageYear;
        uint256 registrationDate;
        uint256 verificationDate;
        string ipfsDocumentHash;
        address[] verifiers;
        string[] auditTrail;
    }

    // ESG Metrics and Scoring
    struct ESGMetrics {
        uint256 environmentalScore; // 0-100
        uint256 socialScore; // 0-100
        uint256 governanceScore; // 0-100
        uint256 overallScore; // 0-100
        uint256 carbonFootprint; // tons CO2
        uint256 renewableEnergyUsage; // percentage
        uint256 wasteReduction; // percentage
        uint256 waterUsageEfficiency; // percentage
        uint256 employeeSatisfactionScore; // 0-100
        uint256 diversityIndex; // 0-100
        bool hasESGPolicy;
        uint256 lastUpdated;
    }

    // Audit and Verification Records
    struct AuditRecord {
        uint256 auditId;
        address auditor;
        uint256 projectId;
        address company;
        string auditType; // "verification", "monitoring", "compliance"
        string findings;
        bool passed;
        uint256 auditDate;
        string ipfsReportHash;
    }

    // Storage mappings
    mapping(address => ESGProfile) public companyProfiles;
    mapping(uint256 => CarbonProject) public carbonProjects;
    mapping(address => ESGMetrics) public companyESGMetrics;
    mapping(uint256 => AuditRecord) public auditRecords;
    mapping(address => uint256[]) public companyProjects;
    mapping(address => uint256[]) public companyAudits;
    mapping(uint256 => bool) public verifiedProjects;
    
    uint256 public nextProjectId = 1;
    uint256 public nextAuditId = 1;
    uint256 public totalRegisteredCompanies;
    uint256 public totalVerifiedProjects;

    // Events
    event CompanyRegistered(address indexed company, string companyName);
    event ProjectSubmitted(uint256 indexed projectId, address indexed developer, string projectName);
    event ProjectVerified(uint256 indexed projectId, address indexed verifier, uint256 verifiedCredits);
    event ESGMetricsUpdated(address indexed company, uint256 overallScore);
    event AuditCompleted(uint256 indexed auditId, uint256 indexed projectId, bool passed);
    event VerifierAdded(address indexed verifier);
    event ProjectStatusChanged(uint256 indexed projectId, ProjectStatus newStatus);

    constructor(address _owner) Ownable(_owner) {
        _grantRole(DEFAULT_ADMIN_ROLE, _owner);
        _grantRole(VERIFIER_ROLE, _owner);
        _grantRole(AUDITOR_ROLE, _owner);
    }

    /**
     * @dev Register a company ESG profile
     */
    function registerCompany(
        string memory _companyName,
        string memory _registrationNumber,
        string memory _industry,
        uint256 _establishedYear,
        string memory _countryCode,
        uint256 _employeeCount,
        uint256 _annualRevenue,
        string memory _esgGoals,
        uint256 _targetEmissions,
        uint256 _baselineEmissions,
        string memory _ipfsDocumentHash
    ) external {
        require(bytes(companyProfiles[msg.sender].companyName).length == 0, "Company already registered");
        
        companyProfiles[msg.sender] = ESGProfile({
            companyName: _companyName,
            registrationNumber: _registrationNumber,
            industry: _industry,
            establishedYear: _establishedYear,
            countryCode: _countryCode,
            employeeCount: _employeeCount,
            annualRevenue: _annualRevenue,
            esgGoals: _esgGoals,
            targetEmissions: _targetEmissions,
            baselineEmissions: _baselineEmissions,
            isVerified: false,
            lastAuditDate: 0,
            ipfsDocumentHash: _ipfsDocumentHash
        });

        totalRegisteredCompanies++;
        emit CompanyRegistered(msg.sender, _companyName);
    }

    /**
     * @dev Submit a carbon offset project for verification
     */
    function submitProject(
        string memory _projectName,
        string memory _location,
        string memory _methodology,
        ESGStandard _standard,
        uint256 _estimatedCredits,
        uint256 _vintageYear,
        string memory _ipfsDocumentHash
    ) external returns (uint256) {
        require(bytes(companyProfiles[msg.sender].companyName).length > 0, "Company not registered");
        
        uint256 projectId = nextProjectId++;
        
        carbonProjects[projectId] = CarbonProject({
            projectId: projectId,
            projectName: _projectName,
            location: _location,
            methodology: _methodology,
            standard: _standard,
            status: ProjectStatus.SUBMITTED,
            projectDeveloper: msg.sender,
            estimatedCredits: _estimatedCredits,
            verifiedCredits: 0,
            vintageYear: _vintageYear,
            registrationDate: block.timestamp,
            verificationDate: 0,
            ipfsDocumentHash: _ipfsDocumentHash,
            verifiers: new address[](0),
            auditTrail: new string[](0)
        });

        companyProjects[msg.sender].push(projectId);
        
        emit ProjectSubmitted(projectId, msg.sender, _projectName);
        return projectId;
    }

    /**
     * @dev Verify a carbon project (only verifiers)
     */
    function verifyProject(
        uint256 _projectId,
        uint256 _verifiedCredits,
        string memory _auditNotes
    ) external onlyRole(VERIFIER_ROLE) {
        require(_projectId < nextProjectId, "Project does not exist");
        
        CarbonProject storage project = carbonProjects[_projectId];
        require(project.status == ProjectStatus.UNDER_REVIEW, "Project not under review");
        
        project.status = ProjectStatus.VERIFIED;
        project.verifiedCredits = _verifiedCredits;
        project.verificationDate = block.timestamp;
        project.verifiers.push(msg.sender);
        project.auditTrail.push(_auditNotes);
        
        verifiedProjects[_projectId] = true;
        totalVerifiedProjects++;
        
        emit ProjectVerified(_projectId, msg.sender, _verifiedCredits);
        emit ProjectStatusChanged(_projectId, ProjectStatus.VERIFIED);
    }

    /**
     * @dev Update project status
     */
    function updateProjectStatus(uint256 _projectId, ProjectStatus _newStatus) 
        external 
        onlyRole(VERIFIER_ROLE) 
    {
        require(_projectId < nextProjectId, "Project does not exist");
        
        carbonProjects[_projectId].status = _newStatus;
        emit ProjectStatusChanged(_projectId, _newStatus);
    }

    /**
     * @dev Update company ESG metrics
     */
    function updateESGMetrics(
        address _company,
        uint256 _environmentalScore,
        uint256 _socialScore,
        uint256 _governanceScore,
        uint256 _carbonFootprint,
        uint256 _renewableEnergyUsage,
        uint256 _wasteReduction,
        uint256 _waterUsageEfficiency,
        uint256 _employeeSatisfactionScore,
        uint256 _diversityIndex,
        bool _hasESGPolicy
    ) external onlyRole(AUDITOR_ROLE) {
        require(bytes(companyProfiles[_company].companyName).length > 0, "Company not registered");
        
        // Calculate overall score (weighted average)
        uint256 overallScore = (_environmentalScore * 40 + _socialScore * 30 + _governanceScore * 30) / 100;
        
        companyESGMetrics[_company] = ESGMetrics({
            environmentalScore: _environmentalScore,
            socialScore: _socialScore,
            governanceScore: _governanceScore,
            overallScore: overallScore,
            carbonFootprint: _carbonFootprint,
            renewableEnergyUsage: _renewableEnergyUsage,
            wasteReduction: _wasteReduction,
            waterUsageEfficiency: _waterUsageEfficiency,
            employeeSatisfactionScore: _employeeSatisfactionScore,
            diversityIndex: _diversityIndex,
            hasESGPolicy: _hasESGPolicy,
            lastUpdated: block.timestamp
        });

        emit ESGMetricsUpdated(_company, overallScore);
    }

    /**
     * @dev Create an audit record
     */
    function createAuditRecord(
        uint256 _projectId,
        address _company,
        string memory _auditType,
        string memory _findings,
        bool _passed,
        string memory _ipfsReportHash
    ) external onlyRole(AUDITOR_ROLE) returns (uint256) {
        uint256 auditId = nextAuditId++;
        
        auditRecords[auditId] = AuditRecord({
            auditId: auditId,
            auditor: msg.sender,
            projectId: _projectId,
            company: _company,
            auditType: _auditType,
            findings: _findings,
            passed: _passed,
            auditDate: block.timestamp,
            ipfsReportHash: _ipfsReportHash
        });

        companyAudits[_company].push(auditId);
        
        if (_passed && _projectId > 0) {
            carbonProjects[_projectId].status = ProjectStatus.UNDER_REVIEW;
        }

        emit AuditCompleted(auditId, _projectId, _passed);
        return auditId;
    }

    /**
     * @dev Add a verifier (only admin)
     */
    function addVerifier(address _verifier) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(VERIFIER_ROLE, _verifier);
        emit VerifierAdded(_verifier);
    }

    /**
     * @dev Add an auditor (only admin)
     */
    function addAuditor(address _auditor) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(AUDITOR_ROLE, _auditor);
    }

    /**
     * @dev Get company profile
     */
    function getCompanyProfile(address _company) external view returns (ESGProfile memory) {
        return companyProfiles[_company];
    }

    /**
     * @dev Get project details
     */
    function getProject(uint256 _projectId) external view returns (CarbonProject memory) {
        require(_projectId < nextProjectId, "Project does not exist");
        return carbonProjects[_projectId];
    }

    /**
     * @dev Get company ESG metrics
     */
    function getESGMetrics(address _company) external view returns (ESGMetrics memory) {
        return companyESGMetrics[_company];
    }

    /**
     * @dev Get company's projects
     */
    function getCompanyProjects(address _company) external view returns (uint256[] memory) {
        return companyProjects[_company];
    }

    /**
     * @dev Get audit record
     */
    function getAuditRecord(uint256 _auditId) external view returns (AuditRecord memory) {
        require(_auditId < nextAuditId, "Audit does not exist");
        return auditRecords[_auditId];
    }

    /**
     * @dev Check if project is verified
     */
    function isProjectVerified(uint256 _projectId) external view returns (bool) {
        return verifiedProjects[_projectId];
    }

    /**
     * @dev Get registry statistics
     */
    function getRegistryStats() external view returns (
        uint256 totalCompanies,
        uint256 totalProjects,
        uint256 verifiedProjectsCount,
        uint256 totalAudits
    ) {
        return (
            totalRegisteredCompanies,
            nextProjectId - 1,
            totalVerifiedProjects,
            nextAuditId - 1
        );
    }
}
