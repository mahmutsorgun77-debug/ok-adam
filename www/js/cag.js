import { sehirCevir, eskiCevir } from './yerler.js';
// Çağlar ve devletler. Satır: kod|Türkçe|English|güç|zemin rengi|simge rengi|simge|kaleler (ilki başkent).
// Tarihî sınırlar şehir bölgelerine göre yaklaşıktır; güçler ve sancaklar oyun için uydurulmuştur.
const ILK = `ROM|Roma|Rome|88|#a3182b|#ffd23f|gunes|roma napoli
KAR|Kartaca|Carthage|76|#5b2a86|#ffffff|hilal|palermo sevilla
IBE|İberler|Iberians|40|#d98a1f|#5a2a0a|serit|madrid barselona lizbon
GAL|Galyalılar|Gauls|62|#2f7d4a|#ffe9a8|gunes|lyon paris marsilya bordo bruksel luksemburg bern milano venedik
BRI|Britonlar|Britons|40|#1f5fa8|#ffffff|daire|londra york edinburg dublin
CER|Cermenler|Germanic tribes|58|#4a4a52|#ffd23f|baklava|hamburg berlin koln amsterdam kopenhag
KEL|Boiler|Boii Celts|46|#6aa03c|#17351c|daire|prag munih viyana bratislava budapeste ljubljana
ISK|İskandinavlar|Norse tribes|30|#7fb7d9|#173a56|baklava|stokholm oslo tromso kiruna reykjavik
BAL|Baltlar|Balts|24|#c9b458|#5b3417|serit|riga vilnius gdansk varsova minsk
FIN|Fin kabileleri|Finnic tribes|16|#dfe9ee|#2d6da3|baklava|helsinki oulu tallinn arhangelsk
ILL|İlliryalılar|Illyrians|36|#8c3f2b|#ffe9a8|yildiz|tiran podgorica saraybosna zagreb pristine belgrad
TRA|Trakyalılar|Thracians|38|#b3541e|#ffffff|hilal|sofya varna istanbul
DAC|Daçyalılar|Dacians|42|#39617a|#ffd23f|serit|cluj bukres kisinev lviv krakow
MAK|Makedonya|Macedon|72|#1b3f94|#ffd23f|gunes|selanik uskup atina girit
PRG|Bergama|Pergamon|44|#e8e0c8|#8a1c2b|yildiz|izmir
GLT|Galatlar|Galatians|34|#4b8f6b|#ffffff|daire|ankara
PNT|Pontus|Pontus|36|#26556b|#ffd23f|hilal|trabzon
SEL|Selevkoslar|Seleucids|84|#7b2d8b|#ffd23f|yildiz|halep konya diyarbakir bagdat musul basra tahran isfahan siraz
ATR|Atropaten|Atropatene|30|#cf5b2e|#fff3c4|gunes|tebriz baku
ERM|Ermenistan|Armenia|34|#d8862f|#7a1420|yildiz|erivan erzurum
KOL|Kolhis|Colchis|22|#eee6d2|#a3182b|daire|tiflis
PTO|Ptolemaioslar|Ptolemies|82|#e3b23c|#1b3f6b|gunes|iskenderiye kahire asvan limasol girne sam beyrut telaviv kudus amman
NAB|Nebatiler|Nabataeans|30|#c26a4a|#fff3c4|serit|tebuk cidde
ARA|Arap kabileleri|Arab tribes|28|#2c6e49|#ffffff|hilal|riyad dammam kuveyt doha dubai maskat
SAB|Saba|Sheba|36|#7a4a1d|#ffd23f|hilal|sana aden
ISI|İskitler|Scythians|50|#b88a2b|#2a1a0a|baklava|odessa kiev
SAR|Sarmatlar|Sarmatians|52|#6d2f1f|#ffd23f|daire|rostov astrahan harkiv
VOL|Volga kabileleri|Volga tribes|20|#7d8f4e|#ffffff|serit|kazan moskova petersburg yekaterinburg
SAK|Sakalar|Saka|46|#2f7f8f|#ffe9a8|gunes|almati astana aktau biskek taskent
PAR|Partlar|Parthia|56|#8f1d3f|#ffe9a8|baklava|askabat mesed hive
BAK|Baktriya|Bactria|54|#3d5a9e|#ffffff|yildiz|semerkant dusanbe herat
MAU|Maurya|Maurya|94|#e77d22|#ffffff|gunes|patna delhi ahmedabad bombay haydarabad kalkuta dakka kabil kandahar pesaver lahor karaci katmandu
TAM|Tamil krallıkları|Tamil kingdoms|42|#c22d2d|#ffd23f|serit|madras kolombo
KIR|Kirata|Kirata|16|#5c8a3a|#ffe9a8|daire|gauhati thimphu
CIA|Çianglar|Qiang|24|#b98f5a|#4a1f0a|baklava|lhasa
YUE|Yüeçiler|Yuezhi|42|#9a4f8c|#ffe9a8|daire|lanzhou urumci kasgar
QIN|Çin (Qin)|Qin|92|#1d1d24|#ffd23f|daire|xian chengdu
CHU|Çu|Chu|74|#b3202c|#ffffff|gunes|wuhan sanghay
YAN|Yan|Yan|58|#2d63a8|#ffd23f|baklava|pekin shenyang
ZHO|Cao|Zhao|60|#d1a62b|#7a1420|serit|hohhot
BYU|Yüeler|Baiyue|32|#2a8a6a|#ffe9a8|serit|guangzhou hanoi taipei kunming
HUN|Hunlar|Xiongnu|78|#3a2b1e|#5fc7e8|hilal|ulanbator hovd irkutsk
SIB|Sibirya kabileleri|Siberian tribes|14|#a9bfcc|#2a4558|baklava|novosibirsk norilsk yakutsk magadan
DON|Donghular|Donghu|40|#58708a|#ffd23f|yildiz|harbin vladivostok
GOJ|Gojoseon|Gojoseon|44|#e6d9b8|#1b3f94|daire|pyongyang
JIN|Kore Jin'i|Jin of Korea|26|#7aa5c4|#ffffff|yildiz|seul busan
YAY|Yayoi|Yayoi|30|#f0f0ea|#c22d2d|gunes|kyoto tokyo sapporo fukuoka
MON|Monlar|Mon peoples|26|#c9952e|#14533d|daire|rangun mandalay bangkok ciangmay vientiane
KHM|Khmer kabileleri|Khmer tribes|22|#3d7f9e|#ffe9a8|serit|phnompenh saygon
MAL|Malay kabileleri|Malay peoples|22|#1f8a7a|#ffd23f|gunes|cakarta medan surabaya makassar balikpapan jayapura dili manila davao kualalumpur kuching bandarseri`;
const ORTA = `SEL|Anadolu Selçukluları|Seljuks of Rum|68|#1f8fb0|#ffffff|yildiz|konya ankara erzurum
BIZ|Bizans|Byzantium|66|#7b1fa2|#ffd23f|hac|istanbul izmir trabzon atina selanik girit uskup tiran
HAC|Haçlılar|Crusaders|44|#f4f1e6|#c8a02a|hac|beyrut telaviv limasol girne
EYY|Eyyubiler|Ayyubids|82|#f2c230|#8f1420|hilal|kahire iskenderiye asvan sam halep kudus amman tebuk cidde sana aden diyarbakir
ABB|Abbasiler|Abbasids|50|#1c1c22|#ffffff|hilal|bagdat basra kuveyt
ZEN|Zengiler|Zengids|36|#b5452c|#ffe9a8|serit|musul
ILD|İldenizliler|Eldiguzids|44|#326a4a|#ffd23f|hilal|tebriz baku
GUR|Gürcistan|Georgia|56|#f6f3ec|#c3182b|hac|tiflis erivan
HAR|Harezmşahlar|Khwarazm|80|#0f6f5c|#ffd23f|hilal|hive askabat mesed tahran isfahan aktau semerkant
SLG|Salgurlular|Salghurids|28|#d77f3a|#ffffff|yildiz|siraz
GOR|Gurlular|Ghurids|74|#2f3f7f|#ffd23f|serit|herat kabil kandahar delhi lahor pesaver karaci
KHI|Kara Hitaylar|Kara Khitai|54|#2a2f38|#e05a3a|gunes|biskek almati taskent dusanbe kasgar
KIP|Kıpçaklar|Kipchaks|60|#c99a2e|#4a1f0a|baklava|astrahan rostov odessa kisinev astana
RUS|Rus knezlikleri|Rus principalities|62|#b3202c|#ffd23f|hac|kiev harkiv moskova petersburg minsk lviv arhangelsk
VBU|Volga Bulgarları|Volga Bulgars|38|#4b8f3a|#ffffff|hilal|kazan yekaterinburg
BUL|Bulgar Çarlığı|Bulgaria|48|#2f7d4a|#ffffff|hac|sofya varna bukres
SRB|Sırbistan|Serbia|34|#24427a|#ffffff|hac|belgrad pristine podgorica
MAC|Macaristan|Hungary|64|#c22d2d|#ffffff|serit|budapeste cluj bratislava zagreb saraybosna
LEH|Lehistan|Poland|46|#e8485a|#ffffff|yildiz|krakow varsova gdansk
KRO|Kutsal Roma|Holy Roman Empire|88|#f3c52c|#1a1a1a|hac|koln berlin hamburg munih viyana prag bern amsterdam bruksel luksemburg milano ljubljana
VEN|Venedik|Venice|56|#9d1a2f|#ffd23f|yildiz|venedik
PAP|Papalık|Papal States|40|#fff6d6|#d1a62b|hac|roma
SIC|Sicilya|Sicily|52|#d9601f|#ffe9a8|gunes|palermo napoli
FRA|Fransa|France|78|#1f3f9e|#ffd23f|baklava|paris lyon marsilya
ING|İngiltere|England|74|#c3182b|#ffd23f|serit|londra york bordo dublin
ISO|İskoçya|Scotland|34|#1c6ab0|#ffffff|hac|edinburg
KAS|Kastilya|Castile|56|#8a1c3c|#ffd23f|daire|madrid
ARG|Aragon|Aragon|48|#ffd23f|#c3182b|serit|barselona
POR|Portekiz|Portugal|40|#ffffff|#1f4fa0|hac|lizbon
MUV|Muvahhidler|Almohads|64|#a01c1c|#ffffff|daire|sevilla
DAN|Danimarka|Denmark|50|#d0162e|#ffffff|hac|kopenhag
NOR|Norveç|Norway|40|#a8202a|#ffd23f|baklava|oslo tromso reykjavik
ISV|İsveç|Sweden|44|#1a5fa8|#ffd23f|hac|stokholm kiruna helsinki oulu
BLT|Baltık kabileleri|Baltic tribes|28|#9c8b4a|#3a2210|serit|vilnius riga tallinn
ARB|Arap emirlikleri|Arab emirates|26|#25704a|#ffffff|hilal|riyad dammam doha dubai
UMM|Umman|Oman|30|#f0eee6|#b3202c|hilal|maskat
MOG|Moğollar|Mongols|92|#2668a8|#ffd23f|gunes|ulanbator hovd irkutsk
SIB|Sibirya kabileleri|Siberian tribes|14|#a9bfcc|#2a4558|baklava|novosibirsk norilsk yakutsk magadan
XIA|Batı Şia|Western Xia|50|#e9d8a6|#7a3b10|daire|lanzhou
UYG|Uygurlar|Uyghurs|36|#5fa8c8|#ffffff|hilal|urumci
JIN|Cürcenler (Jin)|Jin|82|#d39b1f|#7a1420|gunes|pekin xian hohhot shenyang harbin vladivostok
SON|Song|Song|86|#b51f2e|#ffe9a8|daire|sanghay wuhan chengdu guangzhou
DAL|Dali|Dali|36|#e4e0d0|#2a7f6a|daire|kunming
TIB|Tibet|Tibet|34|#8c2f3f|#ffd23f|gunes|lhasa
GRY|Goryeo|Goryeo|52|#2f7f9e|#ffffff|daire|seul pyongyang busan
JAP|Japonya|Japan|64|#f5f5f0|#c3182b|gunes|kyoto tokyo fukuoka
AIN|Aynular|Ainu|14|#46607a|#dfe9ee|baklava|sapporo
FOR|Formosa kabileleri|Formosan tribes|14|#7a9e3f|#ffffff|serit|taipei
DAI|Dai Viet|Dai Viet|46|#e0b52b|#b3202c|yildiz|hanoi
KHM|Khmer|Khmer Empire|64|#7f3f1f|#ffe9a8|serit|phnompenh bangkok saygon vientiane
PAG|Pagan|Pagan|48|#d98f2e|#6b1a1a|daire|mandalay rangun ciangmay
SRV|Srivijaya|Srivijaya|44|#1f7f9e|#ffd23f|gunes|medan kualalumpur cakarta
KED|Kediri|Kediri|40|#a83f2f|#ffffff|gunes|surabaya makassar dili
BOR|Borneo|Borneo|24|#e6c84a|#2a2a2a|serit|bandarseri kuching balikpapan
FIL|Barangaylar|Barangays|22|#3f8fd0|#ffd23f|yildiz|manila davao
PPU|Papua kabileleri|Papuan tribes|12|#4a5f2f|#ffe9a8|baklava|jayapura
SEN|Sena|Sena|42|#2f8f5a|#ffd23f|gunes|kalkuta dakka patna
YAD|Yadava|Yadava|44|#d97a1f|#ffffff|gunes|bombay
SOL|Solanki|Solanki|42|#b8304a|#ffe9a8|yildiz|ahmedabad
KAK|Kakatiya|Kakatiya|42|#3f6f3a|#ffd23f|baklava|haydarabad
CHO|Çola|Chola|56|#c8281f|#ffd23f|serit|madras
SRI|Seylan|Ceylon|26|#8f5a1f|#ffd23f|yildiz|kolombo
NEP|Nepal|Nepal|20|#5a3f8f|#ffffff|hilal|katmandu thimphu
KAM|Kamarupa|Kamarupa|26|#6f8f2f|#ffffff|daire|gauhati`;
const YENI = `OSM|Osmanlı|Ottoman Empire|96|#c8102e|#ffffff|hilal|istanbul ankara izmir konya trabzon diyarbakir erzurum bagdat basra musul kuveyt sam halep beyrut telaviv kudus amman kahire iskenderiye asvan cidde tebuk sana aden limasol girne atina selanik uskup tiran pristine belgrad saraybosna podgorica sofya varna budapeste
KRM|Kırım Hanlığı|Crimean Khanate|48|#2fa3d0|#ffd23f|daire|odessa rostov
EFL|Eflak ve Boğdan|Wallachia and Moldavia|32|#f0c52c|#1f3f7f|hac|bukres kisinev
ERD|Erdel|Transylvania|34|#3f6f9e|#ffd23f|gunes|cluj
SAF|Safeviler|Safavids|80|#1f7f4a|#ffd23f|gunes|isfahan tahran tebriz siraz mesed herat baku erivan
GUR|Gürcü krallıkları|Georgian kingdoms|28|#f6f3ec|#c3182b|hac|tiflis
BAB|Babürlüler|Mughals|94|#2f8f4f|#ffe9a8|gunes|delhi lahor pesaver kabil kandahar ahmedabad patna kalkuta dakka karaci
DEK|Dekkan sultanlıkları|Deccan sultanates|56|#e0a92b|#14533d|hilal|haydarabad bombay
VIJ|Vijayanagar|Vijayanagara|44|#d9601f|#ffffff|gunes|madras
SRI|Kandi|Kandy|24|#8f2f1f|#ffd23f|yildiz|kolombo
NEP|Nepal|Nepal|20|#5a3f8f|#ffffff|hilal|katmandu
AHO|Ahom|Ahom|28|#7f8f2f|#ffffff|daire|gauhati
MIN|Ming|Ming|92|#c9281f|#ffd23f|gunes|pekin sanghay guangzhou xian chengdu wuhan kunming lanzhou
MAN|Mançular|Manchus|60|#e8b52b|#1f3f9e|baklava|shenyang harbin vladivostok
MOG|Moğol hanlıkları|Mongol khanates|46|#2668a8|#ffd23f|gunes|hohhot ulanbator
OYR|Oyratlar|Oirats|42|#7f4f2f|#ffe9a8|baklava|urumci hovd
YAR|Yarkent|Yarkent|28|#3f9e8f|#ffffff|hilal|kasgar
TIB|Tibet|Tibet|30|#8c2f3f|#ffd23f|gunes|lhasa thimphu
JOS|Joseon|Joseon|54|#e8e4d8|#2a5fa0|daire|seul pyongyang busan
JAP|Japonya|Japan|78|#f5f5f0|#c3182b|gunes|tokyo kyoto fukuoka
AIN|Aynular|Ainu|14|#46607a|#dfe9ee|baklava|sapporo
FOR|Formosa kabileleri|Formosan tribes|14|#7a9e3f|#ffffff|serit|taipei
KAZ|Kazak Hanlığı|Kazakh Khanate|46|#38a0b8|#ffd23f|gunes|almati astana biskek taskent
BUH|Buhara Hanlığı|Khanate of Bukhara|52|#5f9e3f|#ffffff|hilal|semerkant dusanbe
HIV|Hive Hanlığı|Khanate of Khiva|34|#b8862b|#ffffff|hilal|hive askabat aktau
RUS|Rus Çarlığı|Tsardom of Russia|82|#1f3f8f|#ffd23f|hac|moskova petersburg kazan astrahan arhangelsk yekaterinburg novosibirsk
SIB|Sibirya kabileleri|Siberian tribes|14|#a9bfcc|#2a4558|baklava|yakutsk norilsk irkutsk magadan
LEH|Lehistan-Litvanya|Poland-Lithuania|78|#d8283c|#ffffff|serit|varsova krakow gdansk vilnius riga minsk kiev lviv harkiv
ISV|İsveç|Sweden|64|#1a5fa8|#ffd23f|hac|stokholm kiruna helsinki oulu tallinn
DAN|Danimarka-Norveç|Denmark-Norway|54|#d0162e|#ffffff|hac|kopenhag oslo tromso reykjavik
ING|İngiltere|England|74|#ffffff|#c3182b|hac|londra york dublin
ISO|İskoçya|Scotland|36|#1c6ab0|#ffffff|hac|edinburg
FRA|Fransa|France|84|#1f3f9e|#ffd23f|baklava|paris lyon marsilya bordo
ISP|İspanya|Spain|92|#ffd23f|#b3202c|hac|madrid barselona sevilla lizbon milano napoli palermo bruksel luksemburg manila
HOL|Hollanda|Dutch Republic|62|#f07f1f|#ffffff|serit|amsterdam
KRO|Kutsal Roma|Holy Roman Empire|74|#f3c52c|#1a1a1a|hac|prag berlin hamburg munih koln
HAB|Avusturya|Austria|70|#a01c2c|#ffffff|serit|viyana bratislava zagreb ljubljana
ISC|İsviçre|Swiss|38|#d8202f|#ffffff|hac|bern
VEN|Venedik|Venice|54|#9d1a2f|#ffd23f|yildiz|venedik girit
PAP|Papalık|Papal States|38|#fff6d6|#d1a62b|hac|roma
ARB|Arap emirlikleri|Arab emirates|24|#25704a|#ffffff|hilal|riyad dammam doha dubai
UMM|Umman|Oman|32|#f0eee6|#b3202c|hilal|maskat
TOU|Toungoo|Toungoo Burma|58|#d98f2e|#6b1a1a|daire|rangun mandalay ciangmay
AYU|Ayutthaya|Ayutthaya|54|#b3282f|#ffe9a8|daire|bangkok
LAN|Lan Xang|Lan Xang|26|#c03040|#ffffff|gunes|vientiane
KAM|Kamboçya|Cambodia|26|#2f4f9e|#ffd23f|serit|phnompenh saygon
DAI|Dai Viet|Dai Viet|46|#e0b52b|#b3202c|yildiz|hanoi
ACE|Açe|Aceh|46|#a81c2c|#ffffff|hilal|medan
JOH|Johor|Johor|34|#1f2f5f|#ffffff|hilal|kualalumpur
MAT|Mataram|Mataram|44|#8f2f1f|#ffe9a8|hilal|surabaya
BAN|Banten|Banten|34|#e0c23a|#2f2f2f|hilal|cakarta
BRU|Brunei|Brunei|32|#f2cf3a|#1a1a1a|serit|bandarseri kuching balikpapan
GOW|Gowa|Gowa|32|#2f8f8f|#ffffff|yildiz|makassar dili
MAG|Maguindanao|Maguindanao|22|#3f7f3a|#ffd23f|hilal|davao
PPU|Papua kabileleri|Papuan tribes|12|#4a5f2f|#ffe9a8|baklava|jayapura`;
const BUGUN = { GB: 80, IE: 24, IS: 14, FR: 80, ES: 64, PT: 36, BE: 34, LU: 14, NL: 46, DE: 70, CH: 42, AT: 32, IT: 74, DK: 38, NO: 48, SE: 56, FI: 46, EE: 20, LV: 20, LT: 24, PL: 62, CZ: 40, SK: 28, HU: 35, RO: 42, BG: 34, MD: 16, RS: 34, XK: 14, BA: 20, HR: 30, SI: 22, ME: 14, MK: 18, AL: 20, GR: 55, CY: 18, XN: 14,
  UA: 66, BY: 36, RU: 98, TR: 78, GE: 22, AM: 24, AZ: 38, SY: 30, LB: 20, IL: 70, PS: 16, JO: 30, IQ: 42, IR: 68, SA: 60, YE: 26, OM: 28, AE: 45, QA: 30, KW: 27, EG: 63, KZ: 40, UZ: 36, TM: 26, KG: 18, TJ: 18, AF: 28, PK: 72, IN: 90, NP: 20, BT: 12, BD: 42, LK: 28, MM: 45, TH: 56, LA: 18, KH: 24, VN: 60, MY: 42, BN: 14, ID: 68, TL: 10, PH: 42, CN: 97, TW: 60, MN: 20, KP: 62, KR: 82, JP: 78 };
