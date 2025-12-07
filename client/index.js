const { ethers } = require("ethers");
const fs = require("fs");
const readline = require("readline");

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
const provider = new ethers.JsonRpcProvider(RPC_URL);

const PRIVATE_KEY = "0xb20274e797c5e01e5d4c5594f55bb896fe3f70cf6f67584c468f090571e17bea"; 
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

let contract;
try {
    const data = JSON.parse(fs.readFileSync("contract-data.json", "utf8"));
    contract = new ethers.Contract(data.address, data.abi, wallet);
    console.log(`✅ Kontrat Bağlandı: ${data.address}`);
} catch (error) {
    console.error("❌ HATA: contract-data.json dosyası bulunamadı!");
    process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function generateHolderHash(ogrNo, adSoyad, salt) {
    const cleanNo = ogrNo.trim();
    const cleanAd = adSoyad.trim().toUpperCase();
    const cleanSalt = salt.trim();
    
    const payload = `${cleanNo}|${cleanAd}|${cleanSalt}`;
    return ethers.keccak256(ethers.toUtf8Bytes(payload));
}

async function main() {
    console.log("\n=== KONYA TEKNİK ÜNİVERSİTESİ SERTİFİKA SİSTEMİ ===");
    console.log("1. Sertifika Oluştur (Issue)");
    console.log("2. Sertifika Doğrula (Verify)");
    console.log("3. Sertifika İptal Et (Revoke)");
    console.log("4. Çıkış");

    rl.question("\nSeçiminiz: ", async (choice) => {
        const c = choice.trim();
        if (c === "1") await handleIssue();
        else if (c === "2") await handleVerify();
        else if (c === "3") await handleRevoke();
        else { rl.close(); process.exit(0); }
    });
}

async function handleIssue() {
    rl.question("Öğrenci No: ", (no) => {
        rl.question("Ad Soyad: ", (ad) => {
            const salt = ethers.hexlify(ethers.randomBytes(16));
            const id = ethers.hexlify(ethers.randomBytes(32));
            const hash = generateHolderHash(no, ad, salt);
            
            const expiresAt = Math.floor(Date.now() / 1000) + (365 * 24 * 60 * 60);

            console.log(`\n⏳ İşlem blokzincire gönderiliyor...`);
            
            contract.issue(id, hash, "Blockchain Projesi", "KTUN Müh.", expiresAt)
                .then(async (tx) => {
                    await tx.wait();
                    console.log("\n✅ SERTİFİKA OLUŞTURULDU!");
                    console.log("------------------------------------------------");
                    console.log(`Sertifika ID : ${id}`);
                    console.log(`Gizli Salt   : ${salt}`);
                    console.log(`(Bu bilgileri saklayın, doğrulama ve iptal için gerekli!)`);
                    console.log("------------------------------------------------");
                    main();
                })
                .catch((err) => { 
                    console.error("Hata:", err.message); 
                    main(); 
                });
        });
    });
}

async function handleVerify() {
    rl.question("Sertifika ID: ", (idInput) => {
        rl.question("Öğrenci No: ", (no) => {
            rl.question("Ad Soyad: ", (ad) => {
                rl.question("Gizli Salt: ", async (saltInput) => {
                    
                    const id = idInput.trim();
                    const salt = saltInput.trim();
                    const hash = generateHolderHash(no, ad, salt);
                    
                    console.log(`\n🔍 Blokzincir sorgulanıyor...`);

                    try {
                        const res = await contract.verify(id, hash);
                        
                        if (res[0] === true) {
                            console.log("\n✅ DOĞRULAMA BAŞARILI: Sertifika Geçerli.");
                            console.log(`   Başlık: ${res[4]}`);
                            console.log(`   Kurum : ${res[5]}`);
                        } else {
                            if (res[1] === true) {
                                console.log("\n⛔ BU SERTİFİKA İPTAL EDİLMİŞ (REVOKED)!");
                            } else {
                                console.log("\n❌ GEÇERSİZ SERTİFİKA (Bilgiler hatalı veya kayıt yok).");
                            }
                        }
                    } catch (e) { 
                        console.error("Hata:", e.message);
                    }
                    main();
                });
            });
        });
    });
}

async function handleRevoke() {
    rl.question("İptal edilecek Sertifika ID: ", async (idInput) => {
        const id = idInput.trim();
        try {
            const tx = await contract.revoke(id);
            console.log(`   Tx Hash: ${tx.hash}`);
            await tx.wait();
            console.log("\n✅ SERTİFİKA BAŞARIYLA İPTAL EDİLDİ.");
        } catch (e) {
            console.error("Hata:", e.message);
            if (e.message.includes("not owner")) console.log("   Sebep: Sadece yönetici iptal edebilir.");
            if (e.message.includes("already revoked")) console.log("   Sebep: Zaten iptal edilmiş.");
            if (e.message.includes("not found")) console.log("   Sebep: Böyle bir sertifika yok.");
        }
        main();
    });
}

main();