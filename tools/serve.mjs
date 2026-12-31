// Oyunu ve arkadaş odalarını aynı adresten sunar.
import http from 'node:http'; import { webcrypto } from 'node:crypto'; import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws'; import { Odalar, hazirla } from '../sunucu/oda.mjs'; import { Sira } from '../sunucu/dosya-sira.mjs';
const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'www');
const tur = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const port = process.env.PORT || 5173, UYGULAMA = ['https://localhost', 'capacitor://localhost']; // telefondaki uygulamanın kaynağı
// Ev ağı adresi (192.168…) sanal ağ bağdaştırıcılarından önce gelsin
const adresler = () => Object.values(os.networkInterfaces()).flat().filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => a.address).sort((a, b) => b.startsWith('192.168.') - a.startsWith('192.168.')).map(a => `http://${a}:${port}`);
globalThis.crypto ??= webcrypto; hazirla(JSON.parse(fs.readFileSync(path.join(kok, 'data', 'kaleler.json'))));
const sira = new Sira(path.join(process.env.VERI || path.join(kok, '..', 'veri'), 'siralama.json'));
const bizden = q => { try { return UYGULAMA.includes(q.headers.origin) || new URL(q.headers.origin).host === q.headers.host; } catch { return false; } }; // başka siteler kullanamaz
/** Genel sıra: POST /sira { kimlik, ad, san } */
function siraYanit(q, s) {
  if (!bizden(q)) { s.writeHead(403); return s.end(); } const b = { 'access-control-allow-origin': q.headers.origin, 'access-control-allow-headers': 'content-type', vary: 'origin', 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (q.method === 'OPTIONS') { s.writeHead(204, b); return s.end(); } if (q.method !== 'POST') { s.writeHead(405, b); return s.end(); } if (!sira.izin(q.socket.remoteAddress)) { s.writeHead(429, b); return s.end('{}'); }
  let v = ''; q.setEncoding('utf8'); q.on('data', p => { v += p; if (v.length > 1000) q.destroy(); }); q.on('error', () => {}); q.on('end', async () => { let y; try { y = await sira.sor(JSON.parse(v)); } catch { s.writeHead(400, b); return s.end('{}'); } s.writeHead(200, b); s.end(JSON.stringify(y)); });
}
for (const x of ['SIGINT', 'SIGTERM']) process.on(x, () => { sira.yaz(); process.exit(); });
const sunucu = http.createServer((q, s) => {
  let yol; try { yol = decodeURIComponent(q.url.split('?')[0]); } catch { s.writeHead(400); return s.end(); }
  if (yol === '/oda-durum') { s.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return s.end(JSON.stringify({ oda: true, adres: adresler() })); }
  if (yol === '/sira') return siraYanit(q, s);
  const p = path.join(kok, yol.replace(/\/$/, '/index.html'));
  if (yol.includes('\0') || !p.startsWith(kok + path.sep) || !fs.statSync(p, { throwIfNoEntry: false })?.isFile()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': tur[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).on('error', () => s.destroy()).pipe(s);
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 }), odalar = new Odalar();
sunucu.on('upgrade', (q, soket, bas) => {
  if (q.url !== '/oda-baglan' || !bizden(q)) return soket.destroy(); wss.handleUpgrade(q, soket, bas, ws => wss.emit('connection', ws));
});
wss.on('connection', ws => {
  const b = odalar.bagla({ gonder: m => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }, kapat: () => ws.close(4001) }); let sayac = 0, an = 0; ws.canli = true;
  ws.on('pong', () => { ws.canli = true; }); ws.on('error', () => {}); ws.on('close', () => b.koptu());
  ws.on('message', v => { const s = Math.floor(Date.now() / 1000); if (s !== an) { an = s; sayac = 0; } if (++sayac > 30) return; try { b.mesaj(JSON.parse(v)); } catch (e) { if (!(e instanceof SyntaxError)) console.error('Oda hatası:', e); } });
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.canli) { ws.terminate(); continue; } ws.canli = false; ws.ping(); } }, 15000);
sunucu.listen(port, () => {
  console.log('Bu bilgisayar: http://localhost:' + port); for (const a of adresler()) console.log('Aynı Wi-Fi’daki telefon ya da tablet: ' + a);
});
