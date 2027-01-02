// Savaş ekranı: çizim, parmakla nişan alma ve oyun döngüsü. Kurallar savas-motor.js içindedir.
import { Savas, YC, OMUZ, CEPHE, TUR } from './savas-motor.js';
import { kaziklar, izCiz, kolYayCiz, kilicAcisi, manzara, bayrakDiregi, KIRMIZI, MUREKKEP, DUSMAN } from './cizim.js';
import { sayfa, bayrakBas, govdeBas, beyazBas, kolBas, bas, okResmi, golge, toz, parilti, nokta, bulut, zerre, kizil, yaziResmi, YURU, DUR, GER } from './figur.js';
import { cal, titre } from './ses.js';
import { t } from './dil.js';
import { gorunum } from './profil.js';
const SAKIN = matchMedia('(prefers-reduced-motion:reduce)'), YAZI = '"Baloo 2",system-ui,sans-serif', TAM = Math.PI * 2;
/** Çizim inceliği: telefon yetişemezse savaş sırasında bir basamak düşer, sonraki savaş oradan başlar. */
const INCE = [2.25, 1.75, 1.35], KALITE = 'toprak-ok-savasi-kalite';
let kalite = 0, sabitKalite = false; try { kalite = Math.min(INCE.length - 1, Math.max(0, +localStorage.getItem(KALITE) || 0)); } catch {}
const rol = (k, dost) => k.ben ? 'ben' : (dost ? 'dost-' : 'dus-') + (k.tur || 'okcu');

