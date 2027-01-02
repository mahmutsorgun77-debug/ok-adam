// Görev, sıralama ve görünüm ekranlarının içeriği; rütbe rozetleri.
import { t, yer } from './dil.js';
import { PARA, REKLAM } from './simge.js';
import { RUTBE, rutbeNo, profil, gorevler, basarimlar, gunluk, GUNLUK, GORUNUM, sahipMi, gorunum, reklamHakki, REKLAM_ODUL } from './profil.js';
import { copAdam, okCiz, izCiz } from './cizim.js';
const sayi = n => n.toLocaleString(yer(), { maximumFractionDigits: 0 });
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---- Rütbe rozeti: er ve astsubayda şerit, subayda yıldız, generalde çapraz kılıç, padişahta taç ---- */
const yildiz = (x, y, r) => `<path d="M${[...Array(10)].map((_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, u = i % 2 ? r * .45 : r; return `${(x + Math.cos(a) * u).toFixed(1)} ${(y + Math.sin(a) * u).toFixed(1)}`; }).join('L')}Z"/>`;
const serit = y => `<path d="M13 ${y}l11-7 11 7v5l-11-7-11 7z"/>`, KILIC = '<path d="M13 12l3-1 9 10 9-10 3 1v3L27.500 24l6 6.500 2-1.500 2 2-6 6-2-2 1.500-2-6-6.500-6 6.500 1.500 2-2 2-6-6 2-2 2 1.500 6-6.500L13 15z"/>';
const ICI = ['<circle cx="24" cy="23" r="5"/>', serit(24), serit(20) + serit(29), yildiz(24, 23, 9), yildiz(17.5, 23, 7) + yildiz(30.5, 23, 7), yildiz(24, 16, 6.5) + yildiz(16.5, 27, 6.5) + yildiz(31.5, 27, 6.5), yildiz(24, 17, 8) + serit(33), KILIC, KILIC + yildiz(24, 10, 5), '<path d="M27 11a12 12 0 1 0 0 23 14 14 0 0 1 0-23z"/>' + yildiz(31, 22.500, 5.5), '<path d="M12 32l-2-17 8 7 6-11 6 11 8-7-2 17z"/><circle cx="24" cy="9.500" r="2.500"/><circle cx="10" cy="13.500" r="2.200"/><circle cx="38" cy="13.500" r="2.200"/>'];
const RENK = [['#8fa3b1', '#5f7686', '#fff'], ['#c98a55', '#8d5528', '#fff3df'], ['#c98a55', '#8d5528', '#fff3df'], ['#b9cad6', '#7890a0', '#10304a'], ['#b9cad6', '#7890a0', '#10304a'], ['#b9cad6', '#7890a0', '#10304a'], ['#2b8fc0', '#155c82', '#ffe48a'], ['#ffd23f', '#c98a0c', '#7a1020'], ['#ffd23f', '#c98a0c', '#7a1020'], ['#1f9d63', '#0d6239', '#ffe48a'], ['#e3142b', '#980a1b', '#ffd94f']];
export const rozet = (n, sinif = '') => `<svg class="rutbe ${sinif}" viewBox="0 0 48 52" aria-hidden="true"><path d="M24 1.500l20 6.500v18c0 12-9 20-20 24.500C13 46 4 38 4 26V8z" fill="${RENK[n][1]}" stroke="#10304a" stroke-width="2.500" stroke-linejoin="round"/><path d="M24 5l16.500 5.300V25.500c0 9.500-7 16-16.500 20-9.500-4-16.500-10.500-16.500-20V10.300z" fill="${RENK[n][0]}"/><path d="M24 5l16.500 5.300V24H7.500V10.300z" fill="#fff" opacity=".18"/><g fill="${RENK[n][2]}">${ICI[n]}</g></svg>`;
/** Rozet, rütbe adı, şan ve sonraki rütbeye kalan yol. */
export function rutbeKart(p = profil()) {
  const n = rutbeNo(p.san), s = RUTBE[n + 1], o = s ? (p.san - RUTBE[n]) / (s - RUTBE[n]) : 1;
  return `${rozet(n)}<span><b>${t('rutbe')[n]}</b><i class="yol"><u style="width:${Math.max(3, o * 100)}%"></u></i><small>${s ? t('sanKalan', sayi(p.san), t('rutbe')[n + 1], sayi(s - p.san)) : t('sanN', sayi(p.san))}</small></span>`;
}

