// Sıralamada ve odalarda herkese görünen takma adlardaki küfür ve hakaretleri gizler.
/** Başka kelimenin içinde geçmeyecek kadar belirgin olanlar: nerede geçerse geçsin yakalanır. */
const ICINDE = ['fuck', 'nigger', 'nigga', 'faggot', 'motherf', 'bitch', 'whore', 'asshole', 'penis', 'vagina', 'porno', 'hitler', 'orospu', 'siktir', 'sikeyim', 'sikerim', 'aminakoy', 'aminako', 'amcik', 'yarrak', 'pezevenk', 'gotveren', 'kahpe', 'hurensohn', 'fotze', 'wichser', 'arschloch', 'schlampe', 'пизд', 'хуй', 'хуйн', 'ебат', 'ебан', 'бляд', 'пидор', 'гандон', '操你', '傻逼', '草泥马', '鸡巴', '妈逼'];
/** Yalnızca tek başına bir kelimeyse yakalanır (Nazik, Dickens gibi adlar geçsin). */
const KELIME = new Set(['sik', 'sikik', 'amk', 'aq', 'piç', 'ibne', 'gavat', 'nazi', 'isis', 'cunt', 'dick', 'cock', 'shit', 'slut', 'rape', 'porn', 'fick', 'сука', 'хер']);
const HARF = { ı: 'i', ş: 's', ç: 'c', ğ: 'g', ö: 'o', ü: 'u', 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
const yalin = s => [...s].map(h => HARF[h] ?? h).join('');
export function kotuAd(ad) {
  const k = ad.normalize('NFKC').toLocaleLowerCase('tr').replace(/\u0307/g, ''), hepsi = yalin(k).replace(/[^\p{L}]/gu, ''), sade = hepsi.replace(/(.)\1+/gu, '$1');
  return ICINDE.some(x => hepsi.includes(x) || sade.includes(x.replace(/(.)\1+/gu, '$1'))) || k.split(/[^\p{L}\p{N}@$!]+/u).some(x => KELIME.has(x) || KELIME.has(yalin(x)) && !/^pic$/.test(x));
}
