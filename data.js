/* ============================================================
   ДАННЫЕ САЙТА. Почти всё, что нужно менять, находится здесь.
   Код, который рисует страницы, лежит в app.js: его трогать не нужно.

   КАК ДОБАВИТЬ УЧАСТНИКА
   Скопируй любую строчку из списка MEMBERS ниже и поменяй данные.
   Порядок строчек = порядок на сайте внутри ранга.

   Все поля участника (обязательны только nick и rank):
     nick:    'Ник'                      — имя на сайте
     rank:    'founders'                 — ранг: founders / first / core / young (см. RANKS)
     roblox:  2938169748                 — номер профиля Roblox (цифры из ссылки на профиль)
     name:    'Настоящее имя'            — если участник готов его показать
     subrole: 'Художник'                 — доп. роль, показывается под ником
     group:   'Sweet Infection'          — группировка(и), пишется под «Crimson Wardens of Sky» на странице участника
     colors:  ['#be1d0d', '#ff8fa3']     — два цвета карточки (или hue: 200 — один оттенок 0–360)
     about:   'Текст о себе'
     mains:   ['Raiquazok', 'Sarchias']  — мейн существа (имена из CREATURES ниже)
     skins:   [{ name: 'Скин', note: 'Что в нём особенного' }]
     contact: 'discord: ник'
     id:      'vlad'                     — своя ссылка вместо ника (необязательно)

   Оформление страницы (всё необязательно, пример — у Влада ниже):
     avatar:     'img/members/ник/avatar.webp'  — картинка вместо буквы в квадратике
     gallery:    [{ src: '...', ratio: 1.0, alt: 'описание' }] — арты в рамках по бокам
                 (ratio = ширина / высота картинки, чтобы рамки ровно делились на две колонки)
     background: 'img/members/ник/background.webp' — фон страницы
     theme:      { '--a': '#a3212b', ... }  — свои цвета и шрифты страницы
     effect:     'rain'                     — эффект на фоне: 'rain' (кровавый дождь) или 'embers' (угольки)
     drips:      true                       — капли крови с нижних рамок галереи
     music:      { src: 'music/файл.mp3', title: 'Песня — Исполнитель' } — музыка на странице
     video:      { src: 'video/файл.mp4', eject: 86 } — видео со звуком на фоне; на секунде eject (86 = 1:26)
                 зрителя выбрасывает на главную, а видео доигрывает до конца (eject необязателен).
                 outro: 86.7 — секунда, когда у сцены ultrakill включается терминал (сразу после белой вспышки, до чёрного хвоста).
                 Без eject у сцены ultrakill: после конца видео на 2 секунды появляется терминал и потом выход на главную
     scene:      'forest'                   — готовое оформление целиком со своей анимацией
                 (файлы в папке scenes/, пример — у DasMotheus)

   Пустые поля сами заполняются заглушками, ничего не сломается.
   Если в данных ошибка (опечатка в ранге или существе, два одинаковых ника),
   сайт, открытый у тебя на компьютере, покажет жёлтую плашку со списком.

   ВАЖНО: строки в кавычках '...', между полями запятые,
   после последнего поля и последнего участника запятая не нужна (но и не мешает).
   ============================================================ */

var CLAN = 'Crimson Wardens of Sky';

// Подпись в левом нижнем углу главной
var CREDIT = 'Made by TheKuCJIoTa and DasMotheus';

// Громкость музыки по умолчанию, 0–100 (пока человек сам не подвинул ползунок на главной)
var DEFAULT_VOLUME = 12;

// Ранги. Порядок здесь = порядок блоков на главной.
//   title — заголовок блока на главной, one — как роль пишется на странице участника
var RANKS = {
  founders: { title: 'Основатели CWS',      one: 'Основатель CWS' },
  first:    { title: 'Первый состав CWS',   one: 'Первый состав CWS' },
  core:     { title: 'Основной состав CWS', one: 'Основной состав CWS' },
  young:    { title: 'Молодой состав CWS',  one: 'Молодой состав CWS' }
};

