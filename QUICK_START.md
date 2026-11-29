# Quick Start Guide

## What You Need to Do (Summary)

### 1. Install Dependencies

**Node.js:**
```bash
npm install
```

**Python:**
```bash
cd ai-model
pip install -r requirements.txt
cd ..
```

### 2. Setup External Services

**Ganache:**
- Download and start Ganache
- Default RPC: http://127.0.0.1:7545

**IPFS:**
- Install and start: `ipfs daemon`
- Default API: http://127.0.0.1:5001

**MetaMask:**
- Install browser extension
- Add Ganache network (RPC: http://127.0.0.1:7545, Chain ID: 1337)
- Import account from Ganache using private key

### 3. Deploy Smart Contract

**Using Remix (Easiest):**
1. Go to https://remix.ethereum.org/
2. Create file `HospitalManagement.sol`
3. Copy from `contracts/HospitalManagement.sol`
4. Compile (Solidity 0.8.0+)
5. Deploy with MetaMask (Injected Provider)
6. Copy contract address

**Update Frontend:**
- Open `frontend/app.js`
- Replace `YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE` with actual address

### 4. Train AI Model

```bash
cd ai-model
python train_model.py
cd ..
```

### 5. Run Application

**Start IPFS** (separate terminal):
```bash
ipfs daemon
```

**Start Server:**
```bash
npm start
```

**Open Browser:**
```
http://localhost:3000/index.html
```

## Demo Workflow

1. **Connect MetaMask** - Click button, approve connection
2. **Register Patient** - Fill form, submit, approve transaction
3. **Search Patient** - Enter ID, retrieve from blockchain
4. **Update Patient** - Modify details, submit transaction
5. **Upload Document** - Select file, upload to IPFS, store CID on blockchain
6. **Analyze Claim** - Fill claim form, get AI prediction (Normal/Anomaly)

## What Each Component Does

| Component | Purpose |
|-----------|---------|
| **Solidity Contract** | Stores patient data on blockchain with access control |
| **Frontend** | User interface for hospital operations |
| **MetaMask** | Wallet authentication and transaction signing |
| **Ganache** | Local blockchain for testing |
| **IPFS** | Decentralized storage for medical documents |
| **AI Model** | Detects fraudulent insurance claims |
| **Node.js Server** | Backend API for IPFS and AI integration |

## Key Files

- `contracts/HospitalManagement.sol` - Smart contract
- `frontend/index.html` - Main UI
- `frontend/app.js` - Web3 integration
- `server.js` - Backend server
- `ai-model/train_model.py` - AI training
- `ai-model/predict.py` - AI prediction
- `ai-model/claims_dataset.csv` - Training data

## Common Issues

**MetaMask won't connect:**
- Check if Ganache is running
- Verify network settings in MetaMask
- Ensure account is imported from Ganache

**Contract transactions fail:**
- Check if wallet has ETH (Ganache provides 100 ETH per account)
- Verify contract address is correct
- Check if you're authorized (admin by default)

**IPFS upload fails:**
- Ensure IPFS daemon is running
- Check if API is accessible at http://127.0.0.1:5001
- Try restarting IPFS daemon

**AI analysis fails:**
- Ensure model is trained (`python train_model.py`)
- Check if Python dependencies are installed
- Verify model files exist in ai-model directory

## Project Structure

```
blockchain-hospital-management/
├── contracts/
│   └── HospitalManagement.sol      # Smart contract
├── frontend/
│   ├── index.html                   # Main UI
│   ├── styles.css                   # Styling
│   └── app.js                       # Web3 & frontend logic
├── ai-model/
│   ├── train_model.py               # AI training
│   ├── predict.py                   # Single prediction
│   ├── batch_predict.py             # Batch prediction
│   ├── claims_dataset.csv           # Training data
│   └── requirements.txt             # Python dependencies
├── server.js                        # Express server
├── package.json                     # Node dependencies
├── README.md                        # Project documentation
├── DEPLOYMENT_GUIDE.md              # Detailed deployment guide
└── QUICK_START.md                   # This file
```

## Next Steps After Setup

1. Test all 8 demo scenarios
2. Train AI model with your own data if needed
3. Customize the frontend design
4. Add more features as needed
5. Deploy to testnet for production testing

## Need Help?

- Check `DEPLOYMENT_GUIDE.md` for detailed instructions
- Review error messages in browser console
- Check server terminal for backend errors
- Verify all external services are running (Ganache, IPFS)
