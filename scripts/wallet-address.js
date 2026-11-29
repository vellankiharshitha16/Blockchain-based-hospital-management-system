require("dotenv").config();

const { ethers } = require("ethers");

const rpcUrl = process.env.SEPOLIA_RPC_URL;
const privateKey = process.env.PRIVATE_KEY;

if (!rpcUrl) {
  throw new Error("SEPOLIA_RPC_URL is missing from .env");
}

if (!privateKey) {
  throw new Error("PRIVATE_KEY is missing from .env");
}

const provider = new ethers.JsonRpcProvider(rpcUrl);
const wallet = new ethers.Wallet(privateKey, provider);

console.log("Wallet:", wallet.address);
