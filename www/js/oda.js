// Arkadaşlarla oyun: oda, sırayla devlet seçme, ortak harita. Savaşı yalnızca saldıran oynar.
// Kararları sunucu verir (sunucu/oda.mjs); bu dosya gösterir ve istek gönderir.
import { kutu } from './toprak.js';
import { Dunya, coz } from './dunya.js';
import { CAGLAR, kaleAdi } from './cag.js';
import { t, ayar, yer, ulkeAdi } from './dil.js';
import { cal, titre } from './ses.js';
import { Harita } from './harita.js';
import { bayraklariAc, bayrakEkle, bayrakTuvali } from './bayraklar.js';
import { iklim, gucRengi, kaleGeliri, askerFiyat, baslangicOk, EK_ASKER, GARNIZON_SINIRI, CAN_FIYAT } from './kurallar.js';
import { olc } from './tahmin.js';
import { SavasEkrani } from './savas.js';
import { PARA, OK } from './simge.js';
import { marketHTML, gosterge } from './ortak.js';
import { profil, rutbeNo, olay, sanEkle, kaleSani } from './profil.js';
import { rozet } from './vitrin.js';
import './dokunma.js';
import { odaVar, odaAdresi, davetAdresi, EV_AGI } from './sunucu.js';

const $ = i => document.getElementById(i), AD = 'toprak-ok-savasi-ad', OTURUM = 'toprak-ok-savasi-oda';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), sayi = n => n.toLocaleString(yer(), { maximumFractionDigits: 0 });
const an = () => performance.now(), kAd = k => kaleAdi(k, dunya.cag, ayar.dil), isaretli = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
let veri, dunya = null, harita, ws, ben = null, d = null, alinma = 0, kurulu = 0, asama = null, adres = [], cuzdan = null, gelirBitis = 0, ekran = null, savasNo = null, olcum = 0, ipucuZ, haberZ, deneme = 0;
let oturum = null; try { oturum = JSON.parse(sessionStorage.getItem(OTURUM)); } catch {}
const oturumYaz = o => { oturum = o; try { if (o) sessionStorage.setItem(OTURUM, JSON.stringify(o)); else sessionStorage.removeItem(OTURUM); } catch {} };
const oyuncu = id => d?.oyuncular.find(o => o.id === id), benim = () => oyuncu(ben), sahibi = u => d?.oyuncular.find(o => o.k === u?.k && !o.gitti), kisi = id => esc(oyuncu(id)?.ad ?? '?');
const sirali = () => [...d.oyuncular].sort((a, b) => (a.elendi || a.gitti) - (b.elendi || b.gitti) || b.fark - a.fark || b.kale - a.kale);

function ipucu(m, ms = 3600) { const e = $('ipucu'); e.textContent = m; e.classList.add('acik'); clearTimeout(ipucuZ); ipucuZ = setTimeout(() => e.classList.remove('acik'), ms); }
function haber(m, ms = 6000) { const e = $('canli'); e.textContent = m; e.hidden = false; clearTimeout(haberZ); haberZ = setTimeout(() => { e.hidden = true; }, ms); }
function goster(ad) { for (const e of ['katil', 'bekle']) $(e).hidden = e !== ad; const kapali = ad !== 'harita' || !!ekran || !$('gelistir').hidden; $('sahne').inert = kapali; harita?.uyut(kapali); }
function panel(html, tikla) {
  const p = $('panel'); p.innerHTML = html ?? ''; p.hidden = !html; p.scrollTop = 0; $('alt').hidden = !!html || d?.asama !== 'oyun'; if (harita) harita.bosluk = html && innerWidth < 760 ? p.offsetHeight : 0; if (html) $('canli').hidden = true;
  p.onclick = e => { const b = e.target.closest('button'); if (b) tikla?.(b.dataset); };
}
let acikKale = null; // paneli açık olan kale; dünya değişince panel tazelenir
const kapat = () => { olcum++; acikKale = null; if (harita) { harita.hedef = harita.risk = null; harita.iste(); } panel(null); };

