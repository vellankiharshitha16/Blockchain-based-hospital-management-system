const { ethers } = require("ethers");
require("dotenv").config();

async function main() {
    const provider = new ethers.JsonRpcProvider(
        process.env.SEPOLIA_RPC_URL
    );

    const CONTRACT_ADDRESS = "0x63113C10a76A096c4076F8752963E354Aa3b6080";

    const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        [
            "function getPatient(string) view returns (string,string,string,string,string,string)"
        ],
        provider
    );

    const patient = await contract.getPatient("ab");

    console.log("Patient ID:", patient[0]);
    console.log("Name:", patient[1]);
    console.log("Disease:", patient[2]);
    console.log("Doctor:", patient[3]);
    console.log("Admission Date:", patient[4]);
    console.log("IPFS CID:", patient[5]);
}

main().catch(console.error);