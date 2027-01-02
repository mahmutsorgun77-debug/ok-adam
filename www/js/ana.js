import { kutu, merkez } from './toprak.js';
import { Dunya, coz } from './dunya.js';
import { CAGLAR, devletler, kaleAdi } from './cag.js';
import { t, ayar, ayarla, yer, ulkeAdi, DILLER } from './dil.js';
import { cal, titre } from './ses.js';
import { Harita, RENK } from './harita.js';
import { bayraklariAc, bayrakEkle, bayrakTuvali, bayrakCiz, bayrakBekle } from './bayraklar.js';
import { teselli, iklim, baslangicOk, gucRengi, TIK, GELIR_SURE, GELIR_SINIRI, kaleGeliri, EK_ASKER, GARNIZON_SINIRI, ALINAN_ASKER, askerFiyat, yatistirma, tekrarFiyat, TEKRAR_SN, BASLANGIC_PARA, OK_PAKET, OK_DESTEK, GELISIM, KILICLI_FIYAT, KILICLI_SINIRI, OKCU_FIYAT, OKCU_SINIRI, CAN_FIYAT, yenilgideOlen, fiyat, ENERJI_TAM, ENERJI_SURE, enerjiDoldur, KUSATMA_SURE } from './kurallar.js';
import { olc } from './tahmin.js';
import { reklamIzle, reklamVar, gizlilikVar, gizlilikAc, magazaAc, bekleyenTeslim, paketFiyat, paketAl, satisVar, PAKETLER } from './magaza.js';
import { SavasEkrani } from './savas.js';
import { REKLAM, PARA, ADAM, OK, ENERJI } from './simge.js';
import './dokunma.js';
import { marketHTML, alinir as alinirMi, gosterge } from './ortak.js';
import { odaVar, siraGonder, siraSil } from './sunucu.js';
import { profil, eskiZafer, olay, sanEkle, kaleSani, savunmaSani, hazirSayisi, odulAl, reklamHakki, reklamSay, REKLAM_ODUL, GORUNUM, sahipMi, gorunumVer, gorunumSec, gorunum, siraAdi, siraBirak } from './profil.js';
import { rozet, rutbeKart, gorevHTML, siraHTML, gorunumHTML, rafCiz, reklamHTML } from './vitrin.js';
import { copAdam, manzara, bayrakDiregi, okCiz, izCiz } from './cizim.js';

const $ = i => document.getElementById(i), ANAHTAR = 'toprak-ok-savasi-2';
const SURE = GELIR_SURE * 60000;
const sayi = n => n.toLocaleString(yer(), { maximumFractionDigits: 0 }), GEL = { benGuc: 0, benCan: 0, askerGuc: 0, askerCan: 0 }, bos = k => ({ para: BASLANGIC_PARA, ok: k ? baslangicOk(dunya.ulke.get(k).guc) : 0, asker: 0, kilicli: 0, gelisim: { ...GEL }, savas: 0, zafer: 0, enerji: ENERJI_TAM, enerjiAn: 0 });
const oku = a => { try { return JSON.parse(localStorage.getItem(a)); } catch { return null; } }, kAd = k => kaleAdi(k, dunya.cag, ayar.dil);
let veri, dunya, aday, harita, ben = null, durum = { para: 0, ok: 0, asker: 0, gelisim: { ...GEL }, savas: 0, zafer: 0, enerji: ENERJI_TAM, enerjiAn: 0 }, savas = null, ipucuZaman, haberZaman, ekran = null, gosteri = null, odeme = 0; // odeme: sıradaki gelirin saati

/** Çağın dünyasını kurar, sancaklarını hazırlar. */
function dunyaKur(cag) { const d = new Dunya(veri, cag); for (const u of d.ulke.values()) if (u.bayrak) bayrakEkle(u.k, u.bayrak); return d; }
function dunyaAc(d, k) { dunya = harita.dunya = d; ben = harita.ben = k; dunya.ben = k ? dunya.ulke.get(k) : null; harita.hedef = harita.risk = harita.tk = null; harita.iste(); }
/** durum.alinan: satın alınıp henüz harcanmamış para; önce kazanılan para harcanır. */
function kaydet() { if (!ben) return; if (durum.alinan) durum.alinan = Math.min(durum.alinan, durum.para); try { localStorage.setItem(ANAHTAR, JSON.stringify({ cag: dunya.cag, ben, durum, savas: savas?.id ?? null, odeme, tik: dunya.tikSayisi, kusatma: dunya.sonKusatma, isyan: dunya.sonIsyan, savaslar: dunya.kaydetSavas(), kale: dunya.kaydet() })); localStorage.setItem(ANAHTAR + '-ok', durum.ok); } catch {} }
let okZ;
function okYaz(n) { durum.ok = n; okZ ??= setTimeout(() => { okZ = null; try { localStorage.setItem(ANAHTAR + '-ok', durum.ok); } catch {} }, 1500); } // savaşta her atışta yalnızca ok sayısı yazılır
/** Oku da parası da bitene birkaç ok verir ki oyun kilitlenmesin. */
function destek() { if (!ben || durum.ok >= OK_DESTEK || durum.para >= OK_PAKET[0].fiyat) return false; durum.ok = OK_DESTEK; kaydet(); return true; }
/** Vakti gelen gelirleri öder; oyun kapalıyken geçen süre de sayılır. */
function gelirAl() {
  const an = Date.now(); if (!(odeme > 0) || odeme > an + SURE) odeme = an + SURE; if (an < odeme) return;
  const n = Math.min(GELIR_SINIRI, Math.floor((an - odeme) / SURE) + 1), p = n * dunya.ben.gelir; odeme += (Math.floor((an - odeme) / SURE) + 1) * SURE; durum.para += p; kaydet(); ozet(); if (!$('gelistir').hidden) paraYaz(); if (!ekran) { cal('para'); haber(t('gelirGeldi', sayi(p)), 9000); }
}
const kalanDk = () => Math.max(1, Math.ceil((odeme - Date.now()) / 60000));
/** Her saniye: gelir vakti denetlenir; haritadayken belli aralıkla garnizonlar büyür, devletler savaşır. */
let gecen = 0, sonDk = 0;
function saniye() {
  if (!ekran) sayacYaz();
  if (!ben || document.hidden) return; gelirAl(); enerjiYaz(); if (kalanDk() !== sonDk) { sonDk = kalanDk(); ozet(); }
  if (ekran || harita.hedef || harita.risk || savas || $('sahne').inert) return; if (++gecen >= TIK) { gecen = 0; for (const o of dunya.tik()) olayGoster(o); harita.iste(); ozet(); kaydet(); const s = dunya.kale.get($('panel').querySelector('[data-savasta]')?.dataset.savasta); if (s && !dunya.mesgul(s)) kalePanel(s); /* savaş bitti: panel saldırıya açılır */ } kusatmaYaz();
}
function olayGoster(o) {
  if (o.ad === 'saldiri') { if (o.kimden === dunya.ben) { cal('boru'); titre([80, 60, 80]); } return; }
  const bana = o.kimden === dunya.ben; if (o.ad === 'aldi') harita.parlama = { r: o.kale.r, t: performance.now(), renk: '#fff' };
  if (bana && o.isyan) { cal(o.ad === 'aldi' ? 'kaybetti' : 'dogru'); haber(o.ad === 'aldi' ? t('isyanDustu', kAd(o.kale), ulkeAdi(o.kim)) : t('isyanBitti', kAd(o.kale), Math.round(o.kale.asker)), 10000); } else if (bana) { cal(o.ad === 'aldi' ? 'kaybetti' : 'dogru'); haber(t(o.ad === 'aldi' ? 'dustuB' : 'dayandiB', ulkeAdi(o.kim), kAd(o.kale), Math.round(o.kale.asker)), 10000); } else if (o.ad === 'aldi') haber(t(o.bitti ? 'haberSon' : 'haber', ulkeAdi(o.kim), kAd(o.kale), ulkeAdi(o.kimden)));
}
/** Oyuna dönülünce: yarım kalan saldırı ya da isyan için süre baştan başlar. */
function kusatmaBastan() { const s = ben && dunya.kusatma; if (!s) return; s.kalan = KUSATMA_SURE; gecen = 0; kusatmaYaz(); }
const kalanSn = s => Math.max(1, s.kalan * TIK - gecen);
function kusatmaYaz() { const s = ben && dunya.kusatma, e = $('kusatma'); e.hidden = !s || !$('panel').hidden; if (s) { e.querySelector('span').textContent = s.isyan ? t('isyan', kAd(s.d)) : t('kusatma', ulkeAdi(s.kim), kAd(s.d)); e.querySelector('b').textContent = `${t(s.isyan ? 'bastir' : 'savun')} · ${t('saniye', kalanSn(s))}`; } }
function haber(m, ms = 6000) { const e = $('canli'); e.textContent = m; e.hidden = false; clearTimeout(haberZaman); haberZaman = setTimeout(() => { e.hidden = true; }, ms); }
function ipucu(m, ms = 3600) { const e = $('ipucu'); e.textContent = m; e.classList.add('acik'); clearTimeout(ipucuZaman); ipucuZaman = setTimeout(() => e.classList.remove('acik'), ms); }
function ozet() {
  const u = dunya.ulke.get(ben); if (u) { const s = document.createElement('small'); s.textContent = t('ozetK', u.kaleler.size, u.gelir, kalanDk()); $('ozet').replaceChildren(ulkeAdi(u), s); }
  $('okC').innerHTML = OK + sayi(durum.ok); $('okC').setAttribute('aria-label', `${t('okun')}: ${durum.ok}`); $('paraC').innerHTML = PARA + sayi(durum.para); $('orduC').innerHTML = ADAM + sayi(durum.asker + 1);
  $('paraC').setAttribute('aria-label', `${t('para')}: ${durum.para}`); $('orduC').setAttribute('aria-label', `${t('ordu')}: ${durum.asker + 1}`); $('market').classList.toggle('var', Object.keys(GELISIM).some(alinir)); enerjiYaz();
}

