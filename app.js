/* ============================================================
   КОД САЙТА. Рисует главную и страницы участников по данным из data.js.
   Чтобы добавить или поменять участника, это файл трогать не нужно.
   ============================================================ */

// Заглушки для полей, которые участник ещё не заполнил
var PLACEHOLDER = {
  colors: ['#5c5c67', '#9899a2'], // серые цвета, пока у участника нет своих
  about: 'Здесь будет рассказ о себе. Каждый участник пишет только то, чем готов поделиться.',
  mains: ['Название существа'],
  skins: [
    { name: 'Любимый скин', note: 'Что в нём особенного' },
    { name: 'Второй скин', note: '' }
  ]
};

var FIELDS = ['nick', 'rank', 'roblox', 'profile', 'name', 'subrole', 'colors', 'hue', 'about', 'mains', 'skins', 'contact', 'id'];
var RANK_KEYS = Object.keys(RANKS);
var PROBLEMS = [];
var LIST = prepare(MEMBERS);

/* ---------- подготовка и проверка данных ---------- */

function prepare(raw) {
  var seen = {};
  var out = [];
  (raw || []).forEach(function (src, n) {
    var where = 'Участник №' + (n + 1) + (src && src.nick ? ' «' + src.nick + '»' : '');
    if (!src || !src.nick) { PROBLEMS.push(where + ': нет ника (nick), участник пропущен.'); return; }
    if (!RANKS[src.rank]) {
      PROBLEMS.push(where + ': непонятный ранг «' + src.rank + '», участник пропущен. Можно: ' + RANK_KEYS.join(', ') + '.');
      return;
    }
    Object.keys(src).forEach(function (f) {
      if (FIELDS.indexOf(f) < 0) PROBLEMS.push(where + ': непонятное поле «' + f + '» (опечатка?). Поля: ' + FIELDS.join(', ') + '.');
    });

    var id = String(src.id || src.nick).trim();
    var key = id.toLowerCase();
    if (seen[key]) {
      PROBLEMS.push(where + ': ссылка «' + id + '» уже занята участником «' + seen[key] + '». Поменяй ник или задай свой id.');
      return;
    }
    seen[key] = src.nick;

    var profile = src.profile || '';
    if (!profile && src.roblox) {
      if (/^\d+$/.test(String(src.roblox))) profile = 'https://www.roblox.com/users/' + src.roblox + '/profile';
      else PROBLEMS.push(where + ': в roblox должны быть только цифры, а там «' + src.roblox + '».');
    }

    var c = PLACEHOLDER.colors;
    if (src.colors) {
      if (src.colors.length === 2) c = src.colors;
      else PROBLEMS.push(where + ': в colors нужно ровно два цвета, например [\'#be1d0d\', \'#ff8fa3\'].');
    } else if (typeof src.hue === 'number') {
      c = ['hsl(' + src.hue + ' 78% 50%)', 'hsl(' + ((src.hue + 28) % 360) + ' 88% 72%)'];
    }

    var mains = (src.mains && src.mains.length) ? src.mains.map(function (name) {
      if (typeof name === 'object' && name) return name; // { name, icon } тоже можно
      if (!CREATURES[name]) PROBLEMS.push(where + ': существа «' + name + '» нет в списке CREATURES, картинки не будет.');
      return { name: name, icon: CREATURES[name] || '' };
    }) : PLACEHOLDER.mains.map(function (name) { return { name: name, icon: '' }; });

    out.push({
      order: n,
      id: id,
      key: key,
      nick: src.nick,
      rank: src.rank,
      name: src.name || '',
      subrole: src.subrole || '',
      profile: profile,
      a: c[0],
      b: c[1],
      about: src.about || PLACEHOLDER.about,
      mains: mains,
      skins: (src.skins && src.skins.length) ? src.skins : PLACEHOLDER.skins,
      contact: src.contact || ''
    });
  });
  // Порядок на сайте и в кнопках «← / →»: сначала по рангам, внутри ранга как в data.js
  out.sort(function (x, y) { return (RANK_KEYS.indexOf(x.rank) - RANK_KEYS.indexOf(y.rank)) || (x.order - y.order); });
  return out;
}

/* ---------- мелочи ---------- */

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function link(m) { return '#m/' + encodeURIComponent(m.id); }
function themeStyle(m) { return '--a:' + m.a + ';--b:' + m.b + ';'; }
function initial(m) { return esc(m.nick.charAt(0).toUpperCase()); }
function plural(n, one, few, many) {
  var d = n % 10, dd = n % 100;
  if (d === 1 && dd !== 11) return one;
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return few;
  return many;
}

// Плашка с ошибками в data.js. Показывается только у себя на компьютере, посетители её не видят.
function renderProblems() {
  if (!PROBLEMS.length) return '';
  var local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (!local) return '';
  var h = '<div class="warn" role="alert"><strong>Ошибки в data.js (' + PROBLEMS.length + '):</strong><ul>';
  PROBLEMS.forEach(function (p) { h += '<li>' + esc(p) + '</li>'; });
  return h + '</ul></div>';
}

/* ---------- главная ---------- */

