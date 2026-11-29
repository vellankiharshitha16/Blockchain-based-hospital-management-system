
const hre = require("hardhat");

async function main() {
    const contractAddress = "0xAe698389F28397138a8d51845dbF8BF26681c6BB";
    const hospitalAddress = "0xCFA62e52d1f7BB8362800E0Ade59D03620224dC8";

    const [signer] = await hre.ethers.getSigners();

    console.log("Connected admin wallet:", signer.address);

    const HospitalManagement = await hre.ethers.getContractFactory(
        "HospitalManagement"
    );

    const contract = HospitalManagement.attach(contractAddress);

    const admin = await contract.admin();
    console.log("Contract admin:", admin);

    if (admin.toLowerCase() !== signer.address.toLowerCase()) {
        throw new Error("Connected wallet is not the contract admin.");
    }

    const tx = await contract.authorizeHospital(hospitalAddress);

    console.log("Transaction submitted:", tx.hash);

    await tx.wait();

    console.log("Hospital wallet authorized!");

    const isAuthorized = await contract.authorizedHospitals(hospitalAddress);
    console.log("Authorization status:", isAuthorized);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