/* ---- Bağlantı ---- */
const yolla = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); else ipucu(t('odaHata').koptu); };
function baglan(ilk) {
  const s = ws = new WebSocket(odaAdresi()); let acildi = false;
  s.onopen = () => { acildi = true; deneme = 0; s.send(JSON.stringify(ilk)); };
  s.onmessage = e => { if (s === ws) isle(JSON.parse(e.data)); };
  s.onclose = e => {
    if (s !== ws) return; if (e.code === 4001) { cik(); return ipucu(t('odaHata').baskaYer, 6000); } if (!oturum) return ipucu(t('odaHata')[acildi ? 'koptu' : 'sunucuYok'], 6000);
    ipucu(t('odaHata').koptu, 4000); setTimeout(() => { if (s === ws && oturum) baglan({ t: 'don', ...oturum }); }, Math.min(8000, 800 * 2 ** deneme++));
  };
}
function cik() { oturumYaz(null); const s = ws; ws = null; s?.close(); savasKapat(); $('gelistir').hidden = true; ben = d = asama = cuzdan = null; kurulu = 0; bekleyen = null; kapat(); $('serit').replaceChildren(); goster('katil'); }
function ayril() { if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 'cik' })); cik(); }
let savasGuc = 0, bekleyen = null; // harita kurulmadan gelen dünya
function isle(m) {
  if (m.t === 'giris') { ben = m.id; oturumYaz({ kod: m.kod, anahtar: m.anahtar }); }
  else if (m.t === 'durum') { d = m; alinma = an(); durumCiz(); }
  else if (m.t === 'dunya') { if (kurulu && kurulu === d?.oyunNo) dunyaYaz(m); else bekleyen = m; }
  else if (m.t === 'cuzdan') { const eski = cuzdan; cuzdan = m; gelirBitis = an() + m.gelirKalan; if (m.alinan) alindi(m.alinan); else if (eski && !ekran && m.para > eski.para && $('panel').hidden) cal('para'); if (!$('gelistir').hidden) marketCiz(); if (ekran) molaYaz(); ust(); tazele(); }
  else if (m.t === 'savas') savasAc(m);
  else if (m.t === 'savasIptal') { savasKapat(); $('gelistir').hidden = true; goster('harita'); }
  else if (m.t === 'saldiriHaber') { const k = dunya.kale.get(m.k); titre([80, 60, 80]); if (!ekran) { cal('boru'); haber(t('saldiriHaber', oyuncu(m.o)?.ad ?? '?', kAd(k)), 9000); } }
  else if (m.t === 'savasBitti') savasBitti(m);
  else if (m.t === 'hata') { if (m.m === 'odaYok') { oturumYaz(null); if (d) cik(); } cal('yanlis'); ipucu(t('odaHata')[m.m] ?? m.m, 4500); if (!$('gelistir').hidden) $('orduM').textContent = t('odaHata')[m.m] ?? ''; }
}