/* ---- Görevler ---- */
const odul = x => `${PARA}${sayi(x.para)}${x.san ? `<small>+${sayi(x.san)} ${t('san')}</small>` : ''}`;
const isSatir = (x, tur, ad, oyunVar) => `<div class="is ${x.alindi ? 'bitti' : x.hazir ? 'hazir' : ''}"><div><b>${ad}</b><i class="yol"><u style="width:${x.n / x.h * 100}%"></u></i><small>${sayi(x.n)} / ${sayi(x.h)}</small></div>${x.alindi ? `<em>${t('alindiE')}</em>` : `<button type="button" id="${tur}-${x.i}" data-odul="${tur}" data-i="${x.i}" class="${x.hazir ? 'ana' : ''}" ${x.hazir && oyunVar ? '' : 'disabled'} aria-label="${ad}. ${t('odul')}: ${x.para}">${odul(x)}</button>`}</div>`;
export function gorevHTML(oyunVar) {
  const p = profil(), g = gunluk(p), b = basarimlar(p).sort((a, c) => a.alindi - c.alindi || c.hazir - a.hazir);
  return `${oyunVar ? '' : `<p class="not">${t('odulOyun')}</p>`}<section><h3>${t('gunlukB')} <small>${t('seriN', g.alindi ? g.seri : g.seri - 1)}</small></h3><div class="hafta">${GUNLUK.map((f, i) => `<div class="${i < g.gun || i === g.gun && g.alindi ? 'gecti' : i === g.gun ? 'bugun' : ''}"><small>${t('gunN', i + 1)}</small>${PARA}<b>${f}</b></div>`).join('')}</div>${g.alindi ? `<p class="not">${t('yarinGel', GUNLUK[g.seri % 7])}</p>` : `<button type="button" class="ana tamEn" id="gunluk-0" data-odul="gunluk" data-i="0" ${oyunVar ? '' : 'disabled'}>${t('gunlukAl')} ${PARA}${g.para}</button>`}</section>
    <section><h3>${t('gorevB')} <small>${t('gorevM')}</small></h3>${gorevler(p).map(x => isSatir(x, 'gorev', t('gorevAd')[x.s].replace('{0}', x.h), oyunVar)).join('')}</section>
    <section><h3>${t('basarimB')} <small>${t('basarimN', b.filter(x => x.hazir).length, b.length)}</small></h3>${b.map(x => isSatir(x, 'basarim', t('basarimAd')[x.i], oyunVar)).join('')}</section>`;
}

/* ---- Sıralama ---- */
const kisiSatir = o => { const n = rutbeNo(o.san); return `<li class="${o.ben ? 'ben' : ''} ${o.no < 4 ? 'ilk' + o.no : ''}"><b class="no">${sayi(o.no)}</b>${rozet(n)}<div>${esc(o.ad)}${o.ben ? ` (${t('sen')})` : ''}<small>${t('rutbe')[n]}</small></div><b>${sayi(o.san)}</b></li>`; };
/** s: sunucudan gelen sıra, 'bekle' ya da null (sunucu yok). */
/** mod: true ad değiştirme, 'sil' silme sorusu, 'silHata' silinemedi, 'silindi' kayıt gitti. */
export function siraHTML(s, mod) {
  const p = profil(), n = rutbeNo(p.san), katildi = p.ad && p.kimlik;
  const form = `<div class="satirlar"><div class="tek"><label for="siraAd">${t('siraAd')}</label><input id="siraAd" type="text" maxlength="16" autocomplete="nickname" value="${esc(p.ad)}"><p>${t('siraAdM')}</p><button type="button" class="ana" id="siraKatil">${t(katildi ? 'kaydet' : 'siraKatil')}</button></div></div>`;
  const duzenle = mod === true, soru = mod === 'sil' || mod === 'silHata';
  const silme = `<div class="satirlar"><div class="tek"><p role="alert">${t(mod === 'silHata' ? 'siraSilOlmadi' : 'siraSilM')}</p><button type="button" class="ana" id="siraSilE">${t('siraSilE')}</button><button type="button" id="siraSilH">${t('vazgec')}</button></div></div>`;
  const liste = s === 'bekle' ? `<p class="not">${t('siraYuk')}</p>` : !s ? `<p class="not">${t('siraYok')}</p>` : `${mod === 'silindi' ? `<p class="not" role="status">${t('siraSilindi')}</p>` : ''}${!katildi || duzenle ? form : ''}${s.ust.length ? `<ol class="genel">${s.ust.map(kisiSatir).join('')}${s.ben && s.ben.no > s.ust.length ? `<li class="ara" aria-hidden="true">···</li>${kisiSatir(s.ben)}` : ''}</ol>` : `<p class="not">${t('siraBos')}</p>`}${katildi && soru ? silme : katildi && !duzenle ? `<button type="button" class="tamEn" id="siraDuzenle">${t('adDegis')}</button><button type="button" class="tamEn" id="siraSil">${t('siraSil')}</button>` : ''}`;
  return `<div class="rutbem">${rutbeKart(p)}</div><section><h3>${t('genelB')} ${s?.toplam ? `<small>${t('oyuncuN', sayi(s.toplam))}</small>` : ''}</h3>${liste}</section>
    <section><h3>${t('rutbeler')} <small>${t('sanM')}</small></h3><ol class="rutbeler">${RUTBE.map((e, i) => `<li class="${i === n ? 'ben' : i > n ? 'kapali' : ''}">${rozet(i)}<div>${t('rutbe')[i]}</div><b>${sayi(e)}</b></li>`).reverse().join('')}</ol></section>`;
}

