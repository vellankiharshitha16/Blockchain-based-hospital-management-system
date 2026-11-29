# Sepolia Testnet Deployment Guide

## Problem: Local Blockchain Data Loss

Your current setup uses Ganache (local blockchain), which loses all data when you restart or shutdown your system. **Solution: Deploy to Sepolia testnet** - data persists permanently on the public blockchain.

---

## Step 1: Get Sepolia Testnet ETH

### Option A: Use a Faucet (Recommended for Testing)

1. **Add Sepolia to MetaMask** (if not already added):
   - Network Name: Sepolia Test Network
   - RPC URL: https://rpc.sepolia.org OR https://sepolia.infura.io/v3/YOUR_INFURA_KEY
   - Chain ID: 11155111
   - Currency Symbol: ETH

2. **Get Free Sepolia ETH** from these faucets:
   - https://sepoliafaucet.com (requires Twitter/X account)
   - https://faucet.quicknode.com/ethereum/sepolia
   - https://cloud.google.com/application/web3/faucet/ethereum/sepolia
   - https://www.alchemy.com/faucets/ethereum-sepolia

3. **Verify your balance** in MetaMask (should show Sepolia ETH)

---

## Step 2: Install Hardhat (if not installed)

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

---

## Step 3: Create Hardhat Configuration

Create `hardhat.config.js` in your project root:

```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.0",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};
```

---

## Step 4: Create .env File

Create `.env` file in project root with your private key:

```env
# IMPORTANT: Never share your private key!
# Use a separate wallet for development, not your main wallet
PRIVATE_KEY=your_private_key_here_without_0x_prefix

# Optional: Use Infura for more reliable RPC
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID

# Optional: For contract verification
ETHERSCAN_API_KEY=your_etherscan_api_key

# Existing Pinata configuration
PINATA_JWT=your_pinata_jwt_token
```

**⚠️ SECURITY WARNING:**
- Never commit `.env` to Git
- Use a burner wallet with small amounts only
- Don't use your main wallet with significant funds

---

## Step 5: Create Deployment Script

Create `scripts/deploy.js`:

```javascript
const hre = require("hardhat");

async function main() {
  console.log("Deploying HospitalManagement contract to Sepolia...");

  const HospitalManagement = await hre.ethers.getContractFactory("HospitalManagement");
  const hospitalManagement = await HospitalManagement.deploy();

  await hospitalManagement.waitForDeployment();

  const contractAddress = await hospitalManagement.getAddress();
  
  console.log("✅ HospitalManagement deployed to:", contractAddress);
  console.log("\n📝 Update frontend/app.js with this address:");
  console.log(`const CONTRACT_ADDRESS = "${contractAddress}";`);
  console.log("\n🔍 Verify on Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

---

## Step 6: Deploy to Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**Expected Output:**
```
Deploying HospitalManagement contract to Sepolia...
✅ HospitalManagement deployed to: 0x1234567890abcdef...
📝 Update frontend/app.js with this address:
const CONTRACT_ADDRESS = "0x1234567890abcdef...";
```

---

## Step 7: Update Frontend Configuration

### Update `frontend/app.js`

Replace the contract address on line 1-2:

```javascript
// BEFORE (local Ganache):
const CONTRACT_ADDRESS = "0xEDD751457Ed18CbB4BC03A8a2c91ea5D2a3cc569";

// AFTER (Sepolia):
const CONTRACT_ADDRESS = "0xYOUR_NEW_SEPOLIA_CONTRACT_ADDRESS";
```

### Update MetaMask Network

1. Open MetaMask
2. Click network dropdown → "Add Network" → "Add a network manually"
3. Enter Sepolia details:
   - **Network Name**: Sepolia Test Network
   - **New RPC URL**: https://rpc.sepolia.org
   - **Chain ID**: 11155111
   - **Currency Symbol**: ETH
4. Click "Save"
5. Switch to Sepolia network

---

## Step 8: Verify Deployment

1. **Check contract on Etherscan:**
   - Go to https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS
   - You should see the contract code and transactions

2. **Test the frontend:**
   - Open http://localhost:3000/index.html
   - Connect MetaMask (ensure Sepolia network is selected)
   - Try registering a patient
   - Data will now persist even after system restart!

---

## Step 9: (Optional) Verify Contract on Etherscan

If you want your contract to be verified (source code visible):

```bash
npx hardhat verify --network sepolia YOUR_CONTRACT_ADDRESS
```

---

## Troubleshooting

### "Insufficient funds" error
- You need Sepolia ETH to deploy
- Use the faucets mentioned in Step 1
- Deployment costs ~0.01-0.02 ETH on Sepolia

### "Network not configured" error
- Ensure `hardhat.config.js` has Sepolia network configured
- Check `.env` file has correct RPC URL

### "Private key invalid" error
- Ensure private key is in `.env` without `0x` prefix
- Check for extra spaces or quotes

### Contract not working in frontend
- Verify MetaMask is on Sepolia network
- Check contract address in `frontend/app.js` matches deployed address
- Ensure your wallet has Sepolia ETH for transactions

---

## Benefits of Sepolia Over Local Ganache

✅ **Data Persistence**: Data never lost on restart  
✅ **Public Access**: Anyone can verify transactions  
✅ **Real Testing**: More realistic than local blockchain  
✅ **No Setup**: No need to run Ganache locally  
✅ **Collaboration**: Multiple users can interact with same contract  

---

## Cost Considerations

- **Sepolia ETH**: Free from faucets
- **Gas Fees**: Very low on testnet (~$0.01 per transaction)
- **Deployment**: One-time cost (~0.01-0.02 ETH)
- **No real money**: Testnet ETH has no monetary value

---

## Next Steps After Deployment

1. **Authorize hospitals and insurance companies** using the admin functions
2. **Test all features** on Sepolia
3. **Monitor contract** on Etherscan
4. **Consider upgrading to mainnet** when ready for production (requires real ETH)

---

## Important Notes

⚠️ **Sepolia is a testnet** - not suitable for production with real patient data  
⚠️ **Testnet ETH has no value** - but still requires gas fees  
⚠️ **Keep your private key secure** - never share or commit to Git  
⚠️ **Backup your deployment address** - needed for frontend configuration  

---

## Need Help?

- Hardhat docs: https://hardhat.org/docs
- Sepolia faucets: https://sepoliafaucet.com
- Etherscan: https://sepolia.etherscan.io
- MetaMask support: https://support.metamask.io
