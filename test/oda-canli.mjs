// Oda sunucusunu ağ üzerinden iki oyuncu gibi dener: node test/oda-canli.mjs http://localhost:5173 [sira]
// "sira" yazılırsa genel sıraya da deneme kaydı ekler; yayındaki adreste kullanma.
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { WebSocket } from 'ws';
import '../sunucu/clipper.mjs'; const { Dunya } = await import('../www/js/dunya.js');
const kok = process.argv[2] ?? 'http://localhost:5173', son = setTimeout(() => { console.error('Süre doldu'); process.exit(1); }, 50000);
const al = async (yol, g) => { const y = await fetch(kok + yol, g); assert.ok(y.ok, `${yol}: ${y.status}`); return y.json(); };
assert.equal((await al('/oda-durum')).oda, true);
const gonder = m => al('/sira', { method: 'POST', headers: { origin: kok, 'content-type': 'application/json' }, body: JSON.stringify(m) });
assert.ok(Array.isArray((await gonder({})).ust)); if (process.argv[3] === 'sira') { const y = await gonder({ kimlik: 'ab'.repeat(16), ad: 'Deneme', san: 120 }); assert.equal(y.ben.san, 120); assert.equal(y.ben.no, 1); const z = await gonder({ kimlik: 'ab'.repeat(16), sil: true }); assert.equal(z.silindi, true); assert.equal(z.ben, null); assert.equal(z.toplam, y.toplam - 1); console.log('sıralama kaydı silindi'); }
console.log('durum ve sıralama tamam');
function oyuncu() {
  const ws = new WebSocket(kok.replace(/^http/, 'ws') + '/oda-baglan', { origin: kok }), gelen = [], bekleyen = []; ws.on('error', e => { console.error('Bağlantı:', e.message); process.exit(1); });
  ws.on('message', v => { const m = JSON.parse(v), i = bekleyen.findIndex(b => b.f(m)); if (i >= 0) bekleyen.splice(i, 1)[0].c(m); else gelen.push(m); });
  return { ws, acik: new Promise(c => ws.on('open', c)), yolla: m => ws.send(JSON.stringify(m)), bekle: f => { const i = gelen.findIndex(f); return i >= 0 ? Promise.resolve(gelen.splice(i, 1)[0]) : new Promise(c => bekleyen.push({ f, c })); } };
}
const a = oyuncu(), b = oyuncu(); await Promise.all([a.acik, b.acik]);
a.yolla({ t: 'kur', ad: 'Bir' }); const g = await a.bekle(m => m.t === 'giris'); b.yolla({ t: 'katil', ad: 'İki', kod: g.kod }); const h = await b.bekle(m => m.t === 'giris'); await a.bekle(m => m.t === 'durum' && m.oyuncular.length === 2);
a.yolla({ t: 'basla' }); const ilk = await a.bekle(m => m.t === 'durum' && m.asama === 'sec'); const sira = ilk.siradaki === g.id ? [[a, 'TR'], [b, 'GR']] : [[b, 'GR'], [a, 'TR']];
sira[0][0].yolla({ t: 'sec', k: sira[0][1] }); await sira[1][0].bekle(m => m.t === 'durum' && m.asama === 'sec' && m.siradaki === (sira[1][0] === a ? g.id : h.id)); sira[1][0].yolla({ t: 'sec', k: sira[1][1] });
await a.bekle(m => m.t === 'durum' && m.asama === 'oyun'); await a.bekle(m => m.t === 'cuzdan'); console.log('oda kuruldu, devletler seçildi');
const d = new Dunya(JSON.parse(fs.readFileSync(new URL('../www/data/kaleler.json', import.meta.url))), 'bugun'), tr = d.ulke.get('TR'), hedef = [...d.ulke.get('GR').kaleler].find(k => d.ulasir(k, tr)); assert.ok(hedef);
a.yolla({ t: 'saldir', k: hedef.id }); const s = await a.bekle(m => m.t === 'savas'); await b.bekle(m => m.t === 'saldiriHaber' && m.k === hedef.id); a.yolla({ t: 'sonuc', id: s.id, kazandi: false, vurulan: 3, atilan: 5 });
const x = await b.bekle(m => m.t === 'savasBitti'); assert.equal(x.kazandi, false); assert.equal(x.k, hedef.id); a.yolla({ t: 'cik' }); await b.bekle(m => m.t === 'durum' && m.asama === 'bitti'); console.log('savaş ve oyun sonu tamam'); clearTimeout(son); process.exit(0);