/* ---- Enerji ---- */
let enerjiSon = '', enerjiKale = null; // enerjiKale: enerji alınınca dönülecek kale
const enerjiDk = () => Math.max(1, Math.ceil((durum.enerjiAn + ENERJI_SURE * 60000 - Date.now()) / 60000));
/** Dolan enerjiyi ekler; göstergeyi ve açıksa enerji panelini yalnızca değişince yazar. */
function enerjiYaz() {
  if (!ben) return; enerjiDoldur(durum, Date.now()); const dolu = durum.enerji >= ENERJI_TAM, y = `${ayar.dil}|${durum.enerji}|${dolu ? '' : enerjiDk()}`; if (y === enerjiSon) return; enerjiSon = y;
  const e = $('enerji'); e.innerHTML = `${ENERJI}<b>${durum.enerji}/${ENERJI_TAM}</b>${dolu ? '' : `<small>${t('dk', enerjiDk())}</small>`}`; e.classList.toggle('bos', !durum.enerji); e.setAttribute('aria-label', `${t('enerji')}: ${durum.enerji}/${ENERJI_TAM}. ${dolu ? t('enerjiDolu') : t('enerjiKalan', enerjiDk())}`);
  if ($('panel').querySelector('[data-enerjip]') && !reklamda) enerjiPanel(enerjiKale);
}
/** Kalan enerji, dolma süresi ve reklamla enerji alma. k: saldırılmak istenen kale; enerji gelince ona dönülür. */
function enerjiPanel(k = null) {
  enerjiKale = k; olcum++; if (!k) { harita.hedef = harita.risk = null; harita.iste(); } const dolu = durum.enerji >= ENERJI_TAM, hak = reklamHakki('enerji') > 0, n = REKLAM_ODUL.enerji.adet;
  panel(`<h2 data-enerjip>${t(durum.enerji ? 'enerji' : 'enerjiBitti')}</h2><div class="enerjiler" role="img" aria-label="${durum.enerji}/${ENERJI_TAM}">${Array.from({ length: ENERJI_TAM }, (_, i) => `<i class="${i < durum.enerji ? 'var' : ''}">${ENERJI}</i>`).join('')}</div><p><b>${dolu ? t('enerjiDolu') + '.' : t('enerjiKalan', enerjiDk())}</b> ${t('enerjiM')}</p>${dolu || !reklamVar() ? '' : hak ? `<button type="button" class="ana tamEn" data-reklam>${REKLAM}${t('reklamlaAl', t('enerjiPaket', n))}</button>` : `<p>${t('enerjiHak')}</p>`}
    <div class="dugmeler"><button type="button" data-k>${t(k ? 'geri' : 'kapat')}</button></div>`, async d => {
    if (!('reklam' in d)) return k ? kalePanel(k) : kapat(); if (!await enerjiReklam() || !$('panel').querySelector('[data-enerjip]')) return; if (enerjiKale) kalePanel(enerjiKale); else enerjiPanel(); haber(t('enerjiGeldi', n));
  });
}
/** Reklam izlendiyse enerji verir. */
async function enerjiReklam() {
  if (durum.enerji >= ENERJI_TAM || reklamHakki('enerji') < 1 || !await reklam()) return false; reklamSay('enerji'); enerjiDoldur(durum, Date.now()); durum.enerji = Math.min(ENERJI_TAM, durum.enerji + REKLAM_ODUL.enerji.adet); enerjiDoldur(durum, Date.now()); kaydet(); ozet(); cal('para'); titre(30); return true;
}