/* ---- Durum: bekleme odası, sıra, oyun, sonuç ---- */
function durumCiz() {
  if (d.asama === 'bekle') { asama = 'bekle'; kurulu = 0; cuzdan = null; savasKapat(); $('gelistir').hidden = true; kapat(); goster('bekle'); return bekleCiz(); }
  if (kurulu !== d.oyunNo) dunyaKur(); goster('harita');
  const p = benim(), k = p?.k ?? null; if (harita.ben !== k) { harita.ben = k; dunya.ben = k ? dunya.ulke.get(k) : null; harita.tk = null; }
  const eski = asama; asama = d.asama;
  if (asama === 'sec' && d.siradaki === ben && durumCiz.no !== d.oyunNo) { durumCiz.no = d.oyunNo; cal('sec'); titre(80); ipucu(t('siraSende'), 6000); }
  if (asama === 'sec' && d.siradaki !== ben && !$('panel').hidden) kapat();
  if (asama === 'oyun' && eski !== 'oyun') { kapat(); evim(); cal('sec'); ipucu(t('haritaIpucu'), 6000); }
  if (asama === 'bitti' && eski !== 'bitti') { if (eski === 'oyun' && sirali()[0]?.id === ben) olay('oda'); savasKapat(); $('gelistir').hidden = true; goster('harita'); cal('kazandi'); siralama(); } else if (asama === 'bitti') siralama();
  $('alt').hidden = asama !== 'oyun' || !$('panel').hidden; seritCiz(); ust(); harita.iste();
}
function dunyaKur() {
  dunya = new Dunya(veri, d.cag); for (const u of dunya.ulke.values()) if (u.bayrak) bayrakEkle(u.k, u.bayrak); kurulu = d.oyunNo; asama = null; harita ??= new Harita($('harita'), dunya, coz(veri.notr), { dokun });
  Object.assign(harita, { dunya, ben: null, hedef: null, risk: null, tk: null }); if (bekleyen) { dunyaYaz(bekleyen); bekleyen = null; } harita.ucur({ x0: -10e4, x1: 60e4, y0: -60e4, y1: -20e4 }, 1); harita.boyut();
}
function dunyaYaz(m) { dunya.yukle(m.kale); dunya.savaslar = m.savas.map(([a, b, serbest]) => ({ k: dunya.kale.get(a), d: dunya.kale.get(b), serbest })); harita.iste(); ust(); tazele(); }
function tazele() { if (acikKale && !$('panel').hidden && !ekran) kalePanel(acikKale, true); }
function bekleCiz() {
  const kurucu = d.kurucu === ben; $('kodYaz').textContent = d.kod; $('davetM').textContent = t(EV_AGI ? 'davetM' : 'davetKod');
  $('davet').value = davetAdresi(d.kod, adres[0]); $('kisi').textContent = t('odaKisi', d.oyuncular.length);
  $('oyuncular').innerHTML = d.oyuncular.map(o => `<li><i class="nokta" style="--r:${o.renk}"></i>${rozet(o.rutbe ?? 0)}${esc(o.ad)}${o.id === ben ? ` (${t('sen')})` : ''}<small>${o.id === d.kurucu ? t('kurucu') : o.bagli ? '' : t('kopuk')}</small></li>`).join('');
  $('odaCag').innerHTML = CAGLAR.map(c => `<option value="${c.k}"${c.k === d.cag ? ' selected' : ''}>${t('cagAd')[c.k]}</option>`).join(''); $('odaCag').disabled = !kurucu;
  const az = d.oyuncular.filter(o => o.bagli).length < 2; $('baslat').hidden = !kurucu; $('baslat').disabled = az; $('bekleM').textContent = t(kurucu ? az ? 'odaAz' : 'odaHazir' : 'odaBekle');
}
function seritCiz() {
  $('serit').innerHTML = sirali().map(o => { const u = o.k && dunya.ulke.get(o.k), alt = o.gitti ? t('cikti') : o.elendi ? t('elendi') : d.asama === 'sec' ? u ? ulkeAdi(u) : t(d.siradaki === o.id ? 'seciyor' : 'bekliyor') : `${ulkeAdi(u)} · ${t('kaleN', o.kale)} (${isaretli(o.fark)})`; return `<button type="button" data-o="${o.id}" class="${d.siradaki === o.id ? 'sirada' : ''} ${o.elendi || o.gitti ? 'yok' : ''} ${o.id === ben ? 'benim' : ''}"><i class="nokta" style="--r:${o.renk}"></i><span>${esc(o.ad)}${o.savasta ? ' ⚔' : ''}<small>${alt}</small></span></button>`; }).join('');
}
function ust() {
  if (!d) return; const p = benim(), u = p?.k && dunya?.ulke.get(p.k); $('okC').hidden = $('paraC').hidden = !cuzdan; if (cuzdan) { $('okC').innerHTML = OK + sayi(cuzdan.ok); $('paraC').innerHTML = PARA + sayi(cuzdan.para); }
  const s = document.createElement('small'); if (u && d.asama === 'oyun') s.textContent = t('odaOzet', u.kaleler.size, u.gelir, sureYaz(gelirBitis - an())); $('ozet').replaceChildren(u ? ulkeAdi(u) : d.siradaki === ben ? t('siraSende') : d.siradaki ? t('sirada', oyuncu(d.siradaki)?.ad ?? '?') : '', s); saatYaz();
}
const sureYaz = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function saatYaz() { $('saat').textContent = d && (d.asama === 'sec' || d.asama === 'oyun') ? sureYaz(d.kalan - (an() - alinma)) : ''; }
function siralama() {
  const son = d.asama === 'bitti'; acikKale = null; panel(`<h2>${t(son ? 'odaBitti' : 'siralama')}</h2><ol class="siralama">${sirali().map((o, i) => `<li><b class="no">${i + 1}</b><i class="nokta" style="--r:${o.renk}"></i><div>${esc(o.ad)}<small>${o.k ? ulkeAdi(dunya.ulke.get(o.k)) : ''}</small></div><b>${t('kaleN', o.kale)} (${isaretli(o.fark)})</b></li>`).join('')}</ol><p>${t('siralamaM')}</p>
    <div class="dugmeler">${son ? `<button type="button" data-cik>${t('odadanCik')}</button>${d.kurucu === ben ? `<button type="button" class="ana" data-tekrar>${t('odaTekrar')}</button>` : ''}` : `<button type="button" data-k>${t('kapat')}</button>`}</div>`, x => { if ('cik' in x) ayril(); else if ('tekrar' in x) yolla({ t: 'tekrar' }); else kapat(); });
}
function evim() { if (!dunya?.ben?.kaleler.size) return; const b = kutu([...dunya.ben.kaleler].sort((p, q) => q.para - p.para).slice(0, 4).map(k => [{ X: k.x, Y: k.y }])), x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, m = v => Math.min(14e4, Math.max(3e4, v + 2e4)) / 2; harita.ucur({ x0: x - m(b.x1 - b.x0), x1: x + m(b.x1 - b.x0), y0: y - m(b.y1 - b.y0), y1: y + m(b.y1 - b.y0) }, 1.25); }

