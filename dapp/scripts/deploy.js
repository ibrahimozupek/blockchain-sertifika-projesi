const hre = require("hardhat");
const fs = require("fs");

async function main() {
  const CertificateRegistry = await hre.ethers.getContractFactory("CertificateRegistry");
  const registry = await CertificateRegistry.deploy();
  await registry.waitForDeployment();

  const contractAddress = await registry.getAddress();
  console.log("CertificateRegistry deployed to:", contractAddress);

  const artifact = await hre.artifacts.readArtifact("CertificateRegistry");

  const deployData = {
    address: contractAddress,
    abi: artifact.abi
  };

  fs.writeFileSync("contract-data.json", JSON.stringify(deployData, null, 2));
  console.log("Contract address and ABI saved to contract-data.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});