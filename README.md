# Blockchain and AI-Based Hospital Patient Management System

A comprehensive hospital management system combining blockchain technology for secure patient records and AI for insurance claim fraud detection.

## Features

### Part A - Blockchain Hospital Management
- MetaMask wallet authentication
- Patient registration and management
- Secure medical document storage using IPFS
- Blockchain-based record keeping with Solidity smart contracts
- Transaction tracking and verification

### Part B - AI Insurance Claim Anomaly Detection
- Duplicate claim detection
- Repeated procedure identification
- Unusual claim frequency analysis
- Claim-record mismatch detection
- Real-time anomaly scoring

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript
- **Blockchain**: Ethereum (Ganache for local development)
- **Smart Contract**: Solidity
- **Blockchain Communication**: Web3.js
- **Wallet**: MetaMask
- **Document Storage**: IPFS
- **AI/ML**: Python (scikit-learn, pandas)
- **Backend**: Node.js (Express)

## Project Structure

```
blockchain-hospital-management/
├── contracts/
│   └── HospitalManagement.sol
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── ai-model/
│   ├── train_model.py
│   ├── predict.py
│   └── claims_dataset.csv
├── server.js
├── package.json
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Python Dependencies

```bash
pip install pandas scikit-learn numpy joblib flask
```

### 3. Setup Ganache

- Download and install Ganache: https://trufflesuite.com/ganache/
- Start Ganache and note the RPC URL (default: http://127.0.0.1:7545)
- Deploy the smart contract using Remix or Truffle

### 4. Setup IPFS

- Install IPFS: https://docs.ipfs.io/install/
- Start IPFS daemon: `ipfs daemon`
- Note the IPFS API endpoint (default: http://127.0.0.1:5001)

### 5. Configure MetaMask

- Add custom network with Ganache RPC URL
- Import accounts from Ganache using private keys

## Usage

### Start the Backend Server

```bash
npm start
```

### Train the AI Model

```bash
cd ai-model
python train_model.py
```

### Access the Application

Open `frontend/index.html` in your browser

## Demo Workflow

1. **Connect MetaMask** - Authenticate with wallet
2. **Register Patient** - Add new patient to blockchain
3. **Upload Documents** - Store medical files on IPFS
4. **Search Patient** - Retrieve patient records
5. **Update Patient** - Modify authorized information
6. **Analyze Claim** - Submit insurance claim for AI analysis
7. **View Results** - Check anomaly detection results

## Smart Contract Functions

- `registerPatient()` - Register new patient
- `getPatient()` - Retrieve patient details
- `updatePatient()` - Update patient information
- `addDocumentCID()` - Link IPFS document to patient

## AI Anomaly Detection Features

- Duplicate claim detection
- Procedure frequency analysis
- Claim amount anomaly detection
- Temporal pattern analysis
- Risk scoring with explanations

## License

MIT