/* ---- Kale paneli ---- */
const kutucuk = (ad, v, r, id) => `<div${r ? ` style="--r:${r}"` : ''}><span>${ad}</span><b${id ? ` id="${id}"` : ''}>${v}</b></div>`;
function dokun(k) { if (ekran || !d || d.asama === 'bitti') return; if (!k) { if (!$('panel').hidden) kapat(); return; } cal('dokun'); if (d.asama === 'sec') secPanel(k.sahip); else kalePanel(k); }
function secPanel(u) {
  const o = sahibi(u), sira = d.siradaki === ben; panel(`<h2>${ulkeAdi(u)}</h2><p>${t('baslangic', u.kaleler.size, baslangicOk(u.guc), u.gelir)}</p><div class="bilgiler">${kutucuk(t('askeriGuc'), u.guc, gucRengi(u.guc, 46))}</div>${o ? `<p>${t('secilmis', esc(o.ad))}</p>` : sira ? '' : `<p>${t('siraBekle')}</p>`}
    <div class="dugmeler"><button type="button" data-k>${t('kapat')}</button>${sira && !o ? `<button type="button" class="ana" data-sec>${t('ileBasla', ulkeAdi(u))}</button>` : ''}</div>`, x => { kapat(); if ('sec' in x) yolla({ t: 'sec', k: u.k }); });
}
function kalePanel(k, taze) {
  const u = k.sahip, o = sahibi(u), oynar = benim() && !benim().elendi && cuzdan && d.asama === 'oyun', bas = dunya.baskentMi(k) ? ` <small class="rozet">${t('baskent')}</small>` : '', kap = `<button type="button" data-k>${t('kapat')}</button>`; olcum++; acikKale = k; harita.hedef = harita.risk = null; harita.iste();
  if (u === dunya.ben) {
    const f = askerFiyat(k.asker), dolu = k.asker + EK_ASKER > GARNIZON_SINIRI, g = dunya.benimGuc(k);
    panel(`<h2>${kAd(k)}${bas}</h2><div class="bilgiler">${kutucuk(t('kaleGucu'), g, gucRengi(100 - g, 46))}${kutucuk(t('garnizon'), Math.round(k.asker))}${kutucuk(t('gelir'), `${PARA} ${t('odaGelir', kaleGeliri(k.para, k.asker))}`)}</div><div class="dugmeler">${kap}${oynar ? `<button type="button" class="${!dolu && cuzdan.para >= f ? 'ana' : ''} ekle" data-ekle ${dolu ? 'disabled' : ''}>${dolu ? t('garnizonDolu') : `${t('askerEkle', EK_ASKER)} ${PARA}${sayi(f)}`}</button>` : ''}</div>`, x => 'ekle' in x ? yolla({ t: 'al', ne: 'garnizon', k: k.id }) : kapat());
  } else {
    const p = dunya.plan(k, cuzdan?.asker ?? 0), acik = oynar && dunya.ulasir(k), ok = Math.min(cuzdan?.ok ?? 0, p.hak), kay = acik ? dunya.kaybedilecek(k) : null, kayMesgul = !!kay && dunya.mesgul(kay); if (acik) { harita.hedef = k.r; harita.risk = kay?.r ?? null; }
    panel(`<h2>${kAd(k)}${bas}</h2><p>${t('sahibi', `<b>${o ? esc(o.ad) + ' · ' : ''}${ulkeAdi(u)}</b>`, u.kaleler.size, sayi(u.asker))}</p><div class="bilgiler">${kutucuk(t('kaleGucu'), p.guc, gucRengi(p.guc, 46))}${acik ? kutucuk(t('zorlukA'), t('olcuyor'), null, 'zorV') : ''}${kutucuk(t('gelen'), p.asker)}${kutucuk(t('gelir'), `${PARA} ${t('odaGelir', k.para * 3)}`)}</div>
      ${acik ? `<div class="odul"><span>${t('odul')}</span><b>${PARA}${sayi(p.odul)}</b></div><p${kayMesgul ? ' class="uyari"' : ''}>${kayMesgul ? t('odaHata').kayKilitli : t(cuzdan.ok < p.hak ? 'okEksik' : 'okHak', p.hak, cuzdan.ok)} ${kay ? t('kaybedersen', kAd(kay)) : t('kaybetmez')}</p>` : dunya.ben && dunya.saldiriyor(u) ? `<p class="uyari">${t('sanaSaldiriyor', ulkeAdi(u))}</p>` : dunya.mesgul(k) ? `<p class="uyari">${t('savasta')}</p>` : `<p>${t('uzak')}</p>`}<div class="dugmeler">${kap}${acik && ok && !kayMesgul ? `<button type="button" class="ana" data-gir>${t('saldir')}</button>` : ''}</div>`, x => { if ('gir' in x) yolla({ t: 'saldir', k: k.id }); else kapat(); });
    if (acik) { const no = olcum; olc(savasAyar(p, ok), () => no !== olcum).then(b => { const e = b && $('zorV'); if (!e) return; e.textContent = t('sv')[b - 1]; e.parentNode.style.setProperty('--r', gucRengi(12 + (b - 1) * 18.25, 46)); }); }
  }
  if (!taze) { const m = 32000; harita.ucur({ x0: k.x - m, x1: k.x + m, y0: k.y - m, y1: k.y + m }, 1.2); }
}
const savasAyar = (p, ok) => ({ zorluk: p.z, dalga: p.dalga, komutan: p.komutan, son: p.son, gelisim: cuzdan.gelisim, asker: cuzdan.asker, kilicli: cuzdan.kilicli, okSayisi: ok });

