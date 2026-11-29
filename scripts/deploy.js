const hre = require("hardhat");

async function main() {
  console.log("Deploying HospitalManagement...");

  const HospitalManagement =
    await hre.ethers.getContractFactory("HospitalManagement");

  const hospitalManagement =
    await HospitalManagement.deploy();

  await hospitalManagement.waitForDeployment();

  const contractAddress = await hospitalManagement.getAddress();

  console.log("Contract deployed:", contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
