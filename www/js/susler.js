// Denizin ve çizimin resimli süsleri: gemiler, pusula, bayrak direği, kalem, kâğıt dokusu. Konumlar [boylam, enlem].
import { izdusum } from './toprak.js';
const yer = l => l.map(([a, b, ...k]) => [izdusum(a, b), ...k]);
export const GEMI = yer([[-35, 34], [-20, -12], [75, -20], [-140, 20], [165, 22], [175, -25], [-100, -25], [8, -28], [-45, 52], [60, 8]]);
export const PUSULA = izdusum(-28, -34);
// [konum, deniz sırası (dil.js), görünmesi için derece başına en az piksel, yazı boyu/derece]
export const DENIZ = yer([[-42, 27, 0, 1.5, 4.2], [-14, -22, 1, 1.5, 3.6], [80, -14, 2, 1.5, 4.2], [-150, 5, 3, 1.5, 4.2], [18, 34.3, 4, 9, 1.15], [34.5, 43.3, 5, 9, 1.05], [50.6, 41.6, 6, 14, .55], [3, 56.5, 7, 9, .8], [63, 16, 8, 5, 1.4], [88, 14, 9, 5, 1.3], [-91, 25, 10, 5, 1.4], [-125, -30, 11, 1.5, 4], [25, 38.7, 12, 26, .5]]);
const M = '#10304a';
export function gemi(g, x, y, b) {
  g.strokeStyle = '#fff'; g.lineWidth = b * .08; g.lineCap = 'round'; g.beginPath(); g.arc(x - b * .8, y + b * .36, b * .3, .2, 2.9); g.arc(x + b * .8, y + b * .36, b * .3, .2, 2.9); g.stroke();
  g.fillStyle = '#7a3f1c'; g.beginPath(); g.moveTo(x - b, y); g.lineTo(x + b * 1.1, y); g.quadraticCurveTo(x + b * .8, y + b * .5, x + b * .5, y + b * .5); g.lineTo(x - b * .6, y + b * .5); g.quadraticCurveTo(x - b * .9, y + b * .4, x - b, y); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(x - b * .93, y + b * .1, b * 1.93, b * .08);
  g.strokeStyle = '#4c260a'; g.lineWidth = b * .1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b * 1.7); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + b * .1, y - b * 1.5); g.quadraticCurveTo(x + b * 1.1, y - b * .9, x + b * .85, y - b * .15); g.lineTo(x + b * .1, y - b * .15); g.fill(); g.fillStyle = '#e8eef2'; g.beginPath(); g.moveTo(x - b * .1, y - b * 1.35); g.quadraticCurveTo(x - b * .9, y - b * .8, x - b * .8, y - b * .15); g.lineTo(x - b * .1, y - b * .15); g.fill(); g.fillStyle = '#e3142b'; g.beginPath(); g.moveTo(x, y - b * 1.75); g.lineTo(x + b * .5, y - b * 1.62); g.lineTo(x, y - b * 1.48); g.fill();
}
export function pusula(g, x, y, r) {
  g.save(); g.translate(x, y); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .035; for (const k of [.98, .84]) { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.stroke(); }
  for (let i = 0; i < 32; i++) { g.rotate(Math.PI / 16); g.beginPath(); g.moveTo(0, r * .84); g.lineTo(0, r * (i % 4 === 3 ? .98 : .91)); g.stroke(); }
  for (const [n, u, b] of [[4, .62, .12], [0, .95, .17]]) for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + (n ? Math.PI / 4 : 0)); g.fillStyle = !n && !i ? '#e3142b' : '#fff'; g.beginPath(); g.moveTo(0, -r * u); g.lineTo(-r * b, -r * b); g.lineTo(0, 0); g.fill(); g.fillStyle = !n && !i ? '#a80c1e' : '#9fd4e6'; g.beginPath(); g.moveTo(0, -r * u); g.lineTo(r * b, -r * b); g.lineTo(0, 0); g.fill(); g.restore(); }
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, r * .09, 0, 7); g.fill(); g.restore();
}
export function bayrak(g, x, y, b, renk = '#e3142b') {
  g.fillStyle = 'rgba(16,48,74,.35)'; g.beginPath(); g.ellipse(x + b * .12, y, b * .34, b * .1, 0, 0, 7); g.fill(); g.lineCap = 'round'; g.strokeStyle = M; g.lineWidth = b * .16; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b * 1.65); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = b * .06; g.stroke();
  g.beginPath(); g.moveTo(x, y - b * 1.62); g.quadraticCurveTo(x + b * .35, y - b * 1.85, x + b * .65, y - b * 1.6); g.quadraticCurveTo(x + b * .95, y - b * 1.4, x + b * 1.25, y - b * 1.58); g.lineTo(x + b * 1.05, y - b * 1.2); g.lineTo(x + b * 1.25, y - b * .85); g.quadraticCurveTo(x + b * .95, y - b * .68, x + b * .65, y - b * .88); g.quadraticCurveTo(x + b * .35, y - b * 1.1, x, y - b * .88); g.closePath(); g.fillStyle = renk; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = b * .09; g.lineJoin = 'round'; g.stroke();
}
export function kalem(g, x, y, b) { // ucu x,y'de olan kalem
  g.save(); g.translate(x, y); g.rotate(.62); const r = (c, a, k) => { g.fillStyle = c; g.fillRect(a, -b * k[1], k[2], b * (k[1] - k[0])); };
  g.fillStyle = 'rgba(16,48,74,.28)'; g.fillRect(-b * .02, -b * 2.6, b * .42, b * 2.2); g.fillStyle = '#f3d3a2'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-b * .2, -b * .55); g.lineTo(b * .2, -b * .55); g.fill(); g.fillStyle = '#e3142b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-b * .08, -b * .22); g.lineTo(b * .08, -b * .22); g.fill();
  r('#ff5264', -b * .2, [.55, 2.4, b * .14]); r('#e3142b', -b * .07, [.55, 2.4, b * .14]); r('#a80c1e', b * .07, [.55, 2.4, b * .13]); r('#dbe7ee', -b * .2, [2.4, 2.58, b * .4]); r('#f3a3b8', -b * .18, [2.58, 2.85, b * .36]); g.restore();
}
let doku; export function kagit(g) { if (!doku) { const c = document.createElement('canvas'); c.width = c.height = 160; const q = c.getContext('2d'), d = q.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 15; } q.putImageData(d, 0, 0); doku = c; } return g.createPattern(doku, 'repeat'); }
