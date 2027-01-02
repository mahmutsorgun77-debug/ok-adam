// Tek kişilik oyunun ve arkadaş odasının ortak parçaları: market satırları ve savaş göstergeleri.
import { t, yer } from './dil.js';
import { OK_PAKET, DUZEY_SINIRI, KILICLI_FIYAT, KILICLI_SINIRI, OKCU_FIYAT, OKCU_SINIRI, CAN_FIYAT, deger, fiyat } from './kurallar.js';
import { PARA, OK, KILIC, ADAM, KALP } from './simge.js';
const sayi = n => n.toLocaleString(yer(), { maximumFractionDigits: 0 }), $ = i => document.getElementById(i);
const kilitli = (d, k) => k.startsWith('asker') && !d.asker && !d.kilicli; // güçlenecek asker yok
export const alinir = (d, k) => d.gelisim[k] < DUZEY_SINIRI && d.para >= fiyat(k, d.gelisim[k]) && !kilitli(d, k);
/** d: { para, asker, kilicli, gelisim }, okVar: elde kalan ok. */
export function marketHTML(d, okVar) {
  const s = (k, x) => { const v = deger(k, x); return (v < 20 ? Math.round(v * 10) / 10 : Math.round(v)).toLocaleString(yer()); }, dolu = d.kilicli >= KILICLI_SINIRI;
  const satir = k => { const n = d.gelisim[k], ust = n >= DUZEY_SINIRI, f = fiyat(k, n); return `<div class="satir"><div><b>${t(k)}</b><small>${t('duzey', n)}</small></div><p>${s(k, n)}${ust ? '' : ` <span>→ ${s(k, n + 1)}</span>`}</p>${ust ? `<em>${t('enUst')}</em>` : `<button type="button" id="al-${k}" data-al="${k}" class="${alinir(d, k) ? 'ana' : ''}" ${kilitli(d, k) ? 'disabled' : ''} aria-label="${t('al', t(k), f)}">${PARA}${sayi(f)}</button>`}</div>`; };
  return `<section class="oklar"><h3>${t('ok')} <small>${t('okVar', sayi(okVar))}</small></h3>${OK_PAKET.map((p, i) => `<div class="satir"><b>${OK} ${t('okPaket', p.adet)}</b><button type="button" id="ok-${i}" data-ok="${i}" class="${d.para >= p.fiyat ? 'ana' : ''}" aria-label="${t('al', t('okPaket', p.adet), p.fiyat)}">${PARA}${sayi(p.fiyat)}</button></div>`).join('')}</section>
    <section class="oklar"><h3>${t('okcuB')}</h3><div class="satir"><b>${ADAM} ${t('okcuAl', d.asker, Math.max(OKCU_SINIRI, d.asker))}</b>${d.asker >= OKCU_SINIRI ? `<em>${t('enUst')}</em>` : `<button type="button" id="okcuAl" class="${d.para >= OKCU_FIYAT ? 'ana' : ''}" aria-label="${t('al', t('okcuB'), OKCU_FIYAT)}">${PARA}${sayi(OKCU_FIYAT)}</button>`}</div><small class="tam">${t('okcuM')}</small></section>
    <section class="oklar"><h3>${t('kilicliB')}</h3><div class="satir"><b>${KILIC} ${t('kilicliAl', d.kilicli, KILICLI_SINIRI)}</b>${dolu ? `<em>${t('enUst')}</em>` : `<button type="button" id="kilicliAl" class="${d.para >= KILICLI_FIYAT ? 'ana' : ''}" aria-label="${t('al', t('kilicliB'), KILICLI_FIYAT)}">${PARA}${sayi(KILICLI_FIYAT)}</button>`}</div><small class="tam">${t('kilicliM')}</small></section>`
    + [['senB', ['benGuc', 'benCan']], ['askerB', ['askerGuc', 'askerCan']]].map(([b, l]) => `<section><h3>${t(b)}</h3>${l.map(satir).join('')}</section>`).join('');
}
/** Savaş göstergelerini yalnızca değişince yazan işlev verir. */
export function gosterge(bolum) {
  let son = '', okSon = null, kSon = '', cSon = '';
  return o => {
    const yarali = o.yaralilar.length, okcu = o.okcular.length, h = `${yarali}|${okcu}|${Math.ceil(o.ben.can)}|${o.ben.tam}|${o.toplam}|${o.b}|${o.kalanOk}|${o.kilicli}|${o.cagrilir}`; if (h === son) return; son = h;
    $('canI').style.transform = `scaleX(${o.ben.can / o.ben.tam})`; $('canS').textContent = Math.ceil(o.ben.can); $('dusI').style.transform = `scaleX(${Math.min(1, o.toplam / o.adet)})`; $('dusS').textContent = o.toplam; $('bolumS').textContent = bolum > 1 ? `${t('bolum')} ${o.b + 1}/${bolum}` : '';
    if (okSon !== o.kalanOk) { okSon = o.kalanOk; $('okS').innerHTML = OK + okSon; $('okS').setAttribute('aria-label', `${t('molaOk', okSon)}. ${t('okAl')}`); $('okS').classList.toggle('az', okSon < 10); }
    const c = $('canB'), cy = `${yarali}|${okcu > 0}`; if (cy !== cSon) { cSon = cy; c.hidden = !okcu; c.disabled = !yarali; c.innerHTML = `${KALP}<span>${t('canBas')}${yarali > 1 ? ` (${yarali})` : ''}</span>${PARA}<b>${CAN_FIYAT}</b>`; }
    const k = $('kilicB'), y = `${o.kilicli}|${o.cagrilir}`; if (y !== kSon) { kSon = y; k.hidden = !o.kilicli; k.disabled = !o.cagrilir; k.innerHTML = `${KILIC}<span>${t(o.cagrildi ? 'cagrildi' : 'cagir')}${o.kilicli > 1 ? ' ×' + o.kilicli : ''}</span>`; }
  };
}