/* ---- Savaş: kalenin askerlerine karşı, yalnızca saldıranın ekranında ---- */
function savasAc(m) {
  if (ekran && savasNo === m.id) return; savasKapat(); kapat(); const k = dunya.kale.get(m.k), u = k.sahip, p = m.p, pes = $('pes'); let sil; savasNo = m.id;
  $('oyun').hidden = false; $('mola').hidden = true; $('dusmanAd').textContent = kAd(k); pes.className = ''; pes.textContent = t('cekil'); bayrakTuvali(u.k, 300); bayrakTuvali(dunya.ben.k, 300);
  const bitir = z => { clearTimeout(sil); const s = ekran.motor; olay('savas'); olay('vurulan', s.vurulan); olay('kafa', s.kafa); savasGuc = p.guc; yolla({ t: 'sonuc', id: m.id, kazandi: z, vurulan: s.vurulan, atilan: s.atilan, dusen: s.dusen }); savasKapat(); $('gelistir').hidden = true; goster('harita'); };
  ekran = new SavasEkrani($('savas'), { iklim: iklim(k.cc, k.enlem), bayrak: i => bayrakTuvali(i ? u.k : dunya.ben.k, 300), ayar: savasAyar(p, m.ok), bitti: o => bitir(o.durum === 'kazandi'), degisti: gosterge(p.dalga.length) }); goster('harita');
  pes.onclick = () => { if (pes.className) return bitir(false); pes.className = 'emin'; pes.textContent = t('emin'); sil = setTimeout(() => { pes.className = ''; pes.textContent = t('cekil'); }, 3000); };
}
function savasKapat() { if (!ekran) return; ekran.kapat(); ekran = null; savasNo = null; $('oyun').hidden = true; }
function molaYaz() { $('molaV').textContent = `${t('molaOk', sayi(ekran.motor.kalanOk))} · ${t('molaPara', sayi(cuzdan.para))}`; }
function durdur(x) { if (!ekran || ekran.sonAn) return; ekran.durdu = x; ekran.nisan = null; $('mola').hidden = !x; if (x) { molaYaz(); if ($('gelistir').hidden) $('surdur').focus(); } }
function savasBitti(m) {
  const k = dunya.kale.get(m.k), ad = kAd(k), eski = ulkeAdi(dunya.ulke.get(m.eski)), giden = m.giden && dunya.kale.get(m.giden); harita.parlama = { r: (m.kazandi || !giden ? k : giden).r, t: an() + 300, renk: '#fff' }; harita.iste();
  if (m.o === ben) {
    if (m.kazandi) { olay('kale'); const r = sanEkle(kaleSani(savasGuc)); if (r) ipucu(`${t('yeniRutbe')} ${t('yeniRutbeM', t('rutbe')[r])}`, 6000); }
    cal(m.kazandi ? 'kazandi' : 'kaybetti'); titre(m.kazandi ? [60, 40, 120] : 200); acikKale = null; if (d.asama !== 'oyun') return;
    panel(`<h2>${t(m.kazandi ? 'kazandi' : 'kaybetti')}</h2><p>${m.kazandi ? t('odaAldin', `<b>${ad}</b>`, eski) : giden ? t('odaVerdin', `<b>${kAd(giden)}</b>`, eski) : t('odaAlamadin', `<b>${ad}</b>`)}</p>${m.dusen ? `<p class="uyari">${t('okcuOldu', m.dusen)}</p>` : ''}<div class="odul"><span>${t('kazanc')}</span><b>${PARA}+${sayi(m.para)}</b></div><div class="dugmeler"><button type="button" data-market>${t('market')}</button><button type="button" class="ana" data-k>${t('don')}</button></div>`, x => { kapat(); if ('market' in x) marketAc(true); });
  } else if (!ekran) { if (m.sav === ben) cal(m.kazandi ? 'kaybetti' : 'dogru'); haber(m.kazandi ? t('odaAldi', oyuncu(m.o)?.ad ?? '?', ad) : t('odaAlamadi', oyuncu(m.o)?.ad ?? '?', ad), m.sav === ben ? 9000 : 5000); }
}