/* ---- Ekranlar ---- */
const YAN = ['gorev', 'sira', 'gorunum'], EKRAN = ['giris', 'cag', 'secim', 'ayar', 'kural', 'gelistir', ...YAN];
let donus = 'giris', marketten = 'harita'; // yan ekranlardan ve marketten geri dönülecek yer
function git(ad) { // ad: ekran adı ya da 'harita'
  if (ekran) return savasMarketi(ad === 'gelistir'); $('savasaDon').hidden = true;
  if (ad === 'marketten') ad = marketten; else if (ad === 'gelistir' && YAN.every(e => $(e).hidden)) marketten = $('giris').hidden ? 'harita' : 'giris';
  if (ad === 'don') ad = donus; else if (YAN.includes(ad)) donus = EKRAN.find(e => !$(e).hidden && !YAN.includes(e)) ?? 'harita';
  for (const e of EKRAN) $(e).hidden = e !== ad; $('sahne').inert = ad !== 'harita'; harita.uyut(ad !== 'harita'); $('oyna').textContent = t(ben ? 'devam' : 'oyna'); $('yeniOyun').hidden = !ben;
  if (ad === 'giris') gosteri ??= new SavasEkrani($('gosteri'), { gosteri: true, iklim: 'col', ayar: { zorluk: 3, dalga: [40], asker: 3, gelisim: { benCan: 25, askerCan: 25 } }, bayrak: i => bayrakTuvali(i ? 'GR' : 'TR', 300) }); else { gosteri?.kapat(); gosteri = null; }
  if (ad === 'giris') $('rutbeB').innerHTML = rutbeKart(); if (ad === 'gorev') gorevCiz(); if (ad === 'sira') siraAc(); if (ad === 'gorunum') gorunumAc(); sayacYaz(true);
  if (ad === 'cag') cagCiz(); if (ad === 'secim') secimAc(); if (ad === 'gelistir') gelistirCiz(); if (ad !== 'harita') $(ad).scrollTop = 0; else { const d = destek(); ozet(); if (savas) durum.kayip ? kayipAc() : kalePanel(savas, true); else if (d) setTimeout(() => ipucu(t('destek', OK_DESTEK), 5000), 50); }
}
function metinler() {
  document.documentElement.lang = ayar.dil; document.title = t('ad'); for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t); for (const e of document.querySelectorAll('[data-e]')) e.setAttribute('aria-label', t(e.dataset.e));
  $('ara').placeholder = t('ara'); $('ara').setAttribute('aria-label', t('ara')); $('ayarSes').setAttribute('aria-checked', ayar.ses); $('ayarTitre').setAttribute('aria-checked', ayar.titresim); $('dilS').value = ayar.dil;
  if (aday) $('cagS').textContent = t('cagAd')[aday.cag]; $('rutbeB').innerHTML = rutbeKart(); $('kuralListe').innerHTML = t('kural').map(k => `<li>${k}</li>`).join(''); $('oyna').textContent = t(ben ? 'devam' : 'oyna'); ozet(); harita.iste();
}
/** Ülkenin siluetini küçük tuvale çizer. */
async function siluet(c, u) {
  if (!bayrakTuvali(u.k, 300)) await bayrakBekle(u.k); const bt = bayrakTuvali(u.k, 300);
  const w = c.width = 192, h = c.height = 160, g = c.getContext('2d'); let en = null, m = 0;
  for (const r of u.r) { const k = kutu([r]), a = (k.x1 - k.x0) * (k.y1 - k.y0); if (a > m) { m = a; en = k; } }
  const gx = en.x1 - en.x0, gy = en.y1 - en.y0, k = kutu(u.r.filter(r => { const q = kutu([r]); return q.x0 > en.x0 - gx * .6 && q.x1 < en.x1 + gx * .6 && q.y0 > en.y0 - gy * .6 && q.y1 < en.y1 + gy * .6; })), o = Math.min((w - 14) / (k.x1 - k.x0), (h - 18) / (k.y1 - k.y0)), p = new Path2D();
  for (const r of u.r) { r.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q.X, q.Y)); p.closePath(); }
  const ko = y => g.setTransform(o, 0, 0, o, w / 2 - (k.x0 + k.x1) / 2 * o, h / 2 - (k.y0 + k.y1) / 2 * o + y); g.lineJoin = 'round'; ko(6); g.fillStyle = '#10304a'; g.fill(p, 'evenodd'); ko(-3); g.fillStyle = RENK[u.c]; g.fill(p, 'evenodd'); if (bt) { g.save(); g.clip(p, 'evenodd'); bayrakCiz(g, bt, k.x0, k.y0, k.x1 - k.x0, k.y1 - k.y0); g.restore(); } g.strokeStyle = '#10304a'; g.lineWidth = 2.5 / o; g.stroke(p);
}
let secilen = null, kaleyeGore = true, gozcu;
function cagCiz() {
  $('caglar').innerHTML = CAGLAR.map(c => { const n = c.satir ? c.satir.split('\n').length : new Set(veri.bolge.map(b => b.cc)).size; return `<button type="button" data-cag="${c.k}"><canvas width="400" height="150"></canvas><b>${t('cagAd')[c.k]}</b><small>${t('cagYil')[c.k]} · ${t('devletN', n)}</small><span>${t('cagM')[c.k]}</span></button>`; }).join('');
  document.querySelectorAll('#caglar canvas').forEach((c, i) => { const g = c.getContext('2d'), k = CAGLAR[i].k; g.setTransform(1, 0, 0, 1, 0, 104); manzara(g, ['col', 'bozkir', 'tropik', 'kar'][i], 400, 104, 46); const l = cagBayrak(k); bayrakDiregi(g, 40, 6, .8, bayrakTuvali(l[0], 80), i); bayrakDiregi(g, 330, 6, .8, bayrakTuvali(l[1], 80), i + 1); copAdam(g, { x: 150, y: 24, b: 1.05, ger: .9, aci: .3 }); copAdam(g, { x: 262, y: 24, b: 1.05, yon: -1, renk: '#4a1420', bant: '#ff9d2e', ger: .6, aci: .3 }); });
}
const TANIT = { ilk: ['ilk-ROM', 'ilk-KAR'], orta: ['orta-SEL', 'orta-BIZ'], yeni: ['yeni-OSM', 'yeni-SAF'], bugun: ['TR', 'GR'] }, cagBayrak = k => TANIT[k];
function kartlariCiz() {
  const f = $('ara').value.toLocaleLowerCase(yer()), l = [...aday.ulke.values()].filter(u => ulkeAdi(u).toLocaleLowerCase(yer()).includes(f)).sort((a, b) => kaleyeGore && b.kaleler.size - a.kaleler.size || ulkeAdi(a).localeCompare(ulkeAdi(b), yer()));
  $('sirala').textContent = t(kaleyeGore ? 'adaSirala' : 'alanaSirala');
  $('kartlar').innerHTML = l.map(u => `<button type="button" data-u="${u.k}" aria-pressed="${u.k === secilen}"><canvas></canvas>${ulkeAdi(u)}<small>${t('gucKale', u.guc, u.kaleler.size)}</small></button>`).join('') || `<p>${t('yok')}</p>`;
  gozcu?.disconnect(); gozcu = new IntersectionObserver(e => { for (const x of e) if (x.isIntersecting) { gozcu.unobserve(x.target); siluet(x.target.querySelector('canvas'), aday.ulke.get(x.target.dataset.u)); } }, { root: $('kartlar'), rootMargin: '200px' }); for (const b of $('kartlar').querySelectorAll('button')) gozcu.observe(b);
}
function seciliCiz() {
  const u = aday.ulke.get(secilen), l = [...u.kaleler].sort((a, b) => b.para - a.para).map(k => kaleAdi(k, aday.cag, ayar.dil));
  $('secili').innerHTML = `<canvas></canvas><div><b>${ulkeAdi(u)}</b><p class="basla">${t('baslangic', u.kaleler.size, baslangicOk(u.guc), u.gelir)}</p><p>${t('kaleListe', l.slice(0, 5).join(', ') + (l.length > 5 ? '…' : ''))}</p></div><button type="button" class="ana">${t('ileBasla', ulkeAdi(u))}</button>${ben ? `<p class="tam">${t('eskiSil')}</p>` : ''}`;
  siluet($('secili').querySelector('canvas'), u); $('secili').querySelector('button').onclick = () => basla(secilen);
}
function secimAc() { $('ara').value = ''; $('cagS').textContent = t('cagAd')[aday.cag]; kartlariCiz(); seciliCiz(); $('kartlar').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' }); }
function basla(k) {
  savas = null; gecen = 0; odeme = Date.now() + SURE; $('canli').hidden = true; const alinan = Math.min(durum.alinan || 0, durum.para); dunyaAc(aday, k); durum = bos(k); if (alinan) { durum.para += alinan; durum.alinan = alinan; } aday = null; // satın alınan para dışında her şey sıfırdan
  kaydet(); bekleyenTeslim(); git('harita'); panel(null); cal('sec'); evim(); ipucu(t('haritaIpucu'), 7000);
}
/** Kendi toprağı ve saldırılabilir kaleler görünecek biçimde yaklaşır. */
function evim() {
  const l = [...dunya.ben.kaleler], b = kutu(l.sort((p, q) => q.para - p.para).slice(0, 4).map(k => [{ X: k.x, Y: k.y }])), m = 3e4, c = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }, gx = Math.min(14e4, Math.max(m, b.x1 - b.x0 + 2e4)) / 2, gy = Math.min(14e4, Math.max(m, b.y1 - b.y0 + 2e4)) / 2;
  harita.ucur({ x0: c.x - gx, x1: c.x + gx, y0: c.y - gy, y1: c.y + gy }, 1.25);
}
function panel(html, tikla) {
  if (html) $('canli').hidden = true; const p = $('panel'); p.innerHTML = html ?? ''; p.hidden = !html; p.scrollTop = 0; $('alt').hidden = !!html; kusatmaYaz();
  harita.bosluk = html && innerWidth < 760 ? p.offsetHeight : 0; $('ipucu').classList.remove('acik');
  p.onclick = e => { const b = e.target.closest('button'); if (b) tikla?.(b.dataset); };
}
const kapat = () => { olcum++; harita.hedef = harita.risk = null; harita.iste(); panel(null); };

