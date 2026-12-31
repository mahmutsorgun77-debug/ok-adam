// Harita geometrisi: izdüşüm, küresel alan, kutu, merkez. Ekrandan bağımsızdır.
const D = Math.PI / 180;
export const K = 10000; // 1 derece = 10000 birim
export const izdusum = (lon, lat) => ({ x: lon * K, y: -1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * D)) / D * K });
export const DUNYA = { x0: -26 * K, x1: 180 * K, y0: izdusum(0, 78).y, y1: izdusum(0, -13).y }; // Avrupa, Asya, Ortadoğu

const sinLat = Y => Math.sin(2.5 * (Math.atan(Math.exp(0.8 * -Y / K * D)) - Math.PI / 4));
/** Halkaların gerçek (küre üzerindeki) alanı, km². */
export function alan(halkalar) {
  let t = 0;
  for (const r of halkalar) {
    let b = r[r.length - 1], sb = sinLat(b.Y);
    for (const p of r) { // kenar boyunca sin(enlem) integrali (Simpson): uzun düz çizgilerde de doğru
      const dx = p.X - b.X, dy = p.Y - b.Y, n = Math.ceil(Math.abs(dy) / 30000) || 1; let s = sb;
      for (let i = 1; i <= n; i++) { const o = i === n ? sinLat(p.Y) : sinLat(b.Y + dy * i / n); t += dx / n * (dy ? s + 4 * sinLat(b.Y + dy * (i - .5) / n) + o : 6 * s) / 6; s = o; }
      b = p; sb = s;
    }
  }
  return Math.abs(t) * D / K * 6371.0088 ** 2;
}
export function kutu(halkalar) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of halkalar) for (const p of r) { if (p.X < x0) x0 = p.X; if (p.X > x1) x1 = p.X; if (p.Y < y0) y0 = p.Y; if (p.Y > y1) y1 = p.Y; }
  return { x0, y0, x1, y1 };
}
export const alanKutu = b => (b.x1 - b.x0) * (b.y1 - b.y0);
export function icinde(halkalar, x, y) {
  let ic = false;
  for (const r of halkalar) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i], b = r[j];
    if ((a.Y > y) !== (b.Y > y) && x < (b.X - a.X) * (y - a.Y) / (b.Y - a.Y) + a.X) ic = !ic;
  }
  return ic;
}
const halkaAlan = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j].X * r[i].Y - r[i].X * r[j].Y; return s / 2; };
/** En büyük parçanın ağırlık merkezi: etiket ve kamera için. */
export function merkez(halkalar) {
  let en = null, m = 0;
  for (const r of halkalar) { const a = Math.abs(halkaAlan(r)); if (a > m) { m = a; en = r; } }
  if (!en) return { x: 0, y: 0, b: 0 };
  let x = 0, y = 0, s = 0; const o = en[0];
  for (let i = 0, j = en.length - 1; i < en.length; j = i++) {
    const ax = en[j].X - o.X, ay = en[j].Y - o.Y, bx = en[i].X - o.X, by = en[i].Y - o.Y, c = ax * by - bx * ay;
    s += c; x += (ax + bx) * c; y += (ay + by) * c;
  }
  const k = kutu([en]);
  return { x: o.X + x / (3 * s), y: o.Y + y / (3 * s), b: k.x1 - k.x0 };
}

