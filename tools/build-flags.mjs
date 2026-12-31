// flag-icons (MIT) bayraklarını tek dosyada toplar. Çalıştır: npm run bayrak
import fs from 'node:fs';
const yol = p => new URL('../' + p, import.meta.url), veri = JSON.parse(fs.readFileSync(yol('tools/dunya.json')));
const yildiz = (x, y, r, a = -90) => 'M' + Array.from({ length: 10 }, (_, i) => { const k = (a + i * 36) * Math.PI / 180, R = i % 2 ? r * .382 : r; return (x + R * Math.cos(k)).toFixed(1) + ' ' + (y + R * Math.sin(k)).toFixed(1); }).join('L') + 'z';
const ek = {
  XN: `<svg viewBox="0 0 640 480"><path fill="#fff" d="M0 0h640v480H0z"/><path fill="#e30a17" d="M0 48h640v48H0zM0 384h640v48H0z"/><circle cx="260" cy="240" r="88" fill="#e30a17"/><circle cx="282" cy="240" r="70" fill="#fff"/><path fill="#e30a17" d="${yildiz(376, 240, 46, 180)}"/></svg>`,
  XS: `<svg viewBox="0 0 640 480"><path fill="#006c35" d="M0 0h640v160H0z"/><path fill="#fff" d="M0 160h640v160H0z"/><path fill="#d21034" d="M0 320h640v160H0z"/><path d="${yildiz(320, 245, 66)}"/></svg>`,
};
const { SEHIRLER } = await import('./sehirler.mjs'), oyunda = new Set(SEHIRLER.map(s => s.cc)); const l = veri.filter(u => oyunda.has(u.k)).map(({ k }) => { let s = ek[k] ?? fs.readFileSync(yol(`node_modules/flag-icons/flags/4x3/${k.toLowerCase()}.svg`), 'utf8'); if (!s.includes('xmlns=')) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); return JSON.stringify([k, s.replace('<svg', '<svg width="640" height="480"').replace(/\s*\n\s*/g, ' ')]); });
fs.writeFileSync(yol('www/data/bayraklar.json'), '[\n' + l.join(',\n') + '\n]\n'); console.log(l.length, 'bayrak');