/* ---- Kaleler ---- */
let olcum = 0;
function listele(filtre = '') {
  const f = filtre.toLocaleLowerCase(yer()), l = [...dunya.kale.values()].filter(k => k.sahip !== dunya.ben && (f ? (kAd(k) + ' ' + ulkeAdi(k.sahip)).toLocaleLowerCase(yer()).includes(f) : dunya.ulasir(k))).map(k => [k, dunya.ulasir(k), dunya.plan(k).guc]);
  return l.sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 60).map(([k, a, g]) => `<button type="button" data-git="${k.id}"><b>${kAd(k)}</b><span>${a && f ? `${t('saldirilir')} · ` : ''}${ulkeAdi(k.sahip)} · ${g} <i class="renk" style="background:${gucRengi(g, 46)}"></i></span></button>`).join('') || `<p>${t('kaleYok')}</p>`;
}
function kaleListesi() {
  panel(`<h2>${t('kaleler')}</h2><input id="ara2" type="search" placeholder="${t('kaleAra')}" aria-label="${t('kaleAra')}" autocomplete="off"><div class="ulkeler">${listele()}</div><div class="dugmeler"><button type="button" data-k>${t('kapat')}</button></div>`, d => d.git ? kalePanel(dunya.kale.get(d.git)) : kapat());
  $('ara2').oninput = () => { $('panel').querySelector('.ulkeler').innerHTML = listele($('ara2').value); };
}
const kutucuk = (ad, v, r, id) => `<div${r ? ` style="--r:${r}"` : ''}><span>${ad}</span><b${id ? ` id="${id}"` : ''}>${v}</b></div>`;
/** Kalenin gücü, askeri, geliri ve ödülü; komşuysa buradan saldırılır. */
function kalePanel(k, yarim) {
  const u = k.sahip, kap = `<button type="button" data-k>${t('kapat')}</button>`, bas = dunya.baskentMi(k) ? ` <small class="rozet">${t('baskent')}</small>` : ''; olcum++;
  const uc = () => { const m = 32000; harita.ucur({ x0: k.x - m, x1: k.x + m, y0: k.y - m, y1: k.y + m }, 1.2); };
  if (u === dunya.ben) { const s = dunya.kusatma; if (s?.d === k) return kusatmaPanel(s, yarim); harita.hedef = harita.risk = null; benimPanel(k, bas, kap); return uc(); }
  const p = dunya.plan(k, durum.asker), acik = dunya.ulasir(k), ok = Math.min(durum.ok, p.hak), kay = acik ? dunya.kaybedilecek(k) : null;
  harita.hedef = acik ? k.r : null; harita.risk = kay?.r ?? null; harita.iste();
  panel(`<h2>${yarim ? t('yarim', kAd(k)) : kAd(k)}${bas}</h2><p>${t('sahibi', `<b>${ulkeAdi(u)}</b>`, u.kaleler.size, sayi(u.asker))}</p>
    <div class="bilgiler">${kutucuk(t('kaleGucu'), p.guc, gucRengi(p.guc, 46))}${kutucuk(t('zorlukA'), t('olcuyor'), null, 'zorV')}${kutucuk(t('gelen'), p.asker + (p.dalga.length > 1 ? ` <small>${p.dalga.length} ${t('bolum').toLocaleLowerCase(yer())}</small>` : ''))}${kutucuk(t('gelir'), `${PARA} ${t('dakika', kaleGeliri(k.para, ALINAN_ASKER))}`)}</div>
    ${acik ? `<div class="odul"><span>${t('odul')}</span><b>${PARA}${sayi(p.odul)}</b>${p.okcu ? `<b>${ADAM}+${p.okcu}</b>` : ''}</div>${p.son ? `<p class="uyari">${t('sonKale', ulkeAdi(u))}</p>` : ''}<p>${durum.ok < p.hak ? t('okEksik', p.hak, durum.ok) : t('okHak', p.hak, durum.ok)} ${kay ? t('kaybedersen', kAd(kay)) : t('kaybetmez')}</p>` : dunya.saldiriyor(u) ? `<p class="uyari">${t('sanaSaldiriyor', ulkeAdi(u))}</p>` : dunya.mesgul(k) ? `<p class="uyari" data-savasta="${k.id}">${t('savasta')}</p>` : `<p>${t('uzak')}</p>`}
    <div class="dugmeler">${yarim ? '' : acik ? `<button type="button" data-k>${t('vazgec')}</button>` : kap}${acik && durum.ok < p.hak ? `<button type="button" data-okal>${t('okAl')}</button>` : ''}${acik && ok ? yarim ? `<button type="button" class="ana" data-gir>${t('saldir')}</button>` : durum.enerji ? `<button type="button" class="ana ekle" data-gir>${t('saldir')} ${ENERJI}1</button>` : `<button type="button" class="ana ekle" data-enerji>${ENERJI}${t('enerjiAl')}</button>` : ''}</div>`, d => { if ('enerji' in d) return enerjiPanel(k); if ('gir' in d) { if (!yarim) { enerjiDoldur(durum, Date.now()); if (!durum.enerji) return enerjiPanel(k); durum.enerji--; enerjiDoldur(durum, Date.now()); enerjiYaz(); } return savasBaslat(k, p, ok, kay); } if ('okal' in d) { savas = yarim ? k : null; kapat(); return git('gelistir'); } kapat(); });
  uc(); zorlukOlc(p, ok);
}
/** Kendi kalen: gücü, garnizonu, geliri; parayla asker eklenir. */
function benimPanel(k, bas, kap) {
  const f = askerFiyat(k.asker), dolu = k.asker + EK_ASKER > GARNIZON_SINIRI, g = dunya.benimGuc(k);
  panel(`<h2>${kAd(k)}${bas}</h2><div class="bilgiler">${kutucuk(t('kaleGucu'), g, gucRengi(100 - g, 46))}${kutucuk(t('garnizon'), Math.round(k.asker))}${kutucuk(t('gelir'), `${PARA} ${t('dakika', kaleGeliri(k.para, k.asker))}`)}${kutucuk(t('para'), `${PARA} ${sayi(durum.para)}`, null, 'paraK')}</div><p>${t('benimKale', kalanDk())}</p>
    <div class="dugmeler">${kap}${ekleDugme(f, dolu)}</div>`, d => { if ('ekle' in d) { if (askerEkle(k)) benimPanel(k, bas, kap); } else kapat(); });
}
const ekleDugme = (f, dolu) => `<button type="button" class="${!dolu && durum.para >= f ? 'ana' : ''} ekle" data-ekle ${dolu ? 'disabled' : ''}>${dolu ? t('garnizonDolu') : `${t('askerEkle', EK_ASKER)} ${PARA}${sayi(f)}`}</button>`;
/** Parayı düşer; yetmezse söyler. */
function ode(f) { if (durum.para < f) { cal('yanlis'); haber(t('yetmez', sayi(f - durum.para))); return false; } durum.para -= f; cal('para'); titre(30); return true; }
function askerEkle(k) {
  const f = askerFiyat(k.asker); if (k.asker + EK_ASKER > GARNIZON_SINIRI) return false; if (durum.para < f) { cal('yanlis'); haber(t('yetmez', sayi(f - durum.para))); return false; }
  durum.para -= f; k.asker += EK_ASKER; olay('asker', EK_ASKER); kaydet(); ozet(); harita.iste(); cal('para'); titre(30); return true;
}
/** Kuşatılan kale: garnizona bırak, asker ekle ya da kendin savun. */
function kusatmaPanel(s, yarim) {
  const k = s.d, p = dunya.savunma(s), ok = Math.min(durum.ok, p.hak), sn = dunya.garnizonSansi(s), f = askerFiyat(k.asker), dolu = k.asker + EK_ASKER > GARNIZON_SINIRI; olcum++; harita.hedef = null; harita.risk = k.r; harita.iste();
  panel(`<h2>${t(s.isyan ? 'isyanB' : 'kusatmaB', kAd(k))}</h2><p>${s.isyan ? t('isyanM', `<b>${s.kuvvet}</b>`, ulkeAdi(s.kim)) : t('kusatmaM', `<b>${s.kuvvet}</b>`, kAd(k))}</p><div class="bilgiler">${kutucuk(t(s.isyan ? 'isyancilar' : 'saldiran'), s.isyan ? s.kuvvet : `${ulkeAdi(s.kim)} <small>${s.kuvvet}</small>`)}${kutucuk(t('garnizon'), Math.round(k.asker))}${kutucuk(t('tekBasina'), t('sans')[sn], gucRengi([88, 50, 12][sn], 46))}${kutucuk(t('zorlukA'), t('olcuyor'), null, 'zorV')}</div>
    <p>${t('kendin', p.asker, p.hak, durum.ok)}</p><div class="dugmeler">${yarim ? '' : ekleDugme(f, dolu)}${ok ? `<button type="button" class="ana" data-savun>${t(s.isyan ? 'bastir' : 'savun')}</button>` : ''}</div>${s.isyan && !yarim ? `<button type="button" class="tamEn" data-yatistir>${t('yatistir')} ${PARA}${sayi(yatistirma(s.kuvvet))}</button>` : ''}${yarim ? '' : `<button type="button" class="sil" data-k>${t('garnizonaBirak')}</button>`}`, d => { if ('ekle' in d) { if (askerEkle(k)) kusatmaPanel(s); } else if ('yatistir' in d) { const f = yatistirma(s.kuvvet); if (!ode(f)) return; dunya.yatistir(s); kaydet(); ozet(); kapat(); haber(t('yatisti', kAd(k))); } else if ('savun' in d) savasBaslat(k, p, ok, null); else { kapat(); kusatmaYaz(); } });
  const m = 32000; harita.ucur({ x0: k.x - m, x1: k.x + m, y0: k.y - m, y1: k.y + m }, 1.2); zorlukOlc(p, ok);
}
function zorlukOlc(p, ok) { const no = olcum; olc(ayarla2(p, ok), () => no !== olcum).then(b => { const e = b && $('zorV'); if (!e) return; e.textContent = t('sv')[b - 1]; e.parentNode.style.setProperty('--r', gucRengi(12 + (b - 1) * 18.25, 46)); }); }
const ayarla2 = (p, ok) => ({ zorluk: p.z, dalga: p.dalga, komutan: p.komutan, son: p.son, gelisim: durum.gelisim, asker: durum.asker, kilicli: durum.kilicli, okSayisi: ok });