// Существа: имя → картинка. Картинку положи в папку img/creatures.
// Одно существо записывается один раз, а указывать его можно у скольких угодно участников.
var CREATURES = {
  'Raiquazok': 'img/creatures/raiquazok.webp',
  'Sarchias':  'img/creatures/sarchias.webp',
  'Ani':       'img/creatures/ani.webp',
  'Momola':    'img/creatures/momola.webp',
  'Wewuix':    'img/creatures/wewuix.webp',
  'Militrua':  'img/creatures/militrua.webp',
  'Frigilinx': 'img/creatures/frigilinx.webp',
  'Parahexilian': 'img/creatures/parahexilian.webp',
  'Heisoteri':    'img/creatures/heisoteri.webp',
  'Sang Toare':   'img/creatures/sang-toare.webp',
  'Firakai':      'img/creatures/firakai.webp',
  'Geortharoc':   'img/creatures/geortharoc.webp',
  'Okiamano':     'img/creatures/okiamano.webp'
};

var MEMBERS = [
  // ---- Основатели ----
  { nick: 'VlaDragon',     name: 'Влад', rank: 'founders', roblox: 2938169748,
    about: 'Мракобес',
    mains: ['Parahexilian', 'Heisoteri', 'Sang Toare', 'Firakai', 'Geortharoc', 'Okiamano'],
    avatar: 'img/members/vlad/avatar.webp',
    background: 'img/members/vlad/background.webp',
    effect: 'rain',
    drips: true,
    music: { src: 'music/golden-brown.mp3', title: 'Golden Brown — The Stranglers' },
    theme: {
      '--a': '#a3212b', '--b': '#ff8a7a',
      '--fg': '#f4e4de', '--muted': '#cfa9a1', '--line': '#4a1c20', '--bg-2': '#1a0709',
      '--font-display': "'Cormorant Unicase', 'Cormorant Garamond', Georgia, serif",
      '--font-body': "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
      '--fs': '19px'
    },
    gallery: [
      { src: 'img/members/vlad/art-1.webp', ratio: 1.086, alt: 'Арт: человек в доспехах и дракон на фоне замка' },
      { src: 'img/members/vlad/art-2.webp', ratio: 0.992, alt: 'Арт: серо-красный дракон с раскрытой пастью' },
      { src: 'img/members/vlad/art-3.webp', ratio: 0.763, alt: 'Арт: Vladragon и Soldi в небе' },
      { src: 'img/members/vlad/art-4.webp', ratio: 0.489, alt: 'Арт: красно-белый дракон, крупный план' },
      { src: 'img/members/vlad/art-5.webp', ratio: 1.0,   alt: 'Скетч: красно-серый дракончик рядом с упаковкой лапши' },
      { src: 'img/members/vlad/art-6.webp', ratio: 0.666, alt: 'Скетч: маленькое существо с шипастой головой' }
    ]
  },
  { nick: 'TheKuCJIoTa', name: 'Кислота', rank: 'founders', roblox: 8360800077, mains: [ // объекты Кислоты; down: true — «выведен из строя»; icon — путь к картинке (пусто = знак вопроса)
      { name: 'Raiquazok',          icon: 'img/members/thekucjlota/raiquazok.webp', down: true },
      { name: 'Sarchias',           icon: 'img/members/thekucjlota/sarchias.webp' },
      { name: 'Dynasta',            icon: 'img/members/thekucjlota/dynasta.webp' },
      { name: 'Lmakosauruodon',     icon: 'img/members/thekucjlota/lmakosauruodon.webp' },
      { name: 'Wewuix',             icon: 'img/members/thekucjlota/wewuix.webp' },
      { name: 'Thryxx',             icon: 'img/members/thekucjlota/thryxx.webp' },
      { name: 'Danténos',           icon: 'img/members/thekucjlota/dantenos.webp', down: true },
      { name: 'Novus Warden',       icon: 'img/members/thekucjlota/novuswarden.webp', down: true }
    ],
    scene: 'ultrakill', // страница в виде меню игры (scenes/ultrakill.js)
    logo: 'img/members/thekucjlota/logo.png',
    figure: 'img/members/thekucjlota/figure.png', // картинка справа в меню профиля (без фильтров)
    about: 'эым, а, аэ, блять, там, чета, ну там, хаха, аам, Ультракилл, и, хаха, ну, мгм...', // текст окна «О себе» в меню профиля
    // окно «Скины» в меню профиля. Картинок личного скина пока нет — когда появятся, положить в personal.images
    skins: {
      main: { tag: 'EoG', name: 'Exiles of God', note: 'парный скин', images: [
        { name: 'Coniferon',  img: 'img/members/thekucjlota/skins/coniferon.webp' },
        { name: 'Dynasta',    img: 'img/members/thekucjlota/skins/dynasta.webp' },
        { name: 'Gimon-Ogu',  img: 'img/members/thekucjlota/skins/gimon-ogu.webp' },
        { name: 'Opralegion', img: 'img/members/thekucjlota/skins/opralegion.webp' },
        { name: 'Boreal',     img: 'img/members/thekucjlota/skins/boreal.webp' },
        { name: 'Noxulumen',  img: 'img/members/thekucjlota/skins/noxulumen.webp' },
        { name: 'Khilutatra', img: 'img/members/thekucjlota/skins/khilutatra.webp' },
        { name: 'Danténos',   img: 'img/members/thekucjlota/skins/dantenos.webp' } ],
        palette:  { name: 'Wraith',  icon: 'img/members/thekucjlota/skins/wraith-palette.webp', colors: 'img/members/thekucjlota/skins/wraith-colors.webp' },
        material: { name: 'Glacier', icon: 'img/members/thekucjlota/skins/glacier.webp' },
        mutation: { name: 'Glimmer', icon: 'img/members/thekucjlota/skins/glimmer.webp' },   // обязательная мутация скина
        favorite: { name: 'Sapphire', icon: 'img/members/thekucjlota/skins/sapphire.webp' } }, // любимая мутация (к скину не относится)
      personal: { tag: 'NVS', name: 'NoVuS', note: 'распавшаяся группировка', images: [
        { name: 'Novus Warden', img: 'img/members/thekucjlota/skins/novuswarden-nvs.webp' },
        { name: 'Galtekron',    img: 'img/members/thekucjlota/skins/galtekron-nvs.webp' },
        { name: 'Sarchias',     img: 'img/members/thekucjlota/skins/sarchias-nvs.webp' },
        { name: 'Thryxx',       img: 'img/members/thekucjlota/skins/thryxx-nvs.webp' },
        { name: 'Geortharoc',   img: 'img/members/thekucjlota/skins/geortharoc-nvs.webp' },
        { name: 'Wewuix',       lost: true } ], // скин есть, но данные утеряны
        palette:  { name: 'Ocean Depths', icon: 'img/members/thekucjlota/skins/oceandepths.webp', colors: 'img/members/thekucjlota/skins/oceandepths-colors.webp' },
        material: null, // у NVS-скинов материала нет
        mutation: { name: 'Glimmer', icon: 'img/members/thekucjlota/skins/glimmer.webp' },
        favorite: { name: 'Gigantism', icon: 'img/members/thekucjlota/skins/gigantism.webp' } }
    },
    avatar: 'img/members/thekucjlota/avatar.webp', // картинка-надпись вместо текста ника в меню (белая, с эффектами дёргания и помех)
    music: { src: 'music/the-fire-is-gone.mp3', title: 'The Fire Is Gone — Heaven Pierce Her' }, // начинает играть после экрана загрузки, на время видео — пауза
    video: { src: 'video/kislota.mp4', outro: 86.7, title: '1000-THR: EARTHMOVER Fight | ULTRAKILL Animation', url: 'https://youtu.be/lOZZCiXXV7k?si=S8v0O3o9FNnkca4H' }}, // видео по кнопке «Воспроизвести»; на 1:26 (86 с) выбрасывает на главную
    
  // ---- Первый состав ----
  { nick: 'DasMotheus', name: 'Макс', rank: 'first', roblox: 4777103475,
    colors: ['#365244', '#C9A35A'],
    scene: 'forest',
    music: { src: 'music/trobar-de-morte-summoning-the-gods.mp3', title: 'Summoning the Gods — Trobar de Morte' },
    avatar: 'img/members/dasmotheus/avatar.webp',
    gallery: [
      { src: 'img/members/dasmotheus/art-1.webp', ratio: 0.774, alt: 'Арт: ворон с красным глазом на фоне луны' },
      { src: 'img/members/dasmotheus/art-2.webp', ratio: 0.707, alt: 'Арт: тёмный владыка воронов в кружащей стае' },
      { src: 'img/members/dasmotheus/art-3.webp', ratio: 0.794, alt: 'Фото: фигура в капюшоне с вороном на руке, туман' },
      { src: 'img/members/dasmotheus/art-4.webp', ratio: 0.655, alt: 'Арт: зелёный дракон с золотыми шипами' }
    ] },
  { nick: 'KapitshkaRose', name: 'Роза', rank: 'first', roblox: 2493028657,
    scene: 'winter' }, // зимний лес с погодой (scenes/winter.js)
  { nick: 'Evan',      name: 'Ева', rank: 'first', roblox: 2005206088 },
  { nick: 'mure',    name: 'Ариша', rank: 'first', roblox: 6098449998 },
  { nick: 'UtkaZlo',     name: 'Утка', rank: 'first', roblox: 2977040593 },

  // ---- Основной состав ----
  { nick: 'soldis',    name: 'Солди', rank: 'core', roblox: 3152451005 },
  { nick: 'PaTr0sHkA', name: 'Патрошка', rank: 'core', roblox: 6003203279, mains: ['Ani', 'Momola', 'Wewuix', 'Militrua', 'Frigilinx'],
    avatar: 'img/members/patroshka/avatar.webp',
    music: { src: 'music/purgatorygarden-moonshimmeringonthewater.mp3', title: 'MoonShimmeringOnTheWater — PurgatoryGarden' } },
  { nick: 'Azazel',  name: 'Азазель', rank: 'core', roblox: 5060839528,
    music: { src: 'music/faouzia-unethical.mp3', title: 'Unethical — Faouzia' } },
  { nick: 'Azrael?',  name: 'Азраэль', rank: 'core', roblox: 2957131871 },
  { nick: 'izumon',    name: 'Изума', rank: 'core', roblox: 2795585946 },
  { nick: 'laurense',    name: 'Лаура', rank: 'core', roblox: 5041421769 },
  { nick: 'Monke17', group: 'Sweet Infection',    name: 'Монке', rank: 'core', roblox: 2054857446 },
  { nick: 'Rupert',   name: 'Руперт', rank: 'core', roblox: 3019514634 },

  // ---- Молодой состав ----
  { nick: 'Ander', group: 'Acid Hollow Syndicate',    name: 'Андер', rank: 'young', roblox: 4620420334 },
  { nick: 'Serpent', group: 'Sweet Infection',  name: 'Серпент', rank: 'young', roblox: 3530503041 },
  { nick: 'Pepencia', group: 'Sweet Infection',     name: 'Тейл', rank: 'young', roblox: 4805754598 },
  { nick: 'Tirley', group: 'Sweet Infection',    name: 'Тирли', rank: 'young', roblox: 5304829624 },
  { nick: 'Saito', group: 'Sweet Infection',    name: 'Сайто', rank: 'young', roblox: 4408294752 },
  { nick: 'T0st1Pookie', group: 'Sweet Infection, Plants vs Zombies',    name: 'Тости', rank: 'young', roblox: 2543509010 },
  { nick: 'BBipolar', group: 'Sweet Infection',  name: 'Биполяр', rank: 'young', roblox: 3574916129 },
  { nick: 'AvouKouv', group: 'Plants vs Zombies', name: 'Авокадик', rank: 'young', roblox: 4322125893 },
  { nick: 'Mono', group: 'Plants vs Zombies',     name: 'Моно', rank: 'young', roblox: 2757018365 },
  { nick: 'Pibble',   name: 'Пибл', rank: 'young', roblox: 1964884431 },
  { nick: 'прохLадnый саmиkk', group: 'Sweet Infection, Sky Of Fading Twilight', name: 'Самик', rank: 'young', roblox: 5058898027 },
  { nick: 'Seven',    name: '7', rank: 'young', roblox: 2428188532 }
];
