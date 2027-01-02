// Arkadaş odası ve genel sıra sunucusunun adresi.
/** Cloudflare'deki oyun (sunucu/worker.mjs). GitHub'daki sayfa ve telefon uygulaması buraya bağlanır. */
export const SUNUCU = 'https://ok-adam.pages.dev';
const ad = location.hostname, UYGULAMA = !!globalThis.Capacitor?.isNativePlatform?.();
/** Sunucu, sayfanın açıldığı adreste mi: Cloudflare ya da ev ağındaki bilgisayar (npm start). */
const AYNI = location.origin === SUNUCU || !UYGULAMA && /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ad), kok = AYNI ? location.origin : SUNUCU;
export const EV_AGI = AYNI && location.origin !== SUNUCU;
export const odaAdresi = () => kok.replace(/^http/, 'ws') + '/oda-baglan';
/** Davet bağlantısı: uygulamadan gönderilen de tarayıcıda açılır. */
export const davetAdresi = (kod, evAdresi) => EV_AGI ? `${['localhost', '127.0.0.1'].includes(ad) && evAdresi || location.origin}/oda.html?oda=${kod}` : UYGULAMA || AYNI ? `${SUNUCU}/oda.html?oda=${kod}` : `${location.origin}${location.pathname}?oda=${kod}`;
let durum;
/** { oda: true, adres: [ev ağındaki adresler] } ya da sunucuya ulaşılamıyorsa null. */
export const odaVar = () => durum ??= fetch(kok + '/oda-durum', { signal: AbortSignal.timeout(8000) }).then(y => y.ok ? y.json() : null).catch(() => null).then(v => { if (v?.oda === true) return v; durum = null; return null; });
async function siraIste(m) {
  if (!await odaVar()) return null;
  try { const y = await fetch(kok + '/sira', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(m), signal: AbortSignal.timeout(8000) }); return y.ok ? await y.json() : null; } catch { return null; }
}
let sonIstek = Promise.resolve(); // istekler sırayla gider: yoldaki puan, silinen kaydı geri yazmasın
const sirayla = m => sonIstek = sonIstek.then(() => siraIste(m));
/** Şanı genel sıraya yazar ve listeyi getirir; sunucuya ulaşılamazsa null. */
export const siraGonder = p => sirayla(p.ad && p.kimlik ? { kimlik: p.kimlik, ad: p.ad, san: p.san } : {});
/** Oyuncunun kaydını genel sıradan siler ve güncel listeyi getirir; silinemediyse null. */
export const siraSil = p => sirayla({ kimlik: p.kimlik, sil: true }).then(s => s?.silindi ? s : null);
