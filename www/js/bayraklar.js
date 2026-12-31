// Bayrakları gerektikçe, görünecekleri boyda hazırlar.
import { kutu, alanKutu } from './toprak.js';
const svg = new Map(), img = new Map(), tuval = new Map(); let haber = () => {}, bekle;
export async function bayraklariAc(f) { haber = f; for (const [k, s] of await (await fetch('data/bayraklar.json')).json()) svg.set(k, s); haber(); }
/** Tarihî devletlerin sancakları. */
export function bayrakEkle(k, s) { if (!svg.has(k)) svg.set(k, s); }
const duyur = () => { clearTimeout(bekle); bekle = setTimeout(() => haber(), 60); };
/** Bayrağın en az 'en' piksel genişliğinde tuvali; hazır değilse null döner ve hazır olunca haber verir. */
export function bayrakTuvali(k, en) {
  if (!svg.has(k)) return null; const boy = en <= 80 ? 80 : en <= 300 ? 300 : 900, a = k + boy, h = tuval.get(a); if (h) { tuval.delete(a); tuval.set(a, h); return h; }
  let i = img.get(k); if (!i) { i = new Image(); i.onload = () => { i.hazir = true; duyur(); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.get(k)); img.set(k, i); }
  if (!i.hazir) return null;
  const c = document.createElement('canvas'); c.width = boy; c.height = boy * .75; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); tuval.set(a, c);
  // Büyük boylardan yalnızca son kullanılanlar bellekte kalsın
  const buyuk = [...tuval.keys()].filter(x => x.endsWith('900')); if (buyuk.length > 24) tuval.delete(buyuk[0]); return c;
}
export const bayrakBekle = k => new Promise(r => { const i = img.get(k); if (!i || i.hazir) return r(); i.addEventListener('load', () => r(), { once: true }); });
/** Bayrağı kutuyu kaplayacak biçimde çizer; oranı en çok biraz esnetir, fazlasını kırpar. */
export function bayrakCiz(g, c, x, y, w, h) { const oran = Math.min(2.1, Math.max(1.05, w / h)), W = Math.max(w, h * oran), H = W / oran; g.drawImage(c, x + (w - W) / 2, y + (h - H) / 2, W, H); }
const kutular = new WeakMap();
/** Büyük parçaların kutuları (küçükten büyüğe): uzak adalar kendi bayrağını taşır, yakınlar anakaranınkini. */
export function bayrakKutulari(r) {
  let l = kutular.get(r); if (l) return l; const h = r.map(x => kutu([x])).sort((a, b) => alanKutu(b) - alanKutu(a)).slice(0, 60); l = [];
  for (const k of h) if (!l.some(b => k.x0 >= b.x0 - (b.x1 - b.x0) * .02 && k.x1 <= b.x1 + (b.x1 - b.x0) * .02 && k.y0 >= b.y0 && k.y1 <= b.y1)) l.push(k);
  l.reverse(); kutular.set(r, l); return l;
}
