# Deployment Guide - Blockchain Hospital Management System

## Prerequisites

### 1. Install Node.js and npm
- Download from: https://nodejs.org/
- Verify installation: `node --version` and `npm --version`

### 2. Install Python 3.8+
- Download from: https://www.python.org/downloads/
- Verify installation: `python --version`

### 3. Install Ganache
- Download from: https://trufflesuite.com/ganache/
- Install and start Ganache
- Note the RPC URL (default: http://127.0.0.1:7545)

### 4. Install MetaMask
- Add to browser: https://metamask.io/download/
- Create or import wallet

### 5. Install IPFS
- Download from: https://docs.ipfs.io/install/
- Start IPFS daemon: `ipfs daemon`

## Step-by-Step Deployment

### Step 1: Install Node.js Dependencies

```bash
cd "c:/Users/SAI PRUDHVI/Downloads/blockchain based hosp mgmt system"
npm install
```

### Step 2: Install Python Dependencies

```bash
cd ai-model
pip install -r requirements.txt
cd ..
```

### Step 3: Deploy Smart Contract

#### Option A: Using Remix (Recommended for beginners)

1. Open https://remix.ethereum.org/
2. Create new file named `HospitalManagement.sol`
3. Copy contents from `contracts/HospitalManagement.sol`
4. Go to "Solidity Compiler" tab
5. Select compiler version 0.8.0 or higher
6. Click "Compile HospitalManagement.sol"
7. Go to "Deploy & Run Transactions" tab
8. Select "Injected Provider - MetaMask" from Environment dropdown
9. Make sure MetaMask is connected to Ganache (Custom RPC)
10. Click "Deploy"
11. Copy the deployed contract address

#### Option B: Using Truffle

1. Install Truffle: `npm install -g truffle`
2. Initialize Truffle in project directory
3. Configure truffle-config.js for Ganache
4. Run: `truffle compile`
5. Run: `truffle migrate`

### Step 4: Configure MetaMask

1. Open MetaMask
2. Click on network dropdown
3. Select "Add Network" or "Custom RPC"
4. Enter:
   - Network Name: Ganache Local
   - RPC URL: http://127.0.0.1:7545
   - Chain ID: 1337 (or 5777)
   - Currency Symbol: ETH
5. Save and switch to this network
6. Import account from Ganache:
   - Click on account icon
   - Select "Import Account"
   - Paste private key from Ganache

### Step 5: Update Contract Address in Frontend

1. Open `frontend/app.js`
2. Find line: `const CONTRACT_ADDRESS = 'YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE';`
3. Replace with your actual contract address from Step 3
4. Save file

### Step 6: Train AI Model

```bash
cd ai-model
python train_model.py
```

This will:
- Load the dataset
- Train multiple ML models
- Save the best performing model
- Generate performance metrics
- Save results to `training_results.json`

Expected output:
```
============================================================
TRAINING SUMMARY
============================================================

Best Model: Random Forest

Model Performance Comparison:
------------------------------------------------------------
Model                     Accuracy     Precision    Recall       F1-Score    
------------------------------------------------------------
Random Forest             0.9500       0.9500       0.9500       0.9500      
Decision Tree             0.9000       0.9000       0.9000       0.9000      
Logistic Regression      0.8500       0.8500       0.8500       0.8500      
------------------------------------------------------------
```

### Step 7: Start IPFS Daemon

Open a new terminal and run:

```bash
ipfs daemon
```

Keep this terminal open while using the application.

### Step 8: Start the Backend Server

```bash
cd "c:/Users/SAI PRUDHVI/Downloads/blockchain based hosp mgmt system"
npm start
```

Server will start on http://localhost:3000

### Step 9: Access the Application

Open browser and navigate to:
```
http://localhost:3000/index.html
```

## Testing the Complete Workflow

### Demo 1: Connect MetaMask
1. Click "Connect MetaMask" button
2. Approve the connection in MetaMask
3. Verify wallet address is displayed

### Demo 2: Register Patient
1. Go to "Patient Management" tab
2. Fill in patient details:
   - Patient ID: P001
   - Name: John Doe
   - Disease: Diabetes
   - Doctor: Dr. Smith
   - Admission Date: 2026-01-15
3. Click "Register Patient"
4. Approve transaction in MetaMask
5. View transaction status

### Demo 3: Search Patient
1. Enter Patient ID: P001
2. Click "Get Patient"
3. View patient details from blockchain

### Demo 4: Update Patient
1. Enter Patient ID: P001
2. Update Disease and Doctor
3. Click "Update Patient"
4. Approve transaction in MetaMask

### Demo 5: Upload Medical Document
1. Go to "Medical Documents" tab
2. Enter Patient ID: P001
3. Enter Document ID: DOC001
4. Select Document Type
5. Choose a file (PDF, JPG, PNG)
6. Click "Upload to IPFS"
7. View IPFS CID
8. Verify CID is stored on blockchain

### Demo 6: Analyze Insurance Claim
1. Go to "Insurance Claims" tab
2. Fill in claim details:
   - Claim ID: C001
   - Patient ID: P001
   - Procedure: Surgery
   - Claim Amount: 50000
   - Claim Date: 2026-01-20
   - Previous Claims: 1
   - Days Since Last Claim: 30
3. Click "Analyze Claim"
4. View AI analysis result

### Demo 7: Batch Analysis
1. Prepare CSV file with multiple claims
2. Click "Choose File" under Batch Analysis
3. Select CSV file
4. Click "Analyze Batch"
5. View batch results

## Troubleshooting

### MetaMask Connection Issues
- Ensure MetaMask is unlocked
- Check if connected to correct network (Ganache)
- Verify RPC URL matches Ganache settings

### Contract Deployment Issues
- Ensure Ganache is running
- Check if account has enough ETH
- Verify Solidity compiler version

### IPFS Upload Issues
- Ensure IPFS daemon is running
- Check if IPFS API is accessible at http://127.0.0.1:5001
- Verify file size is within limits

### AI Model Issues
- Ensure Python dependencies are installed
- Check if model files exist after training
- Verify dataset path is correct

### Server Issues
- Check if port 3000 is already in use
- Verify Node.js dependencies are installed
- Check console for error messages

## Performance Metrics

After training the AI model, you can view detailed metrics in `ai-model/training_results.json`:

- Accuracy
- Precision
- Recall
- F1-Score
- Confusion Matrix
- Feature Importance
- Cross-validation scores

## Security Considerations

1. **Never commit private keys** to version control
2. **Use environment variables** for sensitive configuration
3. **Deploy to testnet** before mainnet
4. **Audit smart contracts** before production deployment
5. **Implement rate limiting** on API endpoints
6. **Validate all user inputs** on both client and server side
7. **Use HTTPS** in production
8. **Implement proper authentication** beyond just wallet address

## Next Steps

1. **Add more features**:
   - Patient discharge management
   - Billing integration
   - Doctor scheduling
   - Pharmacy management

2. **Improve AI model**:
   - Collect more real-world data
   - Implement deep learning models
   - Add explainable AI features
   - Real-time fraud detection

3. **Enhance security**:
   - Multi-signature wallets
   - Role-based access control
   - Audit logging
   - Encryption of sensitive data

4. **Production deployment**:
   - Deploy to Ethereum testnet (Goerli/Sepolia)
   - Use Infura for blockchain connection
   - Use Pinata or Infura IPFS for document storage
   - Deploy backend to cloud (AWS/GCP/Azure)
