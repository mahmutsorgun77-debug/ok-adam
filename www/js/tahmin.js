// Savaş başlamadan zorluğu ölçer: orta beceride bir oyuncu aynı savaşı birkaç kez hızlıca oynar.
import { Savas } from './savas-motor.js';
/** ara: iki atış arası saniye, hata: nişan sapması (derece), kafa: kafaya nişan alma oranı. */
export const BECERI = { acemi: { ara: 1.5, hata: 4.5, kafa: .2 }, orta: { ara: 1.1, hata: 2.8, kafa: .5 }, usta: { ara: .8, hata: 1.5, kafa: .9 } };
export function oynat(ayar, { ara, hata, kafa }, rnd = Math.random) {
  const s = new Savas({ ...ayar, rnd }); let bek = 1;
  for (let i = 0; i < 30 * 300 && s.durum !== 'kazandi' && s.durum !== 'kaybetti'; i++) {
    s.adim(1 / 30); s.olay.length = 0; if (s.dusman.length > 3) s.cagir(); bek -= 1 / 30; if (bek > 0) continue;
    const h = s.dusman.filter(d => !d.olu && d.x < s.W * .92).sort((a, b) => a.x - b.x)[0]; if (!h) continue;
    const y = rnd() < kafa ? h.y - 24 * h.b : h.y; // hedefle gövdeye bakar; 24 yukarısı kafadır
    s.at(s.hedefle(s.ben, { ...h, y }, s.hiz, 1) + (rnd() + rnd() + rnd() - 1.5) / .75 * hata * Math.PI / 180, 1); bek = ara;
  }
  return s;
}
/** 0-1: 0 hiç şansı yok, 1 rahat kazanır. */
export const puan = s => s.durum === 'kazandi' ? .5 + .5 * s.ben.can / s.ben.tam : .45 * s.vurulan / s.dalga.reduce((a, b) => a + b);
export const basamak = p => 5 - [.18, .4, .68, .88].filter(e => p > e).length;
/** Ekranı dondurmadan ölçer; vazgec() doğru dönerse durur. */
export async function olc(ayar, vazgec, n = 6) {
  let t = 0; for (let i = 0; i < n; i++) { await new Promise(r => setTimeout(r)); if (vazgec()) return null; t += puan(oynat(ayar, BECERI.orta)); } return basamak(t / n);
}
