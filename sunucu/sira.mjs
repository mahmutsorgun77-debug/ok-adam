// Genel sıra: oyuncuların takma adı ve şanı. Dosyada saklanır, sunucu yeniden açılınca sürer.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { adDuzelt } from './oda.mjs';
export const AYAR = { ust: 50, enCok: 100000, tavan: 1e6, ilk: 60000, artis: 8000, saatlik: 3000, dakikaIstek: 40 };
export class Sira {
  constructor(dosya) {
    this.dosya = dosya; this.m = new Map(); this.istek = new Map(); this.liste = null;
    try { for (const [k, ad, san, an, hak] of JSON.parse(fs.readFileSync(dosya, 'utf8'))) this.m.set(k, { ad, san, an, hak }); } catch (e) { if (e.code !== 'ENOENT') { console.error('Sıralama okunamadı, eski dosya saklanıyor:', e.message); try { fs.renameSync(dosya, dosya + '.bozuk-' + Date.now()); } catch {} } }
  }
  /** Bir adresten dakikada sınırlı istek. */
  izin(ip, an = Date.now()) { const d = Math.floor(an / 60000); if (d !== this.dk) { this.dk = d; this.istek.clear(); } const n = (this.istek.get(ip) || 0) + 1; this.istek.set(ip, n); return n <= AYAR.dakikaIstek; }
  /** m: { kimlik?, ad?, san? }. Kimlik gizlidir; yalnızca özeti saklanır, başkasına gönderilmez. */
  sor(m, an = Date.now()) {
    let anahtar = null; const ad = adDuzelt(m?.ad), san = Math.floor(m?.san);
    if (/^[0-9a-f]{32}$/.test(m?.kimlik)) {
      anahtar = createHash('sha256').update(m.kimlik).digest('hex').slice(0, 32); const e = this.m.get(anahtar);
      if (ad && san >= 0 && (e || this.m.size < AYAR.enCok)) { // şan telefonda hesaplanır: olağan dışı sıçrama kesilir, hiç azalmaz
        const hak = e ? Math.min(AYAR.artis, e.hak + (an - e.an) / 36e5 * AYAR.saatlik) : AYAR.ilk, ek = Math.floor(Math.max(0, Math.min(san - (e?.san ?? 0), hak, AYAR.tavan - (e?.san ?? 0)))), yeni = (e?.san ?? 0) + ek;
        if (!e || e.ad !== ad || e.san !== yeni) { this.m.set(anahtar, { ad, san: yeni, an, hak: e ? hak - ek : AYAR.artis }); this.liste = null; this.kaydet(); }
      }
    }
    const l = this.liste ??= [...this.m].sort((a, b) => b[1].san - a[1].san || a[1].an - b[1].an), yaz = i => ({ no: i + 1, ad: l[i][1].ad, san: l[i][1].san, ben: l[i][0] === anahtar }), i = anahtar ? l.findIndex(x => x[0] === anahtar) : -1;
    return { toplam: l.length, ust: l.slice(0, AYAR.ust).map((_, n) => yaz(n)), ben: i < 0 ? null : yaz(i) };
  }
  kaydet() { this.z ??= setTimeout(() => { this.z = null; this.yaz(); }, 1500); }
  yaz() { try { fs.mkdirSync(path.dirname(this.dosya), { recursive: true }); fs.writeFileSync(this.dosya + '.yeni', JSON.stringify([...this.m].map(([k, o]) => [k, o.ad, o.san, o.an, Math.round(o.hak)]))); fs.renameSync(this.dosya + '.yeni', this.dosya); } catch (e) { console.error('Sıralama yazılamadı:', e.message); } }
}
