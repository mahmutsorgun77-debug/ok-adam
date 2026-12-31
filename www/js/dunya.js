// Dünyanın durumu: kaleler, sahipleri, garnizonlar ve devletlerin birbirleriyle savaşı. Ekrandan bağımsızdır.
import { alan, kutu, icinde, merkez, K } from './toprak.js';
import { devletler } from './cag.js';
import { tabanAsker, tavanAsker, zorluk, kaleGucu, dalgalar, okHakki, odul, askerSayisi, buyume, SAVAS_TIK, kaleGeliri, ILK_KUSATMA, KUSATMA_ARA, KUSATMA_SURE, ILK_ISYAN, ISYAN_ARA, ISYAN_SANSI, isyanci } from './kurallar.js';
const C = globalThis.ClipperLib, NZ = C.PolyFillType.pftNonZero;
export const coz = r => r.map(d => { const h = []; let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; h.push({ X: x * 10, Y: y * 10 }); } return h; });
const birles = l => { const c = new C.Clipper(), o = new C.Paths(); for (const r of l) c.AddPaths(r, C.PolyType.ptSubject, true); c.Execute(C.ClipType.ctUnion, o, NZ, NZ); return o; };

class Devlet {
  constructor(d, renk) { Object.assign(this, d, { c: renk, kaleler: new Set(), ilkSayi: d.kale.length }); this.baskent = d.kale[0]; }
  /** Toprağı: kalelerinin bölgelerinin birleşimi. Yalnızca değişince yeniden hesaplanır. */
  get r() { return this._r ??= this.kaleler.size ? birles([...this.kaleler].map(k => k.r)) : []; }
  get kutu() { return this._k ??= kutu(this.r); }
  get alan() { let t = 0; for (const k of this.kaleler) t += k.a; return t; }
  get asker() { let t = 0; for (const k of this.kaleler) t += k.asker; return Math.round(t); }
  get gelir() { let t = 0; for (const k of this.kaleler) t += kaleGeliri(k.para, k.asker); return t; }
  bozul() { this._r = this._k = null; }
}
export class Dunya {
  constructor(veri, cag) {
    this.cag = cag; this.surum = 0; this.ben = null; this.insan = new Set(); /* odada oyuncuların devletleri: yapay zekâ onlarla savaşmaz */ this.kilit = new Set(); this.tikSayisi = 0; this.savaslar = []; this.sonKusatma = ILK_KUSATMA - KUSATMA_ARA; this.sonIsyan = ILK_ISYAN - ISYAN_ARA; this.ulke = new Map(); this.kale = new Map();
    for (const b of veri.bolge) { const r = b.R ??= coz(b.r); this.kale.set(b.id, { id: b.id, ad: b.ad, en: b.en, cc: b.cc, para: b.para, x: b.x, y: b.y, a: b.a, enlem: b.enlem, r, kutu: b.K ??= kutu(r), komsu: [], sahip: null, asker: 0 }); }
    const l = [...this.kale.values()]; for (const [i, j, deniz] of veri.komsu) { l[i].komsu.push({ k: l[j], deniz }); l[j].komsu.push({ k: l[i], deniz }); }
    devletler(cag, veri.bolge, veri.ulke).forEach((d, i) => { const u = new Devlet(d, i % 6); this.ulke.set(u.k, u); for (const id of d.kale) { const k = this.kale.get(id); k.sahip = k.ilk = u; u.kaleler.add(k); } });
    for (const k of l) k.asker = this.taban(k);
  }
  baskentMi(k) { return k.sahip.baskent === k.id; }
  taban(k) { return tabanAsker(k.para, k.sahip.guc, this.baskentMi(k)); }
  bul(x, y) { for (const k of this.kale.values()) { const b = k.kutu; if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && icinde(k.r, x, y)) return k; } return null; }
  /** u devleti şu an kim'in bir kalesine saldırıyor mu? Saldırdığı sürece ona karşı saldırıya geçilemez. */
  saldiriyor(u, kim = this.ben) { return u !== kim && this.savaslar.some(s => !s.isyan && s.k.sahip === u && s.d.sahip === kim); }
  /** Komşu mu, saldırıya açık mı? Uğruna savaşılan kaleler savaş bitene kadar kapalıdır. */
  ulasir(k, kim = this.ben) { return k.sahip !== kim && !this.saldiriyor(k.sahip, kim) && k.komsu.some(n => n.k.sahip === kim) && !this.mesgul(k); }
  hedefler() { return [...this.kale.values()].filter(k => this.ulasir(k)); }
  /** Saldırı öncesi gösterilen her şey. */
  plan(k, okcu = 0) {
    const u = k.sahip, bas = this.baskentMi(k), son = u.kaleler.size === 1, z = zorluk(k.para, u.guc, bas), asker = Math.max(5, Math.round(k.asker)), dalga = dalgalar(asker), komutan = bas || k.para >= 3;
    return { z, asker, dalga, komutan, son, guc: kaleGucu(z, asker), hak: okHakki(z, dalga, k.para, komutan, son, okcu), odul: Math.round(odul(z, asker, k.para) * (son ? 1.5 : 1) / 5) * 5, okcu: son ? askerSayisi(u.ilkSayi) : 0 };
  }
  aktar(k, kime, asker) { const e = k.sahip; e.kaleler.delete(k); e.bozul(); k.sahip = kime; k.asker = asker; kime.kaleler.add(k); kime.bozul(); this.surum++; return e; }
  /** Oyuncu kaybedince: ölen askerler eksilir, saldırılan devlet sınırdaki en değersiz kaleyi alır; savaşta olmayan kale varsa o seçilir. Son kale düşmez. */
  kaybedilecek(hedef, kim = this.ben) { if (kim.kaleler.size < 2) return null; return hedef.komsu.map(n => n.k).filter(k => k.sahip === kim).sort((a, b) => this.mesgul(a) - this.mesgul(b) || a.para - b.para || a.a - b.a)[0] ?? null; }
  eksilt(k, vurulan) { k.asker = Math.max(5, k.asker - vurulan); }
  /** Oyuncunun kalesinin gücü, 1-100. */
  benimGuc(k) { return kaleGucu(zorluk(k.para, k.sahip.guc, this.baskentMi(k)), k.asker); }
  /** Oyuncunun şu an kuşatılan kalesi: { k: saldıran kale, d: kuşatılan, kuvvet, kalan }. */
  get kusatma() { return this.savaslar.find(s => s.d.sahip === this.ben) ?? null; }
  /** Zamanı bir adım ilerletir; olanların listesini döner: saldiri, aldi, dayandi. */
  tik(rnd = Math.random) {
    this.tikSayisi++; const olay = [];
    for (const k of this.kale.values()) if (k.sahip !== this.ben) { const t = this.taban(k), u = tavanAsker(k.para, k.sahip.guc, this.baskentMi(k)); if (k.asker < u) k.asker = Math.min(u, k.asker + buyume(t, k.sahip.guc)); }
    this.savaslar = this.savaslar.filter(s => (s.isyan || s.k.sahip === s.kim) && s.d.sahip === s.kimden); // taraflardan biri el değiştirdiyse savaş düşer
    for (const s of [...this.savaslar]) if (--s.kalan <= 0) olay.push(this.bitir(s, rnd));
    if (this.tikSayisi % SAVAS_TIK === 0) { const s = this.savasSec(rnd); if (s) olay.push(this.baslat(s)); }
    if (this.ben && this.tikSayisi - this.sonKusatma >= KUSATMA_ARA && !this.kusatma) { const s = this.kusatmaSec(rnd); if (s) { this.sonKusatma = this.tikSayisi; olay.push(this.baslat(s, KUSATMA_SURE)); } }
    if (this.ben && this.tikSayisi - this.sonIsyan >= ISYAN_ARA && !this.kusatma && rnd() < ISYAN_SANSI) { const s = this.isyanSec(rnd); if (s) { this.sonIsyan = this.tikSayisi; this.savaslar.push(s); olay.push({ ad: 'saldiri', ...s, kale: s.d }); } }
    return olay;
  }
  /** İsyan çıkacak kale: garnizonu zayıf ve sonradan alınmış kaleler daha huzursuzdur. Son kalede isyan çıkmaz. */
  isyanSec(rnd) {
    if (this.ben.kaleler.size < 2) return null; const l = [...this.ben.kaleler].filter(k => !this.mesgul(k)).map(k => [k, 0, (k.ilk === this.ben ? 1 : 3) * (this.baskentMi(k) ? .3 : 1) * 30 / (k.asker + 10)]), s = this.sec(l, rnd); return s && this.isyan(s[0], isyanci(s[0].asker, rnd()));
  }
  /** Kale düşerse eski sahibine döner; eskiden beri oyuncununsa bir komşu devlete geçer. */
  isyan(d, kuvvet, kalan = KUSATMA_SURE) { const kim = d.ilk !== this.ben ? d.ilk : d.komsu.map(n => n.k.sahip).find(u => u !== this.ben) ?? [...this.ulke.values()].find(u => u !== this.ben); return { k: d, d, kim, kimden: this.ben, kuvvet, kalan, isyan: true }; }
  /** Halk parayla yatıştırıldı: savaş olmadan biter. */
  yatistir(s) { this.savaslar = this.savaslar.filter(x => x !== s); }
  saldiriGucu(s) { return s.isyan ? s.kuvvet : this.guc1(s.k, s.kuvvet); }
  guc1(k, asker = k.asker) { return asker * (.7 + k.sahip.guc / 100); }
  direnc(k) { return this.guc1(k) * 1.15 * (k.sahip === this.ben ? 1 : k.sahip.kaleler.size === 1 ? 2 : this.baskentMi(k) ? 1.4 : 1); }
  /** Asker yola çıkar: kalesinden eksilir, sonuç kalan tik bitince belli olur. */
  baslat([k, d], kalan = 2) { const kuvvet = Math.round(k.asker * .6), s = { k, d, kim: k.sahip, kimden: d.sahip, kuvvet, kalan }; k.asker -= kuvvet; this.savaslar.push(s); return { ad: 'saldiri', ...s, kale: d }; }
  /** Garnizon tek başına savaşınca: 0 düşer, 1 belli olmaz, 2 dayanır. */
  garnizonSansi(s) { const o = this.direnc(s.d) / this.saldiriGucu(s); return o > 1.5 ? 2 : o < .67 ? 0 : 1; }
  bitir(s, rnd) { return this.sonlandir(s, this.saldiriGucu(s) * (.8 + rnd() * .4) > this.direnc(s.d) * (.8 + rnd() * .4)); }
  sonlandir(s, dustu) {
    const { d, kim, kimden, kuvvet } = s; this.savaslar = this.savaslar.filter(x => x !== s);
    if (dustu) { this.aktar(d, kim, Math.max(8, kuvvet * .7)); return { ad: 'aldi', kale: d, kim, kimden, isyan: s.isyan, bitti: !kimden.kaleler.size }; }
    d.asker = Math.max(kimden === this.ben ? 3 : 6, d.asker * .7); return { ad: 'dayandi', kale: d, kim, kimden, isyan: s.isyan };
  }
  /** Kale bir savaşın içinde mi: alınmak istenen ya da saldıranın kaybedebileceği kale. serbest: saldıranın son kalesi, kaybedilmez. */
  mesgul(k) { return this.kilit.has(k) || this.savaslar.some(s => s.d === k || s.k === k && !s.serbest); }
  sec(l, rnd) { let t = 0; const m = l.map(x => t += x[2]), r = rnd() * t; return l[m.findIndex(x => x >= r)] ?? null; }
  savasSec(rnd) {
    const l = [];
    for (const k of this.kale.values()) { if (k.sahip === this.ben || this.insan.has(k.sahip) || k.asker < 12 || this.mesgul(k)) continue; const h = k.komsu.map(n => n.k).filter(n => n.sahip !== k.sahip && n.sahip !== this.ben && !this.insan.has(n.sahip) && !this.mesgul(n)); if (h.length) l.push([k, h.sort((a, b) => this.direnc(a) - this.direnc(b))[0], k.sahip.guc * k.asker / k.sahip.kaleler.size]); }
    return this.sec(l, rnd);
  }
  /** Oyuncunun zayıf kalelerine göz diken komşu. Kalabalık garnizon caydırır, son kaleye saldırılmaz. */
  kusatmaSec(rnd) {
    if (this.ben.kaleler.size < 2) return null; const l = [];
    for (const d of this.ben.kaleler) for (const { k } of d.komsu) if (k.sahip !== this.ben && k.asker >= 12 && !this.mesgul(k)) { const o = this.guc1(k, k.asker * .6) / this.direnc(d); if (o > .7) l.push([k, d, Math.min(3, o)]); }
    return this.sec(l, rnd);
  }
  /** Oyuncu kuşatmayı kendisi karşılarsa: garnizon saldıranların bir kısmını tutar. */
  savunma(s) { const z = zorluk(1, s.isyan ? 25 : s.kim.guc, false), asker = Math.max(6, Math.round(s.kuvvet - s.d.asker * .4)), dalga = dalgalar(asker); return { z, asker, dalga, guc: kaleGucu(z, asker), komutan: false, son: false, hak: okHakki(z, dalga, 1, false, false), odul: Math.round(odul(z, asker, 1) * .6 / 5) * 5, okcu: 0, savunma: s }; }
  kaydetSavas() { return this.savaslar.map(s => s.isyan ? [s.k.id, s.d.id, s.kuvvet, s.kalan, 1] : [s.k.id, s.d.id, s.kuvvet, s.kalan]); }
  yukleSavas(l) { for (const [a, b, kuvvet, kalan, isyan] of l) { const k = this.kale.get(a), d = this.kale.get(b); if (isyan) { if (d?.sahip === this.ben) this.savaslar.push(this.isyan(d, kuvvet, kalan)); } else if (k && d && k.sahip !== d.sahip) this.savaslar.push({ k, d, kim: k.sahip, kimden: d.sahip, kuvvet, kalan }); } }
  kaydet() { const o = {}; for (const k of this.kale.values()) o[k.id] = [k.sahip.k, Math.round(k.asker * 10) / 10]; return o; }
  yukle(o) { for (const id in o) { const k = this.kale.get(id), u = this.ulke.get(o[id][0]); if (!k || !u) continue; if (k.sahip !== u) this.aktar(k, u, 0); k.asker = +o[id][1] || 5; } }
}
