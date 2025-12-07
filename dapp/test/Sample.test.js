const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  it("Sertifika oluşturulabilmeli ve doğrulanabilmeli", async function () {
    const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    const registry = await CertificateRegistry.deploy();
    await registry.waitForDeployment();

    const id = ethers.hexlify(ethers.randomBytes(32));
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("TestUser"));
    const title = "Blockchain Test Sertifikasi";
    const issuer = "KTUN";
    const expiresAt = 0; 

    await registry.issue(id, holderHash, title, issuer, expiresAt);

    const result = await registry.verify(id, holderHash);

    expect(result[0]).to.equal(true);
    expect(result[4]).to.equal(title);
  });
});