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
    { name: 'Любимый скин', note: 'Что в нём особенного' }
  ]
};

// Градиенты названий кланов (цвета по порядку слева направо) и распавшиеся кланы (зачёркнуты).
// Чтобы добавить клан: впиши его название сюда. Для составных («Plants vs Zombies») — список частей.
var CLAN_STYLE = {
  'Crimson Wardens of Sky': { colors: ['#5d1710', '#a72218', '#6e6f79', '#c1c1c3'], glow: '#d8362a' },
  'Sweet Infection': { colors: ['#2E3D39', '#fe00bd', '#f168f1', '#ebcad7'], glow: '#fe00bd', strike: '#ff3bd0', dead: true },
  'Sky Of Fading Twilight': { colors: ['#38aec5', '#286db8', '#194984', '#24256e', '#581e4b', '#8d2554', '#b93a7f'], glow: '#4a8fe0' },
  'Acid Hollow Syndicate': { colors: ['#006e57', '#008180', '#00bf90', '#c3f101'], glow: '#00e0a8', strike: '#c3f101', dead: true },
  'Plants vs Zombies': { dead: true, parts: [
    { text: 'Plants', colors: ['#faf20a', '#ddc446', '#e39d24', '#d48d11', '#9f4f16', '#21864c', '#1d5234', '#223521'], glow: '#f0b020', strike: '#faf20a' },
    { text: 'vs', colors: ['#35301c'], glow: '#9a8a50', strike: '#9a8a50' },
    { text: 'Zombies', colors: ['#4d5931', '#618b67', '#68280f', '#933f1b', '#775440'], glow: '#c8581f', strike: '#d0652a' }
  ] }
};
function gradSpan(text, colors, glow, strike) {
  var bg = colors.length > 1 ? 'linear-gradient(90deg,' + colors.join(',') + ')' : colors[0];
  return '<span class="gt" style="background-image:' + bg + ';--glow:' + glow + ';--strike:' + (strike || glow) + '">' + esc(text) + '</span>';
}
function clanHtml(name) {
  var st = CLAN_STYLE[name];
  if (!st) return esc(name);
  var inner = st.parts ? st.parts.map(function (p) { return gradSpan(p.text, p.colors, p.glow, p.strike); }).join(' ') : gradSpan(name, st.colors, st.glow, st.strike);
  return st.dead ? '<s class="clan-dead" title="Клан распался">' + inner + '</s>' : inner;
}

var FIELDS = ['nick', 'rank', 'roblox', 'profile', 'name', 'subrole', 'colors', 'hue', 'about', 'mains', 'skins', 'contact', 'id',
  'avatar', 'gallery', 'background', 'theme', 'effect', 'drips', 'music', 'scene', 'video', 'logo', 'figure', 'skins', 'about', 'group'];
