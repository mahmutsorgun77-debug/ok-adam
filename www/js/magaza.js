// Ödüllü reklam ve coin satışı. Uygulamada AdMob ile Google Play / App Store, tarayıcıda deneme ekranı çalışır.
import { t } from './dil.js';

/* ---- Yayına çıkmadan önce doldurulacak yer ---- */
/** true iken Google'ın deneme reklamları gösterilir. Mağazaya göndermeden önce false yap ve kendi kimliklerini yaz. */
export const DENEME_REKLAMI = true;
const REKLAM = { // AdMob > Uygulama > Reklam birimleri > Ödüllü
  android: 'BURAYA_ANDROID_ODULLU_REKLAM_BIRIMI',
  ios: 'BURAYA_IOS_ODULLU_REKLAM_BIRIMI',
};
/** Google Play Console ve App Store Connect'te aynı kimliklerle "tüketilebilir" ürün açılmalı. */
export const PAKETLER = [{ id: 'coin_500', adet: 500 }, { id: 'coin_1500', adet: 1500 }, { id: 'coin_4000', adet: 4000 }, { id: 'coin_10000', adet: 10000 }];

const GOOGLE_DENEME = { android: 'ca-app-pub-3940256099942544/5224354917', ios: 'ca-app-pub-3940256099942544/1712485313' };
const Cap = globalThis.Capacitor, UYGULAMA = !!Cap?.isNativePlatform?.(), SISTEM = Cap?.getPlatform?.() === 'ios' ? 'ios' : 'android', AdMob = UYGULAMA ? Cap.Plugins?.AdMob : null;
const YEREL = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname) && !UYGULAMA;
export const reklamVar = () => !UYGULAMA || !!AdMob;

/* ---- Reklam ---- */
let hazirlik = null, dolu = false;
const bekle = (s, ms) => Promise.race([s, new Promise((_, r) => setTimeout(() => r(new Error('süre doldu')), ms))]);
async function yukle() { if (dolu) return; await bekle(AdMob.prepareRewardVideoAd({ adId: DENEME_REKLAMI ? GOOGLE_DENEME[SISTEM] : REKLAM[SISTEM], isTesting: DENEME_REKLAMI, npa: true }), 15000); dolu = true; }
async function izin() { let b = await AdMob.requestConsentInfo(); if (!b.canRequestAds && b.isConsentFormAvailable) b = await AdMob.showConsentForm(); if (!b.canRequestAds) throw new Error('reklam izni yok'); }
/** Eklentiyi açar, gereken ülkelerde reklam iznini sorar, izin alınamazsa yalnızca deneme reklamı gösterilir. */
const hazirla = () => hazirlik ??= (async () => { await AdMob.initialize(); try { await izin(); } catch (e) { if (!DENEME_REKLAMI) throw e; console.warn('Reklam izni sorulamadı:', e?.message ?? e); } })().catch(e => { hazirlik = null; throw e; });
/** Ödüllü reklam gösterir: 'izlendi', 'kapandi' ya da 'yok'. Ödül yalnızca 'izlendi' ise verilir. */
export async function reklamIzle() {
  if (!UYGULAMA) return denemeReklami(); if (!AdMob) return 'yok'; const dinleyen = [];
  try {
    await hazirla(); await yukle(); let odul = false;
    const son = new Promise(async bitir => {
      dinleyen.push(await AdMob.addListener('onRewardedVideoAdReward', () => { odul = true; }), await AdMob.addListener('onRewardedVideoAdDismissed', () => setTimeout(() => bitir(odul ? 'izlendi' : 'kapandi'), 250)), await AdMob.addListener('onRewardedVideoAdFailedToShow', () => bitir('yok')));
      dolu = false; AdMob.showRewardVideoAd().catch(() => bitir('yok'));
    });
    return await son;
  } catch (e) { console.warn('Reklam açılamadı:', e?.message ?? e); return 'yok'; } finally { for (const d of dinleyen) d?.remove?.(); if (hazirlik && !dolu) yukle().catch(() => {}); }
}
/** Tarayıcıda gerçek reklam yoktur; akış denensin diye beş saniyelik ekran. */
function denemeReklami() {
  return new Promise(bitir => {
    const d = document.createElement('dialog'); let s = 5; d.className = 'reklam'; d.innerHTML = '<small></small><h2></h2><p></p><b></b><button type="button"></button>'; const [k, h, p, b, x] = d.children;
    k.textContent = t('reklamD'); h.textContent = t('ad'); p.textContent = t('reklamDM'); x.textContent = t('kapat'); const yaz = () => { b.textContent = s || ''; b.hidden = !s; }; yaz(); document.body.append(d); d.showModal();
    const z = setInterval(() => { s--; yaz(); if (!s) { clearInterval(z); x.className = 'ana'; x.textContent = t('odulAl'); } }, 1000), kapat = () => { clearInterval(z); d.close(); d.remove(); bitir(s ? 'kapandi' : 'izlendi'); };
    x.onclick = kapat; d.oncancel = e => { e.preventDefault(); kapat(); };
  });
}
/** Reklam izni ayarı; yalnızca gereken ülkelerde form açılır. */
export const gizlilikVar = !!AdMob;
export async function gizlilikAc() { try { await hazirla().catch(() => {}); await AdMob.showPrivacyOptionsForm(); } catch {} }

