// Haritanın çizimi ve parmak hareketleri.
import { K, DUNYA, merkez, kutu } from './toprak.js';
import { t, ayar, ulkeAdi } from './dil.js';
import { GEMI, PUSULA, DENIZ, gemi, pusula, kagit } from './susler.js';
import { bayrakTuvali, bayrakCiz, bayrakKutulari } from './bayraklar.js';
import { kaleAdi } from './cag.js';
import { gucRengi } from './kurallar.js';
export const RENK = ['#f8d566', '#f2a7ba', '#a6d585', '#f6ad6c', '#c3b0e6', '#f3e6c4'];
const SAKIN = matchMedia('(prefers-reduced-motion:reduce)');
const AL = '#e3142b', INCELIK = [0.25, 0.08, 0.025, 0].map(x => x * K); // uzaktan bakınca ayrıntı azalır
function yolYap(r, tol) {
  const p = new Path2D();
  for (const h of r) {
    let sx = h[0].X, sy = h[0].Y, n = 1; const b = tol && kutu([h]);
    if (tol && b.x1 - b.x0 < tol && b.y1 - b.y0 < tol) continue;
    p.moveTo(sx, sy);
    for (let i = 1; i < h.length; i++) { const q = h[i]; if (tol && Math.abs(q.X - sx) < tol && Math.abs(q.Y - sy) < tol) continue; p.lineTo(q.X, q.Y); sx = q.X; sy = q.Y; n++; }
    p.closePath();
  }
  return p;
}
/** Burçlu küçük kale simgesi; b yarı genişlik. */
function kaleCiz(g, x, y, b, renk) {
  g.fillStyle = 'rgba(7,35,56,.35)'; g.beginPath(); g.ellipse(x, y + b * .95, b * 1.25, b * .38, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - b, y + b * .85); g.lineTo(x - b, y - b * .7); for (const [a, c] of [[-.55, 0], [-.55, 1], [-.22, 1], [-.22, 0], [.22, 0], [.22, 1], [.55, 1], [.55, 0], [1, 0]]) g.lineTo(x + a * b, y - b * (c ? .32 : .7)); g.lineTo(x + b, y + b * .85); g.closePath();
  g.fillStyle = renk; g.strokeStyle = '#10304a'; g.lineWidth = Math.max(1.6, b * .2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - b * .28, y + b * .85); g.lineTo(x - b * .28, y + b * .3); g.arc(x, y + b * .3, b * .28, Math.PI, 0); g.lineTo(x + b * .28, y + b * .85); g.fillStyle = '#10304a'; g.fill();
}
/** Savaşan iki kale arasında çapraz kılıç; b yarı boy. */
function kilicCiz(g, x, y, b, zemin) {
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, b * 1.25, 0, 7); g.fillStyle = zemin; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.lineCap = 'round';
  for (const y of [-1, 1]) { g.save(); g.rotate(y * Math.PI / 4); for (const [r, k] of [['#10304a', .42], ['#fff', .2]]) { g.strokeStyle = r; g.lineWidth = b * k; g.beginPath(); g.moveTo(0, -b * .85); g.lineTo(0, b * .8); g.moveTo(-b * .32, b * .38); g.lineTo(b * .32, b * .38); g.stroke(); } g.restore(); } g.restore();
}
export class Harita {
  constructor(tuval, dunya, notr, { dokun }) {
    Object.assign(this, { tuval, dunya, notr, dokun, simge: [], g: tuval.getContext('2d'), hedef: null, risk: null, parlama: null, ben: null, bosluk: 0 });
    this.kam = { x: 35 * K, y: -42 * K, o: 0.0008 }; this.pt = new Map(); this.hazir = new WeakMap();
    new ResizeObserver(() => this.boyut()).observe(tuval); this.boyut(); this.olaylar();
  }
  boyut() {
    const d = Math.min(devicePixelRatio || 1, 2.5), r = this.tuval.getBoundingClientRect();
    if (!r.width) return; this.w = r.width; this.h = r.height; this.d = d; this.tuval.width = r.width * d; this.tuval.height = r.height * d;
    this.enAz = Math.max(this.w / (DUNYA.x1 - DUNYA.x0), this.h / (DUNYA.y1 - DUNYA.y0) * .8); this.kistir(); this.iste();
  }
  kistir() {
    const k = this.kam; k.o = Math.min(Math.max(k.o, this.enAz), 0.06); const yw = this.w / 2 / k.o, yh = this.h / 2 / k.o;
    k.x = Math.min(Math.max(k.x, DUNYA.x0 + yw * .6), DUNYA.x1 - yw * .6);
    k.y = Math.min(Math.max(k.y, DUNYA.y0 + yh * .5), DUNYA.y1 - yh * .3);
  }
  /** Harita görünmezken (savaş, market, menü) hiç çizilmez; açılınca bir kez tazelenir. */
  uyut(v) { if (!!this.uyku === v) return; this.uyku = v; this.tuval.style.visibility = v ? 'hidden' : ''; if (!v) this.iste(); }
  iste() { if (!this.uyku && !this.bekler) { this.bekler = true; requestAnimationFrame(() => { this.bekler = false; if (!this.uyku) this.ciz(); }); } }
  dunyaya(x, y) { return { x: (x - this.w / 2) / this.kam.o + this.kam.x, y: (y - this.h / 2) / this.kam.o + this.kam.y }; }
  yakinlas(c, x = this.w / 2, y = this.h / 2) { const a = this.dunyaya(x, y); this.kam.o *= c; this.kistir(); const b = this.dunyaya(x, y); this.kam.x += a.x - b.x; this.kam.y += a.y - b.y; this.kistir(); this.iste(); }
  /** Kutuyu panelin üstünde kalan alana sığdırır. */
  ucur(b, pay = 1.5) {
    const yh = this.h - this.bosluk - 90, o = Math.min(this.w / ((b.x1 - b.x0) * pay + 1), yh / ((b.y1 - b.y0) * pay + 1), 0.03), son = Math.max(o, this.enAz);
    const v = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 + (this.bosluk - 60) / 2 / son, o: son }, a = { ...this.kam }, t0 = performance.now(), sure = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 650;
    const id = this.ucus = {}; const adim = () => { if (this.ucus !== id) return; const t = Math.min(1, (performance.now() - t0) / sure), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      this.kam = { x: a.x + (v.x - a.x) * e, y: a.y + (v.y - a.y) * e, o: a.o * (v.o / a.o) ** e }; this.kistir(); this.iste(); if (t < 1) requestAnimationFrame(adim); }; adim();
  }
  yollar(r) { let y = this.hazir.get(r); if (!y) { y = { l: [], m: merkez(r), get tam() { return this.k(3); }, k(i) { return this.l[i] ??= yolYap(r, INCELIK[i]); } }; this.hazir.set(r, y); } return y; }
  /** Ağır olan zemin ayrı tuvale çizilir; kaydırırken ve çizerken hazır resim kullanılır. */
  zemin() {
    const d = Math.min(this.d, 2), PAY = 1.26, W = this.w * PAY, H = this.h * PAY, kam = { ...this.kam }, o = kam.o, c = this.taban ??= document.createElement('canvas'), g = c.getContext('2d');
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    this.tk = { ...kam, W, H, ver: this.dunya.surum, ben: this.ben, dil: ayar.dil };
    const ekran = () => g.setTransform(d, 0, 0, d, 0, 0), dunya = (dx = 0, dy = 0) => g.setTransform(d * o, 0, 0, d * o, d * (W / 2 - kam.x * o + dx), d * (H / 2 - kam.y * o + dy)), px = p => [(p.x - kam.x) * o + W / 2, (p.y - kam.y) * o + H / 2];
    const a = { x: kam.x - W / 2 / o, y: kam.y - H / 2 / o }, b = { x: kam.x + W / 2 / o, y: kam.y + H / 2 / o }, gor = k => k.x0 < b.x && k.x1 > a.x && k.y0 < b.y && k.y1 > a.y, der = o * K;
    ekran(); g.fillStyle = '#1787ab'; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round';
    // Dalgalar
    const ad = 2 ** Math.round(Math.log2(120 / o)); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1.6; g.beginPath();
    for (let i = Math.floor(a.x / ad); i * ad < b.x; i++) for (let j = Math.floor(a.y / ad); j * ad < b.y; j++) { const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1, [x, y] = px({ x: (i + h) * ad, y: (j + (h * 7) % 1) * ad }), r = 5 + h * 3; g.moveTo(x - 2 * r, y); g.quadraticCurveTo(x - r, y - r, x, y); g.quadraticCurveTo(x + r, y - r, x + 2 * r, y); } g.stroke();
    if (der > 1.6) { const [x, y] = px(PUSULA); pusula(g, x, y, Math.min(120, der * 11)); for (const [p] of GEMI) { const [x, y] = px(p); gemi(g, x, y, Math.min(24, 5 + der * 1.6)); } }
    const sev = INCELIK.findIndex(x => x * o < .8), sevG = INCELIK.findIndex(x => x * o < 3), liste = [...this.dunya.ulke.values()].filter(u => u.r.length && gor(u.kutu)).map(u => ({ u, p: this.yollar(u.r).k(sev), g: this.yollar(u.r).k(sevG), ben: u.k === this.ben })), nt = this.yollar(this.notr);
    // Sığ su halkaları ve gölge
    dunya(); for (const [w, r] of [[22, 'rgba(120,215,235,.16)'], [12, 'rgba(150,228,240,.24)'], [5, 'rgba(205,245,248,.5)']]) { g.strokeStyle = r; g.lineWidth = w / o; for (const l of liste) g.stroke(l.g); }
    dunya(); g.fillStyle = '#b9c7c4'; g.fill(nt.k(sev), 'evenodd'); g.strokeStyle = '#93a7a6'; g.lineWidth = 1.5 / o; g.stroke(nt.k(sev));
    dunya(0, 4); g.fillStyle = '#0d4f68'; for (const l of liste) g.fill(l.p, 'evenodd');
    dunya();
    for (const { u, p, g: kb } of liste) {
      g.fillStyle = RENK[u.c]; g.fill(p, 'evenodd'); const gen = (u.kutu.x1 - u.kutu.x0) * o; if (gen < 9) continue;
      g.save(); g.clip(p, 'evenodd');
      for (const k of bayrakKutulari(u.r)) { const kw = (k.x1 - k.x0) * o, kh = (k.y1 - k.y0) * o; if (kw < 5 || !gor(k)) continue; const c = bayrakTuvali(u.k, Math.max(kw, kh * 1.3) * d); if (c) bayrakCiz(g, c, k.x0, k.y0, k.x1 - k.x0, k.y1 - k.y0); }
      if (gen < 14) { g.restore(); continue; }
      g.strokeStyle = '#0c2436'; g.globalAlpha = .13; g.lineWidth = Math.min(30, gen * .16) / o; g.stroke(kb); g.globalAlpha = .24; g.lineWidth = Math.min(12, gen * .06) / o; g.stroke(p); g.restore();
    }
    dunya(); g.strokeStyle = 'rgba(16,48,74,.8)'; g.lineWidth = Math.min(1.3, .5 + o * 300) / o; for (const l of liste) if (!l.ben) g.stroke(l.p);
    // Kale bölgelerinin sınırları
    if (der > 7) { g.strokeStyle = 'rgba(16,48,74,.55)'; g.lineWidth = 1.1 / o; g.setLineDash([5 / o, 4 / o]); for (const k of this.dunya.kale.values()) if (k.sahip.kaleler.size > 1 && gor(k.kutu)) g.stroke(this.yollar(k.r).k(sev)); g.setLineDash([]); }
    for (const l of liste) if (l.ben) { g.strokeStyle = '#10304a'; g.lineWidth = 7.5 / o; g.stroke(l.p); g.strokeStyle = '#ffd23f'; g.lineWidth = 4 / o; g.stroke(l.p); }
    ekran(); g.fillStyle = kagit(g); g.fillRect(0, 0, W, H);
  }
  zeminTaze() { const k = this.tk; return k && k.ver === this.dunya.surum && k.ben === this.ben && k.dil === ayar.dil && k.W === this.w * 1.26 && k.H === this.h * 1.26; }
  ciz() {
    const { g, w, h, d } = this, kam = this.kam, o = kam.o; if (!w) return;
    const k = this.tk, oran = k ? o / k.o : 0, tasti = !this.zeminTaze() || oran > 1.7 || oran < .74 || Math.abs(kam.x - k.x) * o + w / 2 > k.W / 2 * oran || Math.abs(kam.y - k.y) * o + h / 2 > k.H / 2 * oran;
    if (tasti) this.zemin(); else if (oran !== 1 || kam.x !== k.x || kam.y !== k.y) { clearTimeout(this.durul); this.durul = setTimeout(() => { if (this.pt.size) return this.iste(); this.tk = null; this.iste(); }, 140); }
    const z = this.tk, q = o / z.o; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#1787ab'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.drawImage(this.taban, (z.x - kam.x) * o + w / 2 - z.W / 2 * q, (z.y - kam.y) * o + h / 2 - z.H / 2 * q, z.W * q, z.H * q);
    const a = this.dunyaya(0, 0), b = this.dunyaya(w, h), dunya = () => g.setTransform(d * o, 0, 0, d * o, d * (w / 2 - kam.x * o), d * (h / 2 - kam.y * o)); dunya(); g.lineJoin = 'round';
    const an = performance.now(), sakin = SAKIN.matches;
    const tara = (r, renk, cizgi) => { const p = this.yollar(r).tam, k = kutu(r), ad = 11 / o, kay = sakin ? 0 : an / 60 / o % ad; g.save(); g.clip(p, 'evenodd'); g.fillStyle = renk; g.fill(p, 'evenodd'); g.strokeStyle = cizgi; g.globalAlpha = .8; g.lineWidth = 3.5 / o; g.beginPath();
      const x0 = Math.max(k.x0, a.x), x1 = Math.min(k.x1, b.x), y0 = Math.max(k.y0, a.y), y1 = Math.min(k.y1, b.y), yk = y1 - y0; if (yk > 0) for (let x = x0 - yk - ad + kay; x < x1; x += ad) { g.moveTo(x, y1); g.lineTo(x + yk, y0); } g.stroke(); g.restore();
      g.strokeStyle = '#fff'; g.lineWidth = 6 / o; g.stroke(p); g.strokeStyle = cizgi; g.lineWidth = 3 / o; g.setLineDash([10 / o, 7 / o]); g.lineDashOffset = sakin ? 0 : -an / 40 / o; g.stroke(p); g.setLineDash([]); };
    if (this.risk) tara(this.risk, 'rgba(16,48,74,.55)', '#10304a');
    if (this.hedef) { tara(this.hedef, 'rgba(255,255,255,.45)', AL); if (!sakin) this.iste(); }
    if (this.parlama) { const t = (an - this.parlama.t) / 1600; if (t < 1) { g.globalAlpha = Math.abs(Math.cos(t * 9)) * (1 - Math.max(0, t)); g.fillStyle = this.parlama.renk; g.fill(this.yollar(this.parlama.r).tam, 'evenodd'); g.globalAlpha = 1; this.iste(); } else this.parlama = null; }
    this.yazilar(an, sakin);
  }
  /** Ülke adları, kaleler, kale adları ve asker sayıları. */
  yazilar(an, sakin) {
    const { g, w, h, d, kam, dunya } = this, o = kam.o, der = o * K, dolu = [], denizler = t('deniz'), px = p => [(p.x - kam.x) * o + w / 2, (p.y - kam.y) * o + h / 2], YAZI = '"Baloo 2",system-ui,sans-serif';
    const bos = k => !dolu.some(q => q[0] < k[2] && k[0] < q[2] && q[1] < k[3] && k[1] < q[3]), yaz = (m, x, y, r, k = 4.5) => { g.strokeStyle = '#0b1c2b'; g.lineWidth = k; g.strokeText(m, x, y); g.fillStyle = r; g.fillText(m, x, y); };
    g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; this.simge = [];
    for (const [p, i, enAz, boy] of DENIZ) { if (der < enAz) continue; const [x, y] = px(p); if (x < -200 || x > w + 200) continue; g.font = `italic 500 ${Math.min(30, Math.max(12, boy * der * .55))}px ${YAZI}`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(denizler[i], x, y); }
    const b = Math.min(15, Math.max(5.5, der * .62)), kaleler = []; // kale simgesinin yarı genişliği
    if (der > 5) for (const k of dunya.kale.values()) { const [x, y] = px(k); if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue; kaleler.push({ k, x, y, ben: k.sahip === dunya.ben, acik: !!dunya.ben && dunya.ulasir(k) }); }
    kaleler.sort((p, q) => q.acik - p.acik || q.ben - p.ben || q.k.para - p.k.para);
    const goster = kaleler.filter(q => { const s = [q.x - b, q.y - b, q.x + b, q.y + b]; if (!bos(s)) return false; dolu.push(s); this.simge.push([q.x, q.y, b, q.k]); return true; });
    // Ülke adları
    if (der < 30) for (const u of [...dunya.ulke.values()].filter(u => u.kaleler.size).sort((p, q) => (q === dunya.ben) - (p === dunya.ben) || q.kaleler.size - p.kaleler.size)) {
      const m = this.yollar(u.r).m, gen = m.b * o; if (gen < 30) continue; const [x, y0] = px(m), f = Math.min(24, Math.max(12, gen / 9)), ad = ulkeAdi(u); if (x < -100 || x > w + 100) continue; g.font = `700 ${f}px ${YAZI}`; const tw = g.measureText(ad).width; if (tw > gen * 1.3) continue;
      for (const y of [y0, y0 - f * 1.3, y0 + f * 1.3]) { const k = [x - tw / 2, y - f / 2, x + tw / 2, y + f / 2]; if (!bos(k)) continue; dolu.push(k); yaz(ad, x, y, u === dunya.ben ? '#fff' : gucRengi(u.guc), 5); break; }
    }
    const nabiz = sakin ? .5 : (Math.sin(an / 350) + 1) / 2;
    for (const q of goster) {
      if (q.acik && der > 9) { g.beginPath(); g.arc(q.x, q.y, b * (1.45 + nabiz * .25), 0, 7); g.fillStyle = 'rgba(227,20,43,.35)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#e3142b'; g.lineWidth = 2.8; g.stroke(); }
      kaleCiz(g, q.x, q.y, b, q.ben ? '#ffd23f' : q.acik ? '#fff' : '#d9d2c0');
      if (q.k.para >= 3 && b > 8) { const x = q.x + b, y = q.y - b, r = b * .66; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#ffd23f'; g.fill(); g.strokeStyle = '#10304a'; g.lineWidth = 1.5; g.stroke(); g.font = `800 ${r * 1.25}px ${YAZI}`; g.fillStyle = '#10304a'; g.fillText(q.k.para * 3, x, y + .5); }
    }
    if (der > 13) for (const q of goster) {
      const f = Math.min(15, Math.max(11.5, der * .5)), y = q.y + b + f * .62, ad = kaleAdi(q.k, dunya.cag, ayar.dil) + ' ' + Math.round(q.k.asker); g.font = `700 ${f}px ${YAZI}`; const tw = g.measureText(ad).width, k = [q.x - tw / 2, y - f / 2, q.x + tw / 2, y + f / 2];
      if (!bos(k)) continue; dolu.push(k); yaz(ad, q.x, y, q.ben ? '#fff' : gucRengi(q.k.sahip.guc), 4);
    }
    for (const s of dunya.savaslar) { // saldıran kaleden hedefe kesik çizgi, ortasında kılıçlar
      const [x0, y0] = px(s.k), [x1, y1] = px(s.d), x = (x0 + x1 * 1.5) / 2.5, y = (y0 + y1 * 1.5) / 2.5 - (s.isyan ? b * 2.6 : 0); if (x < -60 || x > w + 60 || y < -60 || y > h + 60) continue; const bana = s.d.sahip === dunya.ben, r = Math.min(17, Math.max(10, der * .7)) * (1 + nabiz * .14);
      g.setLineDash([7, 6]); g.lineDashOffset = sakin ? 0 : -an / 45; for (const [c, k] of [['#fff', 5], [bana ? '#e3142b' : '#10304a', 2.8]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.setLineDash([]); kilicCiz(g, x, y, r, bana ? '#e3142b' : '#e8892b');
    }
    if ((dunya.savaslar.length || goster.some(q => q.acik) && der > 9) && !sakin) { clearTimeout(this.nabizZ); this.nabizZ = setTimeout(() => this.iste(), 66); }
  }
  /** Dokunulan kale: simgesi, bölgesi ya da parmağın hemen yanındaki bölge. */
  bulYakin(x, y) {
    let en = null, m = 24; for (const [a, b, s, k] of this.simge) { const u = Math.hypot(a - x, b - y) - s * .5; if (u < m) { m = u; en = k; } } if (en) return en;
    for (const r of [0, 8, 16]) for (let i = 0; i < (r ? 8 : 1); i++) { const p = this.dunyaya(x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4)), k = this.dunya.bul(p.x, p.y); if (k) return k; }
    return null;
  }
  olaylar() {
    const t = this.tuval, yer = e => ({ x: e.clientX, y: e.clientY }); let bas = null, oynadi = false, cift = null;
    const olcu = () => { const [a, b] = [...this.pt.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, u: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
    t.addEventListener('pointerdown', e => {
      try { t.setPointerCapture(e.pointerId); } catch {} this.ucus = null; this.pt.set(e.pointerId, yer(e));
      if (this.pt.size === 1) { bas = yer(e); oynadi = false; } else { oynadi = true; if (this.pt.size === 2) cift = olcu(); this.iste(); }
    });
    t.addEventListener('pointermove', e => {
      const o = this.pt.get(e.pointerId); if (!o) return; const y = yer(e); this.pt.set(e.pointerId, y);
      if (this.pt.size === 2) { const n = olcu(); this.kam.x -= (n.x - cift.x) / this.kam.o; this.kam.y -= (n.y - cift.y) / this.kam.o; this.yakinlas(n.u / cift.u, n.x, n.y); cift = n; return; }
      if (this.pt.size > 2) return; if (Math.hypot(y.x - bas.x, y.y - bas.y) > 7) oynadi = true;
      if (oynadi) { this.kam.x -= (y.x - o.x) / this.kam.o; this.kam.y -= (y.y - o.y) / this.kam.o; this.kistir(); this.iste(); }
    });
    const bitti = e => {
      if (!this.pt.delete(e.pointerId)) return; if (this.pt.size) { cift = null; bas = [...this.pt.values()][0]; if (this.pt.size === 2) cift = olcu(); return; }
      this.iste(); if (e.type === 'pointercancel') return;
      if (!oynadi) this.dokun(this.bulYakin(bas.x, bas.y));
    };
    t.addEventListener('pointerup', bitti); t.addEventListener('pointercancel', bitti);
    t.addEventListener('wheel', e => { e.preventDefault(); this.ucus = null; this.yakinlas(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
  }
}