if (typeof SCENES === 'undefined') var SCENES = {}; // сцены из папки scenes/ (если подключены в index.html)
var EFFECTS = ['rain', 'embers'];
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

    if (src.effect && EFFECTS.indexOf(src.effect) < 0) PROBLEMS.push(where + ': непонятный effect «' + src.effect + '». Можно: ' + EFFECTS.join(', ') + '.');
    if (src.music && !src.music.src) PROBLEMS.push(where + ': в music нет src — пути к mp3-файлу.');
    if (src.video && !src.video.src) PROBLEMS.push(where + ': в video нет src — пути к mp4-файлу.');
    if (src.video && src.video.eject != null && !(Number(src.video.eject) > 0)) PROBLEMS.push(where + ': video.eject — секунды от начала видео, числом (например 86).');
    if (src.scene && !SCENES[src.scene]) PROBLEMS.push(where + ': сцены «' + src.scene + '» нет. Есть: ' + (Object.keys(SCENES).join(', ') || 'никаких') + '. Подключён ли файл сцены в index.html?');

    out.push({
      order: n,
      id: id,
      key: key,
      nick: src.nick,
      rank: src.rank,
      name: src.name || '',
      subrole: src.subrole || '',
      group: src.group || '',
      profile: profile,
      a: c[0],
      b: c[1],
      about: src.about || PLACEHOLDER.about,
      mains: mains,
      skins: (src.skins && (Array.isArray(src.skins) ? src.skins.length : true)) ? src.skins : PLACEHOLDER.skins, // у сцены ultrakill skins — объект
      contact: src.contact || '',
      avatar: src.avatar || '',
      gallery: src.gallery || [],
      background: src.background || '',
      theme: src.theme || null,
      effect: EFFECTS.indexOf(src.effect) >= 0 ? src.effect : '',
      drips: !!src.drips,
      music: (src.music && src.music.src) ? src.music : null,
      video: (src.video && src.video.src) ? src.video : null,
      logo: src.logo || '',
      figure: src.figure || '',
      scene: (src.scene && SCENES[src.scene]) ? src.scene : ''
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
// Квадратик с аватаркой или первой буквой ника
function emblemHtml(m) {
  if (m.avatar) return '<span class="emblem has-img" aria-hidden="true"><img src="' + esc(m.avatar) + '" alt=""></span>';
  return '<span class="emblem" aria-hidden="true">' + initial(m) + '</span>';
}
function plural(n, one, few, many) {
  var d = n % 10, dd = n % 100;
  if (d === 1 && dd !== 11) return one;
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return few;
  return many;
}

function isLocal() { return location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname); }

// Плашка с ошибками в data.js. Показывается только у себя на компьютере, посетители её не видят.
function renderProblems() {
  if (!PROBLEMS.length) return '';
  if (!isLocal()) return '';
  var h = '<div class="warn" role="alert"><strong>Ошибки в data.js (' + PROBLEMS.length + '):</strong><ul>';
  PROBLEMS.forEach(function (p) { h += '<li>' + esc(p) + '</li>'; });
  return h + '</ul></div>';
}

/* ---------- главная ---------- */

function renderHub() {
  var h = '';
  h += '<div class="hub-banner hub-banner-l" aria-hidden="true"><img src="img/cws-flag.webp" alt=""></div>';
  h += '<div class="hub-banner hub-banner-r" aria-hidden="true"><img src="img/cws-flag.webp" alt=""></div>';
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
      h += emblemHtml(m);
      h += '<span class="tile-text"><span class="tile-nick' + (m.nick.length > 14 ? ' long' : '') + '">' + esc(m.nick) + '</span>' + ((m.subrole || m.name) ? '<br><span class="tile-sub">' + esc(m.subrole || m.name) + '</span>' : '') + '</span>';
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

// Арты в рамках по бокам карточки: раскладываются в две колонки примерно одной высоты
function railsHtml(m) {
  var L = [], R = [], hl = 0, hr = 0;
  m.gallery.forEach(function (f) {
    var r = f.ratio || 1;
    if (hl <= hr) { L.push(f); hl += r; } else { R.push(f); hr += r; }
  });
  function rail(cls, list) {
    if (!list.length) return '';
    return '<aside class="rail ' + cls + '" aria-label="Арты">' + list.map(function (f, idx) {
      var drips = (m.drips && idx === list.length - 1) ? '<span class="drips" aria-hidden="true"><i></i><i></i><i></i></span>' : '';
      return '<figure class="frame"><img src="' + esc(f.src) + '" alt="' + esc(f.alt || '') + '" loading="lazy">' + drips + '</figure>';
    }).join('') + '</aside>';
  }
  return rail('rail-l', L) + rail('rail-r', R);
}

function renderMember(i) {
  var m = LIST[i];
  var prev = LIST[(i - 1 + LIST.length) % LIST.length];
  var next = LIST[(i + 1) % LIST.length];
  var h = '<div class="card-layout' + (m.gallery.length ? ' has-rails' : '') + '"><div class="card-main">';
  h += '<div class="topbar"><a class="back" href="#hub">← Весь состав</a>';
  h += '<nav class="pager" aria-label="Соседние участники"><a href="' + link(prev) + '" aria-label="Предыдущий: ' + esc(prev.nick) + '">← ' + esc(prev.nick) + '</a>';
  h += '<a href="' + link(next) + '" aria-label="Следующий: ' + esc(next.nick) + '">' + esc(next.nick) + ' →</a></nav></div>';
  h += '<header class="hero">' + emblemHtml(m) + '<div class="hero-text">';
  h += '<div class="eyebrow group">' + clanHtml(CLAN) + '</div>';
  if (m.group) m.group.split(/\s*,\s*/).forEach(function (g) { if (g) h += '<div class="eyebrow group">' + clanHtml(g) + '</div>'; }); // каждая группировка с новой строки
  h += '<h1' + (m.nick.length > 14 ? ' class="long"' : '') + '>' + esc(m.nick) + '</h1>';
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
  if (Array.isArray(m.skins) && m.skins.length) {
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
  h += '</div>'; // .sections
  h += '</div>'; // .card-main
  h += railsHtml(m);
  h += '</div>'; // .card-layout
  return h;
}

/* ---------- фон страницы и эффекты ---------- */

var app = document.getElementById('app');
var stage = document.getElementById('stage');

function applyStage(m) {
  stage.setAttribute('style', themeStyle(m));
  stage.classList.toggle('has-bg', !!m.background);
  if (m.background) stage.style.setProperty('--bg-img', 'url("' + m.background + '")');
  if (m.theme) { for (var k in m.theme) stage.style.setProperty(k, m.theme[k]); }
  fxStart(m.effect || null);
}
function resetStage() { stage.removeAttribute('style'); stage.classList.remove('has-bg'); fxStart('embers'); }

// Сцена — целое оформление страницы со своей анимацией (например, лес у DasMotheus, файлы в scenes/)
var currentScene = '';
function setScene(name) {
  if (currentScene === name) return;
  if (currentScene) SCENES[currentScene].unmount();
  currentScene = name || '';
  if (currentScene) SCENES[currentScene].mount(stage);
}

/* Эффекты на фоне: 'rain' (тонкий кровавый дождь) и 'embers' (медленные угольки, на главной) */
var fx = { c: document.createElement('canvas'), mode: null, p: [], raf: 0, last: 0, w: 0, h: 0 };
fx.c.className = 'rain';
fx.c.setAttribute('aria-hidden', 'true');
stage.appendChild(fx.c);
fx.x = fx.c.getContext('2d');
var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function fxResize() {
  var d = Math.min(window.devicePixelRatio || 1, 2);
  fx.w = window.innerWidth; fx.h = window.innerHeight;
  fx.c.width = Math.round(fx.w * d); fx.c.height = Math.round(fx.h * d);
  fx.x.setTransform(d, 0, 0, d, 0, 0);
}
function fxMake(initial) {
  if (fx.mode === 'rain') {
    var sp = 11 + Math.random() * 11;
    return { x: Math.random() * (fx.w + 80) - 40, y: initial ? Math.random() * fx.h : -50, len: 26 + Math.random() * 46, vy: sp, vx: sp * 0.16, a: 0.45 + Math.random() * 0.4, wd: 1.5 + Math.random() * 1.5 };
  }
  return { x: Math.random() * fx.w, y: initial ? Math.random() * fx.h : fx.h + 10, r: 0.7 + Math.random() * 1.7, vy: -(0.15 + Math.random() * 0.45), ph: Math.random() * 6.28, a: 0.08 + Math.random() * 0.26, hot: Math.random() < 0.7 };
}
function fxFrame(t) {
  if (!fx.mode) return;
  var k = Math.min(3, (t - (fx.last || t)) / 16.67 || 1);
  fx.last = t;
  var g = fx.x;
  g.clearRect(0, 0, fx.w, fx.h);
  for (var i = 0; i < fx.p.length; i++) {
    var q = fx.p[i];
    if (fx.mode === 'rain') {
      q.x += q.vx * k; q.y += q.vy * k;
      if (q.y - q.len > fx.h) { fx.p[i] = fxMake(false); continue; }
      g.strokeStyle = 'rgba(255, 84, 84, ' + q.a + ')';
      g.lineWidth = q.wd; g.lineCap = 'round';
      g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - q.vx / q.vy * q.len, q.y - q.len); g.stroke();
    } else {
      q.y += q.vy * k; q.ph += 0.015 * k; q.x += Math.sin(q.ph) * 0.25 * k;
      if (q.y < -10) { fx.p[i] = fxMake(false); continue; }
      g.fillStyle = q.hot ? 'rgba(225, 70, 55, ' + q.a + ')' : 'rgba(190, 190, 205, ' + (q.a * 0.6) + ')';
      g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.2832); g.fill();
    }
  }
  fx.raf = window.requestAnimationFrame(fxFrame);
}
function fxStop() { fx.mode = null; window.cancelAnimationFrame(fx.raf); fx.c.classList.remove('on'); }
function fxStart(mode) {
  if (!mode || reduceMotion) { fxStop(); return; }
  if (fx.mode === mode) return;
  fxStop();
  fx.mode = mode; fxResize(); fx.p = [];
  var n = mode === 'rain' ? Math.round(fx.w / 6) : Math.round(fx.w / 34);
  for (var i = 0; i < n; i++) fx.p.push(fxMake(true));
  fx.c.classList.add('on');
  fx.last = 0;
  fx.raf = window.requestAnimationFrame(fxFrame);
}
window.addEventListener('resize', function () { if (fx.mode) fxResize(); });

/* ---------- музыка участников ----------
   Играет по кругу на странице участника, у которого есть music.
   Громкость меняется ползунком на главной и запоминается в браузере. */

var creditEl = document.getElementById('site-credit');
var musicEl = document.getElementById('profile-music');
var musicTitleEl = document.getElementById('music-title');
var homeVolumeEl = document.getElementById('home-volume');
var musicVolume = document.getElementById('music-volume');
var player = new Audio();
player.loop = true;
var anyMusic = LIST.some(function (m) { return m.music || m.video; });
var currentMusic = null; // музыка того, чья страница сейчас открыта
var pendingAutoplay = false;

if (typeof DEFAULT_VOLUME === 'number') musicVolume.value = DEFAULT_VOLUME;
try { var savedVol = localStorage.getItem('cws-volume'); if (savedVol !== null) musicVolume.value = savedVol; } catch (e) {}
function volume() { return Math.max(0, Math.min(1, Number(musicVolume.value) / 100)); }
player.volume = volume();

function setMusicBlockedUI(blocked) {
  musicEl.classList.toggle('needs-click', !!blocked);
  if (blocked) {
    musicEl.setAttribute('role', 'button');
    musicEl.setAttribute('tabindex', '0');
    musicEl.title = 'Нажмите, чтобы включить музыку';
  } else {
    musicEl.removeAttribute('role');
    musicEl.removeAttribute('tabindex');
    musicEl.removeAttribute('title');
  }
}

function startMusic() {
  if (!currentMusic) return;
  if (document.documentElement.classList.contains('ukm-playing')) return; // пока идёт видео на весь экран, музыка молчит
  player.volume = volume();
  var p = player.play();
  if (p && typeof p.then === 'function') {
    p.then(function () { pendingAutoplay = false; setMusicBlockedUI(false); })
     .catch(function () { if (currentMusic) { pendingAutoplay = true; setMusicBlockedUI(true); } });
  } else {
    pendingAutoplay = false; setMusicBlockedUI(false);
  }
}

function stopMusic() {
  pendingAutoplay = false;
  setMusicBlockedUI(false);
  player.pause();
  try { player.currentTime = 0; } catch (e) {}
}

function setMusic(music) {
  currentMusic = music;
  musicEl.hidden = !music;
  if (!music) { stopMusic(); return; }
  musicTitleEl.textContent = music.title || '';
  var url = new URL(music.src, location.href).href;
  if (player.src !== url) player.src = url;
  startMusic();
}

// Браузер не даёт включать звук, пока человек ничего не нажал на странице: ждём первого нажатия
['pointerdown', 'click', 'keydown', 'touchstart'].forEach(function (evt) {
  // passive: не мешаем браузеру сразу начинать прокрутку пальцем на телефоне
  document.addEventListener(evt, function () { if (pendingAutoplay && currentMusic) startMusic(); }, { capture: true, passive: true });
});
musicEl.addEventListener('click', function () { if (currentMusic && player.paused) startMusic(); });
musicEl.addEventListener('keydown', function (e) {
  if ((e.key === 'Enter' || e.key === ' ') && currentMusic && player.paused) { e.preventDefault(); startMusic(); }
});
musicVolume.addEventListener('input', function () {
  player.volume = volume();
  if (vid.el) vid.el.volume = volume();
  try { localStorage.setItem('cws-volume', musicVolume.value); } catch (e) {}
});

/* ---------- видео на фоне ----------
   У участника поле video: { src: 'video/файл.mp4', eject: 86 }.
   Видео (со звуком) играет фоном на его странице. На секунде eject зрителя выбрасывает на главную,
   а видео и звук продолжаются до конца. Если человек сам ушёл со страницы раньше, видео останавливается.
   Звук идёт через тот же ползунок «Громкость». */

var vid = { el: null, owner: '', cfg: null, ejected: false, blocked: false, ui: false };

function vidActive() { return !!(vid.el && vid.cfg && vid.el.getAttribute('src')); }

function vidEnsure() {
  if (vid.el) return vid.el;
  var v = document.createElement('video');
  v.className = 'bg-video';
  v.setAttribute('aria-hidden', 'true');
  v.setAttribute('playsinline', '');
  v.playsInline = true;
  v.preload = 'auto';
  v.disablePictureInPicture = true;
  v.addEventListener('timeupdate', vidTick);
  v.addEventListener('ended', vidEnd);
  v.addEventListener('error', function () {
    if (vidActive()) addProblem('Видео не воспроизводится: ' + vid.cfg.src + ' (файла нет или формат не подходит; нужен mp4 в кодеке H.264).');
  });
  stage.insertBefore(v, stage.firstChild);
  vid.el = v;
  return v;
}

// Плашка «нажми, чтобы включить звук» — когда браузер не разрешил звук без нажатия
function vidSync() {
  if (vid.blocked && vidActive()) {
    vid.ui = true;
    musicEl.hidden = false;
    musicTitleEl.textContent = 'Нажми, чтобы включить звук';
    setMusicBlockedUI(true);
  } else if (vid.ui) {
    vid.ui = false;
    setMusicBlockedUI(false);
    if (!currentMusic) musicEl.hidden = true;
  }
}

function vidUnmute() {
  if (!vid.blocked || !vid.el) return;
  vid.blocked = false;
  vid.el.muted = false;
  vid.el.volume = volume();
  if (vid.el.paused) { var p = vid.el.play(); if (p && p.catch) p.catch(function () {}); }
  vidSync();
}

function vidStart(m) {
  var v = vidEnsure();
  vid.owner = m.id; vid.cfg = m.video; vid.ejected = false; vid.blocked = false;
  v.src = m.video.src;
  v.muted = false;
  v.volume = volume();
  var p = v.play();
  if (p && typeof p.catch === 'function') {
    p.catch(function () {
      // звук без нажатия не разрешили: играем без звука и ждём первого нажатия
      if (!vidActive()) return;
      vid.blocked = true;
      v.muted = true;
      var q = v.play(); if (q && q.catch) q.catch(function () {});
      vidSync();
    });
  }
}

function vidStop() {
  if (!vid.el) return;
  vid.el.pause();
  vid.el.classList.remove('on');
  vid.el.removeAttribute('src');
  vid.el.load();
  vid.owner = ''; vid.cfg = null; vid.ejected = false; vid.blocked = false;
  stage.classList.remove('has-video');
  vidSync();
}

function vidShow(on) {
  stage.classList.toggle('has-video', on);
  if (vid.el) vid.el.classList.toggle('on', on);
}

function vidEnd() {
  if (vid.el) vid.el.classList.remove('on');
  stage.classList.remove('has-video');
  setTimeout(function () { if (vid.el && vid.el.ended) vidStop(); }, 900);
}

function vidOnOwnerPage() {
  var i = findIndex(location.hash || '#hub');
  return i >= 0 && LIST[i].id === vid.owner;
}

function vidTick() {
  var v = vid.el;
  if (!v || !vid.cfg || vid.ejected) return;
  var at = Number(vid.cfg.eject);
  if (!(at > 0) || v.currentTime < at) return;
  vid.ejected = true;
  if (!vidOnOwnerPage()) return;
  app.classList.add('eject'); // страницу трясёт и выбрасывает на главную
  setTimeout(function () {
    app.classList.remove('eject');
    if (vidOnOwnerPage()) location.hash = '#hub';
  }, 520);
}

// Для сцен: включить видео участника сейчас / выключить
function vidPlay(m) { if (m && m.video) { vidStart(m); vidShow(true); vidSync(); } }
function vidPlaying() { return vidActive() && !vid.el.ended; }

// Вызывается при каждом переходе: m — открытый участник или null на главной
function vidRoute(m) {
  var playing = vidActive() && !vid.el.ended;
  // сцена с manualVideo сама решает, когда включать видео (например, по кнопке «Воспроизвести»)
  var manual = m && m.scene && SCENES[m.scene].manualVideo;
  if (m && m.video && manual) {
    if (playing && vid.owner !== m.id && !vid.ejected) vidStop();
  } else if (m && m.video) {
    if (!(playing && vid.owner === m.id)) vidStart(m);
  } else if (playing && !vid.ejected) {
    vidStop(); // человек ушёл сам, не дожидаясь вылета
  }
  // картинку видно на главной и на странице хозяина видео; звук продолжается везде
  vidShow(vidActive() && (!m || vid.owner === m.id));
  vidSync();
}

['pointerdown', 'click', 'keydown', 'touchstart'].forEach(function (evt) {
  document.addEventListener(evt, vidUnmute, { capture: true, passive: true });
});

/* ---------- режим «Смотреть лес» ----------
   Блоки страницы уезжают вниз, остаются аватарка, ник и сама сцена со всеми её зверями.
   Кнопку для него показывают сцены (scenes/forest.js, scenes/winter.js).
   Выйти: та же кнопка или Esc (прокрутка режим не выключает — так удобнее смотреть). */

function sceneView(on) {
  if (on === undefined) on = !stage.classList.contains('view-scene');
  stage.classList.toggle('view-scene', !!on);
  if (on) window.scrollTo({ top: 0, behavior: 'smooth' });
  document.dispatchEvent(new CustomEvent('sceneview', { detail: !!on }));
  return !!on;
}
function viewOn() { return stage.classList.contains('view-scene'); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && viewOn()) sceneView(false); });

