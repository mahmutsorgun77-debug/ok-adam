// Savaş ekranı: çizim, parmakla nişan alma ve oyun döngüsü. Kurallar savas-motor.js içindedir.
import { Savas, YC, OMUZ, CEPHE, TUR } from './savas-motor.js';
import { copAdam, okCiz, izCiz, manzara, kaziklar, bayrakDiregi, KIRMIZI, MUREKKEP } from './cizim.js';
import { cal, titre } from './ses.js';
import { t } from './dil.js';
import { gorunum } from './profil.js';
const SAKIN = matchMedia('(prefers-reduced-motion:reduce)'), YAZI = '"Baloo 2",system-ui,sans-serif';

export class SavasEkrani {
  /** gosteri: açılış ekranındaki kendi kendine oynayan savaş. */
  constructor(tuval, { ayar, iklim, bayrak = () => null, degisti = () => {}, bitti = () => {}, atildi = () => {}, gosteri = false, ilk = false }) {
    Object.assign(this, { tuval, ayar, iklim, bayrak, degisti, bitti, atildi, gosteri, ilk, g: tuval.getContext('2d'), gor: gorunum(), fx: [], nisan: null, durdu: false, bekBot: 1.2, birikim: 0, saat: 0 });
    this.olcu(); this.motor = new Savas({ ...ayar, W: this.W });
    this.goz = new ResizeObserver(() => { this.olcu(); this.motor.boyut(this.W); this.nisan = null; this.ciz(); }); this.goz.observe(tuval);
    this.iptal = new AbortController(); if (!gosteri) this.olaylar();
    this.son = performance.now(); const dongu = an => { this.kare = requestAnimationFrame(dongu); const dt = Math.min(.05, (an - this.son) / 1000); this.son = an; if (!this.durdu) { this.ilerle(dt); this.ciz(); } }; this.kare = requestAnimationFrame(dongu);
  }
  kapat() { cancelAnimationFrame(this.kare); this.goz.disconnect(); this.iptal.abort(); this.kapali = true; }
  olcu() {
    const r = this.tuval.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5); if (!r.width) { this.W ??= 600; return; } this.w = r.width; this.h = r.height; this.d = d; this.tuval.width = r.width * d; this.tuval.height = r.height * d;
    // Dik ekranda 540 birim, yatıkta daha geniş bir alan görünür
    this.W = Math.round(Math.min(1300, Math.max(540, 430 * r.width / r.height))); this.o = this.w / this.W; this.H = this.h / this.o; const dik = this.h > this.w; this.ust = this.H * (this.gosteri ? (dik ? Math.max(.44, 1 - 345 / this.h) : .74) : dik ? .6 : .74); this.zemin = null;
  }
  olaylar() {
    const c = this.tuval, s = { signal: this.iptal.signal }, yer = e => ({ x: e.clientX, y: e.clientY });
    c.addEventListener('pointerdown', e => { if (this.nisan || this.durdu) return; try { c.setPointerCapture(e.pointerId); } catch {} this.nisan = { id: e.pointerId, a: yer(e), p: yer(e), aci: .25, guc: 0 }; cal('ger'); }, s);
    c.addEventListener('pointermove', e => { const n = this.nisan; if (!n || n.id !== e.pointerId) return; n.p = yer(e); const dx = n.a.x - n.p.x, dy = n.p.y - n.a.y, u = Math.hypot(dx, dy), tam = Math.min(150, Math.min(this.w, this.h) * .36);
      n.guc = Math.min(1, u / tam); if (u > 6) { let a = Math.atan2(dy, dx); if (dx < 0) a = dy > 0 ? Math.PI / 2 : -Math.PI / 4; n.aci = Math.max(-.7, Math.min(1.45, a)); } }, s);
    const birak = e => { const n = this.nisan; if (!n || n.id !== e.pointerId) return; this.nisan = null; if (e.type === 'pointerup' && n.guc > .14 && !this.durdu) this.bekleyen = { aci: n.aci, guc: n.guc, t: .5 }; };
    c.addEventListener('pointerup', birak, s); c.addEventListener('pointercancel', birak, s); c.addEventListener('contextmenu', e => e.preventDefault(), s);
  }
  ilerle(dt) {
    const m = this.motor; this.saat += dt; this.birikim += dt;
    while (this.birikim >= 1 / 60) { this.birikim -= 1 / 60; if (!this.sonAn || this.sonAn > .6) m.adim(1 / 60); if (this.gosteri) this.bot(1 / 60); }
    // Yay hazır değilken bırakılan ok, hazır olur olmaz çıkar
    const b = this.bekleyen; if (b) { b.t -= dt; if (m.at(b.aci, b.guc)) { this.bekleyen = null; this.ilk = false; } else if (b.t < 0 || m.kalanOk < 1) this.bekleyen = null; }
    const n = this.nisan; if (n) { m.ben.aci = n.aci; m.ben.ger = m.ben.bek > 0 ? 0 : n.guc; } else if (!this.gosteri) m.ben.ger = 0;
    for (const o of m.olay.splice(0)) this.efekt(o);
    this.fx = this.fx.filter(f => (f.t += dt) < f.s); if (this.sonAn > 0) { this.sonAn -= dt; if (this.sonAn <= 0) { this.durdu = true; this.bitti(m); } }
    this.degisti(m);
  }
  efekt(o) {
    if (this.gosteri) { if (o.ad === 'bitti') { this.motor = new Savas({ ...this.ayar, W: this.W }); } return; }
    if (o.ad === 'at') { if (o.ben) { cal('at'); this.atildi(this.motor.kalanOk); } return; }
    if (o.ad === 'cagri') { cal('boru'); titre(40); return; }
    if (o.ad === 'okBitti') { cal('yanlis'); this.afis = { m: t('okBitti'), t: 0 }; return; }
    if (o.ad === 'isabet') {
      if (o.sen || o.ben) cal(o.dost ? 'aci' : o.kalkan ? 'kalkan' : 'isabet'); if (o.ben) { titre(35); this.kizar = .3; }
      if (o.sen || o.ben) { /* yazı yalnızca oyuncunun vuruşlarında ve yaralarında */ this.fx.push({ tur: 'yazi', x: o.x, y: o.y - 8, y0: 34, s: .7, t: 0, m: Math.max(1, Math.round(o.guc)), r: o.dost ? KIRMIZI : '#fff', b: o.kafa ? 25 : 19 }); if (o.kafa) this.fx.push({ tur: 'yazi', x: o.x, y: o.y - 34, y0: 30, s: .9, t: 0, m: t('kafa'), r: '#ffd23f', b: 21 }); if (o.kalkan) this.fx.push({ tur: 'yazi', x: o.x, y: o.y - 34, y0: 30, s: .8, t: 0, m: t('kalkan'), r: '#cfe0ea', b: 19 }); }
      this.fx.push({ tur: 'kivilcim', x: o.x, y: o.y, s: .25, t: 0, a: Math.random() * 3 });
    }
    if (o.ad === 'dustu') { cal(o.tur === 'buyuk' || o.tur === 'komutan' ? 'buyukDustu' : 'dustu'); this.fx.push({ tur: 'toz', x: o.x, y: o.y, s: .6, t: -.25, b: TUR[o.tur].b }); }
    if (o.ad === 'bolum') { cal('boru'); this.afis = { m: t('bolumN', o.b), t: 0 }; } if (o.ad === 'ara') { cal('dogru'); this.afis = { m: t('bolumBitti', o.b), t: 0 }; }
    if (o.ad === 'bitti') { this.sonAn = o.kazandi ? 1.3 : 1.6; this.nisan = null; }
  }
  bot(dt) { const m = this.motor, h = m.dusman.filter(d => !d.olu && d.x < m.W * .86).sort((a, b) => a.x - b.x)[0]; this.bekBot -= dt; if (!h) { m.ben.ger = 0; return; } const a = m.hedefle(m.ben, h, m.hiz * .95, 1); m.ben.aci += (a - m.ben.aci) * .15; m.ben.ger = Math.min(1, Math.max(0, 1 - this.bekBot)); if (this.bekBot <= 0) { m.at(a, .95); this.bekBot = 1.3; } }
  ciz() {
    const { g, d, o, W, H, ust, motor: m } = this, T = this.saat; if (!this.w || this.kapali) return;
    if (!this.zemin) { const c = this.zemin = document.createElement('canvas'); c.width = this.tuval.width; c.height = this.tuval.height; const q = c.getContext('2d'); q.setTransform(d * o, 0, 0, d * o, 0, d * o * ust); manzara(q, this.iklim, W, ust, H - ust); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.zemin, 0, 0); const sars = this.kizar > 0 && !SAKIN.matches ? Math.sin(T * 90) * 3 * this.kizar / .3 : 0; g.setTransform(d * o, 0, 0, d * o, d * o * sars, d * o * ust);
    bayrakDiregi(g, W - 74, -118, .8, this.bayrak(1), T); bayrakDiregi(g, 14, -8, 1.15, this.bayrak(0), T); kaziklar(g, CEPHE - 14);
    for (const k of m.ok) if (k.sabit) { g.globalAlpha = Math.min(1, k.omur * 2); okCiz(g, k.x, k.y, Math.atan2(k.vy, k.vx), .9, k.ben ? this.gor.ok : undefined); g.globalAlpha = 1; }
    for (const k of m.dusman) if (k.saplanan) for (const s of k.saplanan) if (s.ben) s.gor = this.gor.ok; // düşmana saplanan ok da seçilen görünümde
    const hepsi = [...m.dost.map(k => ({ k, dost: true })), ...m.dusman.map(k => ({ k }))].sort((a, b) => a.k.y - b.k.y);
    for (const { k, dost } of hepsi) copAdam(g, { x: k.x, y: k.y, b: k.b, yon: dost ? k.yon ?? 1 : -1, aci: k.aci, ger: k.ger, faz: k.faz ?? 0, yurur: k.yurur, olu: k.olu, sarsil: k.sarsil, saplanan: k.saplanan, tur: k.tur, t: T, renk: dost ? MUREKKEP : '#4a1420', gor: k.ben ? this.gor : undefined, bant: k.ben ? this.gor.bant : dost ? '#1787ab' : '#ff9d2e', vurus: k.vurus && m.t - k.vurus < .3 ? (m.t - k.vurus) / .3 : 0 });
    for (const { k, dost } of hepsi) if (!k.olu && (k.can < k.tam || k.ben) && !this.gosteri) { const w = 34 * Math.max(1, k.b * .9), x = k.x - w / 2, y = k.y - 82 * k.b; g.fillStyle = MUREKKEP; g.fillRect(x - 1.5, y - 1.5, w + 3, 8); g.fillStyle = dost ? '#43c06b' : '#ff9d2e'; g.fillRect(x, y, w * k.can / k.tam, 5); }
    for (const k of m.ok) if (!k.sabit) { if (k.ben && this.gor.iz !== 'yok') izCiz(g, k, this.gor.iz, m.t - k.dogum); okCiz(g, k.x, k.y, Math.atan2(k.vy, k.vx), k.boy, k.ben ? this.gor.ok : undefined); }
    this.efektCiz(g); if (this.nisan) this.nisanCiz(g); else if (this.ilk && !this.gosteri && m.t > .6) this.ogret(g, T);
    if (this.kizar > 0) { this.kizar -= .016; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = `rgba(227,20,43,${Math.max(0, this.kizar) * .6})`; g.fillRect(0, 0, this.w, this.h); }
    const a = this.afis; if (a) { a.t += .016; if (a.t > 1.9) this.afis = null; else { g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = Math.min(1, a.t * 5, (1.9 - a.t) * 4); this.yaz(g, a.m, this.w / 2, this.h * (this.h > this.w ? .3 : .36), Math.min(64, this.w * .12), '#fff', 9); g.globalAlpha = 1; } }
  }
  yaz(g, m, x, y, b, r, k = 4.5) { g.font = `800 ${b}px ${YAZI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = MUREKKEP; g.lineWidth = k; g.strokeText(m, x, y); g.fillStyle = r; g.fillText(m, x, y); }
  efektCiz(g) {
    const buyut = Math.max(1, .62 / this.o); // telefonda yazılar okunur kalsın
    for (const f of this.fx) { if (f.t < 0) continue; const q = f.t / f.s; g.globalAlpha = 1 - q * q;
      if (f.tur === 'yazi') this.yaz(g, f.m, Math.min(this.W - 60, Math.max(60, f.x)), f.y - q * f.y0 * buyut, f.b * buyut, f.r);
      else if (f.tur === 'kivilcim') { g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 6; i++) { const a = f.a + i * 1.05; g.moveTo(f.x + Math.cos(a) * (5 + q * 9), f.y + Math.sin(a) * (5 + q * 9)); g.lineTo(f.x + Math.cos(a) * (9 + q * 17), f.y + Math.sin(a) * (9 + q * 17)); } g.stroke(); }
      else { g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(f.x + (i - 1) * 15 * f.b * (1 + q), f.y - 4 - q * 12, 9 * f.b * (1 - q * .5), 0, 7); g.fill(); } } }
    g.globalAlpha = 1;
  }
  yol(g, aci, guc) { // oku izleyeceği yolun ilk yarısı
    const m = this.motor, b = m.ben, v = m.hiz * Math.max(.2, guc), vx = Math.cos(aci) * v, vy = -Math.sin(aci) * v, x = b.x + Math.cos(aci) * 30, y = b.y - OMUZ * b.b - Math.sin(aci) * 30, k = Math.max(1, .55 / this.o);
    for (let i = 1; i <= 13; i++) { const s = i * .034; g.globalAlpha = 1 - i / 16; g.fillStyle = '#fff'; g.strokeStyle = MUREKKEP; g.lineWidth = 1.5 * k; g.beginPath(); g.arc(x + vx * s, y + vy * s + YC * s * s / 2, (5 - i * .2) * k, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1;
  }
  parmak(g, a, p, guc) { g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(p.x, p.y); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(a.x, a.y, 13, 0, 7); g.fill(); g.fillStyle = guc > .97 ? '#ffd23f' : '#fff'; g.strokeStyle = MUREKKEP; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, 20, 0, 7); g.fill(); g.stroke(); }
  nisanCiz(g) { const n = this.nisan; if (n.guc > .14) this.yol(g, n.aci, n.guc); const r = this.tuval.getBoundingClientRect(); g.setTransform(this.d, 0, 0, this.d, 0, 0); const k = p => ({ x: p.x - r.left, y: p.y - r.top }); this.parmak(g, k(n.a), k(n.p), n.guc); }
  ogret(g, T) { // ilk atışa kadar gösterilen örnek hareket
    const q = SAKIN.matches ? 1 : Math.min(1, (T % 2.2) / 1.3), aci = .3, u = 95 * q; this.motor.ben.aci = aci; this.motor.ben.ger = q; this.yol(g, aci, .4 + q * .5); const { d, w, h } = this, dik = h > w; g.setTransform(d, 0, 0, d, 0, 0);
    const a = { x: w * (dik ? .6 : .55), y: h * (dik ? .76 : .52) }; this.parmak(g, a, { x: a.x - Math.cos(aci) * u, y: a.y + Math.sin(aci) * u }, q); const b = Math.min(22, w * .05); this.yaz(g, t('nasil'), w / 2, dik ? h * .88 : h * .92, b, '#fff', 6);
  }
}
