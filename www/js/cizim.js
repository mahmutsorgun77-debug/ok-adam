// Çöp adamlar, ok ve savaş alanı manzarası.
import { OMUZ, YC } from './savas-motor.js';
export const PALET = {
  bozkir: { gok: ['#4fb4de', '#d8f0ea'], gunes: '#fff3b8', uzak: '#8cbfae', yakin: '#5b9a6a', yer: '#86b94f', on: '#6aa03c', iz: '#5a8c31', kale: '#8a7f78', yol: '#cfb27a', tas: '#9aa39a', ot: '#a6d468', kaleA: '#b3a89f' },
  col: { gok: ['#f08a4b', '#ffe2a6'], gunes: '#fff1c4', uzak: '#dc9560', yakin: '#c2703c', yer: '#eec074', on: '#dba550', iz: '#c48f3d', kale: '#a86f43', yol: '#f7dca0', tas: '#c08a55', ot: '#fff', kaleA: '#cf9762' },
  kar: { gok: ['#6fa6d6', '#eaf5fb'], gunes: '#ffffff', uzak: '#a8c3da', yakin: '#7698b4', yer: '#f6fbfe', on: '#dbe9f2', iz: '#bdd2df', kale: '#75818f', yol: '#d3dfe8', tas: '#8da2b1', ot: '#fff', kaleA: '#a4b0bd' },
  tropik: { gok: ['#1fa9b8', '#fbe9a4'], gunes: '#fff6c9', uzak: '#4ba690', yakin: '#1d7d60', yer: '#93c94f', on: '#74ad39', iz: '#5e952b', kale: '#7d8272', yol: '#d9c07c', tas: '#8f9a90', ot: '#b8e070', kaleA: '#a9aea0' },
};
export const MUREKKEP = '#10212e', KIRMIZI = '#e3142b';