/* ---- Coin satışı ---- */
const VERILEN = 'toprak-ok-savasi-satin', okuV = () => { try { return JSON.parse(localStorage.getItem(VERILEN)) ?? []; } catch { return []; } };
let magaza = null, kit = null, teslim = () => false, haberVer = () => {};
/** ver(adet): coini oyuncuya yazar ve kaydeder, yazabildiyse true döner. degisti: fiyatlar geldi ya da alım bitti. */
export const teslimAyarla = ver => { teslim = ver; };
export function magazaAc(ver, degisti) {
  teslim = ver; haberVer = degisti; if (!UYGULAMA) return;
  import('../vendor/satinalma.js').then(async P => {
    kit = P; const s = P.store, yer = SISTEM === 'ios' ? P.Platform.APPLE_APPSTORE : P.Platform.GOOGLE_PLAY; magaza = { s, yer };
    s.register(PAKETLER.map(p => ({ id: p.id, type: P.ProductType.CONSUMABLE, platform: yer })));
    s.when().productUpdated(() => haberVer()).approved(teslimEt); s.error(e => { if (e.code !== P.ErrorCode.PAYMENT_CANCELLED) console.warn('Mağaza:', e.message); }); await s.initialize([yer]); haberVer();
  }).catch(e => console.warn('Mağaza açılamadı:', e?.message ?? e));
}
const bekleyen = [];
/** Aynı alım iki kez bildirilebilir: teslim edilenler kaydedilir. Coin yazılmadan alım kapatılmaz, uygulama kapansa da sonra gelir. */
export function teslimEt(islem) {
  const no = islem.transactionId, l = okuV();
  if (!l.includes(no)) { const adet = islem.products.reduce((a, u) => a + (PAKETLER.find(p => p.id === u.id)?.adet ?? 0), 0); if (!adet || !teslim(adet)) { bekleyen.push(islem); return; } try { localStorage.setItem(VERILEN, JSON.stringify([...l, no].slice(-200))); } catch {} }
  islem.finish(); haberVer();
}
/** Oyun açılmadan gelen alımları teslim eder. */
export function bekleyenTeslim() { for (const i of bekleyen.splice(0)) teslimEt(i); }
/** Paketin mağazadaki fiyatı; satılamıyorsa null. */
export const paketFiyat = id => YEREL ? t('deneme') : magaza?.s.get(id, magaza.yer)?.pricing?.price ?? null;
export async function paketAl(id) {
  if (YEREL) return teslim(PAKETLER.find(p => p.id === id).adet) ? 'alindi' : 'yok';
  const o = magaza?.s.get(id, magaza.yer)?.getOffer(); if (!o) return 'yok'; const h = await o.order(); return !h ? 'bekle' : h.code === kit.ErrorCode.PAYMENT_CANCELLED ? 'vazgecti' : 'yok';
}
export const satisVar = UYGULAMA || YEREL;
