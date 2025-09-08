// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract CarbonCredit is ERC20, Ownable, Pausable {
    // Carbon credit metadata
    struct CarbonProject {
        string projectId;
        string name;
        string location;
        string verificationStandard; // VCS, Gold Standard, etc.
        string projectType; // renewable energy, forestry, etc.
        uint256 totalCredits;
        uint256 issuedCredits;
        bool isVerified;
        uint256 vintageYear;
        string ipfsHash; // IPFS hash for detailed project data
    }

    // Token metadata
    mapping(uint256 => CarbonProject) public projects;
    mapping(uint256 => uint256) public tokenProject; // token ID to project ID
    mapping(address => uint256[]) public userCredits;
    
    uint256 public nextProjectId = 1;
    uint256 public totalProjectCredits;
    
    // Events
    event ProjectRegistered(uint256 indexed projectId, string name, uint256 totalCredits);
    event CreditsIssued(uint256 indexed projectId, address indexed to, uint256 amount);
    event CreditsRetired(address indexed by, uint256 amount, string reason);
    event ProjectVerified(uint256 indexed projectId, bool verified);

    constructor(
        string memory name,
        string memory symbol,
        address initialOwner
    ) ERC20(name, symbol) Ownable(initialOwner) {
        // 18 decimals allows for fractional carbon credits
        // 1 token = 0.000000000000000001 tons CO2
        // 1e18 tokens = 1 ton CO2
    }

    /**
     * @dev Register a new carbon offset project
     */
    function registerProject(
        string memory _projectId,
        string memory _name,
        string memory _location,
        string memory _verificationStandard,
        string memory _projectType,
        uint256 _totalCredits, // in tons CO2 (will be multiplied by 1e18)
        uint256 _vintageYear,
        string memory _ipfsHash
    ) external onlyOwner returns (uint256) {
        uint256 projectId = nextProjectId++;
        
        projects[projectId] = CarbonProject({
            projectId: _projectId,
            name: _name,
            location: _location,
            verificationStandard: _verificationStandard,
            projectType: _projectType,
            totalCredits: _totalCredits * 1e18, // Convert to wei-like units
            issuedCredits: 0,
            isVerified: false,
            vintageYear: _vintageYear,
            ipfsHash: _ipfsHash
        });

        totalProjectCredits += _totalCredits * 1e18;
        
        emit ProjectRegistered(projectId, _name, _totalCredits * 1e18);
        return projectId;
    }

    /**
     * @dev Verify a carbon project
     */
    function verifyProject(uint256 _projectId, bool _verified) external onlyOwner {
        require(_projectId < nextProjectId, "Project does not exist");
        projects[_projectId].isVerified = _verified;
        emit ProjectVerified(_projectId, _verified);
    }

    /**
     * @dev Issue carbon credits for a verified project
     */
    function issueCredits(
        uint256 _projectId,
        address _to,
        uint256 _amount // in wei-like units (1e18 = 1 ton CO2)
    ) external onlyOwner whenNotPaused {
        require(_projectId < nextProjectId, "Project does not exist");
        require(projects[_projectId].isVerified, "Project not verified");
        require(
            projects[_projectId].issuedCredits + _amount <= projects[_projectId].totalCredits,
            "Exceeds project total credits"
        );

        projects[_projectId].issuedCredits += _amount;
        _mint(_to, _amount);
        
        emit CreditsIssued(_projectId, _to, _amount);
    }

    /**
     * @dev Retire carbon credits (burn for offsetting)
     */
    function retireCredits(uint256 _amount, string memory _reason) external {
        require(balanceOf(msg.sender) >= _amount, "Insufficient credits");
        _burn(msg.sender, _amount);
        emit CreditsRetired(msg.sender, _amount, _reason);
    }

    /**
     * @dev Get project details
     */
    function getProject(uint256 _projectId) external view returns (CarbonProject memory) {
        require(_projectId < nextProjectId, "Project does not exist");
        return projects[_projectId];
    }

    /**
     * @dev Get project availability (remaining credits)
     */
    function getProjectAvailability(uint256 _projectId) external view returns (uint256) {
        require(_projectId < nextProjectId, "Project does not exist");
        return projects[_projectId].totalCredits - projects[_projectId].issuedCredits;
    }

    /**
     * @dev Emergency pause
     */
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Hook to prevent transfers when paused
     */
    function _update(address from, address to, uint256 value) internal override whenNotPaused {
        super._update(from, to, value);
    }

    /**
     * @dev Get token details in human readable format
     */
    function getCreditsInTons(address _account) external view returns (uint256) {
        return balanceOf(_account) / 1e18;
    }

    function getCreditsInKg(address _account) external view returns (uint256) {
        return balanceOf(_account) / 1e15;
    }
}

