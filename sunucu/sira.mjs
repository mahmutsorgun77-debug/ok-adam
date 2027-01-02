// Genel sıranın kuralları. Bilgisayarda dosyada (sunucu/dosya-sira.mjs), Cloudflare'de veritabanında (sunucu/worker.mjs) saklanır.
import { adDuzelt } from './oda.mjs';
export const AYAR = { ust: 50, enCok: 100000, tavan: 1e6, ilk: 60000, artis: 8000, saatlik: 3000, dakikaIstek: 40 };
/** Gelen istek: { kimlik?, ad?, san? } ya da kaydı silmek için { kimlik, sil: true }. Kimlik gizlidir, yalnızca özeti kullanılır. */
export async function coz(m) {
  const k = /^[0-9a-f]{32}$/.test(m?.kimlik) ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m.kimlik)))].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('') : null;
  if (m?.sil === true) { if (!k) throw new Error('kimlik yok'); return { k, sil: true, ad: '', san: -1 }; }
  return { k, ad: adDuzelt(m?.ad), san: Number.isFinite(m?.san) ? Math.floor(m.san) : -1 };
}
/** Yeni kayıt ya da değişmediyse null. Şan telefonda hesaplanır: olağan dışı sıçrama kesilir, hiç azalmaz. */
export function sanHesapla(e, { ad, san }, an) {
  const eski = e?.san ?? 0, hak = e ? Math.min(AYAR.artis, e.hak + (an - e.an) / 36e5 * AYAR.saatlik) : AYAR.ilk, ek = Math.floor(Math.max(0, Math.min(san - eski, hak, AYAR.tavan - eski)));
  return e && !ek && e.ad === ad ? null : { ad, san: eski + ek, an, hak: e ? hak - ek : AYAR.artis };
}
