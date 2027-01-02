// Cloudflare'de çalışan oda sunucusu ve genel sıra. Oyunun dosyaları buraya uğramadan sunulur.
// Odalar bellektedir: yeni sürüm yayınlanınca ya da herkes çıkınca silinir. Sıralama kalıcı veritabanındadır.
import { AYAR, Odalar, hazirla } from './oda.mjs';
import { AYAR as SIRA, coz, sanHesapla } from './sira.mjs';
AYAR.odaSiniri = 60; // nesnenin belleği 128 MB
const KISI_SINIRI = 360, IP_SINIRI = 24, SUS_SN = 90; // SUS_SN: bu kadar sesi çıkmayan bağlantı kopmuş sayılır (oyun 20 sn'de bir yoklar)
const DIS = ['https://mahmutsorgun77-debug.github.io', 'https://localhost', 'capacitor://localhost']; // GitHub'daki oyun, Android ve iPhone uygulaması
const izinli = (q, u) => { const k = q.headers.get('origin'); return k === u.origin || DIS.includes(k); };
const baslik = q => { const k = q.headers.get('origin'); return { 'cache-control': 'no-store', vary: 'origin', ...(DIS.includes(k) && { 'access-control-allow-origin': k, 'access-control-allow-headers': 'content-type' }) }; };

export default {
  async fetch(q, env) {
    const u = new URL(q.url);
    if (u.pathname === '/oda-durum') return Response.json({ oda: true }, { headers: baslik(q) });
    if (u.pathname === '/oda-baglan') {
      if (q.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response('WebSocket gerekli', { status: 426 });
      if (!izinli(q, u)) return new Response('Bu siteden bağlanılamaz', { status: 403 });
      return env.ODALAR.get(env.ODALAR.idFromName('odalar'), { locationHint: 'eeur' }).fetch(q);
    }
    if (u.pathname === '/sira') {
      if (!izinli(q, u)) return new Response('Bu siteden kullanılamaz', { status: 403 }); if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: baslik(q) }); if (q.method !== 'POST') return new Response(null, { status: 405, headers: baslik(q) });
      const v = await q.text(); if (v.length > 1000) return new Response(null, { status: 413, headers: baslik(q) }); let m; try { m = await coz(JSON.parse(v)); } catch { return new Response(null, { status: 400, headers: baslik(q) }); }
      const y = await env.SIRA.get(env.SIRA.idFromName('genel'), { locationHint: 'eeur' }).fetch('https://sira/', { method: 'POST', body: JSON.stringify({ m, ip: q.headers.get('cf-connecting-ip') }) }); return new Response(y.body, { status: y.status, headers: { ...baslik(q), 'content-type': 'application/json' } });
    }
    if (u.hostname.endsWith('.workers.dev')) return Response.redirect('https://ok-adam.pages.dev' + u.pathname + u.search, 302); // oyunun asıl adresi
    return env.ASSETS.fetch(q);
  },
};

export class OdaSunucusu {
  constructor(durum, env) {
    this.odalar = new Odalar(); this.baglar = new Set(); this.yokla = null;
    durum.blockConcurrencyWhile(async () => { const y = await env.ASSETS.fetch(new Request('https://dosya/data/kaleler.json')); if (!y.ok) throw new Error('kaleler.json: ' + y.status); hazirla(await y.json()); });
  }
  async fetch(q) {
    const ip = q.headers.get('cf-connecting-ip'); if (this.baglar.size >= KISI_SINIRI || ip && [...this.baglar].filter(x => x.ip === ip).length >= IP_SINIRI) return new Response('Sunucu dolu', { status: 503 });
    const { 0: istemci, 1: ws } = new WebSocketPair(); ws.accept(); this.bagla(ws, ip); return new Response(null, { status: 101, webSocket: istemci });
  }
  bagla(ws, ip) {
    const x = { ws, ip, son: Date.now(), an: 0, sayac: 0 }, b = this.odalar.bagla({ gonder: m => { try { ws.send(JSON.stringify(m)); } catch {} }, kapat: () => { try { ws.close(4001); } catch {} } }); this.baglar.add(x);
    x.bitir = () => { if (!this.baglar.delete(x)) return; b.koptu(); if (!this.baglar.size) { clearInterval(this.yokla); this.yokla = null; } };
    ws.addEventListener('message', e => {
      x.son = Date.now(); const s = Math.floor(x.son / 1000); if (s !== x.an) { x.an = s; x.sayac = 0; } if (++x.sayac > 30 || typeof e.data !== 'string' || e.data.length > 4096) return;
      let m; try { m = JSON.parse(e.data); } catch { return; } try { b.mesaj(m); } catch (h) { console.error('Oda hatası:', h?.stack ?? h); }
    });
    ws.addEventListener('close', e => { try { ws.close(e.code === 1005 || e.code === 1006 ? 1000 : e.code); } catch {} x.bitir(); }); ws.addEventListener('error', x.bitir);
    this.yokla ??= setInterval(() => { for (const y of [...this.baglar]) if (Date.now() - y.son > SUS_SN * 1000) { try { y.ws.close(1001); } catch {} y.bitir(); } }, 15000);
  }
}

/** Genel sıra: her oyuncu bir satır. Anahtar, gizli kimliğin özetidir. */
export class SiraSunucusu {
  constructor(durum) { this.sql = durum.storage.sql; this.istek = new Map(); this.sql.exec('CREATE TABLE IF NOT EXISTS oyuncu (k TEXT PRIMARY KEY, ad TEXT NOT NULL, san INTEGER NOT NULL, an INTEGER NOT NULL, hak REAL NOT NULL) WITHOUT ROWID'); this.sql.exec('CREATE INDEX IF NOT EXISTS sirali ON oyuncu (san DESC, an, k)'); this.n = this.sql.exec('SELECT COUNT(*) AS n FROM oyuncu').one().n; }
  async fetch(q) {
    const { m, ip } = await q.json(), an = Date.now(), d = Math.floor(an / 60000); if (d !== this.dk) { this.dk = d; this.istek.clear(); } const s = (this.istek.get(ip) || 0) + 1; this.istek.set(ip, s); if (s > SIRA.dakikaIstek) return new Response('{}', { status: 429 });
    if (m.sil) { this.sql.exec('DELETE FROM oyuncu WHERE k = ?', m.k); this.n = this.sql.exec('SELECT COUNT(*) AS n FROM oyuncu').one().n; }
    let e = m.k ? this.sql.exec('SELECT * FROM oyuncu WHERE k = ?', m.k).toArray()[0] : null;
    if (m.k && m.ad && m.san >= 0 && (e || this.n < SIRA.enCok)) { const y = sanHesapla(e, m, an); if (y) { this.sql.exec('INSERT OR REPLACE INTO oyuncu VALUES (?, ?, ?, ?, ?)', m.k, y.ad, y.san, y.an, y.hak); if (!e) this.n++; e = { k: m.k, ...y }; } }
    const yaz = (x, no) => ({ no, ad: x.ad, san: x.san, ben: x.k === m.k }), ust = this.sql.exec('SELECT k, ad, san FROM oyuncu ORDER BY san DESC, an, k LIMIT ?', SIRA.ust).toArray().map((x, i) => yaz(x, i + 1));
    const ben = e ? ust.find(x => x.ben) ?? yaz(e, 1 + this.sql.exec('SELECT COUNT(*) AS n FROM oyuncu WHERE san > ? OR (san = ? AND (an < ? OR (an = ? AND k < ?)))', e.san, e.san, e.an, e.an, e.k).one().n) : null;
    return Response.json({ toplam: this.n, ust, ben, silindi: m.sil });
  }
}