/* ---- Savaş ---- */
/** ek: önceki denemede savaş sırasında alınan oklar; kaleye götürülebilecek oka eklenir. */
function savasBaslat(k, p, ok, kay, ek = 0) {
  const u = p.savunma?.kim ?? k.sahip, e = $('oyun'), pes = $('pes'); let okBas = durum.ok, askerBas = durum.asker; olcum++; panel(null); $('alt').hidden = true; e.hidden = false; $('sahne').inert = true; $('mola').hidden = true; harita.uyut(true);
  $('dusmanAd').textContent = p.savunma?.isyan ? t('isyancilar') : p.savunma ? ulkeAdi(u) : kAd(k); pes.className = ''; pes.textContent = t('cekil'); let sil; savas = k; kaydet();
  const olenYaz = () => { durum.asker = Math.max(0, askerBas - ekran.motor.dusen); }; // ölen okçu hemen eksilir; tekrar savaşılırsa geri gelir
  const bitir = z => { clearTimeout(sil); olenYaz(); const v = ekran.motor.vurulan, dusen = ekran.motor.dusen; olay('savas'); olay('vurulan', v); olay('kafa', ekran.motor.kafa); ekran.kapat(); ekran = null; e.hidden = true; $('sahne').inert = false; harita.uyut(false); if (z) { durum.tekrar = null; sonuc(k, p, kay, true, v, dusen); } else { durum.kayip = { v, okBas, ek, askerBas, dusen }; kaydet(); kayipPanel(k, p, kay); } };
  bayrakTuvali(u.k, 300); bayrakTuvali(ben, 300);
  okEkle = n => { okBas += n; ek += n; durum.ok += n; ekran.motor.okEkle(n); };
  okcuEkle = () => { askerBas++; durum.asker++; ekran.motor.okcuEkle(); };
  const goster = gosterge(p.dalga.length);
  ekran = new SavasEkrani($('savas'), {
    iklim: iklim(k.cc, k.enlem), bayrak: i => bayrakTuvali(i ? u.k : ben, 300), ilk: durum.savas === 0, ayar: ayarla2(p, ok), atildi: n => okYaz(okBas - ok + n), bitti: o => bitir(o.durum === 'kazandi'),
    degisti: o => { goster(o); if (durum.asker !== askerBas - o.dusen) olenYaz(); },
  });
  pes.onclick = () => { if (pes.className) return bitir(false); pes.className = 'emin'; pes.textContent = t('emin'); sil = setTimeout(() => { pes.className = ''; pes.textContent = t('cekil'); }, 3000); };
}
function durdur(d) { if (!ekran || ekran.sonAn) return; ekran.durdu = d; ekran.nisan = null; $('mola').hidden = !d; if (d) { molaCiz(); if ($('gelistir').hidden) $('surdur').focus(); } }
let okEkle = null, okcuEkle = null; // süren savaşa ok ve okçu ekler
function molaCiz() { $('molaV').textContent = `${t('molaOk', sayi(ekran.motor.kalanOk))} · ${t('molaPara', sayi(durum.para))}`; }
/** Savaş sürerken açılan market: savaş arkada durur, kapanınca durdurma ekranına dönülür. */
function savasMarketi(ac) { if (!ekran || ekran.sonAn) return; if (ac) durdur(true); $('savasaDon').hidden = !ac; $('gelistir').hidden = !ac; if (ac) { gelistirCiz(); $('gelistir').scrollTop = 0; $('savasaDon').focus(); } else { molaCiz(); $('surdur').focus(); } }
/** Kaybedilen savaş: sonuç işlenmeden önce reklamla ya da parayla tekrar hakkı. Oyun kapansa da bu ekrandan sürer. */
let kayipZ;
function kayipPanel(k, p, kay) {
  clearInterval(kayipZ); let sn = TEKRAR_SN;
  const h = durum.tekrar ?? { n: 0, reklam: false }, f = tekrarFiyat(p.guc, h.n), giden = p.savunma ? k : kay; cal('kaybetti'); titre(200); harita.hedef = null; harita.risk = giden?.r ?? null; harita.iste();
  const kabul = () => { clearInterval(kayipZ); const { v, dusen } = durum.kayip; durum.kayip = durum.tekrar = null; sonuc(k, p, kay, false, v, dusen); };
  const tekrar = reklam => { clearInterval(kayipZ); const ek = durum.kayip.ek || 0; durum.ok = durum.kayip.okBas; durum.asker = durum.kayip.askerBas ?? durum.asker; durum.kayip = null; durum.tekrar = { n: h.n + (reklam ? 0 : 1), reklam: h.reklam || reklam }; kaydet(); ozet(); savasBaslat(k, p, Math.min(durum.ok, p.hak + ek), kay, ek); };
  panel(`<h2>${t('kaybetti')}</h2><p>${t(giden ? 'kayipM' : 'kayipK', `<b>${kAd(giden ?? k)}</b>`)} ${t('tekrarM')}</p><div class="kalanSn" role="timer"><i><u style="animation-duration:${TEKRAR_SN}s"></u></i><b>${sn}</b></div>${!h.reklam && reklamVar() ? `<button type="button" class="ana tamEn" data-reklam>${REKLAM}${t('tekrarR')}</button>` : ''}<button type="button" class="tamEn ${durum.para >= f ? 'var' : ''}" data-para>${t('tekrarP')} ${PARA}${sayi(f)}</button><button type="button" class="sil" data-kabul>${t('kabul')}</button>`, async d => {
    if ('reklam' in d) { if (await reklam()) tekrar(true); } else if ('para' in d) { if (ode(f)) tekrar(false); }
    else if ('kabul' in d) kabul();
  });
  const c = $('panel').querySelector('.kalanSn'); kayipZ = setInterval(() => { const dur = reklamda || $('sahne').inert || document.hidden; c.classList.toggle('dur', dur); if (dur) return; if (--sn <= 0) return kabul(); c.querySelector('b').textContent = sn; }, 1000); // reklam izlenirken süre durur
}
/* ---- Şan ve rütbe ---- */
let siraZ, hazirSon = 0;
/** Şan verir; rütbe atlanınca kutlar, sıralamaya katılmışsa sunucuya yazar. */
function sanVer(n) { const r = sanEkle(n); if (r) setTimeout(kutla, 700, r); if (profil().kimlik) { clearTimeout(siraZ); siraZ = setTimeout(() => siraGonder(profil()), 2500); } return n; }
function kutla(n) {
  const d = document.createElement('dialog'); d.className = 'kutlama'; d.innerHTML = `${rozet(n, 'dev')}<h2>${t('yeniRutbe')}</h2><p>${t('yeniRutbeM', `<b>${t('rutbe')[n]}</b>`)}</p><button type="button" class="ana">${t('harika')}</button>`;
  d.querySelector('button').onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); cal('kazandi'); titre([60, 40, 60, 40, 160]);
}
const sanRozet = n => `<b class="sanB">+${n} ${t('san')}</b>`;
/** Alınabilecek ödül sayısı düğmelerde; yenisi hazır olunca haritada bir kez söylenir. */
function sayacYaz(sessiz) {
  const n = hazirSayisi(); if (n !== hazirSon) { if (n > hazirSon && !sessiz && ben && !ekran && !$('sahne').inert && $('panel').hidden) ipucu(t('odulHazir'), 5000); if (!(n > hazirSon && (ekran || !$('panel').hidden))) hazirSon = n; }
  for (const e of document.querySelectorAll('.sayac')) { e.hidden = !n; e.textContent = n; }
}
function kayipAc() { const k = savas, s = dunya.kusatma; k.sahip === dunya.ben ? kayipPanel(k, dunya.savunma(s), null) : kayipPanel(k, dunya.plan(k, durum.kayip.askerBas ?? durum.asker), dunya.kaybedilecek(k)); }
let reklamda = false;
/** Reklam gösterir; sonuna kadar izlendiyse doğru döner. */
async function reklam() { if (reklamda) return false; reklamda = true; try { const r = await reklamIzle(); if (r !== 'izlendi') ($('gelistir').hidden ? haber : m => { $('orduM').textContent = m; })(t(r === 'kapandi' ? 'reklamKapandi' : 'reklamYok')); return r === 'izlendi'; } finally { reklamda = false; } }
const ikiKat = para => reklamVar() ? `<button type="button" class="tamEn var" data-iki>${REKLAM}${t('ikiKat')} ${PARA}+${sayi(para * 2)}<u class="sure" style="animation-duration:${TEKRAR_SN}s"></u></button>` : '';
/** 2 kat düğmesi kısa süre görünür; reklam, kutlama ya da arka plan sırasında süre durur. */
let ikiZ;
function ikiKatSay() {
  clearInterval(ikiZ); const b = $('panel').querySelector('[data-iki]'); if (!b) return; let ms = TEKRAR_SN * 1000;
  ikiZ = setInterval(() => { if (!b.isConnected) return clearInterval(ikiZ); const dur = reklamda || document.hidden || !!document.querySelector('.kutlama'); b.classList.toggle('dur', dur); if (!dur && (ms -= 100) <= 0) { clearInterval(ikiZ); b.remove(); } }, 100);
}
/** Kazanılan ödülü reklam karşılığı bir kez daha verir. */
async function ikiKatAl(para) { if (!$('panel').querySelector('[data-iki]') || !await reklam()) return; const b = $('panel').querySelector('[data-iki]'); if (!b) return; durum.para += para; kaydet(); ozet(); cal('para'); const o = $('panel').querySelector('.odul .paraO'); o.innerHTML = `${PARA}+${sayi(para * 2)}`; const m = document.createElement('p'); m.textContent = t('ikiKatOldu'); b.replaceWith(m); }
/** Savaşta ölen okçular; yenilgide sağ kalanlardan da ölen olur. Sonuç panelinin satırını verir. */
function okcuKaybi(kazandi, dusen = 0) { if (!kazandi) { const n = yenilgideOlen(durum.asker); durum.asker -= n; dusen += n; } return dusen ? `<p class="uyari">${t('okcuOldu', dusen)}</p>` : ''; }
function savunmaSonuc(k, p, kazandi, vurulan, dusen) {
  const s = p.savunma, olen = okcuKaybi(kazandi, dusen), para = kazandi ? p.odul : teselli(vurulan); savas = null; harita.risk = null; durum.savas++; if (kazandi) durum.zafer++; durum.para += para; dunya.sonlandir(s, !kazandi); let san = 0; if (kazandi) { olay('savun'); san = sanVer(savunmaSani(p.guc)); cal('kazandi'); titre([60, 40, 120]); } const yardim = destek(); ozet(); kaydet(); harita.iste();
  panel(`<h2>${t(kazandi ? 'savundun' : 'kaybetti')}</h2><p>${s.isyan && kazandi ? t('isyanKazandin', `<b>${kAd(k)}</b>`) : t(kazandi ? 'savundunM' : 'dustuM', ulkeAdi(s.kim), `<b>${kAd(k)}</b>`)}</p>${olen}<div class="odul"><span>${t('kazanc')}</span>${san ? sanRozet(san) : ''}<b class="paraO">${PARA}+${sayi(para)}</b></div>${kazandi ? ikiKat(para) : ''}${yardim ? `<p>${t('destek', OK_DESTEK)}</p>` : ''}<div class="dugmeler"><button type="button" data-market>${t('market')}</button><button type="button" class="ana" data-don>${t('don')}</button></div>`, d => { if ('iki' in d) return ikiKatAl(para); kapat(); if ('market' in d) git('gelistir'); });
  ikiKatSay(); harita.parlama = { r: k.r, t: performance.now() + 500, renk: '#fff' }; const m = 45000; harita.ucur({ x0: k.x - m, x1: k.x + m, y0: k.y - m, y1: k.y + m }, 1.3);
}
function sonuc(k, p, kay, kazandi, vurulan, dusen) {
  if (p.savunma) return savunmaSonuc(k, p, kazandi, vurulan, dusen);
  const u = k.sahip, ad = kAd(k), olen = okcuKaybi(kazandi, dusen), para = kazandi ? p.odul : teselli(vurulan); let metin, son = false, san = 0; harita.hedef = harita.risk = null; savas = null; durum.savas++; durum.para += para; if (kazandi) cal('kazandi');
  if (kazandi) { durum.zafer++; dunya.aktar(k, dunya.ben, ALINAN_ASKER); son = !u.kaleler.size; if (son) { durum.asker += p.okcu; olay('devlet'); } olay('kale'); san = sanVer(kaleSani(p.guc, son)); metin = t('kazandiM', `<b>${ad}</b>`, ALINAN_ASKER) + (son ? ' ' + t('silindi', ulkeAdi(u)) : ''); titre([60, 40, 120]); }
  else { dunya.eksilt(k, vurulan); if (kay) dunya.aktar(kay, u, 10); metin = `${kay ? t('kaybettiM', `<b>${kAd(kay)}</b>`) : t('kaybettiK', `<b>${ad}</b>`)} ${t('eksildi', Math.round(k.asker))}`; titre(200); }
  const yardim = destek(), hepsi = dunya.ben.kaleler.size === dunya.kale.size; if (hepsi) olay('dunya'); ozet(); kaydet(); harita.iste();
  panel(`<h2>${t(hepsi ? 'dunya' : kazandi ? 'kazandi' : 'kaybetti')}</h2><p>${metin}</p>${olen}<div class="odul"><span>${t('kazanc')}</span>${san ? sanRozet(san) : ''}<b class="paraO">${PARA}+${sayi(para)}</b>${son ? `<b>${ADAM}+${p.okcu}</b>` : ''}</div>${kazandi ? ikiKat(para) : ''}${yardim ? `<p>${t('destek', OK_DESTEK)}</p>` : ''}
    <div class="dugmeler"><button type="button" data-market>${t('market')}</button><button type="button" class="ana" data-don>${t('don')}</button></div>`, d => { if ('iki' in d) return ikiKatAl(para); kapat(); if ('market' in d) git('gelistir'); });
  ikiKatSay(); if (kazandi) cal('para'); const r = kazandi || !kay ? k : kay; harita.parlama = { r: r.r, t: performance.now() + 500, renk: '#fff' }; const m = 45000; harita.ucur({ x0: r.x - m, x1: r.x + m, y0: r.y - m, y1: r.y + m }, 1.3);
}

