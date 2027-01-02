// Genel sıranın bilgisayardaki sunucuda dosyada saklanan hâli.
import fs from 'node:fs'; import path from 'node:path'; import { AYAR, coz, sanHesapla } from './sira.mjs';
export class Sira {
  constructor(dosya) {
    this.dosya = dosya; this.m = new Map(); this.istek = new Map(); this.liste = null;
    try { for (const [k, ad, san, an, hak] of JSON.parse(fs.readFileSync(dosya, 'utf8'))) this.m.set(k, { ad, san, an, hak }); } catch (e) { if (e.code !== 'ENOENT') { console.error('Sıralama okunamadı, eski dosya saklanıyor:', e.message); try { fs.renameSync(dosya, dosya + '.bozuk-' + Date.now()); } catch {} } }
  }
  izin(ip, an = Date.now()) { const d = Math.floor(an / 60000); if (d !== this.dk) { this.dk = d; this.istek.clear(); } const n = (this.istek.get(ip) || 0) + 1; this.istek.set(ip, n); return n <= AYAR.dakikaIstek; }
  async sor(istek, an = Date.now()) {
    const m = await coz(istek); if (m.sil && this.m.delete(m.k)) { this.liste = null; this.kaydet(); } const e = this.m.get(m.k); if (m.k && m.ad && m.san >= 0 && (e || this.m.size < AYAR.enCok)) { const y = sanHesapla(e, m, an); if (y) { this.m.set(m.k, y); this.liste = null; this.kaydet(); } }
    const l = this.liste ??= [...this.m].sort((a, b) => b[1].san - a[1].san || a[1].an - b[1].an), yaz = i => ({ no: i + 1, ad: l[i][1].ad, san: l[i][1].san, ben: l[i][0] === m.k }), i = m.k ? l.findIndex(x => x[0] === m.k) : -1;
    return { toplam: l.length, ust: l.slice(0, AYAR.ust).map((_, n) => yaz(n)), ben: i < 0 ? null : yaz(i), silindi: m.sil };
  }
  kaydet() { this.degisti = true; this.z ??= setTimeout(() => { this.z = null; this.yaz(); }, 1500); }
  yaz() { if (!this.degisti) return; try { fs.mkdirSync(path.dirname(this.dosya), { recursive: true }); fs.writeFileSync(this.dosya + '.yeni', JSON.stringify([...this.m].map(([k, o]) => [k, o.ad, o.san, o.an, Math.round(o.hak)]))); fs.renameSync(this.dosya + '.yeni', this.dosya); } catch (e) { console.error('Sıralama yazılamadı:', e.message); } }
}
