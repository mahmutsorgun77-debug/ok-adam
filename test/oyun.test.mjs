import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
globalThis.ClipperLib = createRequire(import.meta.url)('clipper-lib');
const { Dunya } = await import('../www/js/dunya.js');
const { CAGLAR, kaleAdi, devletler } = await import('../www/js/cag.js');
const { sehirCevir, eskiCevir, devletCevir } = await import('../www/js/yerler.js');
const K = await import('../www/js/kurallar.js');
const { Savas } = await import('../www/js/savas-motor.js');
const { oynat, BECERI } = await import('../www/js/tahmin.js');
const { METIN } = await import('../www/js/dil.js');
const veri = JSON.parse(fs.readFileSync(new URL('../www/data/kaleler.json', import.meta.url))), bayrak = new Map(JSON.parse(fs.readFileSync(new URL('../www/data/bayraklar.json', import.meta.url))));
const dunya = (cag = 'bugun', ben) => { const d = new Dunya(veri, cag); if (ben) d.ben = d.ulke.get(ben); return d; }, rasgele = s => () => (s = (s * 16807) % 2147483647) / 2147483647, g = n => ({ benGuc: n, benCan: n, askerGuc: n, askerCan: n });
const oran = (ayar, beceri, n = 16) => { let k = 0; for (let i = 1; i <= n; i++) k += oynat(ayar, BECERI[beceri], rasgele(i * 7919)).durum === 'kazandi'; return k / n; };
const ayar = (p, duzey = 0, asker = 0) => ({ zorluk: p.z, dalga: p.dalga, komutan: p.komutan, son: p.son, okSayisi: p.hak, gelisim: g(duzey), asker });