export class SavasEkrani {
  /** gosteri: açılış ekranındaki kendi kendine oynayan savaş. */
  constructor(tuval, { ayar, iklim, bayrak = () => null, degisti = () => {}, bitti = () => {}, atildi = () => {}, gosteri = false, ilk = false }) {
    Object.assign(this, { tuval, ayar, iklim, bayrak, degisti, bitti, atildi, gosteri, ilk, g: tuval.getContext('2d', { alpha: false }), kilik: new Map(), hepsi: [], olcN: -40, olcT: 0, gor: gorunum(), fx: [], nisan: null, durdu: false, bekBot: 1.2, saat: 0 });
    this.olcu(); this.motor = new Savas({ ...ayar, W: this.W });
    this.goz = new ResizeObserver(() => { this.olcu(); this.motor.boyut(this.W); this.nisan = null; this.ciz(); }); this.goz.observe(tuval);
    this.iptal = new AbortController(); if (!gosteri) this.olaylar();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { this.zemin = null; this.kilik.clear(); this.son = performance.now(); this.olcSifirla(); if (this.durdu) requestAnimationFrame(() => this.ciz()); } }, { signal: this.iptal.signal });
    // Hızlı ekranlarda (120 Hz) her ikinci kare çizilir: telefon ısınıp yavaşlamasın
    this.son = performance.now(); const dongu = an => { this.kare = requestAnimationFrame(dongu); const ara = an - this.son; if (ara < 10) return; this.son = an; if (!this.durdu) { this.hizOlc(ara); this.ilerle(Math.min(.05, ara / 1000)); this.ciz(); } }; this.kare = requestAnimationFrame(dongu);
  }
  olcSifirla() { this.olcN = -40; this.olcT = 0; }
  /** Kare hızı uzun süre düşükse çözünürlüğü azaltır. İşe yaramazsa (ör. düşük güç kipi) geri alır ve bir daha denemez. */
  hizOlc(ara) {
    if (sabitKalite || ara > 200 || ++this.olcN <= 0) return; this.olcT += ara; if (this.olcN < 90) return; const ort = this.olcT / this.olcN; this.olcN = 0; this.olcT = 0;
    if (this.onceki) { if (ort > this.onceki * .88) { kalite--; sabitKalite = true; this.kaliteYaz(); this.onceki = 0; return; } this.onceki = 0; }
    if (ort > 22 && kalite < INCE.length - 1 && Math.min(devicePixelRatio || 1, INCE[kalite]) > INCE[kalite + 1]) { this.onceki = ort; kalite++; this.kaliteYaz(); }
  }
  kaliteYaz() { this.olcu(); this.olcSifirla(); try { localStorage.setItem(KALITE, kalite); } catch {} }
  kapat() { cancelAnimationFrame(this.kare); this.goz.disconnect(); this.iptal.abort(); this.kapali = true; }
  olcu() {
    const r = this.tuval.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, INCE[kalite]); if (!r.width) { this.W ??= 600; return; } this.w = r.width; this.h = r.height; this.sol = r.left; this.tepe = r.top; this.d = d; this.tuval.width = r.width * d; this.tuval.height = r.height * d;
    // Dik ekranda 540 birim, yatıkta daha geniş bir alan görünür
    this.W = Math.round(Math.min(1300, Math.max(540, 430 * r.width / r.height))); this.o = this.w / this.W; this.H = this.h / this.o; const dik = this.h > this.w; this.ust = this.H * (this.gosteri ? (dik ? Math.max(.44, 1 - 345 / this.h) : .74) : dik ? .6 : .74); this.zemin = null; this.kilik.clear();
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
    const m = this.motor; this.saat += dt;
    // Geçen süre kadar ilerler: sabit adım, ekranla uyuşmayınca hareketi titretiyordu
    for (let n = Math.ceil(dt * 55), i = 0; i < n; i++) { if (!this.sonAn || this.sonAn > .6) m.adim(dt / n); if (this.gosteri) this.bot(dt / n); }
    // Yay hazır değilken bırakılan ok, hazır olur olmaz çıkar
    const b = this.bekleyen; if (b) { b.t -= dt; if (m.at(b.aci, b.guc)) { this.bekleyen = null; this.ilk = false; } else if (b.t < 0 || m.kalanOk < 1) this.bekleyen = null; }
    const n = this.nisan; if (n) { m.ben.aci = n.aci; m.ben.ger = m.ben.bek > 0 ? 0 : n.guc; } else if (!this.gosteri) m.ben.ger = 0;
    for (const o of m.olay.splice(0)) this.efekt(o);
    if (this.kizar > 0) this.kizar -= dt; if (this.afis && (this.afis.t += dt) > 1.9) this.afis = null;
    for (const o of m.ok) if (o.sabit && !o.indi) { o.indi = true; if (!this.gosteri && o.x > 0 && o.x < m.W) this.fx.push({ tur: 'toz', x: o.x, y: o.y + 3, s: .35, t: 0, b: .45 }); }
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
      this.fx.push({ tur: 'kivilcim', x: o.x, y: o.y, s: .22, t: 0, a: Math.random() * 3, k: o.kafa ? 1.25 : .8 });
    }
    if (o.ad === 'canBasildi') { this.fx.push({ tur: 'yazi', x: o.x + 20, y: o.y - 92, y0: 26, m: t('canDoldu'), r: '#8ff0a8', b: 17, s: 1.1, t: 0 }); return; }
    if (o.ad === 'okcuOldu') { cal('aci'); titre(25); this.fx.push({ tur: 'toz', x: o.x, y: o.y, s: .6, t: -.25, b: .9 }); if (!this.gosteri) this.fx.push({ tur: 'yazi', x: o.x + 30, y: o.y - 92, y0: 26, m: t('okcuDustu'), r: '#ff9d8f', b: 16, s: 1.3, t: 0 }); }
    if (o.ad === 'dustu') { cal(o.tur === 'buyuk' || o.tur === 'komutan' ? 'buyukDustu' : 'dustu'); this.fx.push({ tur: 'toz', x: o.x, y: o.y, s: .6, t: -.25, b: TUR[o.tur].b }); }
    if (o.ad === 'bolum') { cal('boru'); if (this.motor.bolum > 1) this.afis = { m: t('bolumN', o.b), t: 0 }; } if (o.ad === 'ara') { cal('dogru'); this.afis = { m: t('bolumBitti', o.b), t: 0 }; }
    if (o.ad === 'bitti') { this.sonAn = o.kazandi ? 1.3 : 1.6; this.nisan = null; }
  }
  bot(dt) { const m = this.motor, h = m.dusman.filter(d => !d.olu && d.x < m.W * .86).sort((a, b) => a.x - b.x)[0]; this.bekBot -= dt; if (!h) { m.ben.ger = 0; return; } const a = m.hedefle(m.ben, h, m.hiz * .95, 1); m.ben.aci += (a - m.ben.aci) * Math.min(1, dt * 9); m.ben.ger = Math.min(1, Math.max(0, 1 - this.bekBot)); if (this.bekBot <= 0) { m.at(a, .95); this.bekBot = 1.3; } }
  /** Birim ölçüsünde x, y'ye taşır, döndürür, ölçekler. Kaydet/geri al gerektirmez. */
  yer(x, y, a = 0, sx = 1, sy = sx) { const S = this.S; if (!a) return this.g.setTransform(S * sx, 0, 0, S * sy, this.X + S * x, this.Y + S * y); const c = Math.cos(a) * S, s = Math.sin(a) * S; this.g.setTransform(c * sx, s * sx, -s * sy, c * sy, this.X + S * x, this.Y + S * y); }
  okBas(x, y, a, b, stil, izli) { this.yer(x, y, a, b); bas(this.g, okResmi(this.S * 1.1, stil, izli)); }
  sayfaAl(ad, b) {
    let s = this.kilik.get(ad); if (s) return s; const ben = ad === 'ben', dost = ben || ad.startsWith('dost'), tur = ben ? '' : ad.slice(ad.indexOf('-') + 1), g = ben ? this.gor : undefined;
    s = sayfa(this.gosteri ? 'g-' + ad : ad, Math.min(3.4, this.S * b), { tur: dost && tur === 'okcu' ? '' : tur, renk: dost ? MUREKKEP : DUSMAN, bant: ben ? this.gor.bant : dost ? '#1787ab' : '#ff9d2e', gor: g }); this.kilik.set(ad, s); return s;
  }
  /** Savaşta görünecek askerleri her karede bir tür olmak üzere önceden hazırlar; ortada takılma olmaz. */
  isit() { const m = this.motor, l = this.isinacak ??= [['ben', 1.08], ...(m.dost.length > 1 ? [['dost-okcu', .9]] : []), ['dus-kucuk', .92], ['dus-okcu', .92], ['dus-kilicli', 1.05], ['dus-buyuk', 1.55], ...(m.komutan ? [['dus-komutan', 2.05]] : []), ...(m.kilicli ? [['dost-kilicli', 1.05]] : [])]; const x = l.shift(); if (x) this.sayfaAl(...x); }
  asker(k, dost, T) {
    const { g } = this, s = this.sayfaAl(rol(k, dost), k.b), yon = dost ? k.yon ?? 1 : -1, t = this.motor.t; let a = 0, y = k.y, al = 1, x = k.x;
    if (k.olu) { const u = Math.min(1, k.olu / .36), v = k.olu > .36 && k.olu < .6 ? Math.sin((k.olu - .36) / .24 * Math.PI) : 0; al = Math.max(0, Math.min(1, (1.6 - k.olu) / .5)); a = -yon * (u * u * 1.5 - v * .1); y -= 3 * u + Math.sin(u * Math.PI) * 9; x -= yon * u * 12; }
    else if (k.sarsil > 0) x -= yon * Math.sin(Math.min(1, k.sarsil / .16) * Math.PI) * 4;
    g.globalAlpha = al; this.yer(x, k.y + 1, 0, k.b); bas(g, golge(this.S));
    const f = (k.faz ?? 0) / TAM, i = k.yurur && !k.olu ? Math.floor((f - Math.floor(f)) * YURU) % YURU : YURU + Math.floor(((T * .42 + f + k.y * .037) % 1) * DUR) % DUR; this.yer(x, y, a, k.b * yon, k.b); govdeBas(g, s, i);
    if (k.sarsil > 0) { g.globalAlpha = al * Math.min(1, k.sarsil / .1) * .9; beyazBas(g, s, i); g.globalAlpha = al; }
    g.translate(0, -OMUZ - s.z[i]); const vur = k.vurus && t - k.vurus < .3 ? (t - k.vurus) / .3 : 0;
    if (s.kilic) { g.rotate(kilicAcisi(vur)); kolBas(g, s, s.kilic); g.rotate(-kilicAcisi(vur)); kolBas(g, s, s.kalkan, 0, 8); }
    else { const v = vur ? Math.sin(vur * Math.PI) : 0; g.rotate(-k.aci - v * .5); if (v) g.translate(v * 10, 0); if (k.ben) kolYayCiz(g, { ger: k.ger, gor: this.gor }); else kolBas(g, s, s.kol, Math.round(k.ger * GER)); }
    if (k.saplanan?.length) { const c = Math.cos(a), n = Math.sin(a); for (const q of k.saplanan) this.okBas(x + q.x * c - q.y * n, y + q.x * n + q.y * c, a + q.a, .8, q.ben ? this.gor.ok : undefined); } g.globalAlpha = 1;
  }
  /** Süzülen bulutlar ve havadaki zerreler: konumları yalnızca saate bağlıdır. */
  hava(T, on) {
    const { g, W, H, ust } = this, s = i => { const v = Math.sin(i * 91.7 + 1.3) * 43758.5; return v - Math.floor(v); }, sakin = SAKIN.matches; if (sakin) T = 0;
    if (!on) { const n = Math.min(5, Math.ceil(ust / 150)), en = W + 260; g.globalAlpha = .88; for (let i = 0; i < n; i++) { const b = .75 + s(i + 4) * .75, y = -Math.min(ust * .9, 210 + i * 105 + s(i + 9) * 40); this.yer((s(i) * en + T * (3 + s(i + 7) * 5)) % en - 130, y, 0, b); bas(g, bulut(this.S)); } g.globalAlpha = 1; return; }
    if (sakin || kalite > 1) return; const kar = this.iklim === 'kar', n = kar ? 26 : 12, r = zerre(this.S, this.iklim), boy = ust * .75 + 90, en = W + 60;
    for (let i = 0; i < n; i++) { const hiz = kar ? 26 : this.iklim === 'col' ? 5 : 12, yan = this.iklim === 'col' ? 60 : kar ? 14 : 24, x = (s(i) * en + T * yan * (.6 + s(i + 30)) + Math.sin(T * 1.3 + i) * 12) % en - 30, y = (s(i + 60) * boy + T * hiz * (.6 + s(i + 90))) % boy - boy + 80; g.globalAlpha = .35 + s(i + 120) * .45; this.yer(x, y, kar ? 0 : Math.sin(T * 2 + i * 2) * 1.2, .5 + s(i + 150) * .6); bas(g, r); } g.globalAlpha = 1;
  }
  ciz() {
    const { g, d, o, W, H, ust, motor: m } = this, T = this.saat; if (!this.w || this.kapali) return;
    this.S = d * o; this.X = 0; this.Y = d * o * ust; this.isit(); if (!this.zemin) { const c = this.zemin = document.createElement('canvas'); c.width = this.tuval.width; c.height = this.tuval.height; const q = c.getContext('2d', { alpha: false }); q.setTransform(d * o, 0, 0, d * o, 0, d * o * ust); manzara(q, this.iklim, W, ust, H - ust, { bulut: false }); bayrakDiregi(q, W - 87, -124, .8); bayrakDiregi(q, 14, -8, 1.15); kaziklar(q, CEPHE - 14); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.zemin, 0, 0); this.hava(T, false); if (this.kizar > 0 && !SAKIN.matches) this.Y += this.S * Math.sin(T * 90) * 3 * this.kizar / .3;
    this.yer(0, 0); const yan = this.gosteri ? 'g' : ''; bayrakBas(g, yan + 1, this.S, W - 87, -124, .8, this.bayrak(1), T); bayrakBas(g, yan + 0, this.S, 14, -8, 1.15, this.bayrak(0), T);
    for (const k of m.ok) if (k.sabit) { g.globalAlpha = Math.min(1, k.omur * 2); this.okBas(k.x, k.y, Math.atan2(k.vy, k.vx), .9, k.ben ? this.gor.ok : undefined); } g.globalAlpha = 1;
    const l = this.hepsi; l.length = 0; for (const k of m.dost) l.push(k); for (const k of m.dusman) l.push(k); l.sort((a, b) => a.y - b.y); for (const k of l) this.asker(k, !!k.guc, T);
    if (!this.gosteri) { this.yer(0, 0); for (const k of l) if (!k.olu && (k.can < k.tam || k.ben)) { const w = 36 * Math.max(1, k.b * .9), x = k.x - w / 2, y = k.y - (k.tur === 'komutan' ? 98 : 88) * k.b, p = Math.max(0, k.can / k.tam); g.fillStyle = MUREKKEP; g.fillRect(x - 2, y - 2, w + 4, 9); g.fillStyle = '#33566c'; g.fillRect(x, y, w, 5); g.fillStyle = k.guc ? p < .35 ? '#ff5b4d' : '#43c06b' : '#ff9d2e'; g.fillRect(x, y, w * p, 5); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x, y, w * p, 1.7); } }
    for (const k of m.ok) if (!k.sabit) { const iz = k.ben && this.gor.iz !== 'yok'; if (iz) { this.yer(0, 0); izCiz(g, k, this.gor.iz, m.t - k.dogum); } this.okBas(k.x, k.y, Math.atan2(k.vy, k.vx), k.boy, k.ben ? this.gor.ok : undefined, !iz && m.t - k.dogum > .07); }
    this.hava(T, true); this.yer(0, 0); this.efektCiz(g); this.yer(0, 0); if (this.nisan) this.nisanCiz(g); else if (this.ilk && !this.gosteri && m.t > .6) this.ogret(g, T);
    if (this.kizar > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, this.kizar / .3); g.drawImage(kizil().c, 0, 0, this.tuval.width, this.tuval.height); g.globalAlpha = 1; }
    const a = this.afis; if (a) { g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = Math.max(0, Math.min(1, a.t * 5, (1.9 - a.t) * 4)); const b = Math.min(64, this.w * .12), k = a.t < .25 ? 1 + (1 - a.t / .25) ** 2 * .5 : 1; this.yaz(g, a.m, this.w / 2, this.h * (this.h > this.w ? .3 : .36), b, '#fff', 9, d, k); g.globalAlpha = 1; }
  }
  /** q: yazının çizileceği incelik, k: o anki büyütme. */
  yaz(g, m, x, y, b, r, kalin = 4.5, q = this.S, k = 1) { const s = yaziResmi(m, b * q, r, kalin * q, YAZI), w = s.w / q * k, h = s.h / q * k; g.drawImage(s.c, x - w / 2, y - h / 2, w, h); }
  /** Oyuncunun yanında kısa uyarı. */
  uyar(m) { this.fx.push({ tur: 'yazi', x: this.motor.ben.x, y: -110, y0: 20, m, r: '#ffd23f', b: 17, s: 1.5, t: 0 }); }
  efektCiz(g) {
    const buyut = Math.max(1, .62 / this.o); // telefonda yazılar okunur kalsın
    for (const f of this.fx) { if (f.t < 0) continue; const q = f.t / f.s; g.globalAlpha = 1 - q * q;
      if (f.tur === 'yazi') { const p = f.t < .12 ? .6 + f.t / .12 * .6 : f.t < .2 ? 1.2 - (f.t - .12) / .08 * .2 : 1; this.yaz(g, f.m, Math.min(this.W - 60, Math.max(60, f.x)), f.y - q * f.y0 * buyut, f.b * buyut, f.r, 4.5 * buyut, this.S, p); }
      else if (f.tur === 'kivilcim') { this.yer(f.x, f.y, f.a, (f.k ?? .8) * (.5 + q * .8)); bas(g, parilti(this.S)); this.yer(0, 0); }
      else { const r = toz(this.S); for (let i = 0; i < 5; i++) { this.yer(f.x + (i - 2) * 13 * f.b * (1 + q), f.y - 4 * f.b - q * (10 + i % 2 * 9) * f.b, 0, f.b * (.75 + q * .5 - Math.abs(i - 2) * .12)); bas(g, r); } this.yer(0, 0); } }
    g.globalAlpha = 1;
  }
  yol(g, aci, guc) { // oku izleyeceği yolun ilk yarısı
    const m = this.motor, b = m.ben, v = m.hiz * Math.max(.2, guc), vx = Math.cos(aci) * v, vy = -Math.sin(aci) * v, x = b.x + Math.cos(aci) * 30, y = b.y - OMUZ * b.b - Math.sin(aci) * 30, k = Math.max(1, .55 / this.o);
    const r = nokta(this.S * k); for (let i = 1; i <= 13; i++) { const s = i * .034; g.globalAlpha = 1 - i / 16; this.yer(x + vx * s, y + vy * s + YC * s * s / 2, 0, (1 - i * .04) * k); bas(g, r); } g.globalAlpha = 1; this.yer(0, 0);
  }
  parmak(g, a, p, guc) { g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(p.x, p.y); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(a.x, a.y, 13, 0, 7); g.fill(); g.fillStyle = guc > .97 ? '#ffd23f' : '#fff'; g.strokeStyle = MUREKKEP; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, 20, 0, 7); g.fill(); g.stroke(); }
  nisanCiz(g) { const n = this.nisan; if (n.guc > .14) this.yol(g, n.aci, n.guc); g.setTransform(this.d, 0, 0, this.d, 0, 0); const k = p => ({ x: p.x - this.sol, y: p.y - this.tepe }); this.parmak(g, k(n.a), k(n.p), n.guc); }
  ogret(g, T) { // ilk atışa kadar gösterilen örnek hareket
    const q = SAKIN.matches ? 1 : Math.min(1, (T % 2.2) / 1.3), aci = .3, u = 95 * q; this.motor.ben.aci = aci; this.motor.ben.ger = q; this.yol(g, aci, .4 + q * .5); const { d, w, h } = this, dik = h > w; g.setTransform(d, 0, 0, d, 0, 0);
    const a = { x: w * (dik ? .6 : .55), y: h * (dik ? .76 : .52) }; this.parmak(g, a, { x: a.x - Math.cos(aci) * u, y: a.y + Math.sin(aci) * u }, q); const b = Math.min(22, w * .05); this.yaz(g, t('nasil'), w / 2, dik ? h * .88 : h * .92, b, '#fff', 6, d);
  }
}