/** Şehirlerin çağlardaki adları; olmayanlar bugünkü adıyla geçer. */
const ADLAR = {
  ilk: { istanbul: 'Byzantion', londra: 'Trinovantum', paris: 'Lutetia', lyon: 'Lugdunum', marsilya: 'Massalia', sevilla: 'Hispalis', lizbon: 'Olissipo', palermo: 'Panormos', napoli: 'Neapolis', milano: 'Mediolanum', izmir: 'Pergamon', ankara: 'Ankyra', konya: 'Ikonion', trabzon: 'Trapezus', diyarbakir: 'Amida', bagdat: 'Seleukeia', halep: 'Antiokheia', sam: 'Damaskos', beyrut: 'Berytos', telaviv: 'Yafa', kudus: 'Kudüs', amman: 'Philadelphia', kahire: 'Memphis', asvan: 'Syene', tebuk: 'Petra', selanik: 'Pella', girit: 'Knossos', askabat: 'Nisa', semerkant: 'Marakanda', patna: 'Pataliputra', xian: 'Xianyang', pesaver: 'Taksila', siraz: 'Persepolis', tahran: 'Rhagai', isfahan: 'Aspadana', sana: 'Marib', sanghay: 'Wu', pekin: 'Ji', hohhot: 'Yunzhong', guangzhou: 'Panyu', hanoi: 'Âu Lạc' },
  orta: { istanbul: 'Konstantinopolis', telaviv: 'Yafa', kudus: 'Kudüs', hive: 'Gürgenç', askabat: 'Merv', sanghay: 'Linan', pekin: 'Zhongdu', phnompenh: 'Angkor', petersburg: 'Novgorod', ulanbator: 'Karakurum', tahran: 'Rey', seul: 'Kaesong', mandalay: 'Pagan', bangkok: 'Lavo', bombay: 'Devagiri', haydarabad: 'Warangal', madras: 'Tancavur', diyarbakir: 'Âmid', astrahan: 'Saksın', kasgar: 'Kaşgar', biskek: 'Balasagun', shenyang: 'Dongjing' },
  yeni: { istanbul: 'Konstantiniyye', telaviv: 'Yafa', kudus: 'Kudüs', petersburg: 'Novgorod', tokyo: 'Edo', bangkok: 'Ayutthaya', astrahan: 'Astrahan', askabat: 'Merv', semerkant: 'Buhara', odessa: 'Bahçesaray', novosibirsk: 'Sibir', lahor: 'Lahor', haydarabad: 'Golkonda', ulanbator: 'Urga', budapeste: 'Budin', rangun: 'Pegu', seul: 'Hanyang' },
};
export const CAGLAR = [{ k: 'ilk', satir: ILK }, { k: 'orta', satir: ORTA }, { k: 'yeni', satir: YENI }, { k: 'bugun' }];
export function kaleAdi(kale, cag, dil) { const e = ADLAR[cag]?.[kale.id]; if (dil === 'tr') return e ?? kale.ad; return e ? eskiCevir(e, dil) ?? e : sehirCevir(kale.id, dil) ?? kale.en; }
const SIMGE = {
  hilal: r => `<circle cx="300" cy="240" r="120" fill="${r}"/><circle cx="342" cy="240" r="98" fill="ZEMIN"/>`, hac: r => `<path fill="${r}" d="M270 0h100v190h270v100H370v190H270V290H0V190h270z"/>`,
  yildiz: r => `<path fill="${r}" d="M320 90l35 108h113l-91 66 35 108-92-67-92 67 35-108-91-66h113z"/>`, gunes: r => `<circle cx="320" cy="240" r="72" fill="${r}"/><path stroke="${r}" stroke-width="24" d="M320 60v80M320 340v80M140 240h80M420 240h80M193 113l56 56M391 311l56 56M447 113l-56 56M249 311l-56 56"/>`,
  daire: r => `<circle cx="320" cy="240" r="120" fill="none" stroke="${r}" stroke-width="42"/><circle cx="320" cy="240" r="40" fill="${r}"/>`, serit: r => `<path fill="${r}" d="M0 96h640v72H0zM0 312h640v72H0z"/>`, baklava: r => `<path fill="${r}" d="M320 70l130 170-130 170-130-170z"/><path fill="ZEMIN" d="M320 160l62 80-62 80-62-80z"/>`,
};
/** Çağın devletleri: { k, ad, en, guc, bayrak (svg ya da null), kale: [id] }. */
export function devletler(cag, bolgeler, ulkeAdlari) {
  const c = CAGLAR.find(x => x.k === cag);
  if (c.satir) return c.satir.split('\n').map(s => { const [k, ad, en, guc, zemin, renk, simge, kale] = s.split('|'); return { k: cag + '-' + k, ad, en, guc: +guc, bayrak: `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"><path fill="${zemin}" d="M0 0h640v480H0z"/>${SIMGE[simge](renk).replaceAll('ZEMIN', zemin)}</svg>`, kale: kale.split(' ') }; });
  const m = new Map(); for (const b of bolgeler) m.has(b.cc) ? m.get(b.cc).push(b.id) : m.set(b.cc, [b.id]);
  const l = [...m].map(([k, kale]) => ({ k, ad: ulkeAdlari[k][0], en: ulkeAdlari[k][1], guc: BUGUN[k], bayrak: null, kale })); const it = l.find(d => d.k === 'IT'); it.kale.sort((a, b) => (b === 'roma') - (a === 'roma')); return l;
}
