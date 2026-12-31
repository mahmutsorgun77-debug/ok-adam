// Ülke haritasını şehir bölgelerine ayırır: node tools/build-kale.mjs. Girdi: www/data/dunya.json yerine tools/dunya.json
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { SEHIRLER } from './sehirler.mjs';
const C = globalThis.ClipperLib = createRequire(import.meta.url)('clipper-lib'); const { izdusum, kutu, alan, icinde, K } = await import('../www/js/toprak.js');
const yol = p => new URL(p, import.meta.url), veri = JSON.parse(fs.readFileSync(yol('./dunya.json')));
const EK = { AD: 'ES', SM: 'IT', VA: 'IT', MC: 'FR', LI: 'CH', HK: 'CN', MO: 'CN' }, ATLA = new Set('IM FO AX MT BH SG MV JE GG'.split(' ')), NZ = C.PolyFillType.pftNonZero, EO = C.PolyFillType.pftEvenOdd;
const coz = u => u.r.map(d => { const h = []; let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; h.push({ X: x * 10, Y: y * 10 }); } return h; });
const SOL = -26 * K, SAG = 192.4 * K, UST = izdusum(0, 81.5).y, DIP = izdusum(0, -13).y;
const islem = (t, a, b, f = EO) => { const c = new C.Clipper(), o = new C.Paths(); c.AddPaths(a, 0, true); if (b.length) c.AddPaths(b, 1, true); c.Execute(t, o, f, f); return o; };
const genis = (r, g) => { const o = new C.ClipperOffset(2), s = new C.Paths(); o.AddPaths(r, C.JoinType.jtMiter, C.EndType.etClosedPolygon); o.Execute(s, g); return s; };
const oyunda = new Set(SEHIRLER.map(s => s.cc)), kara = new Map(), notr = [];
for (const u of veri) {
  if (ATLA.has(u.k)) continue; const r = coz(u), k = EK[u.k] ?? u.k;
  if (!oyunda.has(k)) { const b = kutu(r); if (b.x1 > SOL && b.x0 < SAG && b.y0 < izdusum(0, -40).y && b.x0 > -30 * K && u.k !== 'GL') notr.push(...r); continue; }
  const uygun = r.filter(h => { const b = kutu([h]), x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2; return x > SOL && x < SAG && y > UST && y < DIP && !(x < -2 * K && y > izdusum(0, 34).y); });
  kara.set(k, [...(kara.get(k) ?? []), ...uygun]);
}
const bolge = SEHIRLER.map(s => {
  const p = izdusum(s.lon, s.lat); let h = [[SOL - 1e6, -3e6], [SAG + 1e6, -3e6], [SAG + 1e6, 3e6], [SOL - 1e6, 3e6]];
  for (const o of SEHIRLER) if (o !== s && o.cc === s.cc) { // iki şehrin orta dikmesiyle kes
    const q = izdusum(o.lon, o.lat), nx = q.x - p.x, ny = q.y - p.y, c = (q.x * q.x + q.y * q.y - p.x * p.x - p.y * p.y) / 2, f = v => v[0] * nx + v[1] * ny - c, y = [];
    h.forEach((a, i) => { const b = h[(i + 1) % h.length], fa = f(a), fb = f(b); if (fa <= 0) y.push(a); if ((fa < 0) !== (fb < 0)) { const t = fa / (fa - fb); y.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); h = y;
  }
  const tam = islem(C.ClipType.ctUnion, kara.get(s.cc), [], NZ), r = islem(C.ClipType.ctIntersection, tam, [h.map(([x, y]) => ({ X: Math.round(x), Y: Math.round(y) }))], NZ);
  if (!r.length) throw s.id + ' boş'; if (!icinde(r, p.x, p.y)) console.warn('şehir bölgesinin dışında:', s.id);
  return { ...s, x: Math.round(p.x), y: Math.round(p.y), a: Math.round(alan(r)), r: genis(r, 18).filter(h => h.length > 2) }; // hafif taşma: birleşince arada çizgi kalmaz
});
// Komşuluk: değen bölgeler; ayrıca yakın kıyılar ve adaları bağlayan en kısa deniz yolları
const nok = bolge.map(b => { const l = []; for (const h of b.r) for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length], n = Math.max(1, Math.ceil(Math.hypot(q.X - p.X, q.Y - p.Y) / 2500)); for (let j = 0; j < n; j++) l.push([p.X + (q.X - p.X) * j / n, p.Y + (q.Y - p.Y) * j / n]); } return l; }), kt = bolge.map(b => kutu(b.r));
const hucre = nok.map(l => { const m = new Map(); for (const p of l) { const k = Math.floor(p[0] / 5000) + ',' + Math.floor(p[1] / 5000); m.has(k) ? 0 : m.set(k, p); } return [...m.values()]; });
const cift = []; for (let i = 0; i < bolge.length; i++) for (let j = i + 1; j < bolge.length; j++) { let d = 1e12; for (const a of hucre[i]) for (const b of hucre[j]) { const e = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (e < d) d = e; } cift.push([i, j, Math.sqrt(d) / K]); }
const deger = (i, j) => { let n = 0; const a = new Set(nok[i].map(p => Math.round(p[0] / 1200) + ',' + Math.round(p[1] / 1200))); for (const p of nok[j]) { const x = Math.round(p[0] / 1200), y = Math.round(p[1] / 1200); if (a.has(x + ',' + y) && ++n > 2) return true; } return false; };
const komsu = [], ana = bolge.map((_, i) => i), bul = i => ana[i] === i ? i : ana[i] = bul(ana[i]);
for (const [i, j, d] of cift.sort((a, b) => a[2] - b[2])) { const kar = d < .7 && deger(i, j), ayri = bul(i) !== bul(j); if (kar || d < 1.6 && !kar && d > .02 || ayri) { if (!kar && !ayri && komsu.some(([a, b, s]) => !s && (a === i && b === j))) continue; komsu.push([i, j, kar ? 0 : 1]); ana[bul(i)] = bul(j); } }
const yaz = r => r.map(h => { let x = 0, y = 0; const o = []; for (const p of h) { const a = Math.round(p.X / 10), b = Math.round(p.Y / 10); if (o.length && a === x && b === y) continue; o.push(a - x, b - y); x = a; y = b; } return o; }).filter(h => h.length > 5);
const kes = [[{ X: SOL - 4e5, Y: UST }, { X: SAG, Y: UST }, { X: SAG, Y: izdusum(0, -36).y }, { X: SOL - 4e5, Y: izdusum(0, -36).y }]], nt = genis(islem(C.ClipType.ctIntersection, islem(C.ClipType.ctUnion, genis(notr, 30), [], NZ), kes, NZ), 0).map(h => h.filter((p, i) => i % 2 === 0 || h.length < 40));
fs.writeFileSync(yol('../www/data/kaleler.json'), JSON.stringify({ bolge: 0, komsu, notr: yaz(nt) }).replace('"bolge":0', () => '"bolge":[\n' + bolge.map(({ lon, lat, ...b }) => JSON.stringify({ ...b, enlem: lat, r: yaz(b.r) })).join(',\n') + '\n]'));
console.log(bolge.length, 'bölge', komsu.length, 'komşuluk', komsu.filter(k => k[2]).length, 'deniz', fs.statSync(yol('../www/data/kaleler.json')).size);
console.log(['istanbul', 'londra', 'tokyo', 'kudus', 'pekin'].map(id => { const i = bolge.findIndex(b => b.id === id); return id + ': ' + komsu.filter(k => k[0] === i || k[1] === i).map(k => bolge[k[0] === i ? k[1] : k[0]].id + (k[2] ? '~' : '')).join(' '); }).join('\n'));
// Ülke adları (bugünkü çağ için)
const D = JSON.parse(fs.readFileSync(yol('../www/data/kaleler.json'))); D.ulke = Object.fromEntries(veri.filter(u => oyunda.has(u.k)).map(u => [u.k, [u.ad, u.en]]));
fs.writeFileSync(yol('../www/data/kaleler.json'), '{"ulke":' + JSON.stringify(D.ulke) + ',\n"komsu":' + JSON.stringify(D.komsu) + ',\n"notr":' + JSON.stringify(D.notr) + ',\n"bolge":[\n' + D.bolge.map(b => JSON.stringify(b)).join(',\n') + '\n]}');