/* ---------- переходы между страницами ---------- */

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
  var isHome = i < 0;
  creditEl.hidden = !isHome || typeof CREDIT === 'undefined' || !CREDIT;
  homeVolumeEl.hidden = !anyMusic; // ползунок на всех страницах
  if (viewOn()) sceneView(false);
  if (!isHome) {
    var m = LIST[i];
    applyStage(m);
    app.className = 'wrap' + (m.gallery.length ? ' wrap-wide' : '');
    app.innerHTML = renderProblems() + renderMember(i);
    document.title = m.nick + ' · ' + CLAN;
    setScene(m.scene);
    if (m.scene && SCENES[m.scene].decorate) SCENES[m.scene].decorate(app, m);
    // сцена с holdMusic сама включает музыку (например, после экрана загрузки)
    setMusic(m.scene && SCENES[m.scene].holdMusic ? null : m.music);
    vidRoute(m);
  } else {
    setScene('');
    resetStage();
    app.className = 'wrap';
    app.innerHTML = renderProblems() + renderHub();
    document.title = CLAN;
    setMusic(null);
    vidRoute(null);
  }
  window.scrollTo(0, 0);
}

if (typeof CREDIT !== 'undefined' && CREDIT) creditEl.textContent = CREDIT;
if (PROBLEMS.length) console.warn('Ошибки в data.js:\n- ' + PROBLEMS.join('\n- '));
window.addEventListener('hashchange', route);
route();

