// Çöp adamlar, ok ve savaş alanı manzarası.
import { OMUZ, YC } from './savas-motor.js';
export const PALET = {
  bozkir: { gok: ['#4fb4de', '#d8f0ea'], gunes: '#fff3b8', uzak: '#8cbfae', yakin: '#5b9a6a', yer: '#86b94f', on: '#6aa03c', iz: '#5a8c31', kale: '#8a7f78' },
  col: { gok: ['#f08a4b', '#ffe2a6'], gunes: '#fff1c4', uzak: '#dc9560', yakin: '#c2703c', yer: '#eec074', on: '#dba550', iz: '#c48f3d', kale: '#a86f43' },
  kar: { gok: ['#6fa6d6', '#eaf5fb'], gunes: '#ffffff', uzak: '#a8c3da', yakin: '#7698b4', yer: '#f6fbfe', on: '#dbe9f2', iz: '#bdd2df', kale: '#75818f' },
  tropik: { gok: ['#1fa9b8', '#fbe9a4'], gunes: '#fff6c9', uzak: '#4ba690', yakin: '#1d7d60', yer: '#93c94f', on: '#74ad39', iz: '#5e952b', kale: '#7d8272' },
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
const DUZ_OK = {};
export function okCiz(g, x, y, a, b = 1, { govde = '#5b3417', uc = '#dfe7ec', tuy = '#fff' } = DUZ_OK) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(b, b); g.lineCap = 'round'; g.strokeStyle = govde; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-32, 0); g.lineTo(-3, 0); g.stroke();
  g.fillStyle = uc; g.strokeStyle = MUREKKEP; g.lineWidth = 1; g.beginPath(); g.moveTo(4, 0); g.lineTo(-6, -4); g.lineTo(-6, 4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = tuy; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-38, -4.5); g.lineTo(-28, -4.5); g.lineTo(-24, 0); g.lineTo(-28, 4.5); g.lineTo(-38, 4.5); g.closePath(); g.fill(); g.restore();
}
/**
 * Çöp adam. x, y ayağının yeri; yon 1 sağa, -1 sola bakar. aci: yayın açısı (yukarı artı), ger: yayın gerilmesi 0-1,
 * faz: yürüyüş, olu: vurulduktan sonra geçen süre.
 */
