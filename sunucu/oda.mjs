// Arkadaş odasının kuralları. Ağdan bağımsızdır: her bağlantı yalnızca gonder(mesaj) ve kapat() verir.
// Savaşı yalnızca saldıran, kendi ekranında kalenin askerlerine karşı oynar; sonucu bildirir, haritayı ve parayı sunucu yönetir.
// Bilgisayarda tools/serve.mjs, Cloudflare'de sunucu/worker.mjs çalıştırır.
import './clipper.mjs'; // dunya.js'ten önce yüklenmeli
import { Dunya } from '../www/js/dunya.js'; import { CAGLAR } from '../www/js/cag.js'; import * as K from '../www/js/kurallar.js';
import { kotuAd } from './ad-suz.mjs';
let veri;
/** Sunucu açılırken bir kez: www/data/kaleler.json */
export const hazirla = v => { veri = v; };
const randomUUID = () => crypto.randomUUID(), randomInt = n => { const a = new Uint32Array(1), ust = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= ust); return a[0] % n; };

export const AYAR = { enCok: 6, secSn: 45, oyunDk: 30, korumaSn: 30, savasSn: 600, kopukSn: 60, gelirSn: 120, para: 100, bosDk: 10, odaSiniri: 200 };
const RENK = ['#e3142b', '#1d6fd1', '#f08a00', '#7c3fc4', '#1c8c4a', '#d1318f'], HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const simdi = () => Date.now(), kalan = z => Math.max(0, z - simdi()), tam = (x, enCok) => Number.isFinite(x) ? Math.min(enCok, Math.max(0, Math.round(x))) : 0;
/** Boşlukları toplar, 16 harfe keser; uygunsuz adın yerine "Player" yazar. */
export const adDuzelt = s => { const ad = typeof s === 'string' ? [...s.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, 16).join('') : ''; return ad && kotuAd(ad) ? 'Player' : ad; };

