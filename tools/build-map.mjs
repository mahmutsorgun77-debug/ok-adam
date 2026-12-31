// Natural Earth (world-atlas 50m) verisini oyunun harita dosyasına çevirir.
// Çalıştır: npm run harita
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const topo = req('world-atlas/countries-50m.json');
const { feature, neighbors } = req('topojson-client');
const iso = req('i18n-iso-countries');
const Clip = req('clipper-lib');
iso.registerLocale(req('i18n-iso-countries/langs/tr.json')); iso.registerLocale(req('i18n-iso-countries/langs/en.json'));

const ADLAR = { HK: 'Hong Kong', MO: 'Makao', PS: 'Filistin', CZ: 'Çekya', SZ: 'Esvatini', CV: 'Yeşil Burun Adaları',
  CD: 'Kongo DC', CG: 'Kongo', MM: 'Myanmar', TL: 'Doğu Timor', BY: 'Belarus', CY: 'Güney Kıbrıs', BL: 'Saint Barthélemy', MU: 'Mauritius' };
const EN = { US: 'United States', RU: 'Russia', IR: 'Iran', CZ: 'Czechia', CN: 'China', GM: 'Gambia', TZ: 'Tanzania', CD: 'DR Congo', CG: 'Congo', KP: 'North Korea', KR: 'South Korea', LA: 'Laos', SY: 'Syria', PS: 'Palestine', MM: 'Myanmar', VN: 'Vietnam', XS: 'Somaliland', XK: 'Kosovo', XN: 'Northern Cyprus', TR: 'Türkiye', VA: 'Vatican City', BN: 'Brunei', MK: 'North Macedonia', FM: 'Micronesia', MD: 'Moldova', TW: 'Taiwan', MO: 'Macau', FK: 'Falkland Islands' };
const KODSUZ = { Somaliland: ['XS', 'Somaliland'], Kosovo: ['XK', 'Kosova'], 'N. Cyprus': ['XN', 'Kuzey Kıbrıs'] };
const kodu = g => KODSUZ[g.properties.name]?.[0] ?? (g.properties.name === 'Indian Ocean Ter.' ? 'AU' : g.id && iso.numericToAlpha2(g.id));

const D = Math.PI / 180, K = 10000;
const izdusum = ([lon, lat]) => ({ X: Math.round(lon * 1000) * 10, Y: Math.round(-1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * D)) / D * 1000) * 10 });
globalThis.ClipperLib = Clip; const { alan } = await import('../www/js/toprak.js'); // oyunla aynı alan hesabı

// 180. meridyeni aşan halkaları sürekli yap; dünya Bering Boğazı'ndan (-168,2°) açılır
const surekli = r => { let o = r[0][0]; const h = r.map(([x, y]) => { while (x - o > 180) x -= 360; while (x - o < -180) x += 360; o = x; return [x, y]; });
  const xs = h.map(p => p[0]), orta = (Math.min(...xs) + Math.max(...xs)) / 2, kay = orta < -168.2 ? 360 : orta > 191.8 ? -360 : 0;
  return h.map(([x, y]) => [x + kay, y]); };

const geos = topo.objects.countries.geometries, komsu = neighbors(geos), ulkeler = new Map();
geos.forEach((g, i) => {
  const k = kodu(g); if (!k || k === 'AQ') return;
  const f = feature(topo, g).geometry, polys = f.type === 'Polygon' ? [f.coordinates] : f.coordinates;
  const u = ulkeler.get(k) ?? { k, ad: ADLAR[k] ?? KODSUZ[g.properties.name]?.[1] ?? iso.getName(g.id, 'tr'), en: EN[k] ?? iso.getName(g.id, 'en'), ham: [], n: new Set() };
  for (const p of polys) for (const r of p) u.ham.push(surekli(r.slice(0, -1)).map(izdusum));
  komsu[i].forEach(j => u.n.add(kodu(geos[j])));
  ulkeler.set(k, u);
});
const liste = [...ulkeler.values()];
for (const u of liste) {
  u.r = Clip.Clipper.SimplifyPolygons(u.ham, Clip.PolyFillType.pftEvenOdd).filter(r => r.length > 2);
  u.a = alan(u.r);
}
// Komşu ülkeler aynı renge düşmesin
liste.sort((a, b) => b.n.size - a.n.size || b.a - a.a);
const say = [0, 0, 0, 0, 0, 0];
for (const u of liste) {
  const dolu = new Set([...u.n].map(k => ulkeler.get(k)?.c));
  u.c = [0, 1, 2, 3, 4, 5].filter(c => !dolu.has(c)).sort((a, b) => say[a] - say[b])[0] ?? 0; say[u.c]++;
}
liste.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
// Halkalar: ilk nokta mutlak, sonrakiler fark (1/1000 derece)
const satir = u => JSON.stringify({ k: u.k, ad: u.ad, en: u.en, a: +u.a.toFixed(2), c: u.c, r: u.r.map(r => { let x = 0, y = 0;
  return r.flatMap(p => { const o = [Math.round(p.X / 10) - x, Math.round(p.Y / 10) - y]; x += o[0]; y += o[1]; return o; }); }) });
fs.writeFileSync(new URL('../tools/dunya.json', import.meta.url), '[\n' + liste.map(satir).join(',\n') + '\n]\n');
console.log(liste.length, 'ülke;', ['TR', 'DE', 'IR', 'GB', 'RU', 'VA'].map(k => k + ' ' + Math.round(ulkeler.get(k).a)).join(', '));