/* ---- Geliştirme ---- */
const alinir = k => alinirMi(durum, k);
function paraYaz() { $('paraG').innerHTML = PARA + sayi(durum.para); for (const b of $('gruplar').querySelectorAll('[data-al]')) b.classList.toggle('ana', alinir(b.dataset.al)); for (const b of $('gruplar').querySelectorAll('[data-ok]')) b.classList.toggle('ana', durum.para >= OK_PAKET[b.dataset.ok].fiyat); }
/** Gerçek parayla coin paketleri; fiyatlar mağazadan gelir. */
const coinCiz = () => `<section class="oklar"><h3>${t('coinAl')}</h3>${PAKETLER.map(p => { const f = paketFiyat(p.id); return `<div class="satir"><b>${PARA} ${t('coinPaket', sayi(p.adet))}</b><button type="button" id="coin-${p.id}" data-coin="${p.id}" class="${f ? 'ana' : ''}" ${f ? '' : 'disabled'}>${f ?? '…'}</button></div>`; }).join('')}<small class="tam">${t(satisVar ? 'tasinir' : 'yalnizUygulama')}</small></section>`;
function coinVer(adet) { if (!ben) return false; durum.para += adet; durum.alinan = (durum.alinan || 0) + adet; kaydet(); ozet(); cal('para'); titre(30); if (!$('gelistir').hidden) gelistirCiz(); ($('gelistir').hidden ? haber : m => { $('orduM').textContent = m; })(t('alindi', sayi(adet))); return true; }
async function coinAl(id) { let r; try { r = await paketAl(id); } catch { r = 'yok'; } if (r === 'yok') { cal('yanlis'); $('orduM').textContent = t('satisYok'); $('orduM').scrollIntoView({ block: 'center' }); } }
function gelistirCiz() {
  $('ordu').hidden = $('paraG').hidden = !ben;
  if (!ben) { $('orduM').textContent = t('marketOyun'); $('gruplar').innerHTML = `<button type="button" class="ana tamEn" id="marketOyna">${t('oyna')}</button><button type="button" class="tamEn" id="gorunumeGit">${t('gorunumB')}</button>`; return; }
  $('paraG').innerHTML = PARA + sayi(durum.para); $('orduM').textContent = durum.asker ? t('orduM', durum.asker) : t('orduBos');
  $('gruplar').innerHTML = reklamHTML(reklamVar(), durum.enerji >= ENERJI_TAM) + marketHTML(durum, ekran ? ekran.motor.kalanOk : durum.ok) + coinCiz() + (ekran ? '' : `<button type="button" class="tamEn" id="gorunumeGit">${t('gorunumB')}</button>`); orduCiz();
}
function orduCiz() {
  const c = $('ordu'), r = c.getBoundingClientRect(); if (!r.width) return; const d = Math.min(devicePixelRatio || 1, 2.5), g = c.getContext('2d'), H = 190, o = r.height / H, W = r.width / o; c.width = r.width * d; c.height = r.height * d; g.setTransform(d * o, 0, 0, d * o, 0, d * o * 136); manzara(g, 'bozkir', W + 130, 136, 54);
  bayrakDiregi(g, 18, 0, .95, bayrakTuvali(ben, 80), 1); const n = Math.min(12, durum.asker), l = []; for (let i = 0; i < n; i++) { const s = i / 4 | 0, q = i % 4; l.push({ x: W * .5 - 42 - s * 38 - q * 9, y: -14 + q * 15, b: .92, bant: '#1787ab', faz: i }); } for (let i = 0; i < durum.kilicli; i++) l.push({ x: W * .5 + 74 + i * 34, y: 4 + i % 2 * 14, b: .98, tur: 'kilicli', bant: '#1787ab', faz: i }); l.push({ x: W * .5 + 24, y: 12, b: 1.35, ger: .9, aci: .42, gor: gorunum(), bant: gorunum().bant }); for (const k of l.sort((a, b) => a.y - b.y)) copAdam(g, k);
}
/** Reklam karşılığı küçük ödül; savaş sürerken alınan ok hemen kullanılır. */
async function reklamOdul(k) {
  if (k === 'enerji') { if (await enerjiReklam() && !$('gelistir').hidden) { gelistirCiz(); $('rek-enerji')?.focus(); } return; }
  if (reklamHakki(k) < 1 || !await reklam()) return; reklamSay(k); const n = REKLAM_ODUL[k].adet; if (k === 'para') durum.para += n; else if (ekran) okEkle(n); else durum.ok += n;
  kaydet(); ozet(); cal('para'); titre(30); if ($('gelistir').hidden) return; gelistirCiz(); $('rek-' + k)?.focus();
}

