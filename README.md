##### BLOCKCHAIN TABANLI DİJİTAL SERTİFİKA SİSTEMİ #####

Bu proje,Docker üzerinde çalışan yerel bir blokzincir ağı kullanarak, güvenli, değiştirilemez ve KVKK uyumlu bir dijital sertifika yönetim sistemi sunar.

## Proje Özellikleri

* Docker Tabanlı Mimari:Ganache, Hardhat ve İstemci servisleri izole konteynerlerde çalışır.
* Akıllı Kontrat (Solidity):Sertifika oluşturma (Issue), doğrulama (Verify) ve iptal etme (Revoke) fonksiyonları blokzincir üzerinde çalışır.
* (KVKK):Kişisel veriler zincire yazılmaz.Bunun yerine Hash(ID + AdSoyad + Salt)yöntemi kullanılarak gizlilik sağlanır.
* CLI İstemcisi: Kullanıcı dostu komut satırı arayüzü ile tüm işlemler yönetilir.

## Kurulum ve Çalıştırma

Projeyi çalıştırmak için bilgisayarınızda Docker Desktop yüklü olmalıdır.

1.  Sistemi Başlatın:
     Terminali proje klasöründe açın ve şu komutu girin:
    
      docker-compose up -d --build

    Bu işlem blokzincir (Ganache), Geliştirme Aracı (Hardhat) ve İstemci (Client) servislerini başlatır.

2.  Akıllı Kontratı Deploy Edin (Ağa Yükleyin):
     Sistem açıldıktan sonra kontratı yüklemek için:
    
      docker-compose exec hardhat npx hardhat run scripts/deploy.js --network ganache

3.  Bağlantı Ayarını Yapın:
     dapp klasöründe oluşan contract-data.json dosyasını kopyalayıp client klasörünün içine yapıştırın.

4.  Uygulamayı Başlatın:
     İstemci arayüzünü açmak için:
    
      cd client
      npm install  # (Sadece ilk kurulumda)
      node index.js

##  Kullanım Senaryoları

Uygulama açıldığında 4 temel seçenek sunar:

1. Sertifika Oluştur (Issue):
    * Öğrenci No ve Ad Soyad girilir.
      Sistem rastgele bir Salt ve ID üretir.
    * Bu verilerin Hash'i blokzincire kaydedilir.
    * Çıktı:Sertifika ID ve Gizli Salt (Bunları saklayın).

2. Sertifika Doğrula (Verify):
    * Sertifika ID, Öğrenci No, Ad Soyad ve Salt bilgileri girilir.
    * Sistem, girilen verilerin Hash'ini hesaplar ve blokzincirdeki kayıtla eşleştirir.
    * Sonuç: Geçerli, Geçersiz veya İptal Edilmiş.

3. Sertifika İptal Et (Revoke):
    * Hatalı verilen bir sertifikanın ID'si girilerek iptal edilir.
    * İptal edilen sertifika sorgulandığında "REVOKED" uyarısı verir.

4.  Uygulamayı sonlandırır.

##  Teknik Mimari

   * Ganache: Yerel Ethereum blokzinciri (Port: 8545).
   * Hardhat:Akıllı kontrat derleme ve dağıtım aracı.
   * Node.js Client: ethers.js kütüphanesi ile blokzincirle haberleşen uç uygulama.
   * Docker Network: certnet ağı üzerinde servisler haberleşir.

## Güvenlik Notları

* Kişisel veriler (Ad, Soyad vb.) asla açık şekilde zincire gönderilmez.
* Her sertifika için benzersiz, kriptografik olarak güvenli 16-byte Salt kullanılır.
* Sadece yetkili cüzdan (Owner) sertifika oluşturabilir ve iptal edebilir.


#### Projeden Ekran Görüntüleri ####

1.Sertifika Ekleme:
    ![Sertifika Oluşturma Ekranı](./screenshots/issue.png)

2.Sertifika Doğrulama:
    ![Sertifika Doğrulama Ekranı](./screenshots/Verify.png)

3.Sertifika İptali:
    ![Sertifika İptali Ekranı](./screenshots/Revoke.png)

4.Sertifika İptalinden Sonra Doğrulama:
    ![Sertifika İptalinden Sonra Doğrulama Ekranı](./screenshots/Verify-after-revoke.png)