/* ---------- проверка файлов: только у себя на компьютере ----------
   Ищет опечатки в путях к картинкам и музыке и «опасные» имена файлов
   (на Netlify «A.png» и «a.png» — разные файлы, пробелы и русские буквы тоже могут подвести) */
function checkFiles() {
  var files = [];
  Object.keys(CREATURES).forEach(function (k) { files.push([CREATURES[k], 'Существо «' + k + '»', 'img']); });
  LIST.forEach(function (m) {
    var who = '«' + m.nick + '»';
    if (m.avatar) files.push([m.avatar, 'Аватарка ' + who, 'img']);
    if (m.background) files.push([m.background, 'Фон ' + who, 'img']);
    m.gallery.forEach(function (g) { files.push([g.src, 'Арт ' + who, 'img']); });
    if (m.music) files.push([m.music.src, 'Музыка ' + who, 'audio']);
    if (m.video) files.push([m.video.src, 'Видео ' + who, 'audio']);
    if (m.logo) files.push([m.logo, 'Логотип ' + who, 'img']);
    if (m.figure) files.push([m.figure, 'Картинка меню ' + who, 'img']);
    if (m.skins) { ['main', 'personal'].forEach(function (k) { var sk = m.skins[k]; if (!sk) return; (sk.images || []).forEach(function (it) { if (it.img) files.push([it.img, 'Скин ' + sk.tag + ' ' + who, 'img']); }); ['palette', 'material', 'mutation', 'favorite'].forEach(function (f) { if (sk[f] && sk[f].icon) files.push([sk[f].icon, 'Скин ' + sk.tag + ' (' + f + ') ' + who, 'img']); }); if (sk.palette && sk.palette.colors) files.push([sk.palette.colors, 'Цвета палитры ' + sk.tag + ' ' + who, 'img']); }); }
  });
  var seen = {};
  files.forEach(function (f) {
    var src = f[0];
    if (!src || seen[src]) return;
    seen[src] = true;
    var name = src.split('/').pop();
    if (/[A-Z\s]|[^\x00-\x7F]/.test(name)) {
      addProblem(f[1] + ': в имени файла «' + name + '» большие или русские буквы либо пробел — на сайте может не открыться. ' +
        'Переименуй (маленькие латинские буквы, вместо пробела «-») или запусти tools/optimize_images.py.');
    }
    var missing = function () { addProblem(f[1] + ': файл не найден — ' + src + ' (опечатка в пути или файл не положили в папку).'); };
    if (f[2] === 'img') { var im = new Image(); im.onerror = missing; im.src = src; }
    else { var au = new Audio(); au.preload = 'metadata'; au.onerror = missing; au.src = src; }
  });
}
function addProblem(text) {
  PROBLEMS.push(text);
  console.warn(text);
  var old = app.querySelector('.warn'), html = renderProblems();
  if (old) old.outerHTML = html; else app.insertAdjacentHTML('afterbegin', html);
}
if (isLocal()) checkFiles();