class Oda {
  constructor(kod, sil) {
    Object.assign(this, { kod, asama: 'bekle', cag: 'bugun', kurucu: null, oyunNo: 0, sira: [], secSira: 0, savasNo: 0, silindi: false }); this.oyuncular = new Map(); this.savaslar = new Map(); this.zaman = new Set();
    this.sil = () => { this.silindi = true; for (const z of this.zaman) clearTimeout(z); clearTimeout(this.bosZ); clearInterval(this.tikZ); sil(kod); };
  }
  sonra(sn, f) { const z = setTimeout(() => { this.zaman.delete(z); if (!this.silindi) f(); }, sn * 1000); this.zaman.add(z); return z; }
  dur(z) { clearTimeout(z); this.zaman.delete(z); }
  /* ---- Bağlantılar ---- */
  yolla(o, m) { o?.bag?.gonder(m); }
  herkese(m) { for (const o of this.oyuncular.values()) this.yolla(o, m); }
  hata(o, m) { this.yolla(o, { t: 'hata', m }); }
  ekle(ad, bag, rutbe = 0) {
    const renk = RENK.find(r => ![...this.oyuncular.values()].some(o => o.renk === r)), o = { id: randomUUID().slice(0, 8), anahtar: randomUUID(), ad, rutbe, bag, renk, u: null, elendi: false, gitti: false, koruma: 0 };
    this.oyuncular.set(o.id, o); this.kurucu ??= o.id; clearTimeout(this.bosZ); this.selam(o); this.durum(); return o;
  }
  selam(o) { this.yolla(o, { t: 'giris', id: o.id, anahtar: o.anahtar, kod: this.kod }); }
  /** Bağlantısı kopan oyuncu kaldığı yerden sürer; yarım savaşı kendi ekranında durur. */
  don(o, bag) {
    const eski = o.bag; o.bag = bag; if (eski && eski !== bag) eski.kapat(); clearTimeout(this.bosZ); this.selam(o); this.durum();
    if (this.asama !== 'bekle') { this.yolla(o, this.dunyaMesaji()); this.cuzdan(o); const w = this.savasi(o); if (w) this.yolla(o, this.savasMesaji(w)); }
  }
  koptu(o, bag) {
    if (o.bag !== bag) return; o.bag = null; if (this.asama === 'bekle') this.sonra(20, () => { if (!o.bag && this.asama === 'bekle') this.cikar(o); });
    const w = this.savasi(o); if (w) this.sonra(AYAR.kopukSn, () => { if (!o.bag && this.savaslar.get(w.id) === w) this.bitir(w, false, 0); }); this.kurucuBak(); this.durum(); this.bosBak();
  }
  cikar(o) { this.oyuncular.delete(o.id); this.kurucuBak(); this.durum(); this.bosBak(); }
  /** Odadan çıkanın devletini yapay zekâ sürdürür. */
  ayril(o) {
    o.bag = null; const w = this.savasi(o); if (w) this.bitir(w, false, 0); if (this.asama === 'bekle' || this.asama === 'bitti') return this.cikar(o);
    o.gitti = true; if (o.u) this.dunya.insan.delete(o.u); this.kurucuBak(); this.durum(); this.sonBak(); this.bosBak();
  }
  kurucuBak() { if (!this.oyuncular.get(this.kurucu)?.bag) this.kurucu = [...this.oyuncular.values()].find(o => o.bag)?.id ?? this.oyuncular.keys().next().value ?? null; }
  bosBak() { clearTimeout(this.bosZ); if (![...this.oyuncular.values()].some(o => o.bag)) this.bosZ = setTimeout(this.sil, AYAR.bosDk * 60000); }
  /* ---- Durum mesajları ---- */
  durum() {
    this.herkese({ t: 'durum', kod: this.kod, asama: this.asama, cag: this.cag, kurucu: this.kurucu, oyunNo: this.oyunNo, siradaki: this.asama === 'sec' ? this.sira[this.secSira] : null, kalan: this.asama === 'sec' ? kalan(this.secBitis) : this.asama === 'oyun' ? kalan(this.bitis) : 0,
      oyuncular: [...this.oyuncular.values()].map(o => ({ id: o.id, ad: o.ad, rutbe: o.rutbe, renk: o.renk, k: o.u?.k ?? null, bagli: !!o.bag, elendi: o.elendi, gitti: o.gitti, savasta: !!this.savasi(o), koruma: kalan(o.koruma), kale: o.u?.kaleler.size ?? 0, fark: o.u ? o.u.kaleler.size - o.u.ilkSayi : 0 })) });
  }
  dunyaMesaji() { return { t: 'dunya', kale: this.dunya.kaydet(), savas: [...[...this.savaslar.values()].map(w => [(w.kay ?? w.kaynak).id, w.k.id, w.kay ? 0 : 1]), ...this.dunya.kaydetSavas().map(s => [s[0], s[1]])] }; }
  dunyaYolla() { this.herkese(this.dunyaMesaji()); }
  cuzdan(o, alinan) { if (o.u) this.yolla(o, { t: 'cuzdan', para: o.para, ok: o.ok, asker: o.asker, kilicli: o.kilicli, gelisim: o.gelisim, gelirKalan: kalan(this.gelirBitis), alinan }); }
  /* ---- Kurulum ve sırayla devlet seçme ---- */
  basla() {
    for (const o of [...this.oyuncular.values()]) if (!o.bag) this.oyuncular.delete(o.id);
    this.dunya = new Dunya(veri, this.cag); this.oyunNo++; this.savaslar.clear(); for (const o of this.oyuncular.values()) Object.assign(o, { u: null, elendi: false, gitti: false, koruma: 0 });
    this.sira = [...this.oyuncular.keys()]; for (let i = this.sira.length; i > 1;) { const j = randomInt(i--); [this.sira[i], this.sira[j]] = [this.sira[j], this.sira[i]]; } this.secSira = 0; this.asama = 'sec'; this.dunyaYolla(); this.siradaki();
  }
  bos(u) { return u && ![...this.oyuncular.values()].some(o => o.u === u); }
  siradaki() {
    this.dur(this.secZ); while (this.secSira < this.sira.length && this.oyuncular.get(this.sira[this.secSira])?.gitti) this.secSira++;
    if (this.secSira >= this.sira.length) return this.oyunaBasla();
    const o = this.oyuncular.get(this.sira[this.secSira]), sn = o.bag ? AYAR.secSn : 2; this.secBitis = simdi() + sn * 1000;
    this.secZ = this.sonra(sn + .5, () => { const l = [...this.dunya.ulke.values()].filter(u => this.bos(u)), b = l.filter(u => u.kaleler.size > 1); this.secti(o, (b.length ? b : l)[randomInt((b.length ? b : l).length)]); }); this.durum(); // süresi dolana rastgele devlet
  }
  secti(o, u) { Object.assign(o, { u, para: AYAR.para, ok: K.baslangicOk(u.guc), asker: 0, kilicli: 0, gelisim: { benGuc: 0, benCan: 0, askerGuc: 0, askerCan: 0 } }); this.dunya.insan.add(u); this.secSira++; this.siradaki(); }
  oyunaBasla() {
    this.asama = 'oyun'; this.bitis = simdi() + AYAR.oyunDk * 60000; this.bitZ = this.sonra(AYAR.oyunDk * 60, () => this.bitti()); this.gelirBitis = simdi() + AYAR.gelirSn * 1000; clearInterval(this.tikZ); this.tikZ = setInterval(() => this.tik(), K.TIK * 1000);
    this.durum(); this.dunyaYolla(); for (const o of this.oyuncular.values()) this.cuzdan(o); this.sonBak();
  }
  /** Garnizonlar büyür, yapay zekâ devletleri birbirine saldırır, vakti gelince kaleler para verir. */
  tik() {
    this.dunya.tik(); if (simdi() >= this.gelirBitis) { this.gelirBitis = simdi() + AYAR.gelirSn * 1000; for (const o of this.oyuncular.values()) if (o.u && !o.elendi && !o.gitti) { o.para += o.u.gelir; this.cuzdan(o); } } this.dunyaYolla();
  }
  /* ---- Savaş ---- */
  savasi(o) { for (const w of this.savaslar.values()) if (w.o === o) return w; return null; }
  sahip(u) { return [...this.oyuncular.values()].find(o => o.u === u && !o.gitti) ?? null; }
  saldir(o, m) {
    if (this.asama !== 'oyun' || o.elendi) return; if (this.savasi(o)) return this.hata(o, 'savastasin'); const d = this.dunya, k = d.kale.get(m.k);
    if (k && [...this.savaslar.values()].some(w => w.o.u === k.sahip && w.k.sahip === o.u)) return this.hata(o, 'saldiriyor');
    if (k && d.mesgul(k)) return this.hata(o, 'kilitli'); if (!k || !d.ulasir(k, o.u)) return this.hata(o, 'uzak'); const sav = this.sahip(k.sahip); if (sav && sav.koruma > simdi()) return this.hata(o, 'koruma'); if (o.ok < 1) return this.hata(o, 'okYok');
    const kay = d.kaybedilecek(k, o.u); if (kay && d.mesgul(kay)) return this.hata(o, 'kayKilitli'); // vereceği kale başka bir savaşta
    const p = d.plan(k, o.asker), w = { id: ++this.savasNo, o, k, p, ok: Math.min(o.ok, p.hak), kaynak: k.komsu.find(n => n.k.sahip === o.u).k, kay, bas: simdi() };
    d.kilit.add(k); if (kay) d.kilit.add(kay); this.savaslar.set(w.id, w); w.z = this.sonra(AYAR.savasSn, () => this.bitir(w, false, 0)); o.koruma = 0; this.yolla(o, this.savasMesaji(w)); this.yolla(sav, { t: 'saldiriHaber', o: o.id, k: k.id }); this.durum(); this.dunyaYolla();
  }
  /** Savaş bitti ya da düştü: iki kale de yeniden saldırıya açılır. */
  cozul(w) { this.dur(w.z); this.savaslar.delete(w.id); this.dunya.kilit.delete(w.k); this.dunya.kilit.delete(w.kay); }
  savasMesaji(w) { return { t: 'savas', id: w.id, k: w.k.id, p: w.p, ok: w.ok, kay: w.kay?.id ?? null }; }
  /** Saldıranın bildirdiği sonuç; olamayacak kadar hızlı kazanılan savaş sayılmaz. */
  sonuc(o, m) {
    const w = this.savasi(o); if (!w || m.id !== w.id) return; o.ok -= tam(m.atilan, Math.min(o.ok, w.ok));
    this.bitir(w, m.kazandi === true && simdi() - w.bas > w.p.asker * 250, tam(m.vurulan, w.p.asker), tam(m.dusen, o.asker));
  }
  bitir(w, kazandi, vurulan, dusen = 0) {
    const { o, k, p } = w, d = this.dunya, eski = k.sahip, sav = this.sahip(eski); let giden = null, okcu = 0; this.cozul(w);
    if (!o.u.kaleler.size) kazandi = false; if (!kazandi) dusen += K.yenilgideOlen(o.asker - dusen); o.asker -= dusen; const para = kazandi ? p.odul : K.teselli(vurulan); o.para += para;
    if (kazandi) { d.aktar(k, o.u, K.ALINAN_ASKER); if (!eski.kaleler.size) o.asker += okcu = K.askerSayisi(eski.ilkSayi); if (sav) sav.koruma = simdi() + AYAR.korumaSn * 1000; }
    else { d.eksilt(k, vurulan); giden = o.u.kaleler.size > 1 && w.kay?.sahip === o.u ? w.kay : null; if (giden) d.aktar(giden, eski, K.ALINAN_ASKER); }
    if (o.ok < K.OK_DESTEK && o.para < K.OK_PAKET[0].fiyat) o.ok = K.OK_DESTEK;
    for (const x of this.oyuncular.values()) if (x.u && !x.elendi && !x.u.kaleler.size) { x.elendi = true; const y = this.savasi(x); if (y) { this.cozul(y); this.yolla(x, { t: 'savasIptal' }); } }
    this.herkese({ t: 'savasBitti', o: o.id, sav: sav?.id ?? null, eski: eski.k, k: k.id, kazandi, giden: giden?.id ?? null, para, okcu, dusen }); this.cuzdan(o); this.durum(); this.dunyaYolla(); this.sonBak();
  }
  sonBak() { if (this.asama === 'oyun' && [...this.oyuncular.values()].filter(o => !o.elendi && !o.gitti).length < 2) this.bitti(); }
  bitti() { if (this.asama !== 'oyun') return; this.dur(this.bitZ); clearInterval(this.tikZ); for (const w of this.savaslar.values()) this.dur(w.z); this.savaslar.clear(); this.asama = 'bitti'; this.durum(); }
  /* ---- Market ---- */
  al(o, m) {
    if (this.asama !== 'oyun' || o.elendi) return; const w = this.savasi(o), ode = f => { if (o.para < f) { this.hata(o, 'paraYok'); return false; } o.para -= f; return true; }; let alinan;
    if (m.ne === 'ok') { const p = K.OK_PAKET[m.i === 1 ? 1 : 0]; if (!ode(p.fiyat)) return; o.ok += p.adet; if (w) w.ok += p.adet; alinan = { ok: p.adet }; }
    else if (m.ne === 'gelisim') { if (!Object.hasOwn(K.GELISIM, m.k) || o.gelisim[m.k] >= K.DUZEY_SINIRI || m.k.startsWith('asker') && !o.asker && !o.kilicli || !ode(K.fiyat(m.k, o.gelisim[m.k]))) return; o.gelisim[m.k]++; alinan = { gelisim: m.k }; }
    else if (m.ne === 'kilicli') { if (o.kilicli >= K.KILICLI_SINIRI || !ode(K.KILICLI_FIYAT)) return; o.kilicli++; alinan = { kilicli: 1 }; }
    else if (m.ne === 'can') { if (!w || !o.asker || !ode(K.CAN_FIYAT)) return; alinan = { can: 1 }; }
    else if (m.ne === 'okcu') { if (o.asker >= K.OKCU_SINIRI || !ode(K.OKCU_FIYAT)) return; o.asker++; alinan = { okcu: 1 }; }
    else if (m.ne === 'garnizon') { const k = this.dunya.kale.get(m.k); if (k?.sahip !== o.u || this.dunya.kilit.has(k)) return this.hata(o, 'kilitli'); if (k.asker + K.EK_ASKER > K.GARNIZON_SINIRI || !ode(K.askerFiyat(k.asker))) return; k.asker += K.EK_ASKER; alinan = { garnizon: k.id }; this.dunyaYolla(); }
    if (alinan) this.cuzdan(o, alinan);
  }
  mesaj(o, m) {
    const kurucu = o.id === this.kurucu;
    switch (m.t) {
      case 'cag': if (kurucu && this.asama === 'bekle' && CAGLAR.some(c => c.k === m.c)) { this.cag = m.c; this.durum(); } break;
      case 'basla': if (kurucu && this.asama === 'bekle') { if ([...this.oyuncular.values()].filter(x => x.bag).length < 2) this.hata(o, 'azKisi'); else this.basla(); } break;
      case 'sec': { const u = this.asama === 'sec' && this.dunya.ulke.get(m.k); if (!u || this.sira[this.secSira] !== o.id) this.hata(o, 'siraDegil'); else if (!this.bos(u)) this.hata(o, 'alinmis'); else this.secti(o, u); break; }
      case 'saldir': this.saldir(o, m); break;
      case 'sonuc': this.sonuc(o, m); break;
      case 'al': this.al(o, m); break;
      case 'tekrar': if (kurucu && this.asama === 'bitti') { this.asama = 'bekle'; for (const x of [...this.oyuncular.values()]) if (x.bag) Object.assign(x, { u: null, elendi: false }); else this.oyuncular.delete(x.id); this.durum(); } break;
    }
  }
}

