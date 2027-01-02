// Ok savaşının kuralları. Ekrandan bağımsızdır, testler de bunu çalıştırır.
// Birim: çöp adam 70 birim boyunda. x sağa, y aşağı artar; zemin y = 0.
import { deger, buyukler, kilicliVar, BOLUM_ARTISI, GELIS_HIZI, KILICLI_CAN, KILICLI_GUC, OKCU_YARA } from './kurallar.js';
export const YC = 900, SAHADA_EN_COK = 12, BEN_X = 150, CEPHE = 192;
export const OMUZ = 47, BOY = 70;
const D2 = Math.PI / 180, sinirla = (x, a, b) => Math.min(b, Math.max(a, x));

/** v hızıyla (dx, dy) uzaklığına düz yoldan giden okun açısı; dy yukarı artı. Yetişmezse 45 derece. */
export function nisanAcisi(dx, dy, v) {
  const a = Math.abs(dx) || 1, k = v ** 4 - YC * (YC * a * a + 2 * dy * v * v);
  return k < 0 ? Math.PI / 4 : Math.atan((v * v - Math.sqrt(k)) / (YC * a));
}
/** Türlerin çarpanları: boy, can, hız, vuruş. */
export const TUR = {
  kucuk: { b: .92, can: 1, hiz: 1, vur: 1 }, okcu: { b: .92, can: .9, hiz: .95, vur: .7 },
  buyuk: { b: 1.55, can: 4.5, hiz: .58, vur: 2.6 }, komutan: { b: 2.05, can: 9, hiz: .5, vur: 3.6 },
  kilicli: { b: 1.05, can: 1.5, hiz: .8, vur: 2 },
};

const MUHAFIZ = { kucuk: 1.55, okcu: 1.4, buyuk: 5.5, komutan: 11, kilicli: 1.6 }, VURUS = 3.9;
const KALKAN = .3, DIP = 36; // kalkan gövdeye gelen vuruşun yalnızca bu kadarını geçirir; kılıçlı bu uzaklığa girmeden vuramaz

export class Savas {
  constructor({ zorluk, dalga = [12], komutan = false, son = false, gelisim = {}, asker = 0, kilicli = 0, okSayisi = Infinity, W = 540, rnd = Math.random }) {
    Object.assign(this, { zorluk, dalga, komutan, son, bolum: dalga.length, W, rnd, b: 0, t: 0, durum: 'oyun', dusman: [], ok: [], olay: [], vurulan: 0, kafa: 0, kalanOk: okSayisi, atilan: 0, kilicli, cagrildi: false, olenOkcu: 0 });
    const d = k => deger(k, gelisim[k] ?? 0), n = Math.min(SAHADA_EN_COK, asker), kat = n ? asker / n : 1; // fazlası sahadakileri güçlendirir
    this.ben = { ben: true, x: BEN_X, y: 8, can: d('benCan'), tam: d('benCan'), guc: d('benGuc'), aci: .25, ger: 0, bek: 0, b: 1.08 };
    this.dost = [this.ben]; this.yayaCan = d('askerCan') * KILICLI_CAN; this.yayaGuc = d('askerGuc') * KILICLI_GUC; this.okcuCan = d('askerCan'); this.okcuGuc = d('askerGuc');
    for (let i = 0; i < n; i++) this.okcuDiz(i, kat);
    this.bolumBasla();
  }
  /** Arkadaki i. yere okçu koyar; kat: kaç okçunun yerine geçtiği. */
  okcuDiz(i, kat = 1) { const s = i / 4 | 0, r = i % 4; this.dost.push({ yuva: i, adet: kat, x: 104 - s * 36 - r * 8, y: -20 + r * 15, can: this.okcuCan * kat, tam: this.okcuCan * kat, guc: this.okcuGuc * kat, aci: .35, ger: 0, bek: .6 + this.rnd() * 1.6, b: .9 }); }
  /** Savaş sürerken satın alınan okçu boş bir yere geçer. */
  okcuEkle() { const dolu = new Set(this.dost.filter(d => d.adet && !d.olu).map(d => d.yuva)); let i = 0; while (dolu.has(i)) i++; if (i < SAHADA_EN_COK) this.okcuDiz(i); }
  /** Ayaktaki okçular ve canı eksik olanlar; en ağır yaralı başta. */
  get okcular() { return this.dost.filter(d => d.adet && !d.olu); }
  get yaralilar() { return this.durum === 'oyun' ? this.okcular.filter(d => d.can < d.tam).sort((a, b) => a.can / a.tam - b.can / b.tam) : []; }
  /** En ağır yaralı okçunun canını doldurur. */
  canBas() { const h = this.yaralilar[0]; if (!h) return false; h.can = h.tam; h.saplanan = []; this.olay.push({ ad: 'canBasildi', x: h.x, y: h.y }); return true; }
  /** Bu savaşta ölen okçu sayısı. */
  get dusen() { return Math.round(this.olenOkcu); }
  get hiz() { return Math.sqrt(1.5 * this.W * YC); }
  get toplam() { return this.sira.length + this.dusman.filter(d => !d.olu).length; }
  /** Ekran döndüğünde alan genişler ya da daralır; düşmanlar yolda aynı yerde kalır. */
  boyut(W) { const k = W / this.W; if (k === 1) return; for (const d of this.dusman) { d.x = CEPHE + (d.x - CEPHE) * (W - CEPHE) / (this.W - CEPHE); d.dur = d.tur === 'okcu' ? CEPHE + (d.dur - CEPHE) * (W - CEPHE) / (this.W - CEPHE) : d.dur; } this.ok = []; this.W = W; }

