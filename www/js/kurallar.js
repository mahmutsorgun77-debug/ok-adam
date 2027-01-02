// Oyunun bütün sayıları burada: garnizon, zorluk, bölüm, ok, para, asker ve geliştirme.
const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));

/* ---- Kale ---- */
/** Kalenin olağan garnizonu: değerli kalede ve güçlü devlette kalabalık. */
export const tabanAsker = (para, guc, baskent) => 12 + 5 * para + guc * .16 + (baskent ? 8 : 0);
/** Zamanla ulaşabileceği en kalabalık garnizon: güçlü devlet daha çok büyür. */
export const tavanAsker = (para, guc, baskent) => tabanAsker(para, guc, baskent) * (1.2 + guc / 200);
/** Zorluk (yaklaşık 1-9): askerlerin dayanıklılığını, hızını ve vuruşunu belirler. */
export const zorluk = (para, guc, baskent) => 1.1 + 5.2 * (guc / 100) ** 1.3 + .45 * (para - 1) + (baskent ? .5 : 0);
/** Ekranda görünen kale gücü, 1-100. */
export const kaleGucu = (z, asker) => Math.round(sinirla((z - 1) * 7.5 + asker * .45, 1, 100));
/** Garnizon bölümlere dağılır; her bölüm öncekinden kalabalıktır. */
export function dalgalar(asker) {
  const n = asker <= 26 ? 1 : asker <= 54 ? 2 : 3, pay = [1, 1.3, 1.6].slice(0, n), t = pay.reduce((a, b) => a + b), l = pay.map(p => Math.round(asker * p / t));
  l[n - 1] += asker - l.reduce((a, b) => a + b); return l;
}
export const GELIS_HIZI = .92; // düşmanların yürüme hızı ve sıklığı; 1 iken biraz hızlı geliyorlardı
export const BOLUM_ARTISI = 1.05; // her bölümde zorluğa eklenen
/** Bir bölümdeki büyük asker ve komutan sayısı. */
export const buyukler = (z, n) => z > 1.6 ? Math.floor(n / 6) : 0;
/** Kılıçlı kalkanlı askerin sırası: en zayıf kaleler dışında her altı askerden biri. */
export const kilicliVar = (z, sira) => z > 1.6 && sira % 6 === 3;
export const kilicliler = (z, n) => z > 1.6 ? Math.floor((n + 3) / 6) : 0;
/** Kaleye götürülebilecek ok. Her küçük asker 1, büyük 3, kılıçlı 2 (son kalede 1), komutan 6 kafa vuruşu sayılır; pay kale değerlendikçe daralır. Ülkenin son kalesinde ok başa baştır: okçuların payı da düşülür, neredeyse her atış kafadan olmalıdır. */
export function okHakki(z, dalga, para, komutan, son, okcu = 0) {
  const gerek = dalga.reduce((t, n, i) => t + n + 2 * buyukler(z + i * BOLUM_ARTISI, n) + (son ? 0 : kilicliler(z + i * BOLUM_ARTISI, n)), 0) + (komutan ? 5 : 0);
  return Math.ceil(gerek * (son ? 1.2 - .015 * Math.min(12, okcu) : 1.8 - .12 * para));
}
export const odul = (z, asker, para) => Math.round((10 + 8 * z + 2 * asker + 10 * para) / 5) * 5;
export const teselli = vurulan => vurulan * 2;
/** Ülkenin son kalesi alınınca orduya katılan okçu: 1-5, ülkenin başlangıçtaki kale sayısına göre. */
export const askerSayisi = kale => 1 + [3, 5, 8, 12].filter(e => kale >= e).length;

/* ---- Dünya ---- */
export const TIK = 10; // saniyede bir garnizonlar büyür
export const SAVAS_TIK = 3; // kaç tikte bir devletler birbirine saldırır
export const buyume = (taban, guc) => taban * .0025 * (1 + guc / 45);
export const GELIR_SURE = 30; // kaleler kaç dakikada bir para verir
export const GELIR_SINIRI = 16; // oyun kapalıyken en çok bu kadar ödeme birikir (8 saat)
/** Kalenin her ödemede verdiği para: değerine ve garnizonuna göre. */
export const kaleGeliri = (para, asker) => para * 3 + Math.floor(asker / 10);

