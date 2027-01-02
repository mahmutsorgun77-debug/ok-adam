// Oyuncunun kalıcı profili: şan ve rütbe, günlük ödül ve görevler, başarımlar, görünümler.
// Yeni oyun başlatmak bunu silmez; para ve kaleler ayrı kayıttadır (ana.js).
const ANAHTAR = 'toprak-ok-savasi-profil';

/** Rütbelerin başladığı şan; adları dil.js > rutbe. */
export const RUTBE = [0, 100, 300, 700, 1400, 2500, 4200, 7000, 11000, 17000, 26000];
export const rutbeNo = san => RUTBE.findLastIndex(e => san >= e);
export const kaleSani = (guc, son) => 10 + Math.round(guc / 2) + (son ? 40 : 0);
export const savunmaSani = guc => 10 + Math.round(guc / 3);

/** Günlük ödül: art arda gelinen her gün büyür, yedi günde bir baştan başlar. */
export const GUNLUK = [40, 60, 80, 100, 120, 150, 250];
/** Her gün her sıradan bir görev çıkar. s: sayaç, h: hedef. */
export const GOREV = [
  [{ s: 'savas', h: 3 }, { s: 'asker', h: 20 }, { s: 'okAl', h: 1 }],
  [{ s: 'vurulan', h: 60 }, { s: 'kafa', h: 15 }, { s: 'vurulan', h: 100 }, { s: 'kafa', h: 30 }],
  [{ s: 'kale', h: 2 }, { s: 'kale', h: 3 }, { s: 'savun', h: 1 }],
];
export const GOREV_PARA = [30, 50, 80], GOREV_SAN = [10, 20, 30], HEPSI = { para: 100, san: 40 };
export const BASARIM = [
  { s: 'kale', h: 1, para: 50, san: 20 }, { s: 'kale', h: 10, para: 150, san: 80 }, { s: 'kale', h: 50, para: 500, san: 300 }, { s: 'kale', h: 200, para: 1500, san: 1000 },
  { s: 'kafa', h: 50, para: 100, san: 60 }, { s: 'kafa', h: 1000, para: 800, san: 500 }, { s: 'vurulan', h: 500, para: 200, san: 100 }, { s: 'vurulan', h: 5000, para: 1000, san: 600 },
  { s: 'savun', h: 5, para: 200, san: 100 }, { s: 'savun', h: 30, para: 800, san: 500 }, { s: 'devlet', h: 1, para: 150, san: 80 }, { s: 'devlet', h: 10, para: 1000, san: 700 },
  { s: 'seri', h: 7, para: 300, san: 150 }, { s: 'gorev', h: 30, para: 500, san: 300 }, { s: 'oda', h: 1, para: 200, san: 100 }, { s: 'dunya', h: 1, para: 5000, san: 5000 },
];
/** Reklam karşılığı küçük ödüller, günde kaç kez. */
export const REKLAM_ODUL = { ok: { adet: 15, hak: 5 }, para: { adet: 40, hak: 5 }, enerji: { adet: 3, hak: 10 } };

/** Yalnızca görünüştür, güç vermez. Oyun parasıyla bir kez alınır, hep kalır. rutbe: gereken rütbe. */
export const GORUNUM = {
  ok: [{ k: 'klasik', f: 0 }, { k: 'al', f: 150, tuy: '#e3142b' }, { k: 'turkuaz', f: 250, tuy: '#16b9c8', govde: '#134a5c' }, { k: 'gece', f: 400, tuy: '#8b5be0', govde: '#1c1530', uc: '#3a2c5c' }, { k: 'altin', f: 1000, tuy: '#ffd23f', govde: '#b87a08', uc: '#ffd23f' }],
  iz: [{ k: 'yok', f: 0 }, { k: 'ruzgar', f: 200 }, { k: 'ates', f: 700 }, { k: 'yildiz', f: 1200 }],
  yay: [{ k: 'ahsap', f: 0, renk: '#8a4b1c' }, { k: 'kara', f: 200, renk: '#2b3946' }, { k: 'kemik', f: 400, renk: '#f1e4c3' }, { k: 'altin', f: 1200, renk: '#f2b41c' }],
  bant: [{ k: 'al', f: 0, renk: '#e3142b' }, { k: 'yesil', f: 100, renk: '#2ea65a' }, { k: 'mor', f: 100, renk: '#8b5be0' }, { k: 'beyaz', f: 100, renk: '#ffffff' }, { k: 'altin', f: 600, renk: '#ffd23f' }],
  baslik: [{ k: 'yok', f: 0 }, { k: 'bork', f: 500 }, { k: 'migfer', f: 800 }, { k: 'tac', f: 2500, rutbe: 7 }],
};
const ILK = Object.fromEntries(Object.entries(GORUNUM).map(([t, l]) => [t, l[0].k]));

const gun = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dun = () => { const d = new Date(); d.setDate(d.getDate() - 1); return gun(d); };
const nesne = x => x && typeof x === 'object' ? x : {};
let bellek = null; // depolama kapalıysa oturum boyunca burada kalır
/** Güncel profil; gün değiştiyse görevler ve reklam hakları yenilenir. */
export function profil() {
  let k = bellek; try { k = JSON.parse(localStorage.getItem(ANAHTAR)) ?? bellek; } catch {} k = nesne(k);
  const p = { san: +k.san || 0, ad: typeof k.ad === 'string' ? k.ad : '', kimlik: k.kimlik ?? null, toplam: nesne(k.toplam), basari: Array.isArray(k.basari) ? k.basari : [], sahip: nesne(k.sahip), secili: { ...ILK, ...nesne(k.secili) }, odulGun: k.odulGun ?? null, seri: +k.seri || 0, gun: nesne(k.gun), yeni: !k.gun };
  if (p.gun.t !== gun()) p.gun = { t: gun(), s: {}, alinan: [], reklam: {} }; return p;
}
function yaz(p) { bellek = p; try { localStorage.setItem(ANAHTAR, JSON.stringify({ ...p, yeni: undefined })); } catch {} return p; }
const degistir = f => { const p = profil(), s = f(p); yaz(p); return s; };