  /** Satın alınan kılıçlılar şu an çağrılabilir mi? Her bölümde bir kez. */
  get cagrilir() { return this.kilicli > 0 && !this.cagrildi && this.durum === 'oyun'; }
  cagir() {
    if (!this.cagrilir) return false; this.cagrildi = true;
    for (let i = 0; i < this.kilicli; i++) this.dost.push({ yaya: true, tur: 'kilicli', x: 60 - i * 26, y: 4 + i % 3 * 9, b: 1.05, can: this.yayaCan, tam: this.yayaCan, guc: this.yayaGuc, faz: i, bek: 0, aci: 0, ger: 0 });
    this.olay.push({ ad: 'cagri' }); return true;
  }
  bolumBasla() {
    this.cagrildi = false; this.dost = this.dost.filter(d => !d.yaya); this.ok = []; for (const d of this.dost) if (!d.olu) { d.can = d.tam; d.saplanan = []; } // arada havada kalan ok da iz bırakmaz
    const z = this.z = this.zorluk + this.b * BOLUM_ARTISI, r = this.rnd, n = this.dalga[this.b], kom = this.komutan && this.b === this.bolum - 1, l = [], ara = Math.max(.42, 1.75 - z * .12 - n * .012) / GELIS_HIZI;
    let t = .8, buyuk = buyukler(z, n);
    for (let i = 1; i <= n; i++) {
      const tur = kom && i === n ? 'komutan' : buyuk && i % 6 === 0 ? 'buyuk' : kilicliVar(z, i) ? 'kilicli' : i > 2 && r() < Math.min(.4, .06 + z * .045) ? 'okcu' : 'kucuk'; if (tur === 'buyuk') buyuk--;
      l.push({ t, tur }); t += ara * (tur === 'buyuk' ? 1.5 : 1) * (.6 + r() * .8);
    }
    this.sira = l; this.bas = this.t; this.adet = l.length; this.durum = 'oyun'; this.olay.push({ ad: 'bolum', b: this.b + 1 });
  }
  dogur(tur) {
    const T = TUR[tur], r = this.rnd, z = this.z;
    let can = 6 * 1.28 ** z * T.can; const sure = 11.5 - z * .4;
    if (this.son) can = Math.max(can, this.ben.guc * MUHAFIZ[tur]); // son kalenin zırhlı muhafızları: gövdeye iki ok, kafaya bir ok
    this.dusman.push({ tur, zirh: this.son, b: T.b, x: this.W + 40, y: -6 + r() * 26, can, tam: can, v: GELIS_HIZI * T.hiz * (.88 + r() * .24) / sure, vur: VURUS * 1.2 ** z * T.vur, dur: tur === 'kilicli' ? BEN_X + DIP + r() * 14 : tur === 'okcu' ? CEPHE + (this.W - CEPHE) * (.35 + r() * .4) : CEPHE + r() * 26 + (T.b - 1) * 22, bek: .5 + r() * .5, atis: 1.4 + r() * 3.5, faz: r() * 6, aci: .3, ger: 0, saplanan: [] });
  }
  /** Savaş sürerken satın alınan oklar. */
  okEkle(n) { this.kalanOk += n; }
  /** Savaş sürerken alınan geliştirme: sahadakiler hemen güçlenir, artan can eklenir. */
  gelistir(k, duzey) {
    const kat = deger(k, duzey) / deger(k, duzey - 1); if (k === 'askerCan') this.yayaCan *= kat; if (k === 'askerGuc') this.yayaGuc *= kat; if (k === 'askerCan') this.okcuCan *= kat; if (k === 'askerGuc') this.okcuGuc *= kat;
    for (const d of k.startsWith('ben') ? [this.ben] : this.dost.filter(x => !x.ben)) { if (k.endsWith('Guc')) d.guc *= kat; else { const ek = d.tam * (kat - 1); d.tam += ek; if (!d.olu) d.can += ek; } }
  }
  /** Oyuncunun atışı: açı yukarı artı (radyan), guc 0-1. */
  at(aci, guc) {
    const b = this.ben; if (b.bek > 0 || b.olu || this.durum === 'kaybetti' || this.durum === 'kazandi') return false;
    if (this.kalanOk < 1) { b.bek = .42; this.olay.push({ ad: 'okBitti' }); return false; }
    this.kalanOk--; this.atilan++; b.bek = .42; b.aci = aci; this.okYap(b, aci, this.hiz * sinirla(guc, .2, 1), b.guc * (.6 + .4 * guc), 1); return true;
  }
  okYap(k, aci, v, guc, yon) {
    const o = { x: k.x + Math.cos(aci) * 24 * k.b * yon, y: k.y - OMUZ * k.b - Math.sin(aci) * 24 * k.b, vx: Math.cos(aci) * v * yon, vy: -Math.sin(aci) * v, guc, dost: yon > 0, ben: !!k.ben, yer: 2 + this.rnd() * 24, omur: 2.5, boy: Math.min(1.5, k.b), dogum: this.t };
    this.ok.push(o); this.olay.push({ ad: 'at', ben: !!k.ben, dost: o.dost });
  }
  /** Hareketli hedefe, k kişisinden: açı. */
  hedefle(k, h, v, yon) {
    const y0 = k.y - OMUZ * k.b, hy = h.y - 36 * h.b; let hx = h.x, a = 0;
    for (let i = 0; i < 3; i++) { a = nisanAcisi((hx - k.x) * yon, y0 - hy, v); const t = Math.abs(hx - k.x) / (Math.cos(a) * v); hx = h.x - (h.x > h.dur ? h.v * (this.W - CEPHE) * t : 0); }
    return a;
  }
  yarala(h, guc, x, y, kafa, sen = false, kalkan = false) {
    if (h.guc && this.durum === 'kazandi') return; // savaş bittikten sonra düşen oklar sayılmaz
    if (h.adet) guc *= OKCU_YARA; if (kafa && sen) this.kafa++; h.can -= guc; h.sarsil = .16; this.olay.push({ ad: 'isabet', x, y, guc, kafa, sen, kalkan, dost: !!h.guc, ben: !!h.ben });
    if (h.can > 0 || h.olu) return; h.can = 0; h.olu = .001;
    if (!h.guc) { this.vurulan++; this.olay.push({ ad: 'dustu', x: h.x, y: h.y, tur: h.tur }); } else if (h.ben) { this.durum = 'kaybetti'; this.olay.push({ ad: 'bitti', kazandi: false }); } else if (h.adet) { this.olenOkcu += h.adet; this.olay.push({ ad: 'okcuOldu', x: h.x, y: h.y }); }
  }
  carpti(h, x, y) {
    const b = h.b, dy = h.y - y; if (Math.abs(x - h.x) > 15 * b) return 0;
    if (Math.hypot(x - h.x, dy - 60 * b) < 12 * b) return 2; return dy > 0 && dy < 52 * b && Math.abs(x - h.x) < 11 * b ? 1 : 0;
  }
  adim(dt) {
    this.t += dt; const { rnd: r, W } = this, yol = W - CEPHE;
    if (this.durum === 'oyun') while (this.sira.length && this.t - this.bas >= this.sira[0].t) this.dogur(this.sira.shift().tur);
    if (this.durum === 'ara' && this.t >= this.araBit) { this.b++; this.bolumBasla(); }
    for (const l of [this.dost, this.dusman]) for (const k of l) { if (k.olu) k.olu += dt; if (k.sarsil > 0) k.sarsil -= dt; if (k.bek > 0 && !k.olu) k.bek -= dt; }
    this.dusman = this.dusman.filter(d => !(d.olu > 1.6));
    const canli = this.dusman.filter(d => !d.olu), dostlar = this.dost.filter(d => !d.olu), yayalar = dostlar.filter(d => d.yaya);
    // Kılıçlılarımız en yakın düşmana yürür, dibine gelince vurur
    for (const s of yayalar) {
      const h = canli.filter(d => !d.olu && d.x < W * .97).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0], git = (h ? h.x - (h.x > s.x ? 32 : -32) : CEPHE + 20) - s.x, uzak = Math.abs(git) > 4; s.yon = h ? (h.x > s.x ? 1 : -1) : 1; s.yurur = uzak;
      if (uzak) { s.x += Math.sign(git) * Math.min(Math.abs(git), 150 * dt); s.faz += dt * 11; }
      if (h && Math.abs(h.x - s.x) < 40 && s.bek <= 0 && this.durum !== 'kaybetti') { s.bek = .85; s.vurus = this.t; this.yarala(h, s.guc, h.x, h.y - 40, false); }
    }
    // Düşman yürür, varınca vurur; okçular uzaktan atar
    for (const d of canli) {
      if (d.olu) continue; const eng = d.tur !== 'okcu' && yayalar.find(s => !s.olu && Math.abs(d.x - s.x) < 42); // yolunu kesen kılıçlıyla dövüşür
      if (eng) { d.yurur = false; d.ger = 0; if (d.bek <= 0 && this.durum !== 'kaybetti') { d.bek = 1.15; d.vurus = this.t; this.yarala(eng, d.vur, eng.x, eng.y - 40, false); } continue; }
      if (d.x > d.dur) { d.x -= d.v * yol * dt; d.faz += dt * 9; d.yurur = true; if (d.tur === 'kilicli') continue; // ok atmaz, dibe kadar yürür
        // Yürürken de ok atarlar: seyrek ve sallantılı
        d.atis -= dt; if (d.x > W * .97 || !dostlar.length || this.durum === 'kaybetti') continue; d.ger = sinirla(1 - d.atis / .8, 0, 1);
        if (d.ger > 0) { d.hedef = d.hedef && !d.hedef.olu ? d.hedef : dostlar[r() * dostlar.length | 0]; d.aci = this.hedefle(d, { ...d.hedef, dur: 1e9 }, this.hiz * .85, -1); }
        if (d.atis <= 0) { this.okYap(d, d.aci + (r() - .5) * 13 * D2, this.hiz * .85, d.vur * .35, -1); d.atis = 3.4 + r() * 2.6; d.ger = 0; d.hedef = null; }
        continue; } if (d.yurur) { d.yurur = false; d.ger = 0; d.hedef = null; }
      if (d.tur === 'okcu') { d.ger = sinirla(1 - d.bek / 1.2, 0, 1); d.hedef = d.hedef && !d.hedef.olu ? d.hedef : dostlar[r() * dostlar.length | 0]; if (d.hedef) d.aci = this.hedefle(d, { ...d.hedef, dur: 1e9 }, this.hiz * .85, -1); }
      if (d.bek > 0 || !dostlar.length || this.durum === 'kaybetti') continue;
      if (d.tur === 'okcu') { this.okYap(d, d.aci + (r() - .5) * 9 * D2, this.hiz * .85, d.vur, -1); d.bek = 2.4 + r(); d.hedef = null; }
      else { d.bek = 1.15; d.vurus = this.t; this.yarala(this.ben, d.vur, this.ben.x + 6, this.ben.y - 40, false); }
    }
    // Arkadaki okçular kendileri nişan alır
    for (const k of dostlar) {
      if (k.ben || k.yaya) continue; const h = canli.filter(d => d.x < W * .97).sort((a, b) => a.x - b.x); if (!h.length) { k.ger = Math.max(0, k.ger - dt * 3); continue; }
      const v = this.hiz * .85; k.hedef = k.hedef && !k.hedef.olu ? k.hedef : h[r() * Math.min(3, h.length) | 0]; k.aci = this.hedefle(k, k.hedef, v, 1); k.ger = sinirla(1 - k.bek, 0, 1);
      if (k.bek <= 0) { this.okYap(k, k.aci + (r() - .5) * 12 * D2, v, k.guc, 1); k.bek = 2.2 + r() * 1.2; k.ger = 0; k.hedef = null; }
    }
    // Oklar
    for (const o of this.ok) {
      if (o.sabit) { o.omur -= dt; continue; }
      for (let i = 0; i < 2 && !o.bitti && !o.sabit; i++) {
        o.vy += YC * dt / 2; o.x += o.vx * dt / 2; o.y += o.vy * dt / 2;
        for (const h of o.dost ? this.dusman : this.dost) {
          if (h.olu) continue; const c = this.carpti(h, o.x, o.y); if (!c) continue;
          const kalkan = h.tur === 'kilicli' && c === 1; this.yarala(h, o.guc * (kalkan ? KALKAN : c === 2 && o.dost ? 2 : 1), o.x, o.y, c === 2 && o.dost, o.ben, kalkan); (h.saplanan ??= []).push({ x: o.x - h.x, y: o.y - h.y, a: Math.atan2(o.vy, o.vx), ben: o.ben }); if (h.saplanan.length > 5) h.saplanan.shift(); o.bitti = true; break;
        }
        if (!o.bitti && o.y > o.yer) { o.sabit = true; o.y = o.yer; }
        if (o.x > W + 300 || o.x < -200) o.bitti = true;
      }
    }
    this.ok = this.ok.filter(o => !o.bitti && o.omur > 0);
    if (this.durum === 'oyun' && !this.sira.length && !this.dusman.some(d => !d.olu)) {
      if (this.b + 1 < this.bolum) { this.durum = 'ara'; this.araBit = this.t + 2.6; for (const d of this.dost) if (!d.olu) { d.can = d.tam; d.saplanan = []; } this.olay.push({ ad: 'ara', b: this.b + 1 }); }
      else { this.durum = 'kazandi'; this.olay.push({ ad: 'bitti', kazandi: true }); }
    }
  }
}