/* ---- Görevler, sıralama, görünüm ---- */
const paraE = () => { for (const e of document.querySelectorAll('.paraE')) { e.hidden = !ben; e.innerHTML = PARA + sayi(durum.para); } };
function gorevCiz() { $('gorevI').innerHTML = gorevHTML(!!ben); paraE(); sayacYaz(true); }
function odulVer(tur, i) { if (!ben) return; const r = odulAl(tur, i); if (!r) return; durum.para += r.para; kaydet(); ozet(); if (r.san) sanVer(r.san); cal('para'); titre(30); gorevCiz(); }
let siraS = 'bekle', siraNo = 0;
/** Silme adımlarını gösterir; yoldaki liste bunun üstüne yazmaz. */
function siraYaz(mod) { siraNo++; $('siraI').innerHTML = siraHTML(siraS, mod); }
async function kaydiSil() {
  $('siraSilE').disabled = $('siraSilH').disabled = true; clearTimeout(siraZ); const s = await siraSil(profil()); if (!s) { siraYaz('silHata'); return $('siraSilE').focus(); }
  clearTimeout(siraZ); siraBirak(); siraS = s; siraYaz('silindi');
}
async function siraAc(duzenle) { const no = ++siraNo; if (!siraS) siraS = 'bekle'; $('siraI').innerHTML = siraHTML(siraS, duzenle); if (duzenle) return $('siraAd').focus(); const s = await siraGonder(profil()); if (no !== siraNo) return; siraS = s; if (!$('siraAd')?.matches(':focus')) $('siraI').innerHTML = siraHTML(s); }
function siraTikla(e) {
  if (e.target.closest('#siraDuzenle')) return siraAc(true); if (e.target.closest('#siraSil')) { siraYaz('sil'); return $('siraSilH').focus(); } if (e.target.closest('#siraSilH')) return siraYaz(); if (e.target.closest('#siraSilE')) return kaydiSil(); if (!e.target.closest('#siraKatil')) return; const ad = $('siraAd').value.replace(/\s+/g, ' ').trim(); if (!ad) { cal('yanlis'); $('siraAd').focus(); return; } siraAdi(ad); $('siraAd').blur(); siraAc();
}
let dene = null, aynaKare; // dene: satın almadan aynada görülen parça
function gorunumAc() { dene = null; $('gorunumM').textContent = t('gorunumM'); gorunumCiz(); cancelAnimationFrame(aynaKare); ayna(performance.now()); }
function gorunumCiz() { $('gorunumI').innerHTML = gorunumHTML(durum.para, !!ben); rafCiz($('gorunumI')); paraE(); deneYaz(); }
function deneYaz() { const x = dene && GORUNUM[dene.tur].find(q => q.k === dene.k), b = $('gorunumAl'); b.hidden = !x || !ben; if (x) b.innerHTML = `${t('satinAlG', t('gorunumAd')[`${dene.tur}-${x.k}`])} ${PARA}${sayi(x.f)}`; for (const e of $('gorunumI').querySelectorAll('[data-g]')) e.classList.toggle('dene', !!dene && e.dataset.tur === dene.tur && e.dataset.g === dene.k); }
function gorunumTikla(e) { const b = e.target.closest('[data-g]'); if (!b) return; const { tur, g } = b.dataset; if (sahipMi(tur, g)) { gorunumSec(tur, g); dene = null; const y = b.closest('.raf').scrollLeft; gorunumCiz(); const n = $(`g-${tur}-${g}`); n.closest('.raf').scrollLeft = y; n.focus({ preventScroll: true }); } else { dene = { tur, k: g }; deneYaz(); } }
function gorunumAl() {
  const x = dene && GORUNUM[dene.tur].find(q => q.k === dene.k); if (!x || !ben || sahipMi(dene.tur, x.k)) return; if (durum.para < x.f) { cal('yanlis'); $('gorunumM').textContent = t('yetmez', sayi(x.f - durum.para)); return; }
  durum.para -= x.f; gorunumVer(dene.tur, x.k); kaydet(); ozet(); cal('para'); titre(30); $('gorunumM').textContent = t('gorunumAlindi', t('gorunumAd')[`${dene.tur}-${x.k}`]); dene = null; gorunumCiz();
}
/** Aynadaki okçu: seçili görünümle yayı gerer ve atar. */
function ayna(an) {
  if ($('gorunum').hidden) return; aynaKare = requestAnimationFrame(ayna); const c = $('ayna'), w = c.clientWidth, h = c.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio || 1, 2.5), g = c.getContext('2d'), H = 200, o = h / H, W = w / o, s = gorunum(dene ? { [dene.tur]: dene.k } : {}), T = an / 1000, q = T % 2.2;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); ayna.zemin = null; }
  if (!ayna.zemin) { const z = ayna.zemin = document.createElement('canvas'); z.width = c.width; z.height = c.height; const y = z.getContext('2d'); y.setTransform(d * o, 0, 0, d * o, 0, d * o * 158); manzara(y, 'col', W + 130, 158, 44); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ayna.zemin, 0, 0); g.setTransform(d * o, 0, 0, d * o, 0, d * o * 158); const aci = .3, x = W * .32, y = 16, b = 1.75, ger = q < 1.3 ? Math.min(1, q / .9) : 0;
  copAdam(g, { x, y, b, aci, ger, gor: s, bant: s.bant, t: T }); if (q >= 1.3) { const z = (q - 1.3) * .55, v = 760, p = { vx: Math.cos(aci) * v, vy: -Math.sin(aci) * v + 900 * z }; p.x = x + 50 + p.vx * z; p.y = y - 47 * b - 16 - Math.sin(aci) * v * z + 450 * z * z; if (s.iz !== 'yok') izCiz(g, p, s.iz, z); okCiz(g, p.x, p.y, Math.atan2(p.vy, p.vx), 1.5, s.ok); }
}
function okAl(i) {
  const p = OK_PAKET[i]; if (durum.para < p.fiyat) { cal('yanlis'); $('orduM').textContent = t('yetmez', sayi(p.fiyat - durum.para)); return; }
  durum.para -= p.fiyat; if (ekran) okEkle(p.adet); else durum.ok += p.adet; olay('okAl'); kaydet(); cal('para'); titre(30); gelistirCiz(); $('ok-' + i)?.focus();
}
/** Kalıcı kılıçlı asker; savaşın ortasında da alınabilir. */
function kilicliAl() {
  if (durum.kilicli >= KILICLI_SINIRI) return; if (durum.para < KILICLI_FIYAT) { cal('yanlis'); $('orduM').textContent = t('yetmez', sayi(KILICLI_FIYAT - durum.para)); return; }
  durum.para -= KILICLI_FIYAT; durum.kilicli++; if (ekran) ekran.motor.kilicli++; kaydet(); cal('para'); titre(30); gelistirCiz(); $('kilicliAl')?.focus();
}
/** Savaş sırasında en ağır yaralı okçunun canını parayla doldurur. */
function canBas() {
  if (!ekran || ekran.durdu || !ekran.motor.yaralilar.length) return; if (durum.para < CAN_FIYAT) { cal('yanlis'); ekran.uyar(t('yetmez', sayi(CAN_FIYAT - durum.para))); return; }
  ekran.motor.canBas(); durum.para -= CAN_FIYAT; kaydet(); cal('para'); titre(30);
}
/** Okçu: savaşın ortasında alınırsa hemen yerini alır. */
function okcuAl() {
  if (durum.asker >= OKCU_SINIRI) return; if (durum.para < OKCU_FIYAT) { cal('yanlis'); $('orduM').textContent = t('yetmez', sayi(OKCU_FIYAT - durum.para)); return; }
  durum.para -= OKCU_FIYAT; if (ekran) okcuEkle(); else durum.asker++; kaydet(); cal('para'); titre(30); gelistirCiz(); $('okcuAl')?.focus();
}
function satinAl(k) {
  if (!alinir(k)) { cal('yanlis'); const e = $('orduM'); e.textContent = t('yetmez', sayi(fiyat(k, durum.gelisim[k]) - durum.para)); return; }
  durum.para -= fiyat(k, durum.gelisim[k]); durum.gelisim[k]++; ekran?.motor.gelistir(k, durum.gelisim[k]); kaydet(); cal('para'); titre(30); gelistirCiz(); $('al-' + k)?.focus();
}

