// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract HospitalManagement {
    
    struct Patient {
        string patientId;
        string name;
        string disease;
        string doctor;
        string admissionDate;
        string ipfsCID;
        bool exists;
    }
    
    struct Document {
        string docId;
        string patientId;
        string ipfsCID;
        string docType;
        uint256 uploadDate;
        bool exists;
    }

    struct ClaimReference {
        string claimId;
        string patientId;
        bytes32 claimHash;
        uint256 submittedAt;
        bool exists;
    }
    
    mapping(string => Patient) public patients;
    mapping(string => Document) public documents;
    mapping(string => string[]) private patientDocumentIds;
    mapping(string => ClaimReference) public claimReferences;
    mapping(address => bool) public authorizedHospitals;
    mapping(address => bool) public authorizedInsurance;
    
    address public admin;
    uint256 public patientCount;
    uint256 public documentCount;
    
    event PatientRegistered(string patientId, string name, address indexed registeredBy);
    event PatientUpdated(string patientId, address indexed updatedBy);
    event DocumentAdded(string docId, string patientId, string ipfsCID, address indexed uploadedBy);
    event ClaimSubmitted(string claimId, string patientId, bytes32 claimHash, address indexed submittedBy);
    event HospitalAuthorized(address hospital, bool authorized);
    event InsuranceAuthorized(address insurance, bool authorized);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyAuthorizedHospital() {
        require(authorizedHospitals[msg.sender], "Not authorized hospital");
        _;
    }
    
    modifier onlyAuthorizedInsurance() {
        require(authorizedInsurance[msg.sender], "Not authorized insurance");
        _;
    }
    
    modifier patientExists(string memory _patientId) {
        require(patients[_patientId].exists, "Patient does not exist");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        authorizedHospitals[msg.sender] = true;
        authorizedInsurance[msg.sender] = true;
    }
    
    // Authorize hospital address
    function authorizeHospital(address _hospital) public onlyAdmin {
        authorizedHospitals[_hospital] = true;
        emit HospitalAuthorized(_hospital, true);
    }
    
    // Revoke hospital authorization
    function revokeHospital(address _hospital) public onlyAdmin {
        authorizedHospitals[_hospital] = false;
        emit HospitalAuthorized(_hospital, false);
    }
    
    // Authorize insurance company address
    function authorizeInsurance(address _insurance) public onlyAdmin {
        authorizedInsurance[_insurance] = true;
        emit InsuranceAuthorized(_insurance, true);
    }
    
    // Revoke insurance authorization
    function revokeInsurance(address _insurance) public onlyAdmin {
        authorizedInsurance[_insurance] = false;
        emit InsuranceAuthorized(_insurance, false);
    }
    
    // Register a new patient
    function registerPatient(
        string memory _patientId,
        string memory _name,
        string memory _disease,
        string memory _doctor,
        string memory _admissionDate
    ) public onlyAuthorizedHospital {
        require(!patients[_patientId].exists, "Patient already exists");
        
        patients[_patientId] = Patient({
            patientId: _patientId,
            name: _name,
            disease: _disease,
            doctor: _doctor,
            admissionDate: _admissionDate,
            ipfsCID: "",
            exists: true
        });
        
        patientCount++;
        emit PatientRegistered(_patientId, _name, msg.sender);
    }
    
    // Get patient details
    function getPatient(string memory _patientId) public view patientExists(_patientId) returns (
        string memory,
        string memory,
        string memory,
        string memory,
        string memory,
        string memory
    ) {
        Patient memory patient = patients[_patientId];
        return (
            patient.patientId,
            patient.name,
            patient.disease,
            patient.doctor,
            patient.admissionDate,
            patient.ipfsCID
        );
    }
    
    // Update patient information (only authorized fields)
    function updatePatient(
        string memory _patientId,
        string memory _disease,
        string memory _doctor
    ) public onlyAuthorizedHospital patientExists(_patientId) {
        patients[_patientId].disease = _disease;
        patients[_patientId].doctor = _doctor;
        emit PatientUpdated(_patientId, msg.sender);
    }
    
    // Add document CID to patient record
    function addDocumentCID(string memory _patientId, string memory _ipfsCID) 
        public 
        onlyAuthorizedHospital 
        patientExists(_patientId) 
    {
        patients[_patientId].ipfsCID = _ipfsCID;
    }
    
    // Add a new document record
    function addDocument(
        string memory _docId,
        string memory _patientId,
        string memory _ipfsCID,
        string memory _docType
    ) public onlyAuthorizedHospital patientExists(_patientId) {
        require(!documents[_docId].exists, "Document already exists");
        
        documents[_docId] = Document({
            docId: _docId,
            patientId: _patientId,
            ipfsCID: _ipfsCID,
            docType: _docType,
            uploadDate: block.timestamp,
            exists: true
        });
        
        documentCount++;
        patientDocumentIds[_patientId].push(_docId);
        emit DocumentAdded(_docId, _patientId, _ipfsCID, msg.sender);
    }

    // Return a patient's document IDs to authorized care and insurance accounts.
    function getPatientDocumentIds(string memory _patientId)
        public view patientExists(_patientId) returns (string[] memory)
    {
        require(
            authorizedHospitals[msg.sender] || authorizedInsurance[msg.sender],
            "Not authorized to view documents"
        );
        return patientDocumentIds[_patientId];
    }

    // Store only a hash and reference on-chain; claim details stay off-chain.
    function submitClaimReference(
        string memory _claimId,
        string memory _patientId,
        bytes32 _claimHash
    ) public onlyAuthorizedInsurance patientExists(_patientId) {
        require(bytes(_claimId).length > 0, "Claim ID required");
        require(!claimReferences[_claimId].exists, "Claim already submitted");
        claimReferences[_claimId] = ClaimReference({
            claimId: _claimId,
            patientId: _patientId,
            claimHash: _claimHash,
            submittedAt: block.timestamp,
            exists: true
        });
        emit ClaimSubmitted(_claimId, _patientId, _claimHash, msg.sender);
    }

    // Retrieve a claim reference for an authorized insurance account.
    function getClaimReference(string memory _claimId)
        public view onlyAuthorizedInsurance returns (
            string memory,
            string memory,
            bytes32,
            uint256
        )
    {
        require(claimReferences[_claimId].exists, "Claim does not exist");
        ClaimReference memory claim = claimReferences[_claimId];
        return (
            claim.claimId,
            claim.patientId,
            claim.claimHash,
            claim.submittedAt
        );
    }

    // Check whether a claim reference has been recorded.
    function checkClaimExists(string memory _claimId) public view returns (bool) {
        return claimReferences[_claimId].exists;
    }
    
    // Get document details
    function getDocument(string memory _docId) public view returns (
        string memory,
        string memory,
        string memory,
        string memory,
        uint256
    ) {
        require(documents[_docId].exists, "Document does not exist");
        Document memory doc = documents[_docId];
        return (
            doc.docId,
            doc.patientId,
            doc.ipfsCID,
            doc.docType,
            doc.uploadDate
        );
    }
    
    // Check if patient exists
    function checkPatientExists(string memory _patientId) public view returns (bool) {
        return patients[_patientId].exists;
    }
    
    // Get total patient count
    function getTotalPatients() public view returns (uint256) {
        return patientCount;
    }
    
    // Get total document count
    function getTotalDocuments() public view returns (uint256) {
        return documentCount;
    }
    
    // Transfer admin rights
    function transferAdmin(address newAdmin) public onlyAdmin {
        require(newAdmin != address(0), "Invalid admin address");
        admin = newAdmin;
    }
}