test('her çağda her kalenin bir sahibi, her devletin adı, gücü ve bayrağı var', () => { for (const { k } of CAGLAR) { const d = dunya(k); assert.equal(d.kale.size, 187); for (const x of d.kale.values()) assert.ok(x.sahip && x.asker > 5 && kaleAdi(x, k, 'tr') && kaleAdi(x, k, 'en'), k + x.id); for (const u of d.ulke.values()) assert.ok(u.ad && u.en && u.guc > 0 && u.kaleler.size && (u.bayrak || bayrak.has(u.k)), k + u.k); } });
test('haritada her kaleye ulaşılabilir', () => { const d = dunya(), gor = new Set(), l = [d.kale.get('ankara')]; while (l.length) { const k = l.pop(); if (gor.has(k)) continue; gor.add(k); for (const n of k.komsu) l.push(n.k); } assert.equal(gor.size, d.kale.size); });
test('kale kalenin bölgesinde ve ona dokununca bulunur', () => { const d = dunya(); for (const k of d.kale.values()) assert.equal(d.bul(k.x, k.y)?.id, k.id); });
test('değerli ve güçlü kalede daha çok asker, daha çok güç', () => { const d = dunya('bugun', 'BG'), p = i => d.plan(d.kale.get(i)); assert.ok(p('moskova').asker > p('uskup').asker * 2); assert.ok(p('moskova').guc > p('varna').guc); assert.ok(p('istanbul').odul > p('uskup').odul); });
test('ülkenin yarısı, tamamının yaklaşık yarısı kadar asker', () => { const d = dunya(), l = [...d.ulke.get('TR').kaleler], t = l.reduce((a, k) => a + k.asker, 0), y = l.slice(0, 4).reduce((a, k) => a + k.asker, 0); assert.ok(y / t > .4 && y / t < .72, String(y / t)); });
test('ülke bitince okçu gelir: Rusya 5, Bulgaristan 1', () => { assert.equal(K.askerSayisi(dunya().ulke.get('RU').ilkSayi), 5); assert.equal(K.askerSayisi(dunya().ulke.get('BG').ilkSayi), 1); });
test('fetih: kale, toprak ve gelir el değiştirir; kayıt geri yüklenir', () => {
  const d = dunya('yeni', 'yeni-OSM'), k = d.kale.get('viyana'), u = d.ben, a = u.alan, gel = u.gelir; assert.ok(d.ulasir(k)); d.aktar(k, u, 0); assert.ok(u.alan > a && u.gelir === gel + K.kaleGeliri(k.para, 0) && u.r.length);
  const e = dunya('yeni'); e.yukle(JSON.parse(JSON.stringify(d.kaydet()))); assert.equal(e.kale.get('viyana').sahip.k, 'yeni-OSM');
});
test('kaybedince komşu bir kale gider, son kale gitmez', () => { const d = dunya('bugun', 'BG'), h = d.kale.get('selanik'); assert.equal(d.kaybedilecek(h).id, 'varna'); d.aktar(d.kale.get('varna'), d.ulke.get('RO'), 9); assert.equal(d.kaybedilecek(h), null); });
test('garnizon zamanla büyür, saldırıdan sonra azalır, güçlü devlette daha hızlı büyür', () => {
  const d = dunya('bugun', 'BG'), m = d.kale.get('moskova'), a = d.kale.get('tiran'), m0 = m.asker, a0 = a.asker; d.savasSec = d.kusatmaSec = d.isyanSec = () => null; for (let i = 0; i < 20; i++) d.tik(); assert.ok(m.asker > m0 && m.asker / m0 > a.asker / a0); const b = m.asker; d.eksilt(m, 12); assert.ok(m.asker < b - 11); for (let i = 0; i < 3000; i++) d.tik(); assert.ok(m.asker <= K.tavanAsker(5, 98, true) + .01);
});
test('devletler birbirinin kalesini alır, oyuncununkine ancak kuşatmayla dokunur, dünya hemen tek elde toplanmaz', () => { for (const { k } of CAGLAR) { const d = dunya(k), ben = [...d.ulke.values()][3], n = d.ulke.size, r = rasgele(77); d.ben = ben; d.kusatmaSec = d.isyanSec = () => null; const kac = ben.kaleler.size; let aldi = 0; for (let i = 0; i < 6 * 60 * 3; i++) aldi += d.tik(r).filter(o => o.ad === 'aldi').length; const kalan = [...d.ulke.values()].filter(u => u.kaleler.size); const en = Math.max(...kalan.map(u => u.kaleler.size)); console.log(k, '3 saat:', aldi, 'fetih,', n, '->', kalan.length, 'devlet, en büyüğü', en, 'kale'); assert.ok(aldi > 20); assert.equal(ben.kaleler.size, kac); assert.ok(kalan.length > n * .3 && en < 90); } });
test('bölümler gittikçe kalabalık ve zor, gösterilen asker gelenle aynı', () => { for (const n of [8, 20, 27, 40, 54, 55, 90, 121]) { const l = K.dalgalar(n); assert.equal(l.reduce((a, b) => a + b), n); for (let i = 1; i < l.length; i++) assert.ok(l[i] > l[i - 1]); } const s = new Savas({ zorluk: 5, dalga: [15, 20], rnd: rasgele(9) }); assert.equal(s.adet, 15); s.b = 1; s.bolumBasla(); assert.equal(s.adet, 20); assert.ok(s.z > 6); });
test('atış yapmayan kaybeder', () => { const s = new Savas({ zorluk: 3, rnd: rasgele(5) }); for (let i = 0; i < 60 * 300 && s.durum !== 'kaybetti'; i++) s.adim(1 / 60); assert.equal(s.durum, 'kaybetti'); });
test('düşman yürürken ok atar', () => { const s = new Savas({ zorluk: 1, dalga: [3], rnd: rasgele(4) }); let n = 0; for (let i = 0; i < 60 * 9; i++) { s.adim(1 / 60); if (s.dusman.every(d => d.yurur)) n += s.olay.filter(o => o.ad === 'at' && !o.dost).length; s.olay.length = 0; } assert.ok(n > 0); });
test('ok sayısı sınırlıdır ve atıldıkça azalır', () => { const s = new Savas({ zorluk: 2, okSayisi: 2, rnd: rasgele(3) }); let n = 0; for (let i = 0; i < 200; i++) { s.adim(1 / 60); n += s.at(.3, 1); } assert.equal(n, 2); assert.equal(s.kalanOk, 0); assert.ok(s.olay.some(o => o.ad === 'okBitti')); });
test('zorluk dengesi', () => {
  const p = (para, guc, bas, son, okcu = 0) => { const z = K.zorluk(para, guc, bas), asker = Math.round(K.tabanAsker(para, guc, bas)), dalga = K.dalgalar(asker), komutan = bas || para >= 3; return { z, dalga, komutan, son, hak: K.okHakki(z, dalga, para, komutan, son, okcu) }; };
  const tablo = [['ilk savaş, zayıf kale, orta oyuncu', oran(ayar(p(1, 18, false, false)), 'orta'), .7, 1], ['orta kale, düzey 2, orta oyuncu', oran(ayar(p(2, 40, false, false), 2, 1), 'orta'), .6, 1], ['dev başkent, geliştirmesiz', oran(ayar(p(5, 96, true, false)), 'usta'), 0, 0],
    ['son kale, orta oyuncu', oran(ayar(p(2, 42, true, true, 2), 3, 2), 'orta'), 0, .3], ['son kale, hep kafadan', oran(ayar(p(2, 42, true, true, 2), 3, 2), 'usta'), .5, 1], ['son kale, hep gövdeden', oran(ayar(p(2, 42, true, true, 2), 3, 2), 'acemi'), 0, 0]];
  console.log(tablo.map(([a, o]) => `${a}: %${Math.round(o * 100)}`).join('\n')); for (const [a, o, x, y] of tablo) assert.ok(o >= x && o <= y, `${a}: ${o}`);
});
test('kuşatma: zayıf kaleye gelir, güçlü garnizon dayanır, son kale güvende', () => {
  const dene = (asker, tohum) => { const d = dunya('orta', 'orta-SEL'), r = rasgele(tohum); d.savasSec = d.isyanSec = () => null; for (const k of d.ben.kaleler) k.asker = asker; let kus = 0; for (let i = 0; i < 360; i++) for (const o of d.tik(r)) if (o.ad === 'saldiri') { assert.equal(o.kimden, d.ben); assert.ok(i >= K.ILK_KUSATMA - 1); kus++; } return [kus, d.ben.kaleler.size]; };
  const [a, n] = dene(10, 5), [b, m] = dene(120, 5); console.log('1 saat, 10 askerle', a, 'kuşatma', n, 'kale kaldı; 120 askerle', b, 'kuşatma', m, 'kale kaldı'); assert.ok(a >= 2 && n === 1); assert.ok(b === 0 && m === 3);
});
test('kuşatmada oyuncu savunursa kale kalır, savaş kaydedilip yüklenir', () => { const d = dunya('orta', 'orta-SEL'), k = d.kale.get('trabzon'), h = d.kale.get('erzurum'); d.baslat([k, h], 6); const s = d.kusatma, p = d.savunma(s); assert.equal(s.d, h); assert.ok(p.asker >= 6 && p.asker < s.kuvvet && p.hak > p.asker); const e = dunya('orta', 'orta-SEL'); e.yukleSavas(d.kaydetSavas()); assert.equal(e.kusatma.d.id, 'erzurum'); d.sonlandir(s, false); assert.equal(h.sahip, d.ben); assert.equal(d.kusatma, null); });
test('asker eklemek kalenin gücünü ve gelirini artırır', () => { const d = dunya('orta', 'orta-SEL'), k = d.kale.get('konya'), g = d.benimGuc(k), p = d.ben.gelir; k.asker += 30; assert.ok(d.benimGuc(k) > g && d.ben.gelir >= p + 3); });
test('başlangıç oku ilk kolay kaleye yeter, ikinciye zor yeter; ödül bir paketten biraz fazladır', () => { let kaz = 0, kalan = 0; const z = K.zorluk(1, 18, false), n = Math.round(K.tabanAsker(1, 18, false)), dalga = K.dalgalar(n), hak = K.okHakki(z, dalga, 1, false, false), ok = K.baslangicOk(40); for (let i = 1; i <= 16; i++) { const s = oynat({ zorluk: z, dalga, okSayisi: Math.min(ok, hak) }, BECERI.orta, rasgele(i * 7919)); kaz += s.durum === 'kazandi'; kalan += ok - s.atilan; } const para = K.odul(z, n, 1) + K.BASLANGIC_PARA; console.log('ilk kale: kazanma', kaz + '/16, kalan ok', Math.round(kalan / 16), '/', ok, ', para', para); assert.ok(kaz >= 9 && kalan / 16 < 25); assert.ok(para >= K.OK_PAKET[0].fiyat && para < K.OK_PAKET[0].fiyat * 3); });
test('isyan: ara sıra çıkar, son kalede çıkmaz, kale eski sahibine döner, kaydedilir', () => {
  let n = 0; for (let j = 1; j <= 10; j++) { const d = dunya('orta', 'orta-EYY'), r = rasgele(j * 7919); d.savasSec = d.kusatmaSec = () => null; for (let i = 0; i < 360; i++) for (const o of d.tik(r)) if (o.ad === 'saldiri') { assert.ok(o.isyan && o.kimden === d.ben && i >= K.ILK_ISYAN - 1); n++; } } console.log('saatte ortalama isyan:', n / 10); assert.ok(n / 10 >= 3 && n / 10 <= 9);
  const d = dunya('orta', 'orta-SEL'), k = d.kale.get('trabzon'), biz = k.sahip; d.aktar(k, d.ben, 10); const s = d.isyan(k, 15); d.savaslar.push(s); assert.equal(s.kim, biz); assert.equal(d.kusatma, s); assert.ok(d.savunma(s).asker >= 6); d.tik(rasgele(3)); assert.ok(d.savaslar.includes(s));
  const e = dunya('orta', 'orta-SEL'); e.yukle(d.kaydet()); e.yukleSavas(d.kaydetSavas()); assert.ok(e.kusatma.isyan); d.sonlandir(s, true); assert.equal(k.sahip, biz); const f = dunya('bugun', 'AL'); assert.equal(f.isyanSec(rasgele(2)), null);
});
test('tekrar savaş ücreti en az 50, güçlü kalede ve her tekrarda artar', () => { assert.equal(K.tekrarFiyat(20, 0), 50); assert.ok(K.tekrarFiyat(80, 0) > 100); assert.equal(K.tekrarFiyat(20, 2), 150); });
test('garnizonlar yavaş büyür', () => { const d = dunya('bugun', 'BG'), k = d.kale.get('viyana'), a = k.asker, l = [Math.round(a)]; d.savasSec = d.kusatmaSec = d.isyanSec = () => null; for (const dk of [5, 5, 10, 20]) { for (let i = 0; i < dk * 6; i++) d.tik(); l.push(Math.round(k.asker)); } console.log('Viyana garnizonu 0/5/10/20/40. dakika:', l.join(' ')); assert.ok(l[1] > l[0] && l[2] > l[1]); });
test('bütün dillerde aynı metinler, aynı boşluklar ve bütün yer adları var', () => {
  const duz = (o, y = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'string' ? [[y + k, [...new Set(v.match(/\{\d\}/g) ?? [])].sort().join('')]] : duz(v, y + k + '.')).sort((a, b) => a[0] < b[0] ? -1 : 1), tr = duz(METIN.tr);
  for (const d of ['en', 'de', 'ru', 'zh']) {
    assert.deepEqual(duz(METIN[d]), tr, d);
    for (const c of CAGLAR) for (const u of devletler(c.k, veri.bolge, veri.ulke)) { if (d !== 'en') assert.ok(devletCevir(u.en, d), `${d}: ${u.en}`); for (const b of veri.bolge) assert.ok(kaleAdi(b, c.k, d) && (d === 'en' || sehirCevir(b.id, d)), `${d}: ${b.id}`); }
  }
  for (const c of CAGLAR) for (const b of veri.bolge) { const e = kaleAdi(b, c.k, 'tr'); if (e !== b.ad) for (const d of ['en', 'de', 'ru', 'zh']) assert.ok(eskiCevir(e, d), `${d}: ${e}`); }
});
test('bütün dosyalar geçerli JavaScript', async () => { const { execFileSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url'), k = fileURLToPath(new URL('../www/js/', import.meta.url)); for (const f of fs.readdirSync(k)) execFileSync(process.execPath, ['--input-type=module', '--check'], { input: fs.readFileSync(k + f) }); });
test('uygulamada reklam ve satın alma (eklentilerin taklidiyle)', async () => {
  const dinle = {}, depo = {}; let son = 'odul', gosterim = 0; const at = a => dinle[a]?.();
  globalThis.localStorage ??= { getItem: k => depo[k] ?? null, setItem: (k, v) => { depo[k] = v; } };
  const AdMob = { initialize: async () => {}, requestConsentInfo: async () => ({ canRequestAds: true }), prepareRewardVideoAd: async o => { assert.match(o.adId, /^ca-app-pub-3940256099942544\//); if (son === 'yok') throw new Error('dolmadı'); },
    addListener: (a, f) => { dinle[a] = f; return { remove: () => { delete dinle[a]; } }; }, showRewardVideoAd: async () => { gosterim++; if (son === 'odul') at('onRewardedVideoAdReward'); setTimeout(() => at('onRewardedVideoAdDismissed'), 5); } };
  globalThis.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { AdMob } };
  try {
    const m = await import('../www/js/magaza.js'); assert.equal(await m.reklamIzle(), 'izlendi'); son = 'kapat'; assert.equal(await m.reklamIzle(), 'kapandi'); assert.equal(gosterim, 2); assert.equal(Object.keys(dinle).length, 0);
    const { teslimEt } = m; let para = 0, acik = false, biten = 0; m.teslimAyarla(n => { if (!acik) return false; para += n; return true; }); const islem = { transactionId: 'A1', products: [{ id: 'coin_500' }], finish: () => { biten++; } };
    teslimEt(islem); assert.deepEqual([para, biten], [0, 0], 'oyun açılmadan alım kapatılmaz'); acik = true; m.bekleyenTeslim(); assert.deepEqual([para, biten], [500, 1]); teslimEt(islem); assert.deepEqual([para, biten], [500, 2], 'aynı alım iki kez para vermez');
  } finally { delete globalThis.Capacitor; }
});
test('uğruna savaşılan iki kaleye de savaş bitene kadar saldırılamaz', () => {
  const d = dunya('bugun', 'TR'), ilk = d.hedefler(), k = ilk.find(x => x.komsu.some(n => n.k.sahip !== x.sahip && n.k.sahip !== d.ben)), s = k.komsu.map(n => n.k).find(x => x.sahip !== k.sahip && x.sahip !== d.ben);
  d.baslat([s, k]); assert.ok(d.mesgul(k) && d.mesgul(s)); assert.ok(!d.ulasir(k)); assert.ok(!d.ulasir(s)); assert.ok(d.ulasir(ilk.find(x => x !== k && x !== s && !d.saldiriyor(x.sahip)))); d.savaslar = []; assert.ok(d.ulasir(k));
});
test('ölen okçu geri gelmez, savaşta alınan okçu boş yere geçer', () => {
  const s = new Savas({ zorluk: 2, dalga: [5, 5], asker: 3, rnd: rasgele(9) }), o = s.dost[1]; s.yarala(o, 1e9, o.x, o.y, false); assert.equal(s.dusen, 1); s.yarala(o, 1e9, o.x, o.y, false); assert.equal(s.dusen, 1); s.bolumBasla(); assert.ok(o.olu); assert.equal(s.dost.filter(d => d.adet && !d.olu).length, 2);
  s.okcuEkle(); assert.equal(s.dost.filter(d => d.adet && !d.olu).length, 3); assert.equal(s.dost.at(-1).x, o.x); const k = new Savas({ zorluk: 2, asker: 24, rnd: rasgele(9) }); for (const d of k.dost.slice(1)) k.yarala(d, 1e9, 0, 0, false); assert.equal(k.dusen, 24);
  assert.equal(K.yenilgideOlen(4, () => 0), 4); assert.equal(K.yenilgideOlen(4, () => .99), 0);
});
test('odada savaşan iki kale kilitlenir, okçu alınır ve ölür', async () => {
  const { Odalar, hazirla, AYAR } = await import('../sunucu/oda.mjs'); hazirla(veri); const d = dunya(), l = [...d.ulke.values()].filter(u => u.kaleler.size > 2); let sec;
  for (const A of l) for (const k of d.kale.values()) { if (sec || !d.ulasir(k, A)) continue; const kay = d.kaybedilecek(k, A), C = l.find(c => c !== A && c !== k.sahip && d.ulasir(k, c) && d.ulasir(kay, c)); if (C && l.includes(k.sahip)) sec = { u: [A, k.sahip, C], k, kay }; } assert.ok(sec);
  const odalar = new Odalar(), kisi = () => { const gelen = [], b = odalar.bagla({ gonder: m => gelen.push(m), kapat() {} }); return { yolla: b.mesaj, son: t => gelen.findLast(m => m.t === t) }; }, p = [kisi(), kisi(), kisi()], [a, , c] = p;
  a.yolla({ t: 'kur', ad: 'A' }); const { kod } = a.son('giris'); p[1].yolla({ t: 'katil', ad: 'B', kod }); c.yolla({ t: 'katil', ad: 'C', kod }); a.yolla({ t: 'basla' });
  for (let i = 0; i < 3; i++) { const n = p.findIndex(x => x.son('giris').id === a.son('durum').siradaki); p[n].yolla({ t: 'sec', k: sec.u[n].k }); } assert.equal(a.son('durum').asama, 'oyun');
  const oda = odalar.m.get(kod), o = oda.oyuncular.get(a.son('giris').id); o.para = 1100; o.asker = 2; a.yolla({ t: 'al', ne: 'okcu' }); assert.deepEqual([o.asker, o.para], [3, 600]);
  a.yolla({ t: 'saldir', k: sec.k.id }); const s = a.son('savas'); assert.equal(s.kay, sec.kay.id); assert.deepEqual(c.son('dunya').savas[0], [sec.kay.id, sec.k.id, 0]);
  for (const k of [sec.k, sec.kay]) { c.yolla({ t: 'saldir', k: k.id }); assert.equal(c.son('hata').m, 'kilitli'); assert.equal(c.son('savas'), undefined); }
  a.yolla({ t: 'sonuc', id: s.id, kazandi: false, vurulan: 2, atilan: 5, dusen: 1 }); const b = a.son('savasBitti'); assert.equal(b.giden, sec.kay.id); assert.ok(b.dusen >= 1 && o.asker === 3 - b.dusen); assert.equal(oda.dunya.kilit.size, 0);
  c.yolla({ t: 'saldir', k: sec.k.id }); assert.equal(c.son('savas').k, sec.k.id); AYAR.bosDk = 0; for (const x of p) x.yolla({ t: 'cik' });
});
test('sıralama kaydını yalnızca sahibi siler, silinen kayıt dosyada da kalmaz', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path'), { Sira } = await import('../sunucu/dosya-sira.mjs'); globalThis.crypto ??= (await import('node:crypto')).webcrypto;
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sira-')), dosya = path.join(d, 's.json'), s = new Sira(dosya), a = 'a1'.repeat(16), b = 'b2'.repeat(16);
  try {
    await s.sor({ kimlik: a, ad: 'Bir', san: 100 }); assert.equal((await s.sor({ kimlik: b, sil: true })).toplam, 1); await assert.rejects(s.sor({ sil: true })); await assert.rejects(s.sor({ kimlik: 'x', sil: true }));
    const y = await s.sor({ kimlik: a, ad: 'Bir', san: 500, sil: true }); assert.deepEqual([y.silindi, y.toplam, y.ben, y.ust.length], [true, 0, null, 0]); s.yaz(); assert.equal(new Sira(dosya).m.size, 0);
  } finally { clearTimeout(s.z); fs.rmSync(d, { recursive: true }); }
});
test('uygunsuz takma ad gizlenir, olağan adlar geçer', async () => {
  const { adDuzelt } = await import('../sunucu/oda.mjs');
  for (const a of ['FuCk', 'f.u.c.k', 'fuuuck', 'Orospu', '0r0spu', 'SİKTİR', 'am k'.replace(' ', ''), 'piç', 'h1tler', 'ХУЙ', '傻逼']) assert.equal(adDuzelt(a), 'Player', a);
  for (const a of ['Mahmut', 'Amina', 'Nazik', 'Işık', 'Dickens', 'Sıkı Okçu', 'Pic Nic', 'Übermut', 'Иван', '李雷', 'Bahadır 53', 'Anna', 'Essex', 'Assassin']) assert.equal(adDuzelt(a), a, a);
});