/** Eski kayıttaki zaferleri bir kereliğine şana çevirir. */
export const eskiZafer = n => { const p = profil(); if (p.yeni) degistir(p => { p.san = n * 25; if (n) p.toplam.kale = n; }); };
/** Olay sayar; bununla tamamlanan görev ve başarım varsa doğru döner. */
export const olay = (s, n = 1) => n > 0 && degistir(p => { const once = hazirSayisi(p); p.gun.s[s] = (p.gun.s[s] || 0) + n; p.toplam[s] = (p.toplam[s] || 0) + n; return hazirSayisi(p) > once; });
/** Şan ekler; rütbe atlandıysa yeni rütbenin sırası, yoksa 0. */
export const sanEkle = n => degistir(p => { const e = rutbeNo(p.san); p.san += n; const y = rutbeNo(p.san); return y > e ? y : 0; });

/* ---- Görevler ---- */
export function gorevler(p = profil()) {
  const [y, a, g] = p.gun.t.split('-').map(Number), no = Math.round(Date.UTC(y, a - 1, g) / 864e5);
  const l = GOREV.map((sira, i) => { const x = sira[(no + i) % sira.length], n = Math.min(x.h, p.gun.s[x.s] || 0); return { ...x, n, i, para: GOREV_PARA[i], san: GOREV_SAN[i], hazir: n >= x.h, alindi: p.gun.alinan.includes(i) }; }), n = l.filter(x => x.hazir).length;
  return [...l, { s: 'hepsi', h: 3, n, i: 3, ...HEPSI, hazir: n === 3, alindi: p.gun.alinan.includes(3) }];
}
export const basarimlar = (p = profil()) => BASARIM.map((b, i) => { const n = Math.min(b.h, p.toplam[b.s] || 0); return { ...b, i, n, hazir: n >= b.h, alindi: p.basari.includes(i) }; });
/** Bugün alınabilecek günlük ödül: kaçıncı gün (0-6) ve alındı mı. */
export function gunluk(p = profil()) { const alindi = p.odulGun === p.gun.t, seri = alindi ? p.seri : p.odulGun === dun() ? p.seri + 1 : 1; return { alindi, seri, gun: (seri - 1) % 7, para: GUNLUK[(seri - 1) % 7] }; }
export const hazirSayisi = (p = profil()) => !gunluk(p).alindi + [...gorevler(p), ...basarimlar(p)].filter(x => x.hazir && !x.alindi).length;
/** Ödülü bir kez verir: { para, san } ya da null. tur: gunluk, gorev, basarim. */
export const odulAl = (tur, i) => degistir(p => {
  if (tur === 'gunluk') { const g = gunluk(p); if (g.alindi) return null; p.odulGun = p.gun.t; p.seri = g.seri; p.toplam.seri = Math.max(p.toplam.seri || 0, g.seri); return { para: g.para, san: 0 }; }
  const x = (tur === 'gorev' ? gorevler(p) : basarimlar(p))[i]; if (!x?.hazir || x.alindi) return null;
  if (tur === 'gorev') { p.gun.alinan.push(i); if (i < 3) p.toplam.gorev = (p.toplam.gorev || 0) + 1; } else p.basari.push(i); return { para: x.para, san: x.san };
});

/* ---- Reklam hakkı ---- */
export const reklamHakki = (tur, p = profil()) => REKLAM_ODUL[tur].hak - (p.gun.reklam?.[tur] || 0);
export const reklamSay = tur => degistir(p => { (p.gun.reklam ??= {})[tur] = (p.gun.reklam[tur] || 0) + 1; });

/* ---- Görünüm ---- */
export const sahipMi = (tur, k, p = profil()) => k === ILK[tur] || !!p.sahip[tur]?.includes(k);
export const gorunumVer = (tur, k) => degistir(p => { (p.sahip[tur] ??= []).push(k); p.secili[tur] = k; });
export const gorunumSec = (tur, k) => degistir(p => { if (sahipMi(tur, k, p)) p.secili[tur] = k; });
/** Çizimin kullandığı renkler; ek ile denenen parça üstüne yazılır. */
export function gorunum(ek = {}) { const s = { ...profil().secili, ...ek }, b = t => GORUNUM[t].find(x => x.k === s[t]) ?? GORUNUM[t][0]; return { ok: b('ok'), iz: b('iz').k, yay: b('yay').renk, bant: b('bant').renk, baslik: b('baslik').k }; }

/* ---- Genel sıra kimliği ---- */
/** Rastgele gizli kimlik; oyuncu sıraya katılınca oluşur, başkalarına gösterilmez. */
export const siraAdi = ad => degistir(p => { p.ad = ad; p.kimlik ??= [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); });
/** Sıralama kaydı silinince ad ve kimlik telefondan da silinir; şan ve rütbe kalır. */
export const siraBirak = () => degistir(p => { p.ad = ''; p.kimlik = null; });