/* ---- Açılış ---- */
async function ac() {
  document.title = t('ad'); $('oyna').textContent = t('oyna'); $('oyna').disabled = true; for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t); $('yeniOyun').hidden = true;
  const bh = bayraklariAc(() => { if (harita) { harita.tk = null; harita.iste(); if (!$('gelistir').hidden) orduCiz(); if (!$('cag').hidden) cagCiz(); } }).catch(() => {}); veri = await (await fetch('data/kaleler.json')).json(); await bh; const k = oku(ANAHTAR), CG = CAGLAR.some(c => c.k === k?.cag) ? k.cag : 'bugun'; dunya = dunyaKur(CG); for (const c of CAGLAR) if (c.satir && c.k !== CG) for (const u of devletler(c.k)) bayrakEkle(u.k, u.bayrak);
  harita = new Harita($('harita'), dunya, coz(veri.notr), { dokun: h => { if (!ben || ekran || savas) return; if (h) { cal('dokun'); kalePanel(h); } else if (!$('panel').hidden) kapat(); } });
  $('arti').onclick = () => harita.yakinlas(1.7); $('eksi').onclick = () => harita.yakinlas(1 / 1.7); $('evim').onclick = evim; $('enerji').onclick = () => { if (ben && !savas) enerjiPanel(); }; $('kusatma').onclick = () => { const s = dunya.kusatma; if (s) kusatmaPanel(s); };
  $('liste2').onclick = () => { if (!savas) kaleListesi(); }; $('menu').onclick = () => git('giris'); $('market').onclick = () => git('gelistir'); $('gorevB').onclick = () => git('gorev'); $('siraB').onclick = () => git('sira');
  $('gorevI').onclick = e => { const b = e.target.closest('[data-odul]'); if (b) odulVer(b.dataset.odul, +b.dataset.i); }; $('siraI').onclick = siraTikla; $('siraI').onkeydown = e => { if (e.key === 'Enter' && e.target.id === 'siraAd') $('siraKatil').click(); }; $('gorunumI').onclick = gorunumTikla; $('gorunumAl').onclick = gorunumAl;
  $('oyna').onclick = () => { if (!ben) return git('cag'); git('harita'); if (!savas && $('panel').hidden) evim(); }; $('yeniOyun').onclick = () => git('cag');
  $('caglar').onclick = e => { const b = e.target.closest('button'); if (!b) return; aday = dunyaKur(b.dataset.cag); secilen = TANIT[aday.cag][0]; git('secim'); };
  for (const b of document.querySelectorAll('.ekran [data-git]')) b.onclick = () => git(b.dataset.git);
  $('ara').oninput = kartlariCiz; $('sirala').onclick = () => { kaleyeGore = !kaleyeGore; kartlariCiz(); $('kartlar').scrollTop = 0; };
  $('kartlar').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('kartlar').querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', false); b.setAttribute('aria-pressed', true); secilen = b.dataset.u; seciliCiz(); };
  $('gruplar').onclick = e => { const b = e.target.closest('[data-al]'); if (b) satinAl(b.dataset.al); const o = e.target.closest('[data-ok]'); if (o) okAl(+o.dataset.ok); if (e.target.closest('#kilicliAl')) kilicliAl(); if (e.target.closest('#okcuAl')) okcuAl(); const r = e.target.closest('[data-rek]'); if (r) reklamOdul(r.dataset.rek); if (e.target.closest('#gorunumeGit')) git('gorunum'); if (e.target.closest('#marketOyna')) return git('cag'); const c = e.target.closest('[data-coin]'); if (c) coinAl(c.dataset.coin); }; new ResizeObserver(orduCiz).observe($('ordu'));
  $('ayarSes').onclick = () => { ayarla('ses', !ayar.ses); metinler(); }; $('ayarTitre').onclick = () => { ayarla('titresim', !ayar.titresim); metinler(); titre(60); };
  $('dilS').innerHTML = DILLER.map(([k, ad]) => `<option value="${k}" lang="${k}">${ad}</option>`).join(''); $('dilS').onchange = e => { ayarla('dil', e.target.value); metinler(); };
  $('gizlilikS').hidden = !gizlilikVar; $('gizlilik').onclick = gizlilikAc; $('molaD').onclick = $('okS').onclick = () => durdur(true); $('kilicB').onclick = () => ekran?.motor.cagir(); $('canB').onclick = canBas; $('molaMarket').onclick = () => savasMarketi(true); $('savasaDon').onclick = () => savasMarketi(false); $('surdur').onclick = () => durdur(false); addEventListener('visibilitychange', () => { if (document.hidden) { kaydet(); durdur(true); } else kusatmaBastan(); }); addEventListener('pagehide', kaydet);
  addEventListener('keydown', e => { if (e.key === 'Escape' && ekran) $('gelistir').hidden ? durdur(!ekran.durdu) : savasMarketi(false); });
  addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('[data-al],[data-ok],[data-coin],[data-odul],#okcuAl,#kilicliAl,#kilicB,#canB,#gorunumAl')) cal('dokun'); });
  document.fonts?.ready.then(() => { harita.tk = null; harita.iste(); });
  if (k?.ben && dunya.ulke.has(k.ben)) {
    dunya.yukle(k.kale ?? {}); dunya.tikSayisi = k.tik || 0; dunyaAc(dunya, k.ben); const b = bos(ben); durum = { ...b, ...k.durum, gelisim: { ...b.gelisim, ...k.durum?.gelisim } };
    try { const o = localStorage.getItem(ANAHTAR + '-ok'); if (o !== null) durum.ok = +o; } catch {}
    dunya.yukleSavas(k.savaslar ?? []); if (k.kusatma !== undefined) dunya.sonKusatma = k.kusatma; else dunya.sonKusatma = dunya.tikSayisi; dunya.sonIsyan = k.isyan ?? dunya.tikSayisi; odeme = k.odeme || 0; kusatmaBastan();
    const h = dunya.kale.get(k.savas); if (h && (dunya.ulasir(h) || dunya.kusatma?.d === h)) savas = h; if (!savas) durum.kayip = durum.tekrar = null;
    gelirAl();
  }
  eskiZafer(durum.zafer || 0); hazirSon = hazirSayisi(); if (profil().kimlik) siraGonder(profil());
  odaVar().then(v => { $('odaBtn').hidden = !v; }); setInterval(saniye, 1000); magazaAc(coinVer, () => { if (!$('gelistir').hidden) gelistirCiz(); }); bekleyenTeslim();
  $('oyna').disabled = false; metinler(); git('giris');
  if (['localhost', '127.0.0.1'].includes(location.hostname)) globalThis.deneme = { get dunya() { return dunya; }, harita, kalePanel, git, saniye, olayGoster, get ekran() { return ekran; }, get durum() { return durum; }, ozet };
}
ac().catch(e => { console.error(e); $('oyna').textContent = t('hata'); });
if ('serviceWorker' in navigator && !globalThis.Capacitor && location.protocol.startsWith('http') && !['localhost', '127.0.0.1'].includes(location.hostname)) { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {} }