/** Oyuncunun seçtiği iz: okun geldiği yolda, yas saniye geriye. */
export function izCiz(g, o, iz, yas) {
  const n = 9, son = Math.min(yas, .15), yer = i => { const s = i / n * son + .035; return [o.x - o.vx * s, o.y - o.vy * s + YC * s * s / 2]; }; if (son < .02) return; g.save(); g.lineCap = 'round';
  for (let i = n - 1; i >= 0; i--) { const [x, y] = yer(i), q = 1 - i / n; g.globalAlpha = q * .85;
    if (iz === 'ruzgar') { const [u, v] = yer(i + 1); g.strokeStyle = '#fff'; g.lineWidth = 1 + q * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }
    else if (iz === 'ates') { const k = Math.sin(i * 2.6 + o.x * .05) * 3; g.fillStyle = i < 2 ? '#ffe066' : i < 5 ? '#ff9d2e' : '#e3142b'; g.beginPath(); g.arc(x, y + k, 1.5 + q * 5.5, 0, 7); g.fill(); }
    else if (iz === 'yildiz' && i % 2 === 0) { const k = Math.sin(i * 1.7) * 6, r = 2.5 + q * 5; g.fillStyle = i % 4 ? '#fff' : '#ffd23f'; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, u = j % 2 ? r * .35 : r; g.lineTo(x + Math.cos(a) * u, y + k + Math.sin(a) * u); } g.fill(); } }
  g.restore();
}
const DUZ_OK = {}, tam = Math.PI * 2;
export const DUSMAN = '#4a1420';
/** Ok: ucu x, y'de. Açık kenar çizgisi her zeminde seçilmesini sağlar. */
export function okCiz(g, x, y, a, b = 1, { govde = '#6b3d1a', uc = '#dfe7ec', tuy = '#fff' } = DUZ_OK) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(b, b); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = MUREKKEP; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-33, 0); g.lineTo(-4, 0); g.stroke(); g.strokeStyle = govde; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .9; g.beginPath(); g.moveTo(-24, -.7); g.lineTo(-7, -.7); g.stroke();
  g.fillStyle = uc; g.strokeStyle = MUREKKEP; g.lineWidth = 1.3; g.beginPath(); g.moveTo(5, 0); g.lineTo(-7, -5); g.lineTo(-4.5, 0); g.lineTo(-7, 5); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = tuy; g.lineWidth = 1; g.beginPath(); g.moveTo(-35, 0); g.lineTo(-39, -5); g.lineTo(-29, -5); g.lineTo(-24, 0); g.lineTo(-29, 5); g.lineTo(-39, 5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-35, 0); g.lineTo(-25, 0); g.stroke(); g.restore();
}
const cizgi = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const sekil = (g, r, ...p) => { g.fillStyle = r; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); };
const iriMi = tur => tur === 'buyuk' || tur === 'komutan', KENAR = 3.2; // açık dış çizginin eklediği kalınlık
/** Adımın duruşu: ad bacak açıklığı, z gövdenin inip kalkması, dal kumaşın savruluşu. */
export const adim = (yurur, faz, t = 0) => yurur ? { ad: Math.sin(faz) * 12, z: Math.abs(Math.cos(faz)) * 2.4, dal: Math.sin(faz + 1) * 2.6 } : { ad: 0, z: Math.sin(t * 2.4 + faz) * .7, dal: Math.sin(t * 4.8 + faz) * 2 };
/** Kolların dışındaki her şey. Ayak noktası 0, 0; sağa bakar. */
export function govdeCiz(g, { tur = '', renk = MUREKKEP, bant = KIRMIZI, gor, sadak = true, yurur = false, ad = 0, z = 0, dal = 0 }) {
  const iri = iriMi(tur), kalin = iri ? 6.4 : 5, dus = renk === DUSMAN, dur = yurur ? 0 : 9, oku = tur !== 'kilicli' && !iri && sadak; g.lineCap = g.lineJoin = 'round';
  if (gor || tur === 'komutan') { // pelerin
    g.strokeStyle = MUREKKEP; g.lineWidth = 1.5; g.fillStyle = bant; g.beginPath(); g.moveTo(2, -52 - z); g.quadraticCurveTo(-12, -46 - z, -17 - dal, -22 - z + dal); g.quadraticCurveTo(-13 - dal, -20 - z, -9 - dal * .5, -23 - z); g.quadraticCurveTo(-5, -20 - z, -1, -25 - z); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(10,25,35,.25)'; g.beginPath(); g.moveTo(1, -50 - z); g.quadraticCurveTo(-8, -40 - z, -9 - dal * .5, -23 - z); g.quadraticCurveTo(-5, -20 - z, -1, -25 - z); g.fill();
  }
  if (oku) { // sırttaki sadak
    g.save(); g.translate(-6, -43 - z); g.rotate(-.42); g.strokeStyle = MUREKKEP; g.lineWidth = 1.4; for (const x of [-2.4, 0, 2.4]) { cizgi(g, x, -10, x, -16); sekil(g, '#fff', x - 1.8, -20, x + 1.8, -20, x + 1.8, -15, x, -13.5, x - 1.8, -15); } sekil(g, dus ? '#7a3a22' : '#8a4b1c', -4.2, -11, 4.2, -11, 3.4, 11, -3.4, 11); g.fillStyle = '#e0b04a'; g.fillRect(-3.6, -9.6, 7.2, 2.6); g.restore();
  }
  const bacak = i => { const a = (i ? -1 : 1) * (ad + dur); cizgi(g, 0, -27 - z, a * .55 + 3, -14, a, -2, a + 5, -1.6); };
  const iskelet = () => { bacak(1); bacak(0); cizgi(g, 0, -27 - z, 1, -51 - z); g.beginPath(); g.arc(2, -61 - z, 9.2 + (g.lineWidth > kalin ? KENAR / 2 : 0), 0, tam); g.fill(); };
  g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = kalin + KENAR; iskelet(); g.strokeStyle = g.fillStyle = renk; g.lineWidth = kalin; iskelet();
  // Yelek, kemer
  const w = iri ? 1.3 : 1; g.strokeStyle = MUREKKEP; g.lineWidth = 1.4; g.fillStyle = bant; g.beginPath(); g.moveTo(-5 * w, -52 - z); g.lineTo(7 * w, -52 - z); g.lineTo(5.4 * w, -36 - z); g.lineTo(8.4 * w + dal * .3, -23 - z); g.lineTo(-6.6 * w + dal * .3, -23 - z); g.lineTo(-3.8 * w, -36 - z); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(10,25,35,.22)'; g.beginPath(); g.moveTo(-4.6 * w, -51.5 - z); g.lineTo(-.4 * w, -51.5 - z); g.lineTo(-.4, -36 - z); g.lineTo(-1 * w, -23.6 - z); g.lineTo(-6 * w, -23.6 - z); g.lineTo(-3.4 * w, -36 - z); g.fill(); g.strokeStyle = MUREKKEP; g.lineWidth = 3; g.lineCap = 'butt'; cizgi(g, -4.6 * w, -36 - z, 6.2 * w, -36 - z); g.fillStyle = '#ffd23f'; g.fillRect(.6, -37.4 - z, 3, 2.8); g.lineCap = 'round';
  // Göz: düşmanınki çatık
  if (dus) { g.fillStyle = '#ffe48a'; g.beginPath(); g.moveTo(3.4, -61.4 - z); g.lineTo(10.2, -58.6 - z); g.quadraticCurveTo(6, -54.6 - z, 3.4, -61.4 - z); g.fill(); } else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(6.6, -58.6 - z, 1.9, 2.5, 0, 0, tam); g.fill(); }
  // Alın bandı ve uçları
  g.strokeStyle = MUREKKEP; g.lineWidth = 4.2; const uc = () => { g.beginPath(); g.moveTo(-6.5, -64 - z); g.quadraticCurveTo(-13, -66 + dal - z, -18, -61 + dal - z); g.moveTo(-6.5, -64 - z); g.quadraticCurveTo(-12, -60 - dal - z, -16, -55 - dal - z); g.stroke(); }; uc(); g.strokeStyle = bant; g.lineWidth = 2.7; uc(); g.lineWidth = 3.8; cizgi(g, -6.5, -64.4 - z, 10.4, -64.4 - z); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; cizgi(g, -3, -65.4 - z, 8, -65.4 - z);
  g.save(); g.translate(0, -z); g.strokeStyle = MUREKKEP; g.lineWidth = 1.6;
  if (tur === 'okcu') { g.fillStyle = '#8c4a1c'; g.beginPath(); g.moveTo(-9.5, -53); g.quadraticCurveTo(-13, -68, -5, -73); g.quadraticCurveTo(-9, -77, -16, -76); g.quadraticCurveTo(-6, -84, 5, -73); g.quadraticCurveTo(12, -70, 12, -64); g.quadraticCurveTo(3, -69, -1, -60); g.quadraticCurveTo(-3, -54, -9.5, -53); g.fill(); g.stroke(); }
  if (iri || tur === 'kilicli') {
    if (tur === 'buyuk') for (const [x, k] of [[-7, -1], [11, 1]]) { g.fillStyle = '#f4ead2'; g.beginPath(); g.moveTo(x, -70); g.quadraticCurveTo(x + k * 9, -72, x + k * 9, -85); g.quadraticCurveTo(x + k * 3, -78, x - k * 3, -76); g.closePath(); g.fill(); g.stroke(); }
    const m = tur === 'komutan' ? ['#ffe48a', '#e09a12'] : ['#dfe8ee', '#7d909e'], f = g.createLinearGradient(-8, -76, 12, -62); f.addColorStop(0, m[0]); f.addColorStop(1, m[1]); g.fillStyle = f; g.beginPath(); g.arc(2, -64, 10.6, Math.PI, 0); g.lineTo(12.6, -61.5); g.lineTo(-8.6, -61.5); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1.3; cizgi(g, -8.4, -65, 12.4, -65); if (iri) { g.lineWidth = 3.2; cizgi(g, 10.6, -63, 11, -55); g.strokeStyle = m[1]; g.lineWidth = 1.6; cizgi(g, 10.6, -63, 11, -55); }
    if (tur === 'komutan') { g.strokeStyle = MUREKKEP; g.lineWidth = 1.5; g.fillStyle = KIRMIZI; g.beginPath(); g.moveTo(3, -74.5); g.quadraticCurveTo(-2, -95, -20, -87 + dal); g.quadraticCurveTo(-11, -84, -14, -76 + dal); g.quadraticCurveTo(-7, -79, -3, -73); g.closePath(); g.fill(); g.stroke(); }
    if (iri) { g.strokeStyle = MUREKKEP; g.lineWidth = 1.5; for (const x of [-6, 9]) { g.fillStyle = m[1]; g.beginPath(); g.ellipse(x, -49, 6.4, 5, x < 0 ? -.35 : .35, 0, tam); g.fill(); g.stroke(); } }
  }
  g.restore(); if (gor?.baslik && gor.baslik !== 'yok') baslikCiz(g, gor.baslik, -z);
}
/** Okçunun kolları, yayı ve gerilen oku. Omuz 0, 0; nişan yönü +x. */
export function kolYayCiz(g, { tur = '', renk = MUREKKEP, ger = 0, gor }) {
  const kalin = (iriMi(tur) ? 6.4 : 5) * .84, cek = ger * 17, n = 24 - cek, u = 15 - ger * 3; g.lineCap = g.lineJoin = 'round';
  const kol = () => { cizgi(g, 0, 0, 22, 0); cizgi(g, 0, 0, n * .3 - 7, 8 - ger * 3, n, 0); }; g.strokeStyle = '#fff'; g.lineWidth = kalin + 2.6; kol(); g.strokeStyle = renk; g.lineWidth = kalin; kol();
  const yay = () => { g.beginPath(); g.moveTo(u, -22); g.quadraticCurveTo(31, -11, 23.5, 0); g.quadraticCurveTo(31, 11, u, 22); g.stroke(); }, r = gor?.yay ?? '#a35a22'; g.strokeStyle = MUREKKEP; g.lineWidth = 5.8; yay(); g.strokeStyle = r; g.lineWidth = 3.4; yay(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(u + 2, -20); g.quadraticCurveTo(29.6, -11, 24, -3); g.stroke(); g.strokeStyle = gor ? '#ffd23f' : '#5b3417'; g.lineWidth = 5; g.lineCap = 'butt'; cizgi(g, 23.6, -3.6, 23.6, 3.6); g.lineCap = 'round';
  g.strokeStyle = '#fff'; g.lineWidth = 1.3; cizgi(g, u, -22, ger ? n - 2 : u, 0, u, 22); if (ger > .04) okCiz(g, n + 32, 0, 0, .95, gor?.ok);
}
/** Kılıç tutan kol. Omuz 0, 0. */
export function kilicCiz(g, { renk = MUREKKEP }) {
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 7; cizgi(g, 0, 0, 19, 0); g.strokeStyle = renk; g.lineWidth = 4.4; cizgi(g, 0, 0, 19, 0); g.save(); g.translate(19, 0); g.rotate(-.35); g.strokeStyle = MUREKKEP; g.lineWidth = 1.6; sekil(g, '#eef4f8', 3, -3.4, 34, -3, 42, 0, 34, 3, 3, 3.4); g.fillStyle = '#a9bac6'; g.beginPath(); g.moveTo(3.6, .3); g.lineTo(40, .3); g.lineTo(33.6, 2.3); g.lineTo(3.6, 2.7); g.fill();
  g.lineWidth = 6; cizgi(g, 3, -7.5, 3, 7.5); cizgi(g, -6, 0, 2, 0); g.strokeStyle = '#ffd23f'; g.lineWidth = 3.4; cizgi(g, 3, -7.5, 3, 7.5); g.strokeStyle = '#8a4b1c'; cizgi(g, -6, 0, 1, 0); g.restore();
}
/** Kalkan tutan kol. Omuz 0, 0. */
export function kalkanCiz(g, { renk = MUREKKEP, bant = KIRMIZI }) {
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = renk; g.lineWidth = 4.4; cizgi(g, 0, 0, 9, 11, 17, 13); const yol = k => { g.beginPath(); g.moveTo(18 - 9.5 * k, 12 - 18.5 * k); g.quadraticCurveTo(18, 12 - 24 * k, 18 + 9.5 * k, 12 - 18.5 * k); g.lineTo(18 + 9.5 * k, 12 + 2 * k); g.quadraticCurveTo(18 + 8.5 * k, 12 + 16.5 * k, 18, 12 + 23 * k); g.quadraticCurveTo(18 - 8.5 * k, 12 + 16.5 * k, 18 - 9.5 * k, 12 + 2 * k); g.closePath(); };
  g.strokeStyle = MUREKKEP; g.lineWidth = 2; g.fillStyle = '#e6eef3'; yol(1); g.fill(); g.stroke(); g.fillStyle = bant; yol(.76); g.fill(); g.save(); yol(.76); g.clip(); g.fillStyle = 'rgba(10,25,35,.2)'; g.fillRect(18, -20, 14, 60); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(9, -20, 4, 60); g.restore(); g.fillStyle = '#ffd23f'; g.lineWidth = 1.6; g.beginPath(); g.arc(18, 11, 4.6, 0, tam); g.fill(); g.stroke();
}
export const kilicAcisi = vurus => vurus > 0 ? -.9 + Math.sin(Math.min(1, vurus * 1.6) * Math.PI / 2) * 1.5 : -.75;
/**
 * Çöp adamın tek seferlik çizimi: menü, market ve tanıtım resimleri. Savaşta aynı parçalar hazır resimden çizilir (figur.js).
 * x, y ayağının yeri; yon 1 sağa, -1 sola bakar. aci: yayın açısı (yukarı artı), ger: yayın gerilmesi 0-1.
 */
export function copAdam(g, { x, y, b = 1, yon = 1, aci = .3, ger = 0, faz = 0, yurur = false, renk = MUREKKEP, bant = KIRMIZI, tur = '', t = 0, gor }) {
  const a = adim(yurur, faz, t), o = { tur, renk, bant, gor, yurur, ger, ...a }; g.save(); g.translate(x, y); g.fillStyle = 'rgba(10,25,35,.2)'; g.beginPath(); g.ellipse(0, 1, 19 * b, 5 * b, 0, 0, tam); g.fill(); g.scale(b * yon, b); govdeCiz(g, o); g.translate(0, -OMUZ - a.z);
  if (tur === 'kilicli') { g.save(); g.rotate(kilicAcisi(0)); kilicCiz(g, o); g.restore(); kalkanCiz(g, o); } else { g.rotate(-aci); kolYayCiz(g, o); } g.restore();
}
/** Satın alınan başlıklar; alın bandı altta görünür kalır. */
function baslikCiz(g, tur, z) {
  g.save(); g.translate(2, z); g.strokeStyle = MUREKKEP; g.lineWidth = 1.6;
  const cok = (r, ...p) => sekil(g, r, ...p);
  if (tur === 'bork') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-9, -67); g.lineTo(-8, -86); g.quadraticCurveTo(-9, -93, -17, -84); g.quadraticCurveTo(-21, -78, -19, -68); g.quadraticCurveTo(-24, -88, -12, -97); g.quadraticCurveTo(4, -101, 8, -88); g.lineTo(9, -67); g.closePath(); g.fill(); g.stroke(); cok('#ffd23f', -9.5, -67, -9, -72, 9, -72, 9.5, -67); }
  else if (tur === 'migfer') { const f = g.createLinearGradient(-10, 0, 10, 0); f.addColorStop(0, '#eef4f8'); f.addColorStop(1, '#8fa3b1'); g.fillStyle = f; g.beginPath(); g.moveTo(-10.5, -66); g.quadraticCurveTo(-10, -79, 0, -85); g.quadraticCurveTo(10, -79, 10.5, -66); g.closePath(); g.fill(); g.stroke(); cok('#ffd23f', -11, -66, -11, -69.5, 11, -69.5, 11, -66); g.beginPath(); g.moveTo(0, -85); g.lineTo(0, -91); g.stroke(); cok('#e3142b', 0, -91, -12, -95, -9, -90, -12, -86); }
  else if (tur === 'tac') { cok('#ffd23f', -10, -67, -12, -83, -5.5, -76, 0, -87, 5.5, -76, 12, -83, 10, -67); g.fillStyle = '#e3142b'; for (const x of [-5, 0, 5]) { g.beginPath(); g.arc(x, -70.5, 1.7, 0, tam); g.fill(); } }
  g.restore();
}
function agac(g, tur, x, y, b) {
  g.save(); g.translate(x, y); g.scale(b, b); g.lineCap = g.lineJoin = 'round'; g.fillStyle = 'rgba(10,25,35,.16)'; g.beginPath(); g.ellipse(4, 1, 26, 5, 0, 0, tam); g.fill();
  if (tur === 'col') { const d = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -64); g.stroke(); g.lineWidth *= .7; g.beginPath(); g.moveTo(0, -24); g.lineTo(19, -24); g.lineTo(19, -46); g.moveTo(0, -34); g.lineTo(-18, -34); g.lineTo(-18, -54); g.stroke(); }; g.strokeStyle = '#2f5a35'; g.lineWidth = 15; d(); g.strokeStyle = '#5d9450'; g.lineWidth = 11; d(); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; cizgi(g, -3, -6, -3, -62); g.fillStyle = '#ff7f8a'; g.beginPath(); g.arc(0, -71, 4, 0, tam); g.arc(19, -52, 3, 0, tam); g.fill(); }
  else if (tur === 'tropik') { g.strokeStyle = '#5a3a20'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -45, 17, -88); g.stroke(); g.strokeStyle = '#94683d'; g.lineWidth = 6; g.stroke(); for (const [r, k] of [['#0f5a42', 0], ['#27946b', -3]]) { g.fillStyle = r; for (const a of [-2.9, -2.3, -1.5, -.75, -.1, .35]) { g.save(); g.translate(17, -88 + k); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -15, 48 + k * 2, 6); g.quadraticCurveTo(22, k ? -4 : 2, 0, 0); g.fill(); g.restore(); } } g.fillStyle = '#6b4526'; g.beginPath(); g.arc(13, -84, 4, 0, tam); g.arc(20, -83, 4, 0, tam); g.fill(); }
  else { g.fillStyle = '#5c3a1f'; g.fillRect(-4, -16, 8, 16); const kar = tur === 'kar'; for (const [y0, w] of [[-12, 30], [-36, 24], [-58, 17]]) { g.fillStyle = kar ? '#2f5d68' : '#22663f'; g.beginPath(); g.moveTo(-w, y0); g.lineTo(0, y0 - 38); g.lineTo(w, y0); g.quadraticCurveTo(0, y0 + 7, -w, y0); g.fill(); g.fillStyle = kar ? '#4b828d' : '#3c9560'; g.beginPath(); g.moveTo(-w, y0); g.lineTo(0, y0 - 38); g.lineTo(w * .1, y0 + 2); g.quadraticCurveTo(-w * .5, y0 + 4, -w, y0); g.fill(); if (kar) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w * .55, y0 - 17); g.lineTo(0, y0 - 38); g.lineTo(w * .55, y0 - 17); g.quadraticCurveTo(w * .3, y0 - 9, w * .1, y0 - 16); g.quadraticCurveTo(-w * .15, y0 - 7, -w * .55, y0 - 17); g.fill(); } } }
  g.restore();
}
/** Dalgalanan bayrak; dalganın çukuru koyulaşır. */
export function bayrakDiregi(g, x, y, b, tuval, t) {
  g.lineCap = 'round'; g.strokeStyle = MUREKKEP; g.lineWidth = 5.4 * b; cizgi(g, x, y, x, y - 121 * b); g.strokeStyle = '#8f6a45'; g.lineWidth = 2.6 * b; cizgi(g, x, y, x, y - 120 * b); g.fillStyle = '#ffd23f'; g.strokeStyle = MUREKKEP; g.lineWidth = 1.4 * b; g.beginPath(); g.arc(x, y - 124 * b, 4 * b, 0, tam); g.fill(); g.stroke(); if (tuval) bayrakBezi(g, x, y, b, tuval, t);
}
/** Direksiz bayrak; n: dalgayı oluşturan dilim sayısı. */
export function bayrakBezi(g, x, y, b, tuval, t, n = 16) {
  const w = 58 * b, h = 40 * b, sw = tuval.width / n, en = w / n, sol = x + 2.6 * b; for (let i = 0; i < n; i++) { const a = t * 4 - i * .42, k = Math.sin(a) * 3.4 * b * i / n, ey = y - 119 * b + k; g.drawImage(tuval, i * sw, 0, sw, tuval.height, sol + i * en, ey, en + .7, h); const c = Math.cos(a) * i / n; if (c > .12 || c < -.12) { g.fillStyle = c > 0 ? `rgba(8,20,30,${(c * .24).toFixed(2)})` : `rgba(255,255,255,${(-c * .22).toFixed(2)})`; g.fillRect(sol + i * en, ey, en, h); } }
}
/** Tek bulut; b boy çarpanı. */
export function bulutCiz(g, x, y, b) { const d = (r, k) => { g.fillStyle = r; g.beginPath(); g.arc(x, y + k, 20 * b, 0, tam); g.arc(x + 25 * b, y - 11 * b + k, 26 * b, 0, tam); g.arc(x + 54 * b, y + k, 19 * b, 0, tam); g.rect(x, y + k, 54 * b, 19 * b); g.fill(); }; d('rgba(120,160,190,.35)', 5 * b); d('#fff', 0); }
/** Durağan manzara: W genişlik, UST zeminin üstünde, ALT altında kalan birim. bulut: false ise bulutları savaş ekranı yürütür. */
export function manzara(g, tur, W, UST, ALT, { bulut = true } = {}) {
  const P = PALET[tur], s = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }, gecis = (y0, y1, ...r) => { const f = g.createLinearGradient(0, y0, 0, y1); r.forEach((c, i) => f.addColorStop(i / (r.length - 1), c)); return f; }; g.lineJoin = 'round';
  g.fillStyle = gecis(-UST, 0, ...P.gok); g.fillRect(-20, -UST, W + 40, UST + 5);
  // Güneş ve ışınları
  const gx = W * .66, gy = -Math.min(UST * .64, 400), R = Math.min(1, UST / 300); g.save(); g.translate(gx, gy); g.scale(R, R); g.fillStyle = P.gunes; g.globalAlpha = .1; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-130, -1700); g.lineTo(130, -1700); g.fill(); } g.globalAlpha = .75; { const h = g.createRadialGradient(0, 0, 40, 0, 0, 230); h.addColorStop(0, P.gunes); h.addColorStop(1, P.gunes + '00'); g.fillStyle = h; g.fillRect(-240, -240, 480, 480); } g.globalAlpha = 1; g.fillStyle = P.gunes; g.beginPath(); g.arc(0, 0, 44, 0, tam); g.fill(); g.fillStyle = '#fff'; g.globalAlpha = .55; g.beginPath(); g.arc(0, 0, 35, 0, tam); g.fill(); g.restore(); g.globalAlpha = 1;
  if (bulut) { g.globalAlpha = .85; for (let i = 0; i < Math.ceil(UST / 170) + 1; i++) { const y = -170 - i * 130 - s(i + 9) * 50; if (y > -UST - 30) bulutCiz(g, s(i) * W, y, .8 + s(i + 4) * .8); } g.globalAlpha = 1; }
  const boy = Math.min(1.5, Math.max(.75, UST / 420)), sivri = tur === 'kar' || tur === 'bozkir', kar = tur === 'kar' || tur === 'bozkir';
  // Dağlar: ışık alan ve gölgede kalan yüz, tepede kar
  const dag = (x, h, en, k) => { const kir = [0, .18, -.1, .1].map((q, i) => [x + en * (.06 + q * .5) , -h * (1 - i * .33)]); g.fillStyle = P.uzak; g.beginPath(); g.moveTo(x - en, 5); g.lineTo(x - en * .42, -h * .5); g.lineTo(x - en * .3, -h * .58); g.lineTo(x, -h); g.lineTo(x + en * .28, -h * .6); g.lineTo(x + en * .44, -h * .52); g.lineTo(x + en, 5); g.fill(); g.fillStyle = 'rgba(16,40,60,.13)'; g.beginPath(); g.moveTo(x, -h); g.lineTo(x + en * .28, -h * .6); g.lineTo(x + en * .44, -h * .52); g.lineTo(x + en, 5); g.lineTo(x + en * .1, 5); g.lineTo(kir[2][0], kir[2][1]); g.lineTo(kir[1][0], kir[1][1]); g.fill();
    if (kar && k) { g.fillStyle = '#fff'; g.globalAlpha = .88; g.beginPath(); g.moveTo(x, -h); g.lineTo(x + en * .17, -h * .755); g.lineTo(x + en * .09, -h * .8); g.lineTo(x + en * .02, -h * .7); g.lineTo(x - en * .06, -h * .79); g.lineTo(x - en * .17, -h * .74); g.fill(); g.globalAlpha = 1; } };
  const tepe = (renk, h, en, k) => { g.fillStyle = renk; g.beginPath(); g.moveTo(-40, 5); for (let i = -1; i * en < W + en; i++) { const x = i * en, y = -h * (.65 + s(i + k) * .6); g.quadraticCurveTo(x + en * .5, y - h * .35, x + en, -h * (.35 + s(i + k + 7) * .2)); } g.lineTo(W + 40, 5); g.closePath(); g.fill(); };
  const sis = (h, k = 'cc') => { g.fillStyle = gecis(-h, 0, P.gok[1] + '00', P.gok[1] + k); g.fillRect(-20, -h, W + 40, h); };
  if (sivri) { g.globalAlpha = .55; for (let i = 0; i * 190 < W + 200; i++) dag(i * 190 + 30, (150 + s(i + 90) * 60) * boy, 150, false); g.globalAlpha = 1; for (let i = 0; i * 260 < W + 260; i++) dag(i * 260 + 96 + s(i + 20) * 50, (190 + s(i + 24) * 80) * boy, 190, true); } else { g.globalAlpha = .5; tepe(P.uzak, 215 * boy, 260, 33); g.globalAlpha = 1; tepe(P.uzak, 165 * boy, 210, 20); }
  sis(150 * boy); g.globalAlpha = .55; tepe(P.yakin, 112 * boy, 300, 71); g.globalAlpha = 1; sis(100 * boy, '88'); tepe(P.yakin, 78 * boy, 260, 50); sis(56 * boy, '99');
  g.strokeStyle = 'rgba(16,33,46,.55)'; g.lineWidth = 2.2; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = W * .2 + i * 26 + s(i + 31) * 30, y = Math.max(-UST * .62, -330) + s(i + 41) * 46, k = 5 + s(i + 51) * 4; g.beginPath(); g.moveTo(x - k * 1.6, y - k * .6); g.quadraticCurveTo(x - k * .6, y - k, x, y); g.quadraticCurveTo(x + k * .6, y - k, x + k * 1.6, y - k * .6); g.stroke(); }
  for (let i = 0; i < W / 85; i++) { const x = 215 + i * 88 + s(i + 60) * 40; if (x < W - 130) agac(g, tur, x, -26 + s(i + 70) * 10, .55 + s(i + 80) * .45); }
  kale(g, W, P, s);
  // Zemin, kaleden gelen yol
  g.fillStyle = gecis(-34, 60, P.yer, P.on); g.beginPath(); g.moveTo(-20, -28); g.quadraticCurveTo(W * .3, -38, W * .55, -27); g.quadraticCurveTo(W * .8, -18, W + 20, -28); g.lineTo(W + 20, ALT + 5); g.lineTo(-20, ALT + 5); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -28); g.quadraticCurveTo(W * .3, -38, W * .55, -27); g.quadraticCurveTo(W * .8, -18, W + 20, -28); g.stroke();
  { const yol = (a, b) => { g.beginPath(); g.moveTo(W + 20, -14 - a); for (let i = 1; i <= 9; i++) g.lineTo(W - i * W / 8, -11 - a + s(i + 610) * 5); for (let i = 9; i >= 0; i--) g.lineTo(W - i * W / 8, 26 + b + s(i + 630) * 7); g.closePath(); g.fill(); }; g.fillStyle = P.iz; g.globalAlpha = .4; yol(3, 4); g.globalAlpha = .75; g.fillStyle = P.yol; yol(0, 0); g.globalAlpha = .5; g.fillStyle = P.iz; for (let i = 0; i < W / 22; i++) { g.beginPath(); g.ellipse(s(i + 650) * W, -6 + s(i + 670) * 30, 3 + s(i + 660) * 6, 1.4, 0, 0, tam); g.fill(); } g.globalAlpha = 1; }
  g.fillStyle = gecis(45, Math.max(120, ALT), P.on, P.iz); g.beginPath(); g.moveTo(-20, 52); g.quadraticCurveTo(W * .3, 40, W * .6, 54); g.quadraticCurveTo(W * .85, 64, W + 20, 48); g.lineTo(W + 20, ALT + 5); g.lineTo(-20, ALT + 5); g.fill();
  if (ALT > 200) for (let i = 1; i < 4; i++) { const y = 52 + (ALT - 52) * i / 4; g.fillStyle = i % 2 ? 'rgba(255,255,255,.055)' : 'rgba(10,30,20,.05)'; g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(W * (.2 + s(i + 700) * .3), y - 34, W * .6, y + 6); g.quadraticCurveTo(W * .85, y + 26, W + 20, y - 8); g.lineTo(W + 20, ALT + 5); g.lineTo(-20, ALT + 5); g.fill(); }
  for (let i = 0; i < W * ALT / 30000; i++) { const x = s(i + 500) * W, y = 80 + s(i + 510) * Math.max(0, ALT - 95), k = 5 + s(i + 520) * 9; g.fillStyle = 'rgba(10,25,35,.18)'; g.beginPath(); g.ellipse(x + 2, y + k * .5, k * 1.7, k * .6, 0, 0, tam); g.fill(); g.fillStyle = P.tas; g.beginPath(); g.ellipse(x, y, k * 1.4, k * .85, 0, 0, tam); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - k * .35, y - k * .3, k * .75, k * .3, -.2, 0, tam); g.fill(); }
  g.lineWidth = 2.6; g.lineCap = 'round'; for (let i = 0; i < W * ALT / 5600; i++) { const x = s(i + 200) * W, y = 68 + s(i + 300) * Math.max(0, ALT - 74), k = .8 + y / Math.max(300, ALT) * .8; g.strokeStyle = 'rgba(16,33,46,.17)'; g.beginPath();
    if (tur === 'col' || tur === 'kar') { g.moveTo(x - 15 * k, y); g.quadraticCurveTo(x, y - 6 * k, x + 15 * k, y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(x - 13 * k, y + 3); g.quadraticCurveTo(x, y - 3 * k, x + 13 * k, y + 3); g.stroke(); }
    else { const ot = (r, d) => { g.strokeStyle = r; g.beginPath(); g.moveTo(x + d, y); g.lineTo(x - 6 * k + d, y - 9 * k); g.moveTo(x + d, y); g.lineTo(x + d, y - 13 * k); g.moveTo(x + d, y); g.lineTo(x + 6 * k + d, y - 8 * k); g.stroke(); }; ot('rgba(16,50,30,.28)', 1.5); ot(P.ot, 0); if (i % 5 === 0) { const c = ['#fff', '#ffd23f', '#ff8fa3'][i / 5 % 3]; for (let j = 0; j < 5; j++) { const a = j * tam / 5; g.fillStyle = c; g.beginPath(); g.arc(x + 11 * k + Math.cos(a) * 2.8 * k, y - 5 * k + Math.sin(a) * 2.8 * k, 2 * k, 0, tam); g.fill(); } g.fillStyle = '#e8892b'; g.beginPath(); g.arc(x + 11 * k, y - 5 * k, 1.8 * k, 0, tam); g.fill(); } } }
  if (ALT > 200) { g.fillStyle = gecis(ALT * .55, ALT, 'rgba(10,30,30,0)', 'rgba(10,30,30,.22)'); g.fillRect(-20, ALT * .55, W + 40, ALT * .45 + 5); }
}
/** Düşmanın geldiği kale. */
function kale(g, W, P, s) {
  const burc = (x, w, h, n) => { const f = g.createLinearGradient(x, 0, x + w, 0); f.addColorStop(0, P.kaleA); f.addColorStop(1, P.kale); g.fillStyle = f; g.strokeStyle = MUREKKEP; g.lineWidth = 2.6; g.lineJoin = 'round'; const e = w / (n * 2 - 1); g.beginPath(); g.moveTo(x, -14); g.lineTo(x, -h - 11); for (let i = 0; i < n * 2 - 1; i++) { const y = -h - (i % 2 ? 0 : 11); g.lineTo(x + i * e, y); g.lineTo(x + (i + 1) * e, y); } g.lineTo(x + w, -14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(16,33,46,.22)'; g.fillRect(x + 1.3, -h + 5, w - 2.6, 4); };
  const tas = (x, w, h, n, k) => { g.strokeStyle = 'rgba(16,33,46,.24)'; g.lineWidth = 1.4; for (let i = 0; i < n; i++) g.strokeRect(x + 5 + s(i + k) * (w - 20), -h + 14 + s(i + k + 30) * (h - 40), 11, 5.5); }, pencere = (x, y) => { g.fillStyle = MUREKKEP; g.beginPath(); g.moveTo(x - 5, y + 9); g.lineTo(x - 5, y - 3); g.arc(x, y - 3, 5, Math.PI, 0); g.lineTo(x + 5, y + 9); g.fill(); g.fillStyle = '#ffd36b'; g.beginPath(); g.moveTo(x - 2.8, y + 7); g.lineTo(x - 2.8, y - 3); g.arc(x, y - 3, 2.8, Math.PI, 0); g.lineTo(x + 2.8, y + 7); g.fill(); };
  burc(W - 66, 100, 88, 7); tas(W - 60, 70, 88, 8, 400); burc(W - 112, 50, 122, 4); tas(W - 112, 50, 122, 7, 440); pencere(W - 87, -88); pencere(W - 87, -56);
  g.strokeStyle = MUREKKEP; g.lineWidth = 1.5; sekil(g, '#e8892b', W - 58, -76, W - 44, -76, W - 44, -44, W - 51, -50, W - 58, -44); // duvardaki flama
  g.lineWidth = 2.6; g.fillStyle = P.kale; g.beginPath(); g.moveTo(W - 40, -14); g.lineTo(W - 40, -48); g.arc(W - 18, -48, 22, Math.PI, 0); g.lineTo(W + 4, -14); g.fill(); g.stroke(); g.fillStyle = '#1b1410'; g.beginPath(); g.moveTo(W - 34, -14); g.lineTo(W - 34, -47); g.arc(W - 18, -47, 16, Math.PI, 0); g.lineTo(W - 2, -14); g.fill(); g.strokeStyle = '#7d6a55'; g.lineWidth = 2; for (const x of [-28, -21, -14, -7]) cizgi(g, W + x, -60, W + x, -46); cizgi(g, W - 32, -48, W - 4, -48);
}
/** Bizim sınırdaki kazıklar. */
export function kaziklar(g, x) {
  for (let i = 0; i < 4; i++) { const y = -14 + i * 12, u = x - i * 3; g.strokeStyle = '#4c2a10'; g.lineWidth = 9; g.lineCap = 'butt'; g.beginPath(); g.moveTo(u - 10, y + 6); g.lineTo(u + 16, y - 21); g.stroke(); g.strokeStyle = '#a5672f'; g.lineWidth = 6; g.beginPath(); g.moveTo(u - 9, y + 5); g.lineTo(u + 15, y - 20); g.stroke(); g.fillStyle = '#e9c48d'; g.beginPath(); g.moveTo(u + 11, y - 22); g.lineTo(u + 25, y - 31); g.lineTo(u + 18, y - 15); g.fill(); }
}
