const CONTRACT_ADDRESS =
  "0xAe698389F28397138a8d51845dbF8BF26681c6BB";
const API_BASE_URL = window.location.origin;

/*
 * ABI matching YOUR HospitalManagement.sol contract
 */
const ABI = [
  // Admin / authorization
  "function admin() view returns (address)",
  "function authorizedHospitals(address) view returns (bool)",
  "function authorizedInsurance(address) view returns (bool)",

  "function authorizeHospital(address _hospital)",
  "function revokeHospital(address _hospital)",

  "function authorizeInsurance(address _insurance)",
  "function revokeInsurance(address _insurance)",

  // Patient
  "function registerPatient(string _patientId,string _name,string _disease,string _doctor,string _admissionDate)",

  "function getPatient(string _patientId) view returns (string,string,string,string,string,string)",

  "function updatePatient(string _patientId,string _disease,string _doctor)",

  "function addDocumentCID(string _patientId,string _ipfsCID)",

  "function checkPatientExists(string _patientId) view returns (bool)",

  "function getTotalPatients() view returns (uint256)",

  // Documents
  "function addDocument(string _docId,string _patientId,string _ipfsCID,string _docType)",

  "function getDocument(string _docId) view returns (string,string,string,string,uint256)",
  "function getPatientDocumentIds(string _patientId) view returns (string[])",
  "function submitClaimReference(string _claimId,string _patientId,bytes32 _claimHash)",
  "function getClaimReference(string _claimId) view returns (string,string,bytes32,uint256)",
  "function checkClaimExists(string _claimId) view returns (bool)",

  "function getTotalDocuments() view returns (uint256)",

  // Admin
  "function transferAdmin(address newAdmin)"
];

let provider;
let signer;
let contract;

const $ = (id) => document.getElementById(id);

function setStatus(message) {
  $("status").textContent = message;
}

/* =========================
   CONNECT METAMASK
========================= */

async function connectWallet() {
  try {
    if (!window.ethereum) {
      alert("Please install MetaMask.");
      return;
    }

    provider = new ethers.BrowserProvider(window.ethereum);

    await provider.send("eth_requestAccounts", []);

    signer = await provider.getSigner();

    const address = await signer.getAddress();

    const code = await provider.getCode(CONTRACT_ADDRESS);
    if (code === "0x") {
      contract = null;
      $("wallet").textContent = `Connected: ${address}`;
      $("role").textContent = "Role: Wrong network";
      setStatus("No contract found at this address on the current MetaMask network. Switch MetaMask to Sepolia (Chain ID 11155111).");
      return;
    }

    contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      ABI,
      signer
    );

    $("wallet").textContent =
      `Connected: ${address}`;

    await checkAuthorization(address);

    setStatus("MetaMask connected successfully.");

  } catch (error) {
    console.error(error);

    setStatus(
      `Connection failed: ${
        error.shortMessage || error.message
      }`
    );
  }
}


/* =========================
   CHECK USER AUTHORIZATION
========================= */

async function checkAuthorization(address) {
  try {
    const hospital =
      await contract.authorizedHospitals(address);

    const insurance =
      await contract.authorizedInsurance(address);

    const admin =
      await contract.admin();

    let role = "No authorization";

    if (
      address.toLowerCase() ===
      admin.toLowerCase()
    ) {
      role = "Admin / Hospital / Insurance";
    } else if (hospital) {
      role = "Hospital";
    } else if (insurance) {
      role = "Insurance";
    }

    $("role").textContent =
      `Role: ${role}`;

  } catch (error) {
    console.error(error);
  }
}


/* =========================
   REGISTER PATIENT
========================= */

async function registerPatient() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const patientId =
      $("patientId").value.trim();

    const name =
      $("patientName").value.trim();

    const disease =
      $("disease").value.trim();

    const doctor =
      $("doctor").value.trim();

    const admissionDate =
      $("admissionDate").value;

    if (
      !patientId ||
      !name ||
      !disease ||
      !doctor ||
      !admissionDate
    ) {
      alert("Please fill all patient fields.");
      return;
    }

    setStatus(
      "Sending patient registration transaction..."
    );

    const tx =
      await contract.registerPatient(
        patientId,
        name,
        disease,
        doctor,
        admissionDate
      );

    setStatus(
      `Transaction submitted: ${tx.hash}` 
    );

    await tx.wait();

    setStatus(
      `Patient ${patientId} registered successfully.` 
    );

  } catch (error) {

    console.error(error);

    setStatus(
      `Registration failed: ${
        error.shortMessage || error.message
      }`
    );
  }
}