/* ---- Kuşatma: devletler oyuncuya saldırır ---- */
export const ILK_KUSATMA = 18; // ilk üç dakika saldırı olmaz
export const KUSATMA_ARA = 24; // iki kuşatma arası en az bu kadar tik
export const KUSATMA_SURE = 6; // oyuncunun savunmak için süresi (tik)
/* ---- İsyan: oyuncunun kendi kalesinde ---- */
export const ILK_ISYAN = 30, ISYAN_ARA = 36, ISYAN_SANSI = .04; // ilk beş dakika olmaz; iki isyan arası en az altı, ortalama on dakika
export const isyanci = (asker, r) => Math.round(8 + asker * .35 + r * 8);
export const yatistirma = kuvvet => 30 + kuvvet * 2; // halkı parayla yatıştırmanın bedeli
/** Kaybedilen savaşı coinle tekrarlama: kalenin gücüne göre, en az 50; her tekrarda artar. */
export const TEKRAR_SN = 5; // tekrar düğmeleri bu kadar görünür, sonra yenilgi işlenir
export const tekrarFiyat = (guc, kacinci) => Math.max(50, Math.round(guc * .15) * 10) * (kacinci + 1);
/* ---- Enerji ---- */
/** Her saldırı bir enerji ister; savunma, isyan bastırma ve tekrar savaşma istemez. Zamanla birer birer dolar. */
export const ENERJI_TAM = 10, ENERJI_SURE = 10; // en çok enerji; bir enerjinin dolma süresi (dakika)
/** d: { enerji, enerjiAn }. enerjiAn: dolmakta olan enerjinin başladığı an, doluyken 0. Geçen sürenin enerjisini ekler. */
export function enerjiDoldur(d, an) {
  const s = ENERJI_SURE * 60000; if (d.enerji >= ENERJI_TAM) { d.enerjiAn = 0; return; } if (!(d.enerjiAn > 0) || d.enerjiAn > an) d.enerjiAn = an;
  const n = Math.floor((an - d.enerjiAn) / s); d.enerji = Math.min(ENERJI_TAM, d.enerji + n); d.enerjiAn = d.enerji >= ENERJI_TAM ? 0 : d.enerjiAn + n * s;
}
export const ALINAN_ASKER = 10; // yeni alınan kaleye yerleşen asker
/** Kaleye parayla asker ekleme. */
export const EK_ASKER = 10, GARNIZON_SINIRI = 150;
export const askerFiyat = asker => 40 + Math.floor(asker / 10) * 5;

/* ---- Ok ve market ---- */
export const baslangicOk = guc => Math.round((34 + guc * .2) / 2) * 2;
export const BASLANGIC_PARA = 30;
export const OK_PAKET = [{ adet: 20, fiyat: 60 }, { adet: 100, fiyat: 260 }];
export const OK_DESTEK = 20; // oku da parası da bitene verilen ok
export const DUZEY_SINIRI = 25;
/** Satın alınan kılıçlı asker: kalıcıdır, her bölümde bir kez çağrılır. Canı ve vuruşu okçu geliştirmeleriyle artar. */
export const KILICLI_FIYAT = 1000, KILICLI_SINIRI = 5, KILICLI_CAN = 3, KILICLI_GUC = 5;
/** Satın alınan okçu, ülke bitirince gelen okçuyla aynıdır. Savaşta ölen geri gelmez; savaş kaybedilirse sağ kalanların her biri bu olasılıkla ölür. */
export const OKCU_FIYAT = 500, OKCU_SINIRI = 12, YENILGI_OLUM = .5;
export const CAN_FIYAT = 100; // savaş sırasında bir okçunun canını doldurmak
export const OKCU_YARA = 3; // okçuya gelen okun hasar çarpanı: 1 iken savaşta hiç ölmüyorlardı
export const yenilgideOlen = (n, rnd = Math.random) => { let o = 0; for (let i = 0; i < n; i++) if (rnd() < YENILGI_OLUM) o++; return o; };
/** Geliştirmeler: ilk değer, düzey başına çarpan, ilk fiyat. */
export const GELISIM = {
  benGuc: { ilk: 13, kat: 1.18, fiyat: 150 }, benCan: { ilk: 100, kat: 1.17, fiyat: 150 },
  askerGuc: { ilk: 3, kat: 1.18, fiyat: 180 }, askerCan: { ilk: 60, kat: 1.17, fiyat: 180 },
};
export const deger = (ad, duzey) => GELISIM[ad].ilk * GELISIM[ad].kat ** duzey;
export const fiyat = (ad, duzey) => Math.round(GELISIM[ad].fiyat * 1.3 ** duzey / 10) * 10;

/** Güç rengi: zayıf yeşil, güçlü kırmızı. */
export const gucRengi = (g, acik = 64) => `hsl(${Math.round(125 * (1 - sinirla((g - 12) / 73, 0, 1)))} 95% ${acik}%)`;
/** Savaş alanının iklimi. */
const COL = new Set('EG SA YE OM AE QA KW IQ JO SY IL PS IR AF PK TM UZ MN KZ'.split(' '));
export const iklim = (cc, enlem) => COL.has(cc) ? 'col' : Math.abs(enlem) > 57 ? 'kar' : Math.abs(enlem) < 24 ? 'tropik' : 'bozkir';
