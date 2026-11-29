# Configuration Guide

## Contract Deployment Configuration

After deploying your smart contract, update these values in the frontend:

### File: `frontend/app.js`

```javascript
// Line 2 - Replace with your deployed contract address
const CONTRACT_ADDRESS = 'YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE';
```

### Example:

If your contract is deployed at `0x1234567890123456789012345678901234567890`, update to:

```javascript
const CONTRACT_ADDRESS = '0x1234567890123456789012345678901234567890';
```

## Server Configuration

### File: `server.js`

Default configurations (no changes needed for development):

```javascript
const PORT = 3000;                    // Server port
const IPFS_URL = 'http://127.0.0.1:5001/api/v0';  // IPFS API endpoint
```

## Ganache Configuration

Default Ganache settings (no changes needed):

- **RPC Server**: http://127.0.0.1:7545
- **Network ID**: 5777
- **Chain ID**: 1337 (0x539 in hex)
- **Gas Price**: 20000000000
- **Gas Limit**: 6721975
- **Accounts**: 10 accounts with 100 ETH each

## MetaMask Network Configuration

Add custom network in MetaMask with these settings:

- **Network Name**: Ganache Local
- **RPC URL**: http://127.0.0.1:7545
- **Chain ID**: 1337
- **Currency Symbol**: ETH

## IPFS Configuration

Default IPFS settings (no changes needed for development):

- **API Endpoint**: http://127.0.0.1:5001
- **Gateway**: http://127.0.0.1:8080
- **Public Gateway**: https://ipfs.io/ipfs/

## AI Model Configuration

### File: `ai-model/train_model.py`

Default model parameters (can be customized):

```python
# Line 47-50 - Model configurations
'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42),
'Decision Tree': DecisionTreeClassifier(random_state=42),
'Logistic Regression': LogisticRegression(random_state=42, max_iter=1000)
```

### Customization Options:

**Increase Random Forest estimators:**
```python
RandomForestClassifier(n_estimators=200, random_state=42)
```

**Adjust test split ratio:**
```python
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)
```

## Environment Variables (Optional for Production)

Create `.env` file in project root:

```env
# Server
PORT=3000
NODE_ENV=development

# Blockchain
CONTRACT_ADDRESS=0x...
GANACHE_RPC=http://127.0.0.1:7545

# IPFS
IPFS_API_URL=http://127.0.0.1:5001/api/v0
IPFS_GATEWAY=http://127.0.0.1:8080

# AI
MODEL_PATH=./ai-model/best_model.pkl
```

## Testing Configuration

### Test Claim Data: `ai-model/test_claim.json`

```json
{
  "claim_id": "C001",
  "patient_id": "P001",
  "procedure": "Surgery",
  "claim_amount": 50000,
  "claim_date": "2026-01-20",
  "previous_claims": 1,
  "days_since_last_claim": 30,
  "procedure_frequency": 1,
  "duplicate_claim": 0
}
```

### Test Batch Data: `ai-model/test_batch.csv`

```csv
claim_id,patient_id,procedure,claim_amount,claim_date,previous_claims,days_since_last_claim,procedure_frequency,duplicate_claim
C001,P001,Surgery,50000,2026-01-20,1,30,1,0
C002,P002,Checkup,2000,2026-01-22,8,5,5,0
C003,P003,MRI,85000,2026-01-25,2,10,2,0
```

## Production Configuration Changes

For production deployment, consider these changes:

### 1. Use Infura for Blockchain Connection
```javascript
// In frontend/app.js
const web3 = new Web3(new Web3.providers.HttpProvider('https://goerli.infura.io/v3/YOUR_INFURA_KEY'));
```

### 2. Use Pinata for IPFS
```javascript
// In server.js
const pinataSDK = require('@pinata/sdk');
const pinata = pinataSDK('PINATA_API_KEY', 'PINATA_SECRET_KEY');
```

### 3. Enable HTTPS
```javascript
// In server.js
const https = require('https');
const fs = require('fs');
const options = {
  key: fs.readFileSync('private-key.pem'),
  cert: fs.readFileSync('certificate.pem')
};
https.createServer(options, app).listen(443);
```

### 4. Add Rate Limiting
```javascript
// In server.js
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);
```

### 5. Add Authentication
```javascript
// In server.js
const jwt = require('jsonwebtoken');
app.use((req, res, next) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).send('Unauthorized');
  jwt.verify(token, 'YOUR_SECRET_KEY', (err, decoded) => {
    if (err) return res.status(401).send('Invalid token');
    req.user = decoded;
    next();
  });
});
```

## Troubleshooting Configuration Issues

### Contract Address Not Working
- Verify contract is deployed on correct network
- Check if MetaMask is on same network
- Ensure address is copied correctly (no extra spaces)

### IPFS Connection Failed
- Check if IPFS daemon is running: `ipfs daemon`
- Verify API endpoint is accessible: http://127.0.0.1:5001
- Try restarting IPFS: `ipfs repo gc` then `ipfs daemon`

### Ganache Connection Failed
- Ensure Ganache application is running
- Check RPC URL matches Ganache settings
- Verify port 7545 is not blocked by firewall

### AI Model Not Loading
- Ensure model is trained: `python train_model.py`
- Check if model files exist in ai-model directory
- Verify Python dependencies are installed

## Default Credentials (Development)

### Ganache Accounts
- Account 1: 0x... (100 ETH)
- Account 2: 0x... (100 ETH)
- ... (10 accounts total)

### Smart Contract Admin
- Deployer address (Account 1) is admin by default
- Can authorize other hospitals and insurance companies

### No Authentication Required (Development)
- For demo purposes, wallet connection is sufficient
- Production should implement proper authentication