/* =========================
   GET PATIENT
========================= */

async function getPatient() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const patientId =
      $("searchId").value.trim();

    if (!patientId) {
      alert("Enter Patient ID.");
      return;
    }

    setStatus(
      "Reading patient information..."
    );

    const patient =
      await contract.getPatient(patientId);

    const result = {

      patientId: patient[0],

      name: patient[1],

      disease: patient[2],

      doctor: patient[3],

      admissionDate: patient[4],

      ipfsCID: patient[5]
    };

    $("patientResult").textContent =
      JSON.stringify(result, null, 2);

    setStatus(
      "Patient information retrieved."
    );

  } catch (error) {

    console.error(error);

    $("patientResult").textContent =
      `Error: ${
        error.shortMessage || error.message
      }`;

    setStatus("Patient retrieval failed.");
  }
}


/* =========================
   CHECK PATIENT EXISTS
========================= */

async function checkPatient() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const patientId =
      $("searchId").value.trim();

    const exists =
      await contract.checkPatientExists(
        patientId
      );

    $("patientResult").textContent =
      exists
        ? `Patient ${patientId} exists on blockchain.` 
        : `Patient ${patientId} does not exist.`;

  } catch (error) {

    $("patientResult").textContent =
      `Error: ${
        error.shortMessage || error.message
      }`;
  }
}


/* =========================
   UPDATE PATIENT
========================= */

async function updatePatient() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const patientId =
      $("updatePatientId").value.trim();

    const disease =
      $("updateDisease").value.trim();

    const doctor =
      $("updateDoctor").value.trim();

    if (!patientId || !disease || !doctor) {
      alert(
        "Enter Patient ID, Disease and Doctor."
      );
      return;
    }

    setStatus(
      "Sending patient update transaction..."
    );

    /*
     * IMPORTANT:
     * Your Solidity contract only updates:
     * disease + doctor
     *
     * It does NOT update the patient's name.
     */

    const tx =
      await contract.updatePatient(
        patientId,
        disease,
        doctor
      );

    setStatus(
      `Update transaction submitted: ${tx.hash}`
    );

    await tx.wait();

    setStatus(
      `Patient ${patientId} updated successfully.`
    );

  } catch (error) {

    console.error(error);

    setStatus(
      `Update failed: ${
        error.shortMessage || error.message
      }`
    );
  }
}


/* =========================
   GET TOTAL PATIENTS
========================= */

async function getTotalPatients() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const count =
      await contract.getTotalPatients();

    $("totalPatients").textContent =
      count.toString();

  } catch (error) {

    console.error(error);

  }
}


/* =========================
   GET TOTAL DOCUMENTS
========================= */

async function getTotalDocuments() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const count =
      await contract.getTotalDocuments();

    $("totalDocuments").textContent =
      count.toString();

  } catch (error) {

    console.error(error);

  }
}


/* =========================
   ADD IPFS CID
========================= */

async function addDocumentCID() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const patientId =
      $("cidPatientId").value.trim();

    const cid =
      $("manualCID").value.trim();

    if (!patientId || !cid) {
      alert(
        "Enter Patient ID and IPFS CID."
      );
      return;
    }

    setStatus(
      "Linking IPFS CID with patient record..."
    );

    const tx =
      await contract.addDocumentCID(
        patientId,
        cid
      );

    await tx.wait();

    $("cidResult").textContent =
      `CID linked successfully:\n${cid}`;

    setStatus(
      "IPFS CID stored on blockchain."
    );

  } catch (error) {

    console.error(error);

    setStatus(
      `CID update failed: ${
        error.shortMessage || error.message
      }`
    );
  }
}


/* =========================
   ADD DOCUMENT
========================= */

async function addDocument() {

  try {

    if (!contract) {
      alert("Connect MetaMask first.");
      return;
    }

    const docId =
      $("docId").value.trim();

    const patientId =
      $("documentPatientId").value.trim();

    const cid =
      $("manualCID").value.trim();

    const docType =
      $("docType").value.trim();

    if (
      !docId ||
      !patientId ||
      !cid ||
      !docType
    ) {
      alert(
        "Fill all document fields."
      );
      return;
    }

    setStatus(
      "Adding document record..."
    );

    const tx =
      await contract.addDocument(
        docId,
        patientId,
        cid,
        docType
      );

    await tx.wait();

    setStatus(
      `Document ${docId} added successfully.` 
    );

  } catch (error) {

    console.error(error);

    setStatus(
      `Document addition failed: ${
        error.shortMessage || error.message
      }`
    );
  }
}

