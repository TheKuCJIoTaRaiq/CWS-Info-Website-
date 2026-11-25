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
     colors:  ['#be1d0d', '#ff8fa3']     — два цвета карточки (или hue: 200 — один оттенок 0–360)
     about:   'Текст о себе'
     mains:   ['Raiquazok', 'Sarchias']  — мейн существа (имена из CREATURES ниже)
     skins:   [{ name: 'Скин', note: 'Что в нём особенного' }]
     contact: 'discord: ник'
     id:      'vlad'                     — своя ссылка вместо ника (необязательно)

   Пустые поля сами заполняются заглушками, ничего не сломается.
   Если в данных ошибка (опечатка в ранге или существе, два одинаковых ника),
   сайт, открытый у тебя на компьютере, покажет жёлтую плашку со списком.

   ВАЖНО: строки в кавычках '...', между полями запятые,
   после последнего поля и последнего участника запятая не нужна (но и не мешает).
   ============================================================ */

var CLAN = 'Crimson Wardens of Sky';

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
  'Raiquazok': 'img/creatures/raiquazok.png',
  'Sarchias':  'img/creatures/sarchias.png',
  'Ani':       'img/creatures/ani.png',
  'Momola':    'img/creatures/momola.png',
  'Wewuix':    'img/creatures/wewuix.png',
  'Militrua':  'img/creatures/militrua.png',
  'Frigilinx': 'img/creatures/frigilinx.png'
};

var MEMBERS = [
  // ---- Основатели ----
  { nick: 'Влад',     rank: 'founders', roblox: 2938169748 },
  { nick: 'Кислота',  rank: 'founders', roblox: 8360800077, mains: ['Raiquazok', 'Sarchias'] },

  // ---- Первый состав ----
  { nick: 'Макс',     rank: 'first', roblox: 4777103475 },
  { nick: 'Роза',     rank: 'first', roblox: 2493028657 },
  { nick: 'Ева',      rank: 'first', roblox: 2005206088 },
  { nick: 'Ариша',    rank: 'first', roblox: 6098449998 },
  { nick: 'Утка',     rank: 'first', roblox: 2977040593 },

  // ---- Основной состав ----
  { nick: 'Солди',    rank: 'core', roblox: 3152451005 },
  { nick: 'Патрошка', rank: 'core', roblox: 6003203279, mains: ['Ani', 'Momola', 'Wewuix', 'Militrua', 'Frigilinx'] },
  { nick: 'Азазель',  rank: 'core', roblox: 5060839528 },
  { nick: 'Азраэль',  rank: 'core', roblox: 2957131871 },
  { nick: 'Изума',    rank: 'core', roblox: 2795585946 },
  { nick: 'Лаура',    rank: 'core', roblox: 5041421769 },
  { nick: 'Монке',    rank: 'core', roblox: 2054857446 },
  { nick: 'Руперт',   rank: 'core', roblox: 3019514634 },

  // ---- Молодой состав ----
  { nick: 'Андер',    rank: 'young', roblox: 4620420334 },
  { nick: 'Серпент',  rank: 'young', roblox: 3530503041 },
  { nick: 'Тейл',     rank: 'young', roblox: 4805754598 },
  { nick: 'Тирли',    rank: 'young', roblox: 5304829624 },
  { nick: 'Сайто',    rank: 'young', roblox: 4408294752 },
  { nick: 'Тости',    rank: 'young', roblox: 2543509010 },
  { nick: 'Биполяр',  rank: 'young', roblox: 3574916129 },
  { nick: 'Авокадик', rank: 'young', roblox: 4322125893 },
  { nick: 'Моно',     rank: 'young', roblox: 2757018365 }
];
