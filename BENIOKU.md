# Arrow Man

Dört çağdan birinde bir devlet seçip Avrupa, Asya ve Ortadoğu'daki şehir kalelerini çöp adam okçularla fethettiğin mobil oyun. Tek kod (`www/`) tarayıcıda, Android'de ve iOS'ta çalışır.

| Komut | İş |
|---|---|
| `npm install` | Araçları kurar |
| `npm start` | Oyunu http://localhost:5173 adresinde açar; aynı Wi-Fi'daki telefon da ekranda yazan adresten girer |
| `npm test` | Kuralları ve zorluk dengesini sınar |
| `node tools/denge.mjs` | Üç beceri düzeyinde kazanma oranı tablosu |
| `npm run kopyala` | Satın alma kitaplığını güncelleyince `www/vendor` içine kopyalar |
| `npx cap sync` | `www/` değişince Android ve iOS projelerine aktarır |

- Garnizon, zorluk, ok hakkı, gelir, enerji, ödül ve geliştirme sayıları: `www/js/kurallar.js`
- Savaş kuralları: `www/js/savas-motor.js`, ekranı: `www/js/savas.js`, çizimler: `www/js/cizim.js`, savaşta kullanılan hazır resimler: `www/js/figur.js`
- Çağlar, devletler, güçleri ve sancakları: `www/js/cag.js`; garnizonların büyümesi ve devletlerin savaşı: `www/js/dunya.js`
- Şehirler, kalelerin yeri ve dakikalık parası: `tools/sehirler.mjs` (değişince `npm run harita`)
- Metinler: `www/js/dil.js`
- Market ve savaş göstergelerinin ortak parçaları: `www/js/ortak.js`

## Arkadaşlarla oyna

Ekran `www/oda.html` ve `www/js/oda.js`, kurallar `sunucu/oda.mjs` (süreler ve başlangıç parası `AYAR` içinde). `npm start` oda sunucusunu da açar; aynı Wi-Fi'daki telefonlar katılabilir. Odalar bellekte tutulur, sunucu kapanınca silinir.

İnternette oda sunucusu ve genel sıra Cloudflare'de çalışır (`sunucu/worker.mjs`, ayar `wrangler.jsonc`). Oyunun adresi `https://ok-adam.pages.dev` (Pages projesi, çıktı klasörü `www`); `functions/` altındaki dosyalar odaları ve sırayı, panelde tanımlı `ODA_SUNUCU` servis bağlantısıyla `ok-adam` adlı Worker'a iletir. Cloudflare, GitHub'daki `main` dalına her gönderimde yeni sürümü kendisi yayınlar (`npx wrangler deploy`); o anda açık olan odalar kapanır, sıralama kalır. Adres değişirse `www/js/sunucu.js` içindeki `SUNUCU` da değişmeli. GitHub sayfasının adresi değişirse `sunucu/worker.mjs` içindeki `DIS` listesine eklenmeli.

## Görevler, rütbeler ve genel sıra

- Bütün sayılar `www/js/profil.js` başında: rütbe eşikleri, günlük ödüller, görevler, başarımlar, reklam ödülleri ve görünüm fiyatları.
- Profil (şan, rütbe, başarım, görünüm) telefonda ayrı saklanır; yeni oyun başlatmak silmez.
- Genel sıranın kuralları `sunucu/sira.mjs` içinde. İnternette Cloudflare veritabanında, bilgisayardaki sunucuda `veri/siralama.json` dosyasında tutulur; ikisi ayrı listelerdir.
- Sunucuya yalnızca oyuncunun yazdığı takma ad, şanı ve rastgele bir kimlik gider. Mağazalardaki veri güvenliği formunda bunu belirt.
- Şan telefonda hesaplanır; sunucu olağan dışı artışları sınırlar ama hileyi tümüyle önlemez. Uygunsuz adlar için süzgeç yoktur.

## Uygulama paketleri

Projeyi GitHub'a gönderince `.github/workflows/derle.yml` Android APK'sını ve iOS simülatör paketini üretir. Play Store için imzalama ve Google Play geliştirici hesabı, gerçek iPhone ve App Store için Apple geliştirici hesabı gerekir.

**App Store:** Actions sekmesindeki "App Store paketi" işi telefon paketini derler, "TestFlight'a gönder" işaretlenirse imzalayıp yükler. Gereken dört gizli değer `.github/workflows/app-store.yml` dosyasının başında yazar. Derleme numarası her çalıştırmada kendiliğinden artar; sürüm numarası Xcode projesindeki `MARKETING_VERSION` değeridir.

Play Store'a yüklemeden önce iki şart var: yeni uygulamalar Android 16'yı (API 36) hedeflemeli, proje şu an 35'te (`android/variables.gradle`). Kasım 2023'ten sonra açılan kişisel hesaplarda da önce en az 12 kişiyle 14 günlük kapalı test gerekir.

## Reklam

iPhone uygulaması gerçek AdMob reklamlarını kullanır. Android'in kimliği henüz yok, orada Google'ın deneme reklamları gösterilir. Tarayıcıda yerine beş saniyelik bir deneme ekranı çıkar.

1. https://admob.google.com adresinde hesap aç, Android ve iOS için birer uygulama ekle.
2. Her uygulamada bir "Ödüllü" reklam birimi oluştur.
3. Reklam birimi kimliklerini (içinde `/` olan) `www/js/magaza.js` dosyasının başındaki `REKLAM` alanına yaz; boş kalan sistemde deneme reklamları sürer.
4. Uygulama kimliklerini (içinde `~` olan) Android için `android/app/src/main/res/values/strings.xml` içindeki `admob_app_id`, iOS için `ios/App/App/Info.plist` içindeki `GADApplicationIdentifier` alanına yaz.
5. AdMob'da "Gizlilik ve mesajlaşma" bölümünden Avrupa için izin mesajı oluştur.
6. `npx cap sync` çalıştır.

Kendi gerçek reklamlarına tıklama, hesabın kapatılabilir. Reklamlar kişiselleştirilmemiş istenir (`npa: true`).

## Uygulama içi satın alma

| Ürün kimliği | İçerik | App Store fiyatı (Türkiye) |
|---|---|---|
| `coin_500` | 500 para | 100 TL |
| `coin_1500` | 1.500 para | 250 TL |
| `coin_4000` | 4.000 para | 600 TL |
| `coin_10000` | 10.000 para | 1.300 TL |

1. **Android:** Google Play Console'da uygulamayı aç, ödeme profilini tamamla, imzalı paketi bir test kanalına yükle. Uygulama içi ürünlerde bu dört kimliği aç, fiyatlarını gir ve etkinleştir. Lisans testçisi olarak eklediğin hesaplar para ödemeden dener.
2. **iOS:** App Store Connect'te ücretli uygulama sözleşmesini, banka ve vergi bilgilerini tamamla. Dört kimliği "Consumable" türünde aç. Xcode'da "In-App Purchase" yetkisini ekle, Sandbox hesabıyla dene.

Fiyatlar mağazadan gelir, oyunda yazılı değildir. Paketleri değiştirmek için `www/js/magaza.js` içindeki `PAKETLER` ile mağazadaki ürünleri birlikte değiştir. Tarayıcıda `npm start` ile açılan oyunda paketler parasız denenir.

Alımlar bir sunucuda doğrulanmaz ve para telefonda saklanır. Hileye karşı koruma ve oyunu silince paranın geri gelmesi için sunucu gerekir.

Harita: Natural Earth (kamu malı). Bayraklar: flag-icons (MIT).
