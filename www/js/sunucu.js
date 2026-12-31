// Arkadaş odası sunucusunun adresi.
/** Oda sunucusunu internete koyunca adresini buraya yaz, örneğin 'wss://oyun.ornek.com/oda'. Boşken oyun, açıldığı adresteki sunucuyu kullanır (npm start). */
export const SUNUCU = '';
export const odaAdresi = () => SUNUCU || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/oda`;
let durum;
/** { oda: true, adres: [ev ağındaki adresler] } ya da null. */
export const odaVar = () => durum ??= SUNUCU ? Promise.resolve({ oda: true, adres: [] }) : fetch('oda-durum').then(y => y.ok ? y.json() : null).then(v => v?.oda === true ? v : null).catch(() => null);
/** Şanı genel sıraya yazar ve listeyi getirir; sunucuya ulaşılamazsa null. */
export async function siraGonder(p) {
  if (!await odaVar()) return null; const adres = SUNUCU ? SUNUCU.replace(/^ws/, 'http').replace(/\/oda$/, '/sira') : 'sira';
  try { const y = await fetch(adres, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(p.ad && p.kimlik ? { kimlik: p.kimlik, ad: p.ad, san: p.san } : {}), signal: AbortSignal.timeout(8000) }); return y.ok ? await y.json() : null; } catch { return null; }
}