/* ---- Market: parayı sunucu düşer, savaş sürüyorsa alınan hemen işler ---- */
function marketAc(x) { if (!cuzdan) return; if (ekran) { if (ekran.sonAn) return; durdur(true); } $('gelistir').hidden = !x; goster('harita'); if (x) { $('orduM').textContent = ''; $('marketGeri').textContent = '‹'; marketCiz(); $('gelistir').scrollTop = 0; } else if (ekran) { molaYaz(); $('surdur').focus(); } }
function marketCiz() { $('paraG').innerHTML = PARA + sayi(cuzdan.para); $('gruplar').innerHTML = marketHTML(cuzdan, ekran ? ekran.motor.kalanOk : cuzdan.ok); }
/** Can hemen dolar, parayı sunucu düşer. */
function canBas() {
  if (!ekran || ekran.durdu || !cuzdan || !ekran.motor.yaralilar.length) return; if (ws?.readyState !== 1) return ekran.uyar(t('odaHata').koptu); if (cuzdan.para < CAN_FIYAT) { cal('yanlis'); ekran.uyar(t('yetmez', sayi(CAN_FIYAT - cuzdan.para))); return; }
  ekran.motor.canBas(); cuzdan.para -= CAN_FIYAT; yolla({ t: 'al', ne: 'can' });
}
function alindi(a) { cal('para'); titre(30); $('orduM').textContent = ''; const m = ekran?.motor; if (!m) return; if (a.ok) m.okEkle(a.ok); if (a.gelisim) m.gelistir(a.gelisim, cuzdan.gelisim[a.gelisim]); if (a.kilicli) m.kilicli++; if (a.okcu) m.okcuEkle(); }