/* ---- Görünüm mağazası ---- */
export function gorunumHTML(para, oyunVar) {
  const p = profil(), r = rutbeNo(p.san);
  return `${oyunVar ? '' : `<p class="not">${t('odulOyun')}</p>`}${Object.entries(GORUNUM).map(([tur, l]) => `<section><h3>${t('gorunumTur')[tur]}</h3><div class="raf">${l.map(x => { const v = sahipMi(tur, x.k, p), s = p.secili[tur] === x.k, kilit = !v && x.rutbe > r, ad = t('gorunumAd')[`${tur}-${x.k}`];
    return `<button type="button" id="g-${tur}-${x.k}" data-tur="${tur}" data-g="${x.k}" aria-pressed="${s}" class="${v ? 'var' : ''}" ${kilit ? 'disabled' : ''}><canvas width="200" height="150"></canvas><b>${ad}</b><small class="${!v && !kilit && para < x.f ? 'yetmez' : ''}">${s ? t('takili') : v ? t('tak') : kilit ? t('rutbeGerek', t('rutbe')[x.rutbe]) : PARA + sayi(x.f)}</small></button>`; }).join('')}</div></section>`).join('')}`;
}
/** Raftaki küçük resimler: parçanın yakından görünüşü. */
export function rafCiz(kok) {
  for (const b of kok.querySelectorAll('[data-g]')) {
    const c = b.querySelector('canvas'), g = c.getContext('2d'), tur = b.dataset.tur, s = gorunum({ [tur]: b.dataset.g }); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 200, 150);
    if (tur === 'ok') { g.translate(138, 58); okCiz(g, 0, 0, -.42, 2.7, s.ok); }
    else if (tur === 'iz') { g.scale(1.9, 1.9); const o = { x: 84, y: 30, vx: 620, vy: -120 }; izCiz(g, o, s.iz, .115); okCiz(g, o.x, o.y, Math.atan2(o.vy, o.vx), .9, s.ok); }
    else { const yakin = tur !== 'yay'; g.translate(yakin ? 104 : 66, yakin ? 265 : 172); copAdam(g, { x: 0, y: 0, b: yakin ? 3.2 : 2.3, aci: yakin ? -.5 : .15, ger: yakin ? 0 : .7, gor: s, bant: s.bant }); }
  }
}
/** Marketteki reklam ödülleri. enerjiDolu: enerji tamsa o satır beklemededir. */
export function reklamHTML(var_, enerjiDolu) {
  if (!var_) return ''; const p = profil(); return `<section class="oklar"><h3>${t('bedavaB')} <small>${t('bedavaM')}</small></h3>${['enerji', 'ok', 'para'].map(k => { const n = reklamHakki(k, p), ac = n > 0 && !(k === 'enerji' && enerjiDolu); return `<div class="satir"><b>${t({ ok: 'okPaket', para: 'coinPaket', enerji: 'enerjiPaket' }[k], REKLAM_ODUL[k].adet)} <small>${k === 'enerji' && enerjiDolu ? t('enerjiDolu') : t('hakN', n, REKLAM_ODUL[k].hak)}</small></b><button type="button" id="rek-${k}" data-rek="${k}" class="${ac ? 'ana' : ''}" ${ac ? '' : 'disabled'} aria-label="${t('reklamlaAl', t({ ok: 'okPaket', para: 'coinPaket', enerji: 'enerjiPaket' }[k], REKLAM_ODUL[k].adet))}">${REKLAM}${t('izle')}</button></div>`; }).join('')}</section>`;
}