async function uploadMedicalDocument(event) {
  event.preventDefault();
  try {
    if (!contract) throw new Error("Connect MetaMask first.");
    const patientId = $("docPatientId").value.trim();
    const docId = $("docId").value.trim();
    const docType = $("docType").value;
    const file = $("medicalFile").files[0];
    if (!patientId || !docId || !docType || !file) throw new Error("Fill all document fields and choose a file.");
    if (!(await contract.checkPatientExists(patientId))) throw new Error(`Patient ${patientId} does not exist.`);
    $("ipfsResult").textContent = "Uploading file to local IPFS node...";
    const form = new FormData(); form.append("file", file);
    const response = await fetch(`${API_BASE_URL}/upload-ipfs`, { method: "POST", body: form });
    const uploaded = await response.json();
    if (!response.ok || !uploaded.success) throw new Error(uploaded.error || "IPFS upload failed.");
    $("ipfsResult").textContent = `Uploaded ${uploaded.name} (${uploaded.size} bytes). CID: ${uploaded.cid}\nAdding document record to blockchain...`;
    const tx = await contract.addDocument(docId, patientId, uploaded.cid, docType);
    await tx.wait();
    $("ipfsResult").innerHTML = `Stored on blockchain. CID: ${escapeHtml(uploaded.cid)} · <a href="${ipfsUrl(uploaded.cid)}" target="_blank" rel="noopener noreferrer">View Document</a>`;
    $("historyPatientId").value = patientId;
    await loadDocumentHistory(patientId);
    setStatus(`Document ${docId} uploaded and recorded.`);
  } catch (error) { console.error(error); $("ipfsResult").textContent = `Upload failed: ${error.shortMessage || error.message}`; }
}

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function ipfsUrl(cid) { return `https://gateway.pinata.cloud/ipfs/${encodeURIComponent(cid)}`; }

async function loadDocumentHistory(patientId) {
  if (!contract) throw new Error("Connect MetaMask first.");
  if (!(await contract.checkPatientExists(patientId))) throw new Error(`Patient ${patientId} does not exist.`);
  const ids = await contract.getPatientDocumentIds(patientId);
  const history = $("documentHistory");
  if (!ids.length) { history.textContent = "No documents recorded."; return; }
  const records = await Promise.all(ids.map((id) => contract.getDocument(id)));
  history.innerHTML = "";
  records.forEach((doc) => {
    const row = document.createElement("p");
    const link = document.createElement("a"); link.href = ipfsUrl(doc[2]); link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "View Document";
    row.textContent = `${doc[3]} · ${doc[0]} · ${new Date(Number(doc[4]) * 1000).toLocaleString()} · `;
    row.appendChild(link); history.appendChild(row);
  });
}

