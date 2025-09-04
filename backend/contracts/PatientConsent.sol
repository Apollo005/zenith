// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract PatientConsent {
    // Store consent status
    mapping(address => bool) public consentStatus;
    // Track num times data has been accessed
    mapping(address => uint256) public dataUsage;

    // Events to log consent actions
    event ConsentGranted(address indexed patient);
    event ConsentRevoked(address indexed patient);
    event DataAccessed(address indexed patient);

    // grant consent to a patient
    function grantConsent(address patient) public {
        consentStatus[patient] = true;
        emit ConsentGranted(patient);
    }

    // revoke consent from a patient
    function revokeConsent(address patient) public {
        consentStatus[patient] = false;
        emit ConsentRevoked(patient);
    }

    // check the consent status of a patient
    function checkConsent(address patient) public view returns (bool) {
        return consentStatus[patient];
    }

    // access data (only if consent is granted)
    function accessData(address patient) public {
        require(consentStatus[patient], "Patient has not granted consent");
        dataUsage[patient]++;
        emit DataAccessed(patient);
    }

    // get how many times data has been accessed
    function getDataUsage(address patient) public view returns (uint256) {
        return dataUsage[patient];
    }
}