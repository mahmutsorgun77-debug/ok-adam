// Şehir ve devlet adlarının çevirileri. Türkçe ve İngilizce bugünkü adlar kaleler.json ile cag.js içindedir.
// Şehir: kod|Deutsch|Русский|中文
const SEHIR = `londra|London|Лондон|伦敦
edinburg|Edinburgh|Эдинбург|爱丁堡
york|York|Йорк|约克
dublin|Dublin|Дублин|都柏林
reykjavik|Reykjavík|Рейкьявик|雷克雅未克
paris|Paris|Париж|巴黎
lyon|Lyon|Лион|里昂
marsilya|Marseille|Марсель|马赛
bordo|Bordeaux|Бордо|波尔多
madrid|Madrid|Мадрид|马德里
barselona|Barcelona|Барселона|巴塞罗那
sevilla|Sevilla|Севилья|塞维利亚
lizbon|Lissabon|Лиссабон|里斯本
bruksel|Brüssel|Брюссель|布鲁塞尔
luksemburg|Luxemburg|Люксембург|卢森堡
amsterdam|Amsterdam|Амстердам|阿姆斯特丹
berlin|Berlin|Берлин|柏林
munih|München|Мюнхен|慕尼黑
hamburg|Hamburg|Гамбург|汉堡
koln|Köln|Кёльн|科隆
bern|Bern|Берн|伯尔尼
viyana|Wien|Вена|维也纳
roma|Rom|Рим|罗马
milano|Mailand|Милан|米兰
venedik|Venedig|Венеция|威尼斯
napoli|Neapel|Неаполь|那不勒斯
palermo|Palermo|Палермо|巴勒莫
kopenhag|Kopenhagen|Копенгаген|哥本哈根
oslo|Oslo|Осло|奥斯陆
tromso|Tromsø|Тромсё|特罗姆瑟
stokholm|Stockholm|Стокгольм|斯德哥尔摩
kiruna|Kiruna|Кируна|基律纳
helsinki|Helsinki|Хельсинки|赫尔辛基
oulu|Oulu|Оулу|奥卢
tallinn|Tallinn|Таллин|塔林
riga|Riga|Рига|里加
vilnius|Vilnius|Вильнюс|维尔纽斯
varsova|Warschau|Варшава|华沙
krakow|Krakau|Краков|克拉科夫
gdansk|Danzig|Гданьск|格但斯克
prag|Prag|Прага|布拉格
bratislava|Bratislava|Братислава|布拉迪斯拉发
budapeste|Budapest|Будапешт|布达佩斯
bukres|Bukarest|Бухарест|布加勒斯特
cluj|Cluj|Клуж|克卢日
sofya|Sofia|София|索非亚
varna|Warna|Варна|瓦尔纳
kisinev|Chișinău|Кишинёв|基希讷乌
belgrad|Belgrad|Белград|贝尔格莱德
pristine|Pristina|Приштина|普里什蒂纳
saraybosna|Sarajevo|Сараево|萨拉热窝
zagreb|Zagreb|Загреб|萨格勒布
ljubljana|Ljubljana|Любляна|卢布尔雅那
podgorica|Podgorica|Подгорица|波德戈里察
uskup|Skopje|Скопье|斯科普里
tiran|Tirana|Тирана|地拉那
atina|Athen|Афины|雅典
selanik|Thessaloniki|Салоники|塞萨洛尼基
girit|Heraklion|Ираклион|伊拉克利翁
limasol|Limassol|Лимасол|利马索尔
girne|Kyrenia|Кирения|凯里尼亚
kiev|Kiew|Киев|基辅
lviv|Lwiw|Львов|利沃夫
harkiv|Charkiw|Харьков|哈尔科夫
odessa|Odessa|Одесса|敖德萨
minsk|Minsk|Минск|明斯克
moskova|Moskau|Москва|莫斯科
petersburg|St. Petersburg|Санкт-Петербург|圣彼得堡
kazan|Kasan|Казань|喀山
rostov|Rostow|Ростов|罗斯托夫
astrahan|Astrachan|Астрахань|阿斯特拉罕
arhangelsk|Archangelsk|Архангельск|阿尔汉格尔斯克
yekaterinburg|Jekaterinburg|Екатеринбург|叶卡捷琳堡
novosibirsk|Nowosibirsk|Новосибирск|新西伯利亚
norilsk|Norilsk|Норильск|诺里尔斯克
irkutsk|Irkutsk|Иркутск|伊尔库茨克
yakutsk|Jakutsk|Якутск|雅库茨克
vladivostok|Wladiwostok|Владивосток|符拉迪沃斯托克
magadan|Magadan|Магадан|马加丹
ankara|Ankara|Анкара|安卡拉
istanbul|Istanbul|Стамбул|伊斯坦布尔
izmir|Izmir|Измир|伊兹密尔
konya|Konya|Конья|科尼亚
trabzon|Trabzon|Трабзон|特拉布宗
diyarbakir|Diyarbakır|Диярбакыр|迪亚巴克尔
erzurum|Erzurum|Эрзурум|埃尔祖鲁姆
tiflis|Tiflis|Тбилиси|第比利斯
erivan|Jerewan|Ереван|埃里温
baku|Baku|Баку|巴库
sam|Damaskus|Дамаск|大马士革
halep|Aleppo|Алеппо|阿勒颇
beyrut|Beirut|Бейрут|贝鲁特
telaviv|Tel Aviv|Тель-Авив|特拉维夫
kudus|Ramallah|Рамалла|拉姆安拉
amman|Amman|Амман|安曼
bagdat|Bagdad|Багдад|巴格达
musul|Mossul|Мосул|摩苏尔
basra|Basra|Басра|巴士拉
tahran|Teheran|Тегеран|德黑兰
tebriz|Täbris|Тебриз|大不里士
isfahan|Isfahan|Исфахан|伊斯法罕
siraz|Schiras|Шираз|设拉子
mesed|Maschhad|Мешхед|马什哈德
riyad|Riad|Эр-Рияд|利雅得
cidde|Dschidda|Джидда|吉达
tebuk|Tabuk|Табук|塔布克
dammam|Dammam|Даммам|达曼
sana|Sanaa|Сана|萨那
aden|Aden|Аден|亚丁
maskat|Maskat|Маскат|马斯喀特
dubai|Dubai|Дубай|迪拜
doha|Doha|Доха|多哈
kuveyt|Kuwait-Stadt|Эль-Кувейт|科威特城
kahire|Kairo|Каир|开罗
iskenderiye|Alexandria|Александрия|亚历山大
asvan|Assuan|Асуан|阿斯旺
astana|Astana|Астана|阿斯塔纳
almati|Almaty|Алматы|阿拉木图
aktau|Aqtau|Актау|阿克套
taskent|Taschkent|Ташкент|塔什干
semerkant|Samarkand|Самарканд|撒马尔罕
hive|Chiwa|Хива|希瓦
askabat|Aschgabat|Ашхабад|阿什哈巴德
biskek|Bischkek|Бишкек|比什凯克
dusanbe|Duschanbe|Душанбе|杜尚别
kabil|Kabul|Кабул|喀布尔
herat|Herat|Герат|赫拉特
kandahar|Kandahar|Кандагар|坎大哈
lahor|Lahore|Лахор|拉合尔
karaci|Karatschi|Карачи|卡拉奇
pesaver|Peschawar|Пешавар|白沙瓦
delhi|Delhi|Дели|德里
bombay|Mumbai|Мумбаи|孟买
kalkuta|Kalkutta|Калькутта|加尔各答
madras|Chennai|Ченнаи|金奈
haydarabad|Hyderabad|Хайдарабад|海得拉巴
ahmedabad|Ahmedabad|Ахмадабад|艾哈迈达巴德
patna|Patna|Патна|巴特那
gauhati|Guwahati|Гувахати|古瓦哈提
katmandu|Kathmandu|Катманду|加德满都
thimphu|Thimphu|Тхимпху|廷布
dakka|Dhaka|Дакка|达卡
kolombo|Colombo|Коломбо|科伦坡
rangun|Rangun|Янгон|仰光
mandalay|Mandalay|Мандалай|曼德勒
bangkok|Bangkok|Бангкок|曼谷
ciangmay|Chiang Mai|Чиангмай|清迈
vientiane|Vientiane|Вьентьян|万象
phnompenh|Phnom Penh|Пномпень|金边
hanoi|Hanoi|Ханой|河内
saygon|Saigon|Сайгон|西贡
kualalumpur|Kuala Lumpur|Куала-Лумпур|吉隆坡
kuching|Kuching|Кучинг|古晋
bandarseri|Brunei|Бруней|文莱
cakarta|Jakarta|Джакарта|雅加达
medan|Medan|Медан|棉兰
surabaya|Surabaya|Сурабая|泗水
makassar|Makassar|Макасар|望加锡
balikpapan|Balikpapan|Баликпапан|巴厘巴板
jayapura|Jayapura|Джаяпура|查亚普拉
dili|Dili|Дили|帝力
manila|Manila|Манила|马尼拉
davao|Davao|Давао|达沃
pekin|Peking|Пекин|北京
sanghay|Shanghai|Шанхай|上海
guangzhou|Guangzhou|Гуанчжоу|广州
xian|Xi’an|Сиань|西安
chengdu|Chengdu|Чэнду|成都
wuhan|Wuhan|Ухань|武汉
lhasa|Lhasa|Лхаса|拉萨
urumci|Ürümqi|Урумчи|乌鲁木齐
kasgar|Kaschgar|Кашгар|喀什
lanzhou|Lanzhou|Ланьчжоу|兰州
shenyang|Shenyang|Шэньян|沈阳
harbin|Harbin|Харбин|哈尔滨
kunming|Kunming|Куньмин|昆明
hohhot|Hohhot|Хух-Хото|呼和浩特
taipei|Taipeh|Тайбэй|台北
ulanbator|Ulaanbaatar|Улан-Батор|乌兰巴托
hovd|Chowd|Ховд|科布多
pyongyang|Pjöngjang|Пхеньян|平壤
seul|Seoul|Сеул|首尔
busan|Busan|Пусан|釜山
tokyo|Tokio|Токио|东京
kyoto|Kyoto|Киото|京都
sapporo|Sapporo|Саппоро|札幌
fukuoka|Fukuoka|Фукуока|福冈`;
// Çağ adı: cag.js içindeki Türkçe ad|English|Deutsch|Русский|中文
const ESKI = `Byzantion|Byzantium|Byzantion|Византий|拜占庭
Trinovantum|Trinovantum|Trinovantum|Триновант|特里诺万图姆
Lutetia|Lutetia|Lutetia|Лютеция|卢泰西亚
Lugdunum|Lugdunum|Lugdunum|Лугдун|卢格杜努姆
Massalia|Massalia|Massalia|Массалия|马萨利亚
Hispalis|Hispalis|Hispalis|Гиспалис|希斯帕利斯
Olissipo|Olissipo|Olissipo|Олиссипо|奥利西波
Panormos|Panormus|Panormos|Панорм|帕诺尔莫斯
Neapolis|Neapolis|Neapolis|Неаполис|尼阿波利斯
Mediolanum|Mediolanum|Mediolanum|Медиолан|梅蒂奥拉努姆
Pergamon|Pergamon|Pergamon|Пергам|帕加马
Ankyra|Ancyra|Ankyra|Анкира|安奇拉
Ikonion|Iconium|Ikonion|Иконий|以哥念
Trapezus|Trapezus|Trapezunt|Трапезунт|特拉佩祖斯
Amida|Amida|Amida|Амида|阿米达
Seleukeia|Seleucia|Seleukia|Селевкия|塞琉西亚
Antiokheia|Antioch|Antiochia|Антиохия|安条克
Damaskos|Damascus|Damaskus|Дамаск|大马士革
Berytos|Berytus|Berytos|Берит|贝里图斯
Yafa|Jaffa|Jaffa|Яффа|雅法
Kudüs|Jerusalem|Jerusalem|Иерусалим|耶路撒冷
Philadelphia|Philadelphia|Philadelphia|Филадельфия|费拉德尔菲亚
Memphis|Memphis|Memphis|Мемфис|孟菲斯
Syene|Syene|Syene|Сиена|赛伊尼
Petra|Petra|Petra|Петра|佩特拉
Pella|Pella|Pella|Пелла|佩拉
Knossos|Knossos|Knossos|Кносс|克诺索斯
Nisa|Nisa|Nisa|Ниса|尼萨
Marakanda|Maracanda|Marakanda|Мараканда|马拉坎达
Pataliputra|Pataliputra|Pataliputra|Паталипутра|华氏城
Xianyang|Xianyang|Xianyang|Сяньян|咸阳
Taksila|Taxila|Taxila|Таксила|塔克西拉
Persepolis|Persepolis|Persepolis|Персеполь|波斯波利斯
Rhagai|Rhagae|Rhagai|Раги|拉盖
Aspadana|Aspadana|Aspadana|Аспадана|阿斯帕达纳
Marib|Marib|Marib|Мариб|马里卜
Wu|Wu|Wu|У|吴
Ji|Ji|Ji|Цзи|蓟
Yunzhong|Yunzhong|Yunzhong|Юньчжун|云中
Panyu|Panyu|Panyu|Паньюй|番禺
Âu Lạc|Au Lac|Âu Lạc|Аулак|瓯雒
Konstantinopolis|Constantinople|Konstantinopel|Константинополь|君士坦丁堡
Gürgenç|Gurganj|Gurgandsch|Гургандж|玉龙杰赤
Merv|Merv|Merw|Мерв|梅尔夫
Linan|Lin’an|Lin’an|Линьань|临安
Zhongdu|Zhongdu|Zhongdu|Чжунду|中都
Angkor|Angkor|Angkor|Ангкор|吴哥
Novgorod|Novgorod|Nowgorod|Новгород|诺夫哥罗德
Karakurum|Karakorum|Karakorum|Каракорум|哈拉和林
Rey|Rayy|Rey|Рей|雷伊
Kaesong|Kaesong|Kaesŏng|Кэсон|开城
Pagan|Pagan|Bagan|Паган|蒲甘
Lavo|Lavo|Lavo|Лаво|罗斛
Devagiri|Devagiri|Devagiri|Девагири|德瓦吉里
Warangal|Warangal|Warangal|Варангал|瓦朗加尔
Tancavur|Thanjavur|Thanjavur|Танджавур|坦贾武尔
Âmid|Amid|Amid|Амид|阿米德
Saksın|Saksin|Saksin|Саксин|萨克辛
Kaşgar|Kashgar|Kaschgar|Кашгар|喀什噶尔
Balasagun|Balasagun|Balasagun|Баласагун|八剌沙衮
Dongjing|Dongjing|Dongjing|Дунцзин|辽阳
Konstantiniyye|Constantinople|Konstantinopel|Константинополь|君士坦丁堡
Edo|Edo|Edo|Эдо|江户
Ayutthaya|Ayutthaya|Ayutthaya|Аюттхая|阿瑜陀耶
Astrahan|Astrakhan|Astrachan|Астрахань|阿斯特拉罕
Buhara|Bukhara|Buchara|Бухара|布哈拉
Bahçesaray|Bakhchysarai|Bachtschyssaraj|Бахчисарай|巴赫奇萨赖
Sibir|Sibir|Sibir|Сибирь|失必儿
Lahor|Lahore|Lahore|Лахор|拉合尔
Golkonda|Golconda|Golkonda|Голконда|戈尔康达
Urga|Urga|Urga|Урга|库伦
Budin|Buda|Buda|Буда|布达
Pegu|Pegu|Pegu|Пегу|勃固
Hanyang|Hanyang|Hanyang|Ханян|汉阳`;
// Devlet: English|Deutsch|Русский|中文
const DEVLET = `Rome|Rom|Рим|罗马
Carthage|Karthago|Карфаген|迦太基
Iberians|Iberer|Иберы|伊比利亚人
Gauls|Gallier|Галлы|高卢人
Britons|Britannier|Бритты|不列颠人
Germanic tribes|Germanen|Германцы|日耳曼人
Boii Celts|Boier|Бойи|波伊人
Norse tribes|Nordische Stämme|Северные племена|北欧部落
Balts|Balten|Балты|波罗的人
Finnic tribes|Finnische Stämme|Финские племена|芬兰部落
Illyrians|Illyrer|Иллирийцы|伊利里亚人
Thracians|Thraker|Фракийцы|色雷斯人
Dacians|Daker|Даки|达契亚人
Macedon|Makedonien|Македония|马其顿
Pergamon|Pergamon|Пергам|帕加马
Galatians|Galater|Галаты|加拉太人
Pontus|Pontos|Понт|本都
Seleucids|Seleukiden|Селевкиды|塞琉古
Atropatene|Atropatene|Атропатена|阿特罗帕特尼
Armenia|Armenien|Армения|亚美尼亚
Colchis|Kolchis|Колхида|科尔基斯
Ptolemies|Ptolemäer|Птолемеи|托勒密
Nabataeans|Nabatäer|Набатеи|纳巴泰人
Arab tribes|Arabische Stämme|Арабские племена|阿拉伯部落
Sheba|Saba|Саба|示巴
Scythians|Skythen|Скифы|斯基泰人
Sarmatians|Sarmaten|Сарматы|萨尔马提亚人
Volga tribes|Wolgastämme|Племена Волги|伏尔加部落
Saka|Saken|Саки|塞人
Parthia|Parthien|Парфия|帕提亚
Bactria|Baktrien|Бактрия|巴克特里亚
Maurya|Maurya|Маурья|孔雀王朝
Tamil kingdoms|Tamilische Reiche|Тамильские царства|泰米尔诸国
Kirata|Kirata|Кирата|基拉塔
Qiang|Qiang|Цяны|羌人
Yuezhi|Yuezhi|Юэчжи|月氏
Qin|Qin|Цинь|秦
Chu|Chu|Чу|楚
Yan|Yan|Янь|燕
Zhao|Zhao|Чжао|赵
Baiyue|Baiyue|Байюэ|百越
Xiongnu|Xiongnu|Хунну|匈奴
Siberian tribes|Sibirische Stämme|Племена Сибири|西伯利亚部落
Donghu|Donghu|Дунху|东胡
Gojoseon|Gojoseon|Кочосон|古朝鲜
Jin of Korea|Jin (Korea)|Чин (Корея)|辰国
Yayoi|Yayoi|Яёй|弥生
Mon peoples|Mon|Моны|孟人
Khmer tribes|Khmer-Stämme|Кхмерские племена|高棉部落
Malay peoples|Malaien|Малайцы|马来人
Seljuks of Rum|Rum-Seldschuken|Румский султанат|罗姆苏丹国
Byzantium|Byzanz|Византия|拜占庭
Crusaders|Kreuzfahrer|Крестоносцы|十字军
Ayyubids|Ayyubiden|Айюбиды|阿尤布王朝
Abbasids|Abbasiden|Аббасиды|阿拔斯王朝
Zengids|Zengiden|Зенгиды|赞吉王朝
Eldiguzids|Ildegiziden|Ильдегизиды|伊尔德古兹王朝
Georgia|Georgien|Грузия|格鲁吉亚
Khwarazm|Choresm|Хорезм|花剌子模
Salghurids|Salghuriden|Салгуриды|萨尔古尔王朝
Ghurids|Ghuriden|Гуриды|古尔王朝
Kara Khitai|Kara Kitai|Каракитаи|西辽
Kipchaks|Kiptschaken|Кипчаки|钦察人
Rus principalities|Fürstentümer der Rus|Русские княжества|罗斯诸公国
Volga Bulgars|Wolgabulgaren|Волжские булгары|伏尔加保加利亚
Bulgaria|Bulgarien|Болгария|保加利亚
Serbia|Serbien|Сербия|塞尔维亚
Hungary|Ungarn|Венгрия|匈牙利
Poland|Polen|Польша|波兰
Holy Roman Empire|Heiliges Römisches Reich|Священная Римская империя|神圣罗马帝国
Venice|Venedig|Венеция|威尼斯
Papal States|Kirchenstaat|Папская область|教皇国
Sicily|Sizilien|Сицилия|西西里
France|Frankreich|Франция|法国
England|England|Англия|英格兰
Scotland|Schottland|Шотландия|苏格兰
Castile|Kastilien|Кастилия|卡斯蒂利亚
Aragon|Aragonien|Арагон|阿拉贡
Portugal|Portugal|Португалия|葡萄牙
Almohads|Almohaden|Альмохады|穆瓦希德王朝
Denmark|Dänemark|Дания|丹麦
Norway|Norwegen|Норвегия|挪威
Sweden|Schweden|Швеция|瑞典
Baltic tribes|Baltische Stämme|Балтские племена|波罗的部落
Arab emirates|Arabische Emirate|Арабские эмираты|阿拉伯诸酋长国
Oman|Oman|Оман|阿曼
Mongols|Mongolen|Монголы|蒙古
Western Xia|Westliche Xia|Западная Ся|西夏
Uyghurs|Uiguren|Уйгуры|回鹘
Jin|Jin|Цзинь|金
Song|Song|Сун|宋
Dali|Dali|Дали|大理
Tibet|Tibet|Тибет|吐蕃
Goryeo|Goryeo|Корё|高丽
Japan|Japan|Япония|日本
Ainu|Ainu|Айны|阿伊努人
Formosan tribes|Formosa-Stämme|Племена Формозы|福尔摩沙部落
Dai Viet|Đại Việt|Дайвьет|大越
Khmer Empire|Khmer-Reich|Кхмерская империя|高棉帝国
Pagan|Bagan|Паган|蒲甘
Srivijaya|Srivijaya|Шривиджая|三佛齐
Kediri|Kediri|Кедири|谏义里
Borneo|Borneo|Борнео|婆罗洲
Barangays|Barangays|Барангаи|巴朗盖
Papuan tribes|Papua-Stämme|Папуасские племена|巴布亚部落
Sena|Sena|Сена|塞纳王朝
Yadava|Yadava|Ядавы|亚达瓦王朝
Solanki|Solanki|Соланки|索兰基王朝
Kakatiya|Kakatiya|Какатии|卡卡提亚王朝
Chola|Chola|Чола|朱罗
Ceylon|Ceylon|Цейлон|锡兰
Nepal|Nepal|Непал|尼泊尔
Kamarupa|Kamarupa|Камарупа|迦摩缕波
Ottoman Empire|Osmanisches Reich|Османская империя|奥斯曼帝国
Crimean Khanate|Krimkhanat|Крымское ханство|克里米亚汗国
Wallachia and Moldavia|Walachei und Moldau|Валахия и Молдавия|瓦拉几亚与摩尔达维亚
Transylvania|Siebenbürgen|Трансильвания|特兰西瓦尼亚
Safavids|Safawiden|Сефевиды|萨法维王朝
Georgian kingdoms|Georgische Königreiche|Грузинские царства|格鲁吉亚诸王国
Mughals|Moguln|Великие Моголы|莫卧儿帝国
Deccan sultanates|Dekkan-Sultanate|Деканские султанаты|德干苏丹国
Vijayanagara|Vijayanagara|Виджаянагар|毗奢耶那伽罗
Kandy|Kandy|Канди|康提
Ahom|Ahom|Ахом|阿洪姆
Ming|Ming|Мин|明
Manchus|Mandschu|Маньчжуры|满洲
Mongol khanates|Mongolische Khanate|Монгольские ханства|蒙古诸汗国
Oirats|Oiraten|Ойраты|卫拉特
Yarkent|Yarkant|Яркенд|叶尔羌
Joseon|Joseon|Чосон|朝鲜王朝
Kazakh Khanate|Kasachen-Khanat|Казахское ханство|哈萨克汗国
Khanate of Bukhara|Khanat Buchara|Бухарское ханство|布哈拉汗国
Khanate of Khiva|Khanat Chiwa|Хивинское ханство|希瓦汗国
Tsardom of Russia|Zarentum Russland|Русское царство|俄罗斯沙皇国
Poland-Lithuania|Polen-Litauen|Речь Посполитая|波兰立陶宛
Denmark-Norway|Dänemark-Norwegen|Дания-Норвегия|丹麦-挪威
Spain|Spanien|Испания|西班牙
Dutch Republic|Niederlande|Нидерланды|荷兰共和国
Austria|Österreich|Австрия|奥地利
Swiss|Schweizer|Швейцарцы|瑞士
Toungoo Burma|Taungu-Birma|Бирма Таунгу|东吁缅甸
Ayutthaya|Ayutthaya|Аюттхая|阿瑜陀耶
Lan Xang|Lan Xang|Лансанг|澜沧
Cambodia|Kambodscha|Камбоджа|柬埔寨
Aceh|Aceh|Ачех|亚齐
Johor|Johor|Джохор|柔佛
Mataram|Mataram|Матарам|马打蓝
Banten|Banten|Бантен|万丹
Brunei|Brunei|Бруней|文莱
Gowa|Gowa|Гова|戈瓦
Maguindanao|Maguindanao|Магинданао|马京达瑙
Afghanistan|Afghanistan|Афганистан|阿富汗
Germany|Deutschland|Германия|德国
Albania|Albanien|Албания|阿尔巴尼亚
Azerbaijan|Aserbaidschan|Азербайджан|阿塞拜疆
Bangladesh|Bangladesch|Бангладеш|孟加拉国
Belarus|Belarus|Беларусь|白俄罗斯
Belgium|Belgien|Бельгия|比利时
United Arab Emirates|Vereinigte Arabische Emirate|ОАЭ|阿联酋
United Kingdom|Vereinigtes Königreich|Великобритания|英国
Bosnia and Herzegovina|Bosnien und Herzegowina|Босния и Герцеговина|波黑
Bhutan|Bhutan|Бутан|不丹
Czechia|Tschechien|Чехия|捷克
China|China|Китай|中国
Timor-Leste|Osttimor|Восточный Тимор|东帝汶
Indonesia|Indonesien|Индонезия|印度尼西亚
Estonia|Estland|Эстония|爱沙尼亚
Philippines|Philippinen|Филиппины|菲律宾
Palestine|Palästina|Палестина|巴勒斯坦
Finland|Finnland|Финляндия|芬兰
Cyprus|Zypern|Кипр|塞浦路斯
South Korea|Südkorea|Южная Корея|韩国
Croatia|Kroatien|Хорватия|克罗地亚
India|Indien|Индия|印度
Netherlands|Niederlande|Нидерланды|荷兰
Iraq|Irak|Ирак|伊拉克
Iran|Iran|Иран|伊朗
Ireland|Irland|Ирландия|爱尔兰
Israel|Israel|Израиль|以色列
Switzerland|Schweiz|Швейцария|瑞士
Italy|Italien|Италия|意大利
Iceland|Island|Исландия|冰岛
Montenegro|Montenegro|Черногория|黑山
Qatar|Katar|Катар|卡塔尔
Kazakhstan|Kasachstan|Казахстан|哈萨克斯坦
Kyrgyzstan|Kirgisistan|Киргизия|吉尔吉斯斯坦
Kosovo|Kosovo|Косово|科索沃
Kuwait|Kuwait|Кувейт|科威特
Northern Cyprus|Nordzypern|Северный Кипр|北塞浦路斯
North Korea|Nordkorea|Северная Корея|朝鲜
North Macedonia|Nordmazedonien|Северная Македония|北马其顿
Laos|Laos|Лаос|老挝
Latvia|Lettland|Латвия|拉脱维亚
Lithuania|Litauen|Литва|立陶宛
Lebanon|Libanon|Ливан|黎巴嫩
Luxembourg|Luxemburg|Люксембург|卢森堡
Malaysia|Malaysia|Малайзия|马来西亚
Egypt|Ägypten|Египет|埃及
Mongolia|Mongolei|Монголия|蒙古国
Moldova|Moldau|Молдова|摩尔多瓦
Myanmar|Myanmar|Мьянма|缅甸
Uzbekistan|Usbekistan|Узбекистан|乌兹别克斯坦
Pakistan|Pakistan|Пакистан|巴基斯坦
Romania|Rumänien|Румыния|罗马尼亚
Russia|Russland|Россия|俄罗斯
Slovakia|Slowakei|Словакия|斯洛伐克
Slovenia|Slowenien|Словения|斯洛文尼亚
Sri Lanka|Sri Lanka|Шри-Ланка|斯里兰卡
Syria|Syrien|Сирия|叙利亚
Saudi Arabia|Saudi-Arabien|Саудовская Аравия|沙特阿拉伯
Tajikistan|Tadschikistan|Таджикистан|塔吉克斯坦
Thailand|Thailand|Таиланд|泰国
Taiwan|Taiwan|Тайвань|台湾
Türkiye|Türkei|Турция|土耳其
Turkmenistan|Turkmenistan|Туркменистан|土库曼斯坦
Ukraine|Ukraine|Украина|乌克兰
Jordan|Jordanien|Иордания|约旦
Vietnam|Vietnam|Вьетнам|越南
Yemen|Jemen|Йемен|也门
Greece|Griechenland|Греция|希腊`;
const tablo = (m, diller) => new Map(m.split('\n').map(s => { const [k, ...a] = s.split('|'); return [k, Object.fromEntries(diller.map((d, i) => [d, a[i]]))]; }));
const SEHIRLER = tablo(SEHIR, ['de', 'ru', 'zh']), ESKILER = tablo(ESKI, ['en', 'de', 'ru', 'zh']), DEVLETLER = tablo(DEVLET, ['de', 'ru', 'zh']);
/** Çevirisi yoksa undefined döner. */
export const sehirCevir = (id, dil) => SEHIRLER.get(id)?.[dil];
export const eskiCevir = (ad, dil) => ESKILER.get(ad)?.[dil];
export const devletCevir = (en, dil) => DEVLETLER.get(en)?.[dil];