function renderHub() {
  var h = '';
  h += '<header class="hub-head">';
  h += '<div class="eyebrow">Состав · ' + LIST.length + ' ' + plural(LIST.length, 'участник', 'участника', 'участников') + '</div>';
  h += '<h1><span class="ink ink-seq">' + esc(CLAN) + '</span></h1>';
  h += '</header>';
  var idx = 0;
  RANK_KEYS.forEach(function (r) {
    var list = LIST.filter(function (m) { return m.rank === r; });
    if (!list.length) return;
    h += '<section class="tier"><div class="tier-head"><h2>' + esc(RANKS[r].title) + '</h2><span class="eyebrow">' + list.length + '</span></div><div class="grid">';
    list.forEach(function (m) {
      h += '<a class="tile" href="' + link(m) + '" style="--i:' + idx + ';' + themeStyle(m) + '">';
      h += '<span class="emblem" aria-hidden="true">' + initial(m) + '</span>';
      h += '<span class="tile-text"><span class="tile-nick">' + esc(m.nick) + '</span>' + ((m.subrole || m.name) ? '<br><span class="tile-sub">' + esc(m.subrole || m.name) + '</span>' : '') + '</span>';
      h += '</a>';
      idx++;
    });
    h += '</div></section>';
  });
  return h;
}

/* ---------- страница участника ---------- */

function skinGradient(m, k) {
  var angle = 135 + k * 40;
  return 'linear-gradient(' + angle + 'deg, ' + m.a + ', ' + m.b + ' 62%, color-mix(in srgb, ' + m.a + ' 25%, #000))';
}

function renderMember(i) {
  var m = LIST[i];
  var prev = LIST[(i - 1 + LIST.length) % LIST.length];
  var next = LIST[(i + 1) % LIST.length];
  var h = '';
  h += '<div class="topbar"><a class="back" href="#hub">← Весь состав</a>';
  h += '<nav class="pager" aria-label="Соседние участники"><a href="' + link(prev) + '" aria-label="Предыдущий: ' + esc(prev.nick) + '">← ' + esc(prev.nick) + '</a>';
  h += '<a href="' + link(next) + '" aria-label="Следующий: ' + esc(next.nick) + '">' + esc(next.nick) + ' →</a></nav></div>';
  h += '<header class="hero"><span class="emblem" aria-hidden="true">' + initial(m) + '</span><div class="hero-text">';
  h += '<div class="eyebrow">' + esc(CLAN) + '</div>';
  h += '<h1>' + esc(m.nick) + '</h1>';
  if (m.name) h += '<p class="real">' + esc(m.name) + '</p>';
  if (m.profile) h += '<a class="profile-link" href="' + esc(m.profile) + '" target="_blank" rel="noopener noreferrer">Перейти в профиль</a>';
  else h += '<a class="profile-link">Перейти в профиль</a>';
  h += '<div class="pills"><span class="pill">' + esc(RANKS[m.rank].one) + '</span>';
  if (m.subrole) h += '<span class="pill">' + esc(m.subrole) + '</span>';
  h += '</div></div></header>';
  h += '<div class="sections">';
  if (m.about) h += '<section class="panel"><h2>О себе</h2><p>' + esc(m.about) + '</p></section>';
  if (m.mains.length) {
    h += '<section class="panel"><h2>Мейн существа</h2><ul class="chips">';
    m.mains.forEach(function (c) {
      var icon = c.icon ? '<img src="' + esc(c.icon) + '" alt="" width="36" height="36" loading="lazy">' : '';
      h += '<li>' + icon + esc(c.name || '') + '</li>';
    });
    h += '</ul></section>';
  }
  if (m.skins.length) {
    h += '<section class="panel wide"><h2>Скины</h2><div class="skins">';
    m.skins.forEach(function (s, k) {
      h += '<div class="skin"><div class="swatch" role="img" aria-label="Цвета скина ' + esc(s.name) + '" style="background:' + skinGradient(m, k) + '"></div>';
      h += '<div class="skin-name">' + esc(s.name) + '</div>';
      if (s.note) h += '<div class="skin-note">' + esc(s.note) + '</div>';
      h += '</div>';
    });
    h += '</div></section>';
  }
  if (m.contact) h += '<section class="panel"><h2>Контакты</h2><p class="mono">' + esc(m.contact) + '</p></section>';
  h += '</div>';
  return h;
}

/* ---------- переходы между страницами ---------- */

var app = document.getElementById('app');
var stage = document.getElementById('stage');

function findIndex(hash) {
  var byId = /^#m\/(.+)$/.exec(hash);
  if (byId) {
    var key;
    try { key = decodeURIComponent(byId[1]).toLowerCase(); } catch (e) { return -1; }
    for (var i = 0; i < LIST.length; i++) if (LIST[i].key === key) return i;
    return -1;
  }
  // Старые ссылки вида #m-02 (по номеру) из прошлой версии сайта
  var byNum = /^#m-(\d+)$/.exec(hash);
  if (byNum) {
    var n = parseInt(byNum[1], 10) - 1;
    if (n >= 0 && n < LIST.length) { history.replaceState(null, '', link(LIST[n])); return n; }
  }
  return -1;
}

function route() {
  var i = findIndex(location.hash || '#hub');
  if (i >= 0) {
    stage.setAttribute('style', themeStyle(LIST[i]));
    app.innerHTML = renderProblems() + renderMember(i);
    document.title = LIST[i].nick + ' · ' + CLAN;
  } else {
    stage.removeAttribute('style');
    app.innerHTML = renderProblems() + renderHub();
    document.title = CLAN;
  }
  window.scrollTo(0, 0);
}

if (PROBLEMS.length) console.warn('Ошибки в data.js:\n- ' + PROBLEMS.join('\n- '));
window.addEventListener('hashchange', route);
route();