/* ---- Açılış ---- */
async function ac() {
  document.documentElement.lang = ayar.dil; document.title = t('ad'); for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t); for (const e of document.querySelectorAll('[data-e]')) e.setAttribute('aria-label', t(e.dataset.e));
  const kod = new URLSearchParams(location.search).get('oda'); if (kod) { $('kod').value = kod.slice(0, 5).toUpperCase(); $('kurKutu').hidden = true; } try { $('takma').value = localStorage.getItem(AD) ?? ''; } catch {}
  const bh = bayraklariAc(() => { if (harita) { harita.tk = null; harita.iste(); } }).catch(() => {}); veri = await (await fetch('data/kaleler.json')).json(); await bh; adres = (await odaVar())?.adres ?? [];
  const gir = m => { m.rutbe = rutbeNo(profil().san); const ad = $('takma').value.trim(); if (!ad) { $('takma').focus(); cal('yanlis'); return ipucu(t('odaHata').adYok); } try { localStorage.setItem(AD, ad); } catch {} if (ws?.readyState === 1) ws.send(JSON.stringify({ ...m, ad })); else baglan({ ...m, ad }); };
  $('kur').onclick = () => gir({ t: 'kur' }); $('gir').onclick = () => gir({ t: 'katil', kod: $('kod').value }); $('kod').onkeydown = e => { if (e.key === 'Enter') $('gir').click(); };
  $('bekleCik').onclick = ayril; $('baslat').onclick = () => yolla({ t: 'basla' }); $('odaCag').onchange = e => yolla({ t: 'cag', c: e.target.value });
  $('kopya').onclick = async () => { try { await navigator.clipboard.writeText($('davet').value); ipucu(t('kopyalandi')); } catch { $('davet').select(); ipucu(t(document.execCommand('copy') ? 'kopyalandi' : 'elleKopyala')); } };
  $('cikis').onclick = () => panel(`<h2>${t('odadanCik')}?</h2><p>${t('cikM')}</p><div class="dugmeler"><button type="button" data-k>${t('vazgec')}</button><button type="button" class="ana" data-cik>${t('odadanCik')}</button></div>`, x => 'cik' in x ? ayril() : d?.asama === 'bitti' ? siralama() : kapat());
  $('arti').onclick = () => harita.yakinlas(1.7); $('eksi').onclick = () => harita.yakinlas(1 / 1.7); $('evim').onclick = evim; $('siraBtn').onclick = siralama; $('market').onclick = () => marketAc(true); $('marketGeri').onclick = () => marketAc(false);
  $('serit').onclick = e => { const o = oyuncu(e.target.closest('[data-o]')?.dataset.o), u = o?.k && dunya.ulke.get(o.k); if (u?.kaleler.size) harita.ucur(u.kutu, 1.4); };
  $('gruplar').onclick = e => { const g = s => e.target.closest(s); if (g('[data-al]')) yolla({ t: 'al', ne: 'gelisim', k: g('[data-al]').dataset.al }); if (g('[data-ok]')) yolla({ t: 'al', ne: 'ok', i: +g('[data-ok]').dataset.ok }); if (g('#kilicliAl')) yolla({ t: 'al', ne: 'kilicli' }); if (g('#okcuAl')) yolla({ t: 'al', ne: 'okcu' }); };
  $('kilicB').onclick = () => ekran?.motor.cagir(); $('canB').onclick = canBas; $('molaD').onclick = $('okS').onclick = () => durdur(true); $('molaMarket').onclick = () => marketAc(true); $('surdur').onclick = () => durdur(false);
  addEventListener('visibilitychange', () => { if (document.hidden) durdur(true); }); addEventListener('keydown', e => { if (e.key === 'Escape' && ekran) $('gelistir').hidden ? durdur(!ekran.durdu) : marketAc(false); });
  setInterval(() => { if (ws?.readyState === 1) ws.send('{"t":"yokla"}'); }, 20000); // sunucu uzun süre sesi çıkmayanı kopmuş sayar
  setInterval(() => { if (d && dunya && d.asama !== 'bekle') ust(); }, 1000); document.fonts?.ready.then(() => { if (harita) { harita.tk = null; harita.iste(); } }); if (oturum) baglan({ t: 'don', ...oturum });
}
ac().catch(e => { console.error(e); ipucu(t('hata'), 9000); });
