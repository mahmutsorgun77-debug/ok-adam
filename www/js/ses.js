// Ses efektleri dosyasız, tarayıcının ses motoruyla üretilir.
import { ayar } from './dil.js';
let c;
const nota = (f, b, s, { tip = 'triangle', g = .16, f2 = f } = {}) => { const o = c.createOscillator(), a = c.createGain(), z = c.currentTime + b; o.type = tip; o.frequency.setValueAtTime(f, z); o.frequency.exponentialRampToValueAtTime(f2, z + s); a.gain.setValueAtTime(.0001, z); a.gain.exponentialRampToValueAtTime(g, z + .008); a.gain.exponentialRampToValueAtTime(.0001, z + s); o.connect(a).connect(c.destination); o.start(z); o.stop(z + s + .02); };
const hisirlar = new Map(); // hışırtı bir kez üretilir
const hisirYap = s => { const n = c.sampleRate * s | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); hisirlar.set(s, b); return b; };
const hisir = (s, g, f) => { const b = hisirlar.get(s) ?? hisirYap(s), k = c.createBufferSource(), a = c.createGain(), q = c.createBiquadFilter(); k.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = g; k.connect(q).connect(a).connect(c.destination); k.start(); };
const SES = {
  ger: () => nota(140, 0, .16, { f2: 230, tip: 'sine', g: .1 }), at: () => { nota(420, 0, .09, { f2: 150, g: .16 }); hisir(.13, .3, 2600); }, isabet: () => { nota(240, 0, .07, { f2: 110, g: .26 }); hisir(.04, .3, 1500); }, kalkan: () => { nota(1150, 0, .12, { f2: 820, tip: 'square', g: .05 }); hisir(.05, .3, 3200); }, aci: () => nota(170, 0, .14, { f2: 80, tip: 'square', g: .07 }),
  dustu: () => nota(330, .02, .2, { f2: 120, g: .13 }), buyukDustu: () => { nota(120, .15, .3, { f2: 45, tip: 'sine', g: .5 }); hisir(.2, .35, 300); }, boru: () => { nota(294, 0, .16, { tip: 'sawtooth', g: .06 }); nota(440, .16, .4, { tip: 'sawtooth', g: .07 }); }, para: () => { nota(988, 0, .08, { g: .13 }); nota(1319, .07, .22, { g: .13 }); },
  dokun: () => nota(520, 0, .07, { g: .08 }), tas: () => { nota(210, 0, .09, { f2: 120, g: .3 }); hisir(.04, .25, 1800); }, ciz: () => hisir(.09, .22, 900 + Math.random() * 500),
  sec: () => { nota(440, 0, .1); nota(660, .08, .14); }, dogru: () => { nota(660, 0, .1); nota(990, .09, .18); }, yanlis: () => nota(190, 0, .28, { f2: 110, tip: 'square', g: .07 }), vurus: () => { nota(150, 0, .16, { f2: 60, tip: 'sine', g: .5 }); hisir(.07, .4, 700); },
  kazandi: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .12, i === 3 ? .5 : .16, { g: .2 })), kaybetti: () => [392, 330, 262].forEach((f, i) => nota(f, i * .18, i === 2 ? .55 : .2, { g: .18 })), berabere: () => { nota(440, 0, .2); nota(440, .22, .3); },
};
const son = {}; // aynı ses üst üste binmesin
export function cal(ad) { if (!ayar.ses) return; const an = performance.now(); if (an - son[ad] < 45) return; son[ad] = an; try { c ??= new (globalThis.AudioContext ?? globalThis.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); SES[ad]?.(); } catch {} }
export function titre(d) { if (ayar.titresim && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(d); } catch {} }