async function analyzeClaim(event) {
  event.preventDefault();
  try {
    if (!contract || !signer) throw new Error("Connect MetaMask first.");
    const address = await signer.getAddress();
    if (!(await contract.authorizedInsurance(address))) throw new Error("This wallet is not authorized for insurance claims.");
    const claimId = $("claimId").value.trim(), patientId = $("claimPatientId").value.trim();
    const procedure = $("procedure").value.trim(), claimAmount = Number($("claimAmount").value);
    const claimDate = $("claimDate").value, previousClaims = Number($("previousClaims").value);
    const daysSinceLastClaim = Number($("daysSinceLastClaim").value);
    if (!claimId || !patientId || !procedure || !claimDate || !Number.isFinite(claimAmount) || claimAmount <= 0) throw new Error("Enter valid claim details.");
    if (!(await contract.checkPatientExists(patientId))) throw new Error(`Patient ${patientId} does not exist on-chain.`);
    const patient = await contract.getPatient(patientId);
    const ids = await contract.getPatientDocumentIds(patientId);
    const docs = await Promise.all(ids.map((id) => contract.getDocument(id)));
    const haystack = `${patient[2]} ${patient[5]} ${docs.map((d) => d[3]).join(" ")}`.toLowerCase();
    const terms = procedure.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 3);
    const recordMatch = terms.some((term) => haystack.includes(term));
    const resultBox = $("aiResult"); resultBox.textContent = "Checking records and analyzing claim...";
    const payload = { claim_id: claimId, patient_id: patientId, procedure, claim_amount: claimAmount, claim_date: claimDate,
      previous_claims: previousClaims, days_since_last_claim: daysSinceLastClaim,
      procedure_frequency: 1, duplicate_claim: 0 };
    const response = await fetch(`${API_BASE_URL}/analyze-claim`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const analysis = await response.json();
    if (!response.ok || analysis.success === false) throw new Error(analysis.error || "Claim model analysis failed.");
    const reviewReasons = [];
    if (!docs.length) reviewReasons.push("No supporting medical documents are recorded.");
    if (!recordMatch) reviewReasons.push("Procedure wording was not found in the diagnosis or document types; manual review is needed.");
    resultBox.textContent = JSON.stringify({ patient: { patientId: patient[0], disease: patient[2], doctor: patient[3] },
      documents: docs.map((d) => ({ type: d[3], cid: d[2] })), analysis,
      recordConsistency: reviewReasons.length ? "REVIEW REQUIRED" : "Potentially consistent",
      reviewReasons, notice: "Risk and consistency indicators support review; they do not establish fraud or determine coverage." }, null, 2);
    const canonical = JSON.stringify({ ...payload, patientId: patient[0], disease: patient[2], documentCids: docs.map((d) => d[2]), prediction: analysis.prediction_label || analysis.prediction });
    const claimHash = ethers.keccak256(ethers.toUtf8Bytes(canonical));
    setStatus("Analysis complete. Submit the on-chain claim reference in MetaMask...");
    const tx = await contract.submitClaimReference(claimId, patientId, claimHash);
    await tx.wait();
    setStatus(`Claim reference ${claimId} recorded. Transaction: ${tx.hash}`);
  } catch (error) { console.error(error); $("aiResult").textContent = `Claim analysis failed: ${error.shortMessage || error.message}`; setStatus("Claim analysis or recording failed."); }
}


/* =========================
   CONNECT BUTTON
========================= */

$("connectBtn")
  .addEventListener(
    "click",
    connectWallet
  );


/* =========================
   PATIENT BUTTONS
========================= */

$("registerBtn")
  .addEventListener(
    "click",
    registerPatient
  );

$("updateBtn")
  .addEventListener(
    "click",
    updatePatient
  );

$("getBtn")
  .addEventListener(
    "click",
    getPatient
  );


/* =========================
   OPTIONAL BUTTONS
========================= */

if ($("checkPatientBtn")) {

  $("checkPatientBtn")
    .addEventListener(
      "click",
      checkPatient
    );

}

if ($("addCIDBtn")) {

  $("addCIDBtn")
    .addEventListener(
      "click",
      addDocumentCID
    );

}

if ($("addDocumentBtn")) {

  $("addDocumentBtn")
    .addEventListener(
      "click",
      addDocument
    );
}

if ($("totalPatientsBtn")) {

  $("totalPatientsBtn")
    .addEventListener(
      "click",
      getTotalPatients
    );

}

if ($("totalDocumentsBtn")) {

  $("totalDocumentsBtn")
    .addEventListener(
      "click",
      getTotalDocuments
    );
}

$("uploadDocumentForm")?.addEventListener("submit", uploadMedicalDocument);
$("getHistory")?.addEventListener("click", async () => {
  try { await loadDocumentHistory($("historyPatientId").value.trim()); }
  catch (error) { $("documentHistory").textContent = error.shortMessage || error.message; }
});
$("claimAnalysisForm")?.addEventListener("submit", analyzeClaim);

// Switch between the patient, document, and insurance panels.
document.querySelectorAll(".tab-btn[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.tab;
    const targetPanel = $(targetId);
    if (!targetPanel) return;

    document.querySelectorAll(".tab-btn").forEach((tab) => {
      tab.classList.toggle("active", tab === button);
      tab.setAttribute("aria-selected", tab === button ? "true" : "false");
    });

    document.querySelectorAll(".tab-content").forEach((panel) => {
      panel.classList.toggle("active", panel === targetPanel);
      panel.hidden = panel !== targetPanel;
    });
  });
});

// Keep the initial HTML state in sync with the panels' hidden properties.
document.querySelectorAll(".tab-content").forEach((panel) => {
  panel.hidden = !panel.classList.contains("active");
});
