# Toprak Kapmaca: Ok Savaşı

Dört çağdan birinde bir devlet seçip Avrupa, Asya ve Ortadoğu'daki şehir kalelerini çöp adam okçularla fethettiğin mobil oyun. Tek kod (`www/`) tarayıcıda, Android'de ve iOS'ta çalışır.

| Komut | İş |
|---|---|
| `npm install` | Araçları kurar |
| `npm start` | Oyunu http://localhost:5173 adresinde açar; aynı Wi-Fi'daki telefon da ekranda yazan adresten girer |
| `npm test` | Kuralları ve zorluk dengesini sınar |
| `node tools/denge.mjs` | Üç beceri düzeyinde kazanma oranı tablosu |
| `npm run kopyala` | Satın alma kitaplığını güncelleyince `www/vendor` içine kopyalar |
| `npx cap sync` | `www/` değişince Android ve iOS projelerine aktarır |

- Garnizon, zorluk, ok hakkı, gelir, ödül ve geliştirme sayıları: `www/js/kurallar.js`
- Savaş kuralları: `www/js/savas-motor.js`, ekranı: `www/js/savas.js`, çizimler: `www/js/cizim.js`
- Çağlar, devletler, güçleri ve sancakları: `www/js/cag.js`; garnizonların büyümesi ve devletlerin savaşı: `www/js/dunya.js`
- Şehirler, kalelerin yeri ve dakikalık parası: `tools/sehirler.mjs` (değişince `npm run harita`)
- Metinler: `www/js/dil.js`
- Market ve savaş göstergelerinin ortak parçaları: `www/js/ortak.js`

## Arkadaşlarla oyna

Ekran `www/oda.html` ve `www/js/oda.js`, kurallar `sunucu/oda.mjs` (süreler ve başlangıç parası `AYAR` içinde). `npm start` oda sunucusunu da açar; aynı Wi-Fi'daki telefonlar katılabilir. Odalar bellekte tutulur, sunucu kapanınca silinir.

İnternetten ve telefondaki uygulamadan oynamak için `tools/serve.mjs` sürekli açık bir sunucuda çalışmalı (Node 20+, `npm ci && npm start`, HTTPS) ve adresi `www/js/sunucu.js` içindeki `SUNUCU` alanına yazılmalı.

## Görevler, rütbeler ve genel sıra

- Bütün sayılar `www/js/profil.js` başında: rütbe eşikleri, günlük ödüller, görevler, başarımlar, reklam ödülleri ve görünüm fiyatları.
- Profil (şan, rütbe, başarım, görünüm) telefonda ayrı saklanır; yeni oyun başlatmak silmez.
- Genel sıra `sunucu/sira.mjs` ile çalışır ve `veri/siralama.json` dosyasına yazılır. Bütün oyuncuların aynı listeyi görmesi için sunucu internette olmalı ve adresi `www/js/sunucu.js` içindeki `SUNUCU` alanına yazılmalı. Bu dosyayı yedekle.
- Sunucuya yalnızca oyuncunun yazdığı takma ad, şanı ve rastgele bir kimlik gider. Mağazalardaki veri güvenliği formunda bunu belirt.
- Şan telefonda hesaplanır; sunucu olağan dışı artışları sınırlar ama hileyi tümüyle önlemez. Uygunsuz adlar için süzgeç yoktur.
- Sunucu bir vekil (proxy) arkasındaysa istek sınırı bütün oyuncuları tek adres sayar; `tools/serve.mjs` içindeki `remoteAddress` buna göre değiştirilmeli.

## Uygulama paketleri

Projeyi GitHub'a gönderince `.github/workflows/derle.yml` Android APK'sını ve iOS simülatör paketini üretir. Play Store için imzalama ve Google Play geliştirici hesabı, gerçek iPhone ve App Store için Apple geliştirici hesabı gerekir.

Play Store'a yüklemeden önce iki şart var: yeni uygulamalar Android 16'yı (API 36) hedeflemeli, proje şu an 35'te (`android/variables.gradle`). Kasım 2023'ten sonra açılan kişisel hesaplarda da önce en az 12 kişiyle 14 günlük kapalı test gerekir.

## Reklam

Oyun şu an Google'ın deneme reklamlarını kullanır; bunlar para kazandırmaz. Tarayıcıda yerine beş saniyelik bir deneme ekranı çıkar.

1. https://admob.google.com adresinde hesap aç, Android ve iOS için birer uygulama ekle.
2. Her uygulamada bir "Ödüllü" reklam birimi oluştur.
3. Reklam birimi kimliklerini (içinde `/` olan) `www/js/magaza.js` dosyasının başındaki `REKLAM` alanına yaz, `DENEME_REKLAMI` değerini `false` yap.
4. Uygulama kimliklerini (içinde `~` olan) Android için `android/app/src/main/res/values/strings.xml` içindeki `admob_app_id`, iOS için `ios/App/App/Info.plist` içindeki `GADApplicationIdentifier` alanına yaz.
5. AdMob'da "Gizlilik ve mesajlaşma" bölümünden Avrupa için izin mesajı oluştur.
6. `npx cap sync` çalıştır.

Kendi gerçek reklamlarına tıklama, hesabın kapatılabilir. Reklamlar kişiselleştirilmemiş istenir (`npa: true`).

## Uygulama içi satın alma

| Ürün kimliği | İçerik |
|---|---|
| `coin_500` | 500 para |
| `coin_1500` | 1.500 para |
| `coin_4000` | 4.000 para |
| `coin_10000` | 10.000 para |

1. **Android:** Google Play Console'da uygulamayı aç, ödeme profilini tamamla, imzalı paketi bir test kanalına yükle. Uygulama içi ürünlerde bu dört kimliği aç, fiyatlarını gir ve etkinleştir. Lisans testçisi olarak eklediğin hesaplar para ödemeden dener.
2. **iOS:** App Store Connect'te ücretli uygulama sözleşmesini, banka ve vergi bilgilerini tamamla. Dört kimliği "Consumable" türünde aç. Xcode'da "In-App Purchase" yetkisini ekle, Sandbox hesabıyla dene.

Fiyatlar mağazadan gelir, oyunda yazılı değildir. Paketleri değiştirmek için `www/js/magaza.js` içindeki `PAKETLER` ile mağazadaki ürünleri birlikte değiştir. Tarayıcıda `npm start` ile açılan oyunda paketler parasız denenir.

Alımlar bir sunucuda doğrulanmaz ve para telefonda saklanır. Hileye karşı koruma ve oyunu silince paranın geri gelmesi için sunucu gerekir.

Harita: Natural Earth (kamu malı). Bayraklar: flag-icons (MIT).