export function copAdam(g, { x, y, b = 1, yon = 1, aci = .3, ger = 0, faz = 0, yurur = false, renk = MUREKKEP, bant = KIRMIZI, olu = 0, sarsil = 0, saplanan, tur = '', t = 0, vurus = 0, gor }) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(10,25,35,.2)'; g.beginPath(); g.ellipse(0, 1, 17 * b, 4.5 * b, 0, 0, 7); g.fill();
  if (olu) { g.globalAlpha = Math.max(0, Math.min(1, (1.6 - olu) / .5)); const d = Math.min(1, olu / .38); g.rotate(-yon * d * d * 1.5); g.translate(0, -3 * d); }
  g.save(); g.scale(b * yon, b); g.lineCap = g.lineJoin = 'round';
  const kalin = tur === 'buyuk' || tur === 'komutan' ? 6.4 : 5, ad = yurur ? Math.sin(faz) * 11 : 0, z = yurur ? Math.abs(Math.cos(faz)) * 2 : Math.sin(t * 2.4 + faz) * .7;
  g.strokeStyle = g.fillStyle = sarsil > 0 ? '#fff' : renk; g.lineWidth = kalin;
  const hat = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const dur = yurur ? 0 : 9; hat(0, -27 - z, (ad + dur) * .55 + 3, -14, ad + dur, 0); hat(0, -27 - z, (-ad - dur) * .55 + 3, -13, -ad - dur, 0); // bacaklar
  hat(0, -27 - z, 1, -51 - z); g.beginPath(); g.arc(2, -61 - z, 9.2, 0, 7); g.fill();
  // Alın bandı ve uçları; büyüklerde miğfer
  g.strokeStyle = bant; g.lineWidth = 3.4; hat(-6.5, -64 - z, 10.5, -64 - z); g.lineWidth = 2.6; const r = Math.sin(t * 7 + faz + x) * 2; g.beginPath(); g.moveTo(-6.5, -64 - z); g.quadraticCurveTo(-13, -66 + r - z, -18, -61 + r - z); g.moveTo(-6.5, -64 - z); g.quadraticCurveTo(-12, -60 - r - z, -16, -55 - r - z); g.stroke();
  if (tur === 'buyuk' || tur === 'komutan' || tur === 'kilicli') { g.fillStyle = tur === 'komutan' ? '#ffd23f' : '#9fb0bc'; g.strokeStyle = MUREKKEP; g.lineWidth = 1.6; g.beginPath(); g.arc(2, -64 - z, 10, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); if (tur === 'komutan') { g.fillStyle = bant; g.beginPath(); g.moveTo(1, -74 - z); g.quadraticCurveTo(-4, -90 - z, -17, -84 - z); g.quadraticCurveTo(-8, -81 - z, -2, -72 - z); g.fill(); } }
  if (tur === 'kilicli') { kilicKalkan(g, z, vurus, sarsil > 0 ? '#fff' : renk, bant, hat); g.restore(); if (saplanan) for (const s of saplanan) okCiz(g, s.x, s.y, s.a, .8, s.gor); g.restore(); return; }
  if (gor?.baslik && gor.baslik !== 'yok') baslikCiz(g, gor.baslik, -z);
  // Yay ve kollar
  const vur = vurus > 0 ? Math.sin(vurus * Math.PI) : 0; g.translate(0, -OMUZ - z); g.rotate(-aci - vur * .5); if (vur) g.translate(vur * 10, 0);
  const cek = ger * 17, n = 24 - cek; g.strokeStyle = sarsil > 0 ? '#fff' : renk; g.lineWidth = kalin * .84; hat(0, 0, 22, 0); hat(0, 0, n * .3 - 7, 8 - ger * 3, n, 0);
  g.strokeStyle = gor?.yay ?? '#8a4b1c'; g.lineWidth = gor ? 3.9 : 3.4; g.beginPath(); g.moveTo(15 - ger * 3, -21); g.quadraticCurveTo(30, -10, 23, 0); g.quadraticCurveTo(30, 10, 15 - ger * 3, 21); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.3; hat(15 - ger * 3, -21, ger ? n - 2 : 15, 0, 15 - ger * 3, 21); if (ger > .04) okCiz(g, n + 32, 0, 0, .95, gor?.ok);
  g.restore(); if (saplanan) for (const s of saplanan) okCiz(g, s.x, s.y, s.a, .8, s.gor); g.restore();
}
/** Satın alınan başlıklar; alın bandı altta görünür kalır. */
function baslikCiz(g, tur, z) {
  g.save(); g.translate(2, z); g.strokeStyle = MUREKKEP; g.lineWidth = 1.6;
  const cok = (r, ...p) => { g.fillStyle = r; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); };
  if (tur === 'bork') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-9, -67); g.lineTo(-8, -86); g.quadraticCurveTo(-9, -93, -17, -84); g.quadraticCurveTo(-21, -78, -19, -68); g.quadraticCurveTo(-24, -88, -12, -97); g.quadraticCurveTo(4, -101, 8, -88); g.lineTo(9, -67); g.closePath(); g.fill(); g.stroke(); cok('#ffd23f', -9.5, -67, -9, -72, 9, -72, 9.5, -67); }
  else if (tur === 'migfer') { g.fillStyle = '#c7d3db'; g.beginPath(); g.moveTo(-10.5, -66); g.quadraticCurveTo(-10, -79, 0, -85); g.quadraticCurveTo(10, -79, 10.5, -66); g.closePath(); g.fill(); g.stroke(); cok('#ffd23f', -11, -66, -11, -69.5, 11, -69.5, 11, -66); g.beginPath(); g.moveTo(0, -85); g.lineTo(0, -91); g.stroke(); cok('#e3142b', 0, -91, -12, -95, -9, -90, -12, -86); }
  else if (tur === 'tac') { cok('#ffd23f', -10, -67, -12, -83, -5.5, -76, 0, -87, 5.5, -76, 12, -83, 10, -67); g.fillStyle = '#e3142b'; for (const x of [-5, 0, 5]) { g.beginPath(); g.arc(x, -70.5, 1.7, 0, 7); g.fill(); } }
  g.restore();
}
/** Kılıçlı asker: arkadaki el kılıcı kaldırıp indirir, öndeki el kalkanı tutar. */
function kilicKalkan(g, z, vurus, renk, bant, hat) {
  g.translate(0, -OMUZ - z); g.save(); g.rotate(vurus > 0 ? -.9 + Math.sin(Math.min(1, vurus * 1.6) * Math.PI / 2) * 1.5 : -.75);
  g.strokeStyle = renk; g.lineWidth = 4.4; hat(0, 0, 19, 0); g.translate(19, 0); g.rotate(-.35); g.fillStyle = '#e6eef3'; g.strokeStyle = MUREKKEP; g.lineWidth = 1.5; g.beginPath(); g.moveTo(3, -3); g.lineTo(33, -2.6); g.lineTo(40, 0); g.lineTo(33, 2.6); g.lineTo(3, 3); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#8a4b1c'; g.lineWidth = 4; hat(3, -8, 3, 8); hat(-5, 0, 2, 0); g.restore();
  g.strokeStyle = renk; g.lineWidth = 4.4; hat(0, 0, 9, 11, 17, 13);
  g.fillStyle = bant; g.strokeStyle = MUREKKEP; g.lineWidth = 2; g.beginPath(); g.moveTo(9, -6); g.quadraticCurveTo(18, -11, 27, -6); g.lineTo(27, 14); g.quadraticCurveTo(26, 28, 18, 34); g.quadraticCurveTo(10, 28, 9, 14); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e6eef3'; g.beginPath(); g.arc(18, 11, 5, 0, 7); g.fill(); g.stroke();
}
function agac(g, tur, x, y, b, P) {
  g.save(); g.translate(x, y); g.scale(b, b); g.lineCap = 'round';
  if (tur === 'col') { g.strokeStyle = '#4f7f45'; g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -64); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(0, -24); g.lineTo(19, -24); g.lineTo(19, -46); g.moveTo(0, -34); g.lineTo(-18, -34); g.lineTo(-18, -54); g.lineJoin = 'round'; g.stroke(); }
  else if (tur === 'tropik') { g.strokeStyle = '#7a5230'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -45, 17, -88); g.stroke(); g.fillStyle = '#17684e'; for (const a of [-2.9, -2.3, -1.5, -.75, -.1, .35]) { g.save(); g.translate(17, -88); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -15, 48, 6); g.quadraticCurveTo(22, 0, 0, 0); g.fill(); g.restore(); } }
  else { g.fillStyle = '#6b4526'; g.fillRect(-4, -16, 8, 16); for (const [y0, w] of [[-12, 30], [-36, 24], [-58, 17]]) { g.fillStyle = tur === 'kar' ? '#3f6f78' : '#2f7d50'; g.beginPath(); g.moveTo(-w, y0); g.lineTo(0, y0 - 38); g.lineTo(w, y0); g.closePath(); g.fill(); if (tur === 'kar') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-w * .5, y0 - 19); g.lineTo(0, y0 - 38); g.lineTo(w * .5, y0 - 19); g.quadraticCurveTo(0, y0 - 12, -w * .5, y0 - 19); g.fill(); } } }
  g.restore();
}
export function bayrakDiregi(g, x, y, b, tuval, t) {
  g.strokeStyle = MUREKKEP; g.lineCap = 'round'; g.lineWidth = 4.5 * b; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 120 * b); g.stroke(); if (!tuval) return;
  const w = 54 * b, h = 38 * b, n = 12, sw = tuval.width / n; for (let i = 0; i < n; i++) g.drawImage(tuval, i * sw, 0, sw, tuval.height, x + 2 * b + i * w / n, y - 118 * b + Math.sin(t * 4 - i * .55) * 3 * b * i / n, w / n + .6, h);
}
/** Durağan manzara: W genişlik, UST zeminin üstünde, ALT altında kalan birim. */
export function manzara(g, tur, W, UST, ALT) {
  const P = PALET[tur], s = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }; let f = g.createLinearGradient(0, -UST, 0, 0); f.addColorStop(0, P.gok[0]); f.addColorStop(1, P.gok[1]); g.fillStyle = f; g.fillRect(-20, -UST, W + 40, UST + 5);
  const gx = W * .68, gy = -Math.min(UST * .66, 420); { const h = g.createRadialGradient(gx, gy, 30, gx, gy, 260); h.addColorStop(0, P.gunes); h.addColorStop(1, P.gunes + '00'); g.globalAlpha = .6; g.fillStyle = h; g.fillRect(-20, -UST, W + 40, UST); } g.fillStyle = P.gunes; g.globalAlpha = 1; g.beginPath(); g.arc(gx, gy, 48, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.globalAlpha = .8; for (let i = 0; i < Math.ceil(UST / 170) + 1; i++) { const x = s(i) * W, y = -170 - i * 130 - s(i + 9) * 50, b = .8 + s(i + 4) * .8; if (y < -UST - 30) continue; g.beginPath(); g.arc(x, y, 20 * b, 0, 7); g.arc(x + 25 * b, y - 11 * b, 26 * b, 0, 7); g.arc(x + 54 * b, y, 19 * b, 0, 7); g.rect(x, y, 54 * b, 19 * b); g.fill(); } g.globalAlpha = 1;
  const boy = Math.min(1.5, Math.max(.75, UST / 420)), sivri = tur === 'kar' || tur === 'bozkir';
  const tepe = (renk, h, en, k) => { g.fillStyle = renk; g.beginPath(); g.moveTo(-40, 5); for (let i = -1; i * en < W + en; i++) { const x = i * en, y = -h * (.65 + s(i + k) * .6); if (sivri && k < 40) { g.lineTo(x, -h * .4); g.lineTo(x + en / 2, y - h * .25); } else g.quadraticCurveTo(x + en * .5, y - h * .35, x + en, -h * (.35 + s(i + k + 7) * .2)); } g.lineTo(W + 40, 5); g.closePath(); g.fill(); };
  tepe(P.uzak, 170 * boy, 210, 20); const sis = h => { const s = g.createLinearGradient(0, -h, 0, 0); s.addColorStop(0, P.gok[1] + '00'); s.addColorStop(1, P.gok[1] + 'cc'); g.fillStyle = s; g.fillRect(-20, -h, W + 40, h); }; sis(150 * boy); tepe(P.yakin, 84 * boy, 260, 50); sis(60 * boy);
  g.strokeStyle = 'rgba(16,33,46,.55)'; g.lineWidth = 2.2; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = W * .2 + i * 26 + s(i + 31) * 30, y = Math.max(-UST * .62, -330) + s(i + 41) * 46, k = 5 + s(i + 51) * 4; g.beginPath(); g.moveTo(x - k * 1.6, y - k * .6); g.quadraticCurveTo(x - k * .6, y - k, x, y); g.quadraticCurveTo(x + k * .6, y - k, x + k * 1.6, y - k * .6); g.stroke(); }
  for (let i = 0; i < W / 85; i++) { const x = 215 + i * 88 + s(i + 60) * 40; if (x < W - 110) agac(g, tur, x, -26 + s(i + 70) * 10, .55 + s(i + 80) * .4, P); }
  // Kale: düşmanın geldiği yer
  g.fillStyle = P.kale; g.strokeStyle = 'rgba(16,33,46,.55)'; g.lineWidth = 2.5; for (const [x, w, h] of [[W - 96, 44, 118], [W - 58, 90, 84]]) { g.beginPath(); g.moveTo(x, -16); g.lineTo(x, -h); for (let i = 0; i < w / 11 - 1; i++) { const a = x + i * 11; g.lineTo(a, -h - (i % 2 ? 0 : 10)); g.lineTo(a + 11, -h - (i % 2 ? 0 : 10)); } g.lineTo(x + w, -h); g.lineTo(x + w, -16); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(W - 94, -116, 9, 100); g.fillRect(W - 50, -82, 6, 66); g.fillStyle = 'rgba(16,33,46,.2)'; g.fillRect(W - 64, -82, 12, 66); g.strokeStyle = 'rgba(16,33,46,.22)'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const x = W - 84 + s(i + 400) * 74, y = -100 + s(i + 410) * 74; g.strokeRect(x, y > -84 || x < W - 62 ? y : y + 40, 12, 6); }
  g.fillStyle = 'rgba(16,33,46,.75)'; g.beginPath(); g.moveTo(W - 42, -16); g.lineTo(W - 42, -46); g.arc(W - 24, -46, 18, Math.PI, 0); g.lineTo(W - 6, -16); g.fill(); g.fillRect(W - 78, -92, 8, 16);
  // Zemin
  { const z = g.createLinearGradient(0, -34, 0, 60); z.addColorStop(0, P.yer); z.addColorStop(1, P.on); g.fillStyle = z; } g.beginPath(); g.moveTo(-20, -28); g.quadraticCurveTo(W * .3, -38, W * .55, -27); g.quadraticCurveTo(W * .8, -18, W + 20, -28); g.lineTo(W + 20, ALT + 5); g.lineTo(-20, ALT + 5); g.fill();
  { const z = g.createLinearGradient(0, 45, 0, Math.max(120, ALT)); z.addColorStop(0, P.on); z.addColorStop(1, P.iz); g.fillStyle = z; } g.beginPath(); g.moveTo(-20, 52); g.quadraticCurveTo(W * .3, 40, W * .6, 54); g.quadraticCurveTo(W * .85, 64, W + 20, 48); g.lineTo(W + 20, ALT + 5); g.lineTo(-20, ALT + 5); g.fill();
  g.fillStyle = P.iz; for (let i = 0; i < W * ALT / 26000; i++) { const x = s(i + 500) * W, y = 74 + s(i + 510) * Math.max(0, ALT - 90), k = 5 + s(i + 520) * 8; g.globalAlpha = .75; g.beginPath(); g.ellipse(x, y, k * 1.5, k * .8, 0, 0, 7); g.fill(); g.globalAlpha = .35; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - k * .4, y - k * .3, k * .7, k * .25, 0, 0, 7); g.fill(); g.fillStyle = P.iz; } g.globalAlpha = 1;
  g.strokeStyle = 'rgba(16,33,46,.16)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < W * ALT / 5200; i++) { const x = s(i + 200) * W, y = 66 + s(i + 300) * Math.max(0, ALT - 70); g.beginPath(); if (tur === 'col' || tur === 'kar') { g.moveTo(x - 14, y); g.quadraticCurveTo(x, y - 6, x + 14, y); } else { g.moveTo(x - 5, y - 9); g.lineTo(x, y); g.lineTo(x + 1, y - 13); g.moveTo(x + 2, y); g.lineTo(x + 8, y - 8); } g.stroke(); }
}
/** Bizim sınırdaki kazıklar. */
export function kaziklar(g, x) {
  for (let i = 0; i < 4; i++) { const y = -14 + i * 12, u = x - i * 3; g.strokeStyle = '#4c2a10'; g.lineWidth = 9; g.lineCap = 'butt'; g.beginPath(); g.moveTo(u - 10, y + 6); g.lineTo(u + 16, y - 21); g.stroke(); g.strokeStyle = '#a5672f'; g.lineWidth = 6; g.beginPath(); g.moveTo(u - 9, y + 5); g.lineTo(u + 15, y - 20); g.stroke(); g.fillStyle = '#e9c48d'; g.beginPath(); g.moveTo(u + 11, y - 22); g.lineTo(u + 25, y - 31); g.lineTo(u + 18, y - 15); g.fill(); }
}