export class Odalar {
  constructor() { this.m = new Map(); }
  kodUret() { let k; do k = Array.from({ length: 5 }, () => HARF[randomInt(HARF.length)]).join(''); while (this.m.has(k)); return k; }
  /** Yeni bağlantı: gelen mesajları ve kopmayı işleyen iki işlev döner. */
  bagla(bag) {
    let oda = null, o = null; const hata = m => bag.gonder({ t: 'hata', m });
    return {
      mesaj: m => {
        if (!m || typeof m !== 'object') return;
        if (oda && !oda.silindi && o.bag === bag) { if (m.t === 'cik') { const x = oda; oda = null; x.ayril(o); } else oda.mesaj(o, m); return; }
        if (m.t === 'don') { const x = this.m.get(m.kod), y = x && [...x.oyuncular.values()].find(p => p.anahtar === m.anahtar && !p.gitti); if (!y) return hata('odaYok'); oda = x; o = y; return x.don(y, bag); }
        if (m.t !== 'kur' && m.t !== 'katil') return; const ad = adDuzelt(m.ad); if (!ad) return hata('adYok');
        if (m.t === 'kur') { if (this.m.size >= AYAR.odaSiniri) return hata('dolu'); const kod = this.kodUret(); oda = new Oda(kod, k => this.m.delete(k)); this.m.set(kod, oda); }
        else { const x = this.m.get(typeof m.kod === 'string' ? m.kod.trim().toUpperCase() : ''); if (!x) return hata('odaYok'); if (x.asama !== 'bekle') return hata('basladi'); if (x.oyuncular.size >= AYAR.enCok) return hata('dolu'); if ([...x.oyuncular.values()].some(p => p.ad.toLowerCase() === ad.toLowerCase())) return hata('adVar'); oda = x; }
        o = oda.ekle(ad, bag, Number.isInteger(m.rutbe) ? Math.min(10, Math.max(0, m.rutbe)) : 0);
      },
      koptu: () => { if (oda && !oda.silindi) oda.koptu(o, bag); },
    };
  }
}
