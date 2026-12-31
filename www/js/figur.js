// Savaşta çizilenlerin hazır resimleri: her asker türü bir kez ayrıntılı çizilir, sonra kare kare resim olarak basılır.
// Her karede yüzlerce çizgi çizmek telefonu yavaşlatıyordu; hazır resimde asker başına iki basım yeter.
import { govdeCiz, kolYayCiz, kilicCiz, kalkanCiz, okCiz, bulutCiz, bayrakBezi, adim, MUREKKEP } from './cizim.js';
export const YURU = 14, DUR = 8, GER = 12; // yürüyüş, duruş ve yay germe kareleri
const TAM = Math.PI * 2, H = { x: 38, y: 108, w: 66, h: 118 }, KOL = { x: 17, y: 29, w: 80, h: 58 }, SIRA = 11;
const sayfalar = new Map(), kucuk = new Map();
/** Uygulama arka plandan dönünce ekran kartındaki resimler silinmiş olabilir: hepsi yeniden çizilir. */
export function temizle() { sayfalar.clear(); kucuk.clear(); bayraklar.clear(); }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) temizle(); });
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

/** ad: rol; q: birim başına piksel; o: govdeCiz seçenekleri. Aynı görünüm ve boyda yeniden çizilmez. */
export function sayfa(ad, q, o) {
  const imza = JSON.stringify([o.tur, o.renk, o.bant, o.gor]), e = sayfalar.get(ad); if (e && e.imza === imza && e.q > q * .85 && e.q < q * 1.6) return e;
  const kw = Math.ceil(H.w * q), kh = Math.ceil(H.h * q), govde = tuval(kw * SIRA, kh * Math.ceil((YURU + DUR) / SIRA)), g = govde.getContext('2d'), z = [];
  for (let i = 0; i < YURU + DUR; i++) {
    const p = i < YURU ? i / YURU * TAM : (i - YURU) / DUR * TAM, a = i < YURU ? adim(true, p) : { ad: 0, z: Math.sin(p) * .8, dal: Math.sin(p * 2) * 2 }; z.push(a.z);
    g.setTransform(q, 0, 0, q, i % SIRA * kw + H.x * q, (i / SIRA | 0) * kh + H.y * q); govdeCiz(g, { ...o, yurur: i < YURU, ...a });
  }
  const s = { imza, q, kw, kh, govde, z, beyaz: null, kol: null, kilic: null, kalkan: null };
  const parca = (n, f) => { const w = Math.ceil(KOL.w * q), h = Math.ceil(KOL.h * q), c = tuval(w * Math.min(n, 4), h * Math.ceil(n / 4)), g = c.getContext('2d'); for (let i = 0; i < n; i++) { g.setTransform(q, 0, 0, q, i % 4 * w + KOL.x * q, (i / 4 | 0) * h + KOL.y * q); f(g, i); } return { c, w, h }; };
  if (o.tur === 'kilicli') { s.kilic = parca(1, g => kilicCiz(g, o)); s.kalkan = parca(1, g => { g.translate(0, -8); kalkanCiz(g, o); }); } else s.kol = parca(GER + 1, (g, i) => kolYayCiz(g, { ...o, ger: i / GER }));
  sayfalar.set(ad, s); return s;
}
/** Ayak noktası 0, 0 iken gövdenin i. karesi. */
export function govdeBas(g, s, i) { g.drawImage(s.govde, i % SIRA * s.kw, (i / SIRA | 0) * s.kh, s.kw, s.kh, -H.x, -H.y, s.kw / s.q, s.kh / s.q); }
/** Vurulunca parlayan beyaz hâli; ilk vuruşta yarı boyda hazırlanır. */
export function beyazBas(g, s, i) {
  if (!s.beyaz) { const c = s.beyaz = tuval(s.govde.width / 2, s.govde.height / 2), b = c.getContext('2d'); b.drawImage(s.govde, 0, 0, c.width, c.height); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fff'; b.fillRect(0, 0, c.width, c.height); }
  g.drawImage(s.beyaz, i % SIRA * s.kw / 2, (i / SIRA | 0) * s.kh / 2, s.kw / 2, s.kh / 2, -H.x, -H.y, s.kw / s.q, s.kh / s.q);
}
/** Dalgalanan bayrak: bir dalga boyu 30 kareye ilk görünüşünde çizilir. x, y direğin dibi. */
const bayraklar = new Map(), DALGA = 30;
export function bayrakBas(g, yan, q, x, y, b, bez, T) {
  if (!bez) return; const w = Math.ceil(66 * b * q), h = Math.ceil(52 * b * q); let s = bayraklar.get(yan); if (!s || s.bez !== bez || s.w !== w || !s.c.width) { s = { bez, w, h, c: tuval(w * 6, h * 5), var: new Set() }; s.g = s.c.getContext('2d'); bayraklar.set(yan, s); }
  const i = Math.floor(T * 4 / TAM * DALGA) % DALGA, sx = i % 6 * w, sy = (i / 6 | 0) * h; if (!s.var.has(i)) { s.var.add(i); s.g.setTransform(q, 0, 0, q, sx, sy + 125 * b * q); bayrakBezi(s.g, 0, 0, b, bez, i / DALGA * TAM / 4, 26); }
  g.drawImage(s.c, sx, sy, w, h, x, y - 125 * b, w / q, h / q);
}
/** Omuz 0, 0 iken kol, kılıç ya da kalkan. */
export function kolBas(g, s, p, i = 0, dy = 0) { g.drawImage(p.c, i % 4 * p.w, (i / 4 | 0) * p.h, p.w, p.h, -KOL.x, -KOL.y + dy, p.w / s.q, p.h / s.q); }

/** Küçük resimler: ok, gölge, toz, bulut... ciz(g) birim ölçüsünde çizer; x, y sol üst köşeye uzaklık. */
function resim(ad, q, x, y, w, h, ciz) { let r = kucuk.get(ad); if (r && r.q > q * .85 && r.q < q * 1.6) return r; const c = tuval(w * q, h * q), g = c.getContext('2d'); g.setTransform(q, 0, 0, q, x * q, y * q); ciz(g); r = { c, q, x, y, w: c.width / q, h: c.height / q }; kucuk.set(ad, r); return r; }
export const bas = (g, r) => g.drawImage(r.c, -r.x, -r.y, r.w, r.h);
/** Ok; izli olanın arkasında soluk bir hız çizgisi vardır. */
export const okResmi = (q, stil, izli) => resim(`ok${stil ? stil.k ?? JSON.stringify(stil) : ''}${izli ? 1 : 0}`, q, izli ? 104 : 42, 8, izli ? 112 : 50, 16, g => {
  if (izli) { const f = g.createLinearGradient(-102, 0, -30, 0); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(1, 'rgba(255,255,255,.75)'); g.fillStyle = f; g.beginPath(); g.moveTo(-102, 0); g.lineTo(-30, -2.4); g.lineTo(-30, 2.4); g.fill(); } okCiz(g, 0, 0, 0, 1, stil);
});
export const golge = q => resim('golge', q, 24, 8, 48, 16, g => { g.scale(1, .3); const f = g.createRadialGradient(0, 0, 4, 0, 0, 23); f.addColorStop(0, 'rgba(8,20,30,.42)'); f.addColorStop(.6, 'rgba(8,20,30,.26)'); f.addColorStop(1, 'rgba(8,20,30,0)'); g.fillStyle = f; g.fillRect(-24, -24, 48, 48); });
export const toz = q => resim('toz', q, 14, 14, 28, 28, g => { const f = g.createRadialGradient(-3, -4, 1, 0, 0, 13); f.addColorStop(0, 'rgba(255,255,255,.95)'); f.addColorStop(.7, 'rgba(238,230,214,.8)'); f.addColorStop(1, 'rgba(238,230,214,0)'); g.fillStyle = f; g.fillRect(-14, -14, 28, 28); });
export const parilti = q => resim('parilti', q, 26, 26, 52, 52, g => { const f = g.createRadialGradient(0, 0, 1, 0, 0, 20); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(.4, 'rgba(255,226,120,.75)'); f.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = f; g.fillRect(-26, -26, 52, 52); g.fillStyle = '#fff3c0'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 6 : i % 4 ? 17 : 25, a = i * TAM / 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
export const nokta = q => resim('nokta', q, 8, 8, 16, 16, g => { g.fillStyle = '#fff'; g.strokeStyle = MUREKKEP; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 5.4, 0, TAM); g.fill(); g.stroke(); });
export const bulut = q => resim('bulut', q, 24, 42, 104, 70, g => bulutCiz(g, 0, 0, 1));
/** Havada süzülen: karda tane, çölde kum, bozkırda polen, tropikte yaprak. */
export const zerre = (q, tur) => resim('zerre' + tur, q, 7, 7, 14, 14, g => {
  if (tur === 'tropik' || tur === 'bozkir') { g.fillStyle = tur === 'tropik' ? '#c5ec7c' : '#fff'; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(0, -4.5, 5, 0); g.quadraticCurveTo(0, 3, -5, 0); g.fill(); } else { g.fillStyle = tur === 'kar' ? '#fff' : '#fff0c8'; g.beginPath(); g.arc(0, 0, tur === 'kar' ? 3.4 : 2.2, 0, TAM); g.fill(); }
});
/** Yaralanınca ekranın kenarlarını saran kızıllık. */
export const kizil = () => resim('kizil', 1, 0, 0, 64, 64, g => { const f = g.createRadialGradient(32, 32, 14, 32, 32, 46); f.addColorStop(0, 'rgba(227,20,43,.12)'); f.addColorStop(1, 'rgba(227,20,43,.85)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); });
/** Kenarlı yazı; aynı yazı yeniden çizilmez. b: piksel boyu. */
const yazilar = new Map();
export function yaziResmi(m, b, renk, kalin, aile) {
  b = Math.round(b); const ad = `${m}|${b}|${renk}`; let r = yazilar.get(ad); if (r) return r; if (yazilar.size > 80) yazilar.delete(yazilar.keys().next().value);
  const c = tuval(1, 1), g = c.getContext('2d'), font = `800 ${b}px ${aile}`; g.font = font; const w = g.measureText(m).width + kalin * 2 + 6, h = b * 1.5 + kalin * 2; c.width = Math.ceil(w); c.height = Math.ceil(h);
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = MUREKKEP; g.lineWidth = kalin; g.strokeText(m, c.width / 2, c.height / 2 + b * .06); g.strokeText(m, c.width / 2, c.height / 2); g.fillStyle = renk; g.fillText(m, c.width / 2, c.height / 2); r = { c, w: c.width, h: c.height }; yazilar.set(ad, r); return r;
}
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', () => { if (!document.hidden) yazilar.clear(); }); document.fonts?.ready.then(() => yazilar.clear()); }
