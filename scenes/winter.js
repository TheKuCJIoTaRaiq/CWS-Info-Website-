/* ============================================================
   СЦЕНА «ЗИМНИЙ ЛЕС» — страница Розы.
   Включается у участника полем scene: 'winter' в data.js.

   Что здесь (этап 1):
     • зимний лес из слоёв: небо, северное сияние, горы, дальний ельник,
       замёрзшее озеро, домик с тёплыми окнами и дымом, заснеженные ели,
       высокие стволы, сугробы, еловые лапы с шишками по краям;
     • погода, которую можно переключать (или пусть меняется сама):
       северное сияние, звездопад, розовый закат, золотой вечер,
       снегопад, метель, морозный туман, солнечный мороз;
     • снег, искры «алмазной пыли» и падающие звёзды — на canvas поверх леса;
     • слои двигаются при прокрутке и за мышью, как в лесу DasMotheus.

   Цвета всего леса — переменные (--sky0, --fir, --snow…), у каждой погоды
   свой набор (WEATHER ниже). При смене погоды браузер плавно перетекает
   от одного набора к другому.
   ============================================================ */

var SCENES = window.SCENES || {};
window.SCENES = SCENES;

(function () {
  var W = 1600, H = 1000; // размер «холста» леса, он растягивается на весь экран
  var FONTS = 'https://fonts.googleapis.com/css2?family=Yeseva+One&family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap';
  var STORE = 'cws-winter-weather';
  var CHANGE_MS = 5000; // сколько длится переход от одной погоды к другой

  /* ---------- погода ----------
     c — цвета леса, v — числа (прозрачность звёзд, сияния, тумана, где солнце/луна),
     p — снег и искры на canvas: snow — сколько снега, size — размер, fall — скорость,
         wind — ветер, sparkle — алмазная пыль, shoot — падающие звёзды */
  var WEATHER = {
    aurora: {
      name: 'Северное сияние', temp: -24,
      c: { sky0: '#030811', sky1: '#08192a', sky2: '#13363a', glow: '#a8f7c6', disc: '#eef4e6', cloudc: '#1a2e3a',
        mtnf: '#132838', mtn: '#0d1e2b', peak: '#3b6170', firf: '#0b1a24', fir: '#091720', fs: '#3f6773', fir2: '#050e14', fs2: '#2f525e',
        trunk: '#040b10', snow: '#2e5261', shade: '#162d3b', ice: '#1b3b46', icehi: '#6fb8a8', rock: '#0a151c', wood: '#1d1611', fog: '#2b4b55' },
      v: { stars: 1, aur: 1, discA: 0.95, dx: 1300, dy: 150, cloud: 0, fogA: 0.22, veil: 0, frost: 0.18, lamp: 1, win: 1, wind: 0.15 },
      p: { snow: 0.14, size: 1, fall: 0.55, wind: 0.15, sparkle: 0, shoot: 0.2 }
    },
    starfall: {
      name: 'Звездопад', temp: -19,
      c: { sky0: '#02040b', sky1: '#081227', sky2: '#1b2848', glow: '#c9d6ff', disc: '#f1f0e6', cloudc: '#1c2440',
        mtnf: '#141d36', mtn: '#0e152a', peak: '#3d4c70', firf: '#0b1022', fir: '#0a0f1e', fs: '#46557a', fir2: '#050812', fs2: '#334063',
        trunk: '#04060d', snow: '#34426a', shade: '#1a2342', ice: '#1d2a4a', icehi: '#8296c8', rock: '#0a0d19', wood: '#1d1611', fog: '#28345a' },
      v: { stars: 1, aur: 0.12, discA: 0.9, dx: 300, dy: 170, cloud: 0, fogA: 0.15, veil: 0, frost: 0.1, lamp: 1, win: 1, wind: 0.05 },
      p: { snow: 0.05, size: 0.9, fall: 0.4, wind: 0.05, sparkle: 0, shoot: 1 }
    },
    sunset: {
      name: 'Розовый закат', temp: -12,
      c: { sky0: '#3a1640', sky1: '#b9336d', sky2: '#ff9a8a', glow: '#ffc79a', disc: '#fff0d6', cloudc: '#c25483',
        mtnf: '#93406e', mtn: '#6c2958', peak: '#f5a9c4', firf: '#58224a', fir: '#2f1032', fs: '#e9a0c2', fir2: '#200a24', fs2: '#c27aa3',
        trunk: '#1f0b23', snow: '#f2b5cf', shade: '#ae73a4', ice: '#c78ab4', icehi: '#ffd3df', rock: '#3a1838', wood: '#3a1e24', fog: '#d97fa6' },
      v: { stars: 0.12, aur: 0, discA: 1, dx: 760, dy: 455, cloud: 0.35, fogA: 0.2, veil: 0, frost: 0.05, lamp: 0.8, win: 0.75, wind: 0.2 },
      p: { snow: 0.1, size: 1, fall: 0.5, wind: 0.25, sparkle: 0.15, shoot: 0 }
    },
    golden: {
      name: 'Золотой вечер', temp: -9,
      c: { sky0: '#3f2418', sky1: '#cf6a2a', sky2: '#ffc55e', glow: '#ffe28a', disc: '#fff5c4', cloudc: '#e08a44',
        mtnf: '#a75b31', mtn: '#7b3f22', peak: '#ffd59a', firf: '#5d2f1b', fir: '#2f190e', fs: '#f3c58a', fir2: '#21110a', fs2: '#d39a62',
        trunk: '#1f1008', snow: '#f6d29c', shade: '#c38d5e', ice: '#e2a66e', icehi: '#fff0c0', rock: '#3b2214', wood: '#3a2416', fog: '#e8a868' },
      v: { stars: 0, aur: 0, discA: 1, dx: 1150, dy: 420, cloud: 0.3, fogA: 0.18, veil: 0, frost: 0, lamp: 0.6, win: 0.55, wind: 0.15 },
      p: { snow: 0.06, size: 1, fall: 0.45, wind: 0.2, sparkle: 0.45, shoot: 0 }
    },
    snowfall: {
      name: 'Снегопад', temp: -7,
      c: { sky0: '#7f8e9d', sky1: '#aab7c2', sky2: '#d4dbe0', glow: '#ffffff', disc: '#f4f6f7', cloudc: '#c3ccd3',
        mtnf: '#a7b4be', mtn: '#8d9ba7', peak: '#c3ccd3', firf: '#6c7a86', fir: '#36424c', fs: '#e6ecef', fir2: '#28323a', fs2: '#d2dbe0',
        trunk: '#262e35', snow: '#eef2f4', shade: '#b6c3cc', ice: '#c4d0d8', icehi: '#f2f6f8', rock: '#3c464e', wood: '#3a2c22', fog: '#dde3e7' },
      v: { stars: 0, aur: 0, discA: 0.18, dx: 1100, dy: 250, cloud: 1, fogA: 0.45, veil: 0.06, frost: 0.25, lamp: 0.55, win: 0.5, wind: 0.3 },
      p: { snow: 1, size: 1.15, fall: 0.9, wind: 0.35, sparkle: 0, shoot: 0 }
    },
    blizzard: {
      name: 'Метель', temp: -31,
      c: { sky0: '#8c99a6', sky1: '#b7c1ca', sky2: '#dfe4e8', glow: '#ffffff', disc: '#f4f6f7', cloudc: '#cfd6dc',
        mtnf: '#c4ccd3', mtn: '#aeb8c1', peak: '#d2d8dd', firf: '#8d99a3', fir: '#3d4851', fs: '#eef2f4', fir2: '#2b343c', fs2: '#dfe6ea',
        trunk: '#2a3239', snow: '#f1f4f6', shade: '#c2ccd3', ice: '#d4dce2', icehi: '#f6f8f9', rock: '#47515a', wood: '#3a2c22', fog: '#e9edf0' },
      v: { stars: 0, aur: 0, discA: 0.05, dx: 1100, dy: 250, cloud: 1, fogA: 0.75, veil: 0.32, frost: 0.85, lamp: 0.8, win: 0.6, wind: 1 },
      p: { snow: 2.1, size: 0.8, fall: 1.4, wind: 5.5, sparkle: 0, shoot: 0 }
    },
    fog: {
      name: 'Морозный туман', temp: -15,
      c: { sky0: '#9fa9b0', sky1: '#bfc7cc', sky2: '#d9dee1', glow: '#fff6e0', disc: '#fbf6ea', cloudc: '#c9cfd3',
        mtnf: '#c6cdd2', mtn: '#b3bcc2', peak: '#d0d6da', firf: '#a0aab1', fir: '#4f5a61', fs: '#dfe5e8', fir2: '#3a444b', fs2: '#ccd5da',
        trunk: '#3a4248', snow: '#e8ecee', shade: '#bec8ce', ice: '#cdd5da', icehi: '#eef2f4', rock: '#59636a', wood: '#43352b', fog: '#e4e8ea' },
      v: { stars: 0, aur: 0, discA: 0.3, dx: 520, dy: 300, cloud: 0.5, fogA: 1, veil: 0.12, frost: 0.45, lamp: 0.75, win: 0.7, wind: 0.05 },
      p: { snow: 0.12, size: 0.7, fall: 0.25, wind: 0.08, sparkle: 0.25, shoot: 0 }
    },
    diamond: {
      name: 'Солнечный мороз', temp: -28,
      c: { sky0: '#2f6fb5', sky1: '#86bfe6', sky2: '#e6f3f9', glow: '#fff3b8', disc: '#fffbe6', cloudc: '#ffffff',
        mtnf: '#9cc1dc', mtn: '#74a2c4', peak: '#ffffff', firf: '#477092', fir: '#1c3a4c', fs: '#ffffff', fir2: '#132b38', fs2: '#eaf4fa',
        trunk: '#182a35', snow: '#ffffff', shade: '#a6c6dc', ice: '#bde0f1', icehi: '#ffffff', rock: '#2a3f4c', wood: '#4a3424', fog: '#eaf5fb' },
      v: { stars: 0, aur: 0, discA: 1, dx: 420, dy: 210, cloud: 0.15, fogA: 0.15, veil: 0, frost: 0.7, lamp: 0.15, win: 0.2, wind: 0.05 },
      p: { snow: 0, size: 1, fall: 0.3, wind: 0.05, sparkle: 1, shoot: 0 }
    }
  };
  var ORDER = ['aurora', 'starfall', 'sunset', 'golden', 'snowfall', 'blizzard', 'fog', 'diamond'];
  var COLOR_VARS = Object.keys(WEATHER.aurora.c);
  var NUM_VARS = Object.keys(WEATHER.aurora.v);

  /* ---------- мелочи ---------- */

  function seeded(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  // Переменные с цветами регистрируем, чтобы браузер умел плавно их менять
  var registered = false;
  function registerVars() {
    if (registered || !(window.CSS && CSS.registerProperty)) return;
    registered = true;
    COLOR_VARS.forEach(function (k) {
      try { CSS.registerProperty({ name: '--' + k, syntax: '<color>', inherits: true, initialValue: '#000000' }); } catch (e) {}
    });
    NUM_VARS.forEach(function (k) {
      try { CSS.registerProperty({ name: '--' + k, syntax: '<number>', inherits: true, initialValue: '0' }); } catch (e) {}
    });
  }
  function loadFonts() {
    if (document.getElementById('winter-fonts')) return;
    var l = document.createElement('link');
    l.id = 'winter-fonts'; l.rel = 'stylesheet'; l.href = FONTS;
    document.head.appendChild(l);
  }

  /* ---------- рисунки ---------- */

  // Заснеженная ель: ярусы лап снизу вверх, на каждом — снег сверху.
  // dc / sc — классы цвета хвои и снега (у дальних, средних и ближних елей свои)
  function fir(x, base, h, R, dc, sc) {
    var w = h * (0.3 + R() * 0.08), tiers = 6 + Math.floor(R() * 3), top = base - h, s = '';
    s += '<rect class="' + dc + '" x="' + n(x - h * 0.02) + '" y="' + n(base - h * 0.14) + '" width="' + n(h * 0.04) + '" height="' + n(h * 0.14) + '"/>';
    var tops = [];
    for (var t = 0; t <= tiers; t++) tops.push(top + h * 0.86 * Math.pow(t / tiers, 0.92));
    for (t = tiers - 1; t >= 0; t--) { // снизу вверх: верхние ярусы ложатся на нижние
      var f = (t + 1) / tiers, ty = tops[t + 1], ay = t === 0 ? top : tops[t] - h * 0.05;
      var tw = w * (0.16 + 0.84 * f) * (0.9 + R() * 0.2), drop = h * 0.032;
      var lx = x - tw, rx = x + tw * (0.9 + R() * 0.18), seg = 5 + Math.floor(R() * 3), step = (rx - lx) / seg;
      var p = 'M' + n(x) + ' ' + n(ay) + 'Q' + n(x - tw * 0.3) + ' ' + n(ty - drop * 2) + ' ' + n(lx) + ' ' + n(ty + drop);
      for (var k = 1; k <= seg; k++) {
        var sx = lx + step * k;
        p += 'L' + n(sx - step * 0.5) + ' ' + n(ty - drop * (0.2 + R() * 0.6)) + 'L' + n(sx) + ' ' + n(ty + drop * (0.5 + R() * 0.9));
      }
      p += 'Q' + n(x + tw * 0.3) + ' ' + n(ty - drop * 2) + ' ' + n(x) + ' ' + n(ay) + 'Z';
      // снег: шапка на верхней стороне яруса, свет падает слева
      var sy = ty - drop * 0.4;
      var sn = 'M' + n(x) + ' ' + n(ay + 1) +
        'Q' + n(x - tw * 0.32) + ' ' + n(sy - drop * 1.7) + ' ' + n(lx + tw * 0.05) + ' ' + n(sy + drop * 0.7) +
        'Q' + n(x - tw * 0.55) + ' ' + n(sy - drop * 0.2) + ' ' + n(x - tw * 0.22) + ' ' + n(sy - drop * 0.8) +
        'Q' + n(x + tw * 0.05) + ' ' + n(sy - drop * 0.2) + ' ' + n(x + tw * 0.55) + ' ' + n(sy - drop * 0.3) +
        'Q' + n(x + tw * 0.2) + ' ' + n(sy - drop * 2.4) + ' ' + n(x) + ' ' + n(ay + 1) + 'Z';
      s += '<path class="' + dc + '" d="' + p + '"/><path class="' + sc + '" d="' + sn + '"/>';
    }
    return s;
  }

  // Маленькая дальняя ёлка — просто силуэт
  function farFir(x, base, h, R) {
    var w = h * (0.22 + R() * 0.08), p = 'M' + n(x) + ' ' + n(base - h);
    for (var t = 1; t <= 4; t++) {
      var y = base - h + h * t / 4, ww = w * t / 4;
      p += 'L' + n(x - ww) + ' ' + n(y) + 'L' + n(x - ww * 0.45) + ' ' + n(y - h * 0.06);
    }
    p += 'L' + n(x - w * 0.45) + ' ' + n(base) + 'L' + n(x + w * 0.45) + ' ' + n(base);
    for (t = 4; t >= 1; t--) {
      var y2 = base - h + h * t / 4, w2 = w * t / 4;
      p += 'L' + n(x + w2 * 0.45) + ' ' + n(y2 - h * 0.06) + 'L' + n(x + w2) + ' ' + n(y2);
    }
    return p + 'Z';
  }

  // Высокий голый ствол с короткими обломанными ветками (как в старом лесу), на ветках снег
  function tallTrunk(x, w, lean, R) {
    var s = '<path class="c-trunk" d="M' + n(x - w / 2) + ' ' + (H + 10) + 'L' + n(x - w * 0.32 + lean) + ' -20L' + n(x + w * 0.32 + lean) + ' -20L' + n(x + w / 2) + ' ' + (H + 10) + 'Z"/>';
    for (var i = 0; i < 7; i++) {
      var y = 80 + i * 105 + R() * 40, side = R() < 0.5 ? -1 : 1, len = 40 + R() * 90;
      var bx = x + lean * (1 - y / H) + side * w * 0.3, ex = bx + side * len, ey = y - len * (0.35 + R() * 0.4);
      s += '<path class="c-trunk" d="M' + n(bx) + ' ' + n(y + 5) + 'L' + n(ex) + ' ' + n(ey) + 'L' + n(bx) + ' ' + n(y - 5) + 'Z"/>';
      s += '<path class="c-fs2" d="M' + n(bx) + ' ' + n(y - 5) + 'L' + n(ex) + ' ' + n(ey) + 'L' + n(bx + side * len * 0.5) + ' ' + n(y - 3 - len * 0.22) + 'Z"/>';
    }
    // снег, налипший на ствол с одной стороны
    s += '<path class="c-fs2" opacity=".55" d="M' + n(x - w / 2) + ' ' + (H + 10) + 'L' + n(x - w * 0.32 + lean) + ' -20L' + n(x - w * 0.2 + lean) + ' -20L' + n(x - w * 0.34) + ' ' + (H + 10) + 'Z"/>';
    return s;
  }

  // Еловая лапа, свисающая сверху (рамка сцены): стебель, веточки в хвое, комья снега, шишки
  function bough(x, y, len, ang, R, flip) {
    var d = flip ? -1 : 1, rad = ang * Math.PI / 180, sag = len * 0.16;
    function at(t) { return [x + Math.cos(rad) * len * t * d, y + Math.sin(rad) * len * t + sag * t * t]; }
    var stem = '', needles = '', snow = '', cones = '', twigs = 0;
    var e = at(1), m = at(0.5);
    stem = '<path class="c-trunk" d="M' + n(x) + ' ' + n(y - 7) + 'Q' + n(m[0]) + ' ' + n(m[1] - 8) + ' ' + n(e[0]) + ' ' + n(e[1]) + 'Q' + n(m[0]) + ' ' + n(m[1] + 4) + ' ' + n(x) + ' ' + n(y + 7) + 'Z"/>';
    for (var t = 0.03; t < 1; t += 0.038) {
      var p = at(t), q = at(t + 0.01), sa = Math.atan2(q[1] - p[1], q[0] - p[0]);
      var side = twigs++ % 2 ? 1 : -1, tl = (70 - t * 40) * (0.85 + R() * 0.3);
      var ta = sa + side * (0.75 + R() * 0.25) + 0.25; // веточки чуть свисают
      var tx = p[0] + Math.cos(ta) * tl, ty = p[1] + Math.sin(ta) * tl;
      needles += 'M' + n(p[0]) + ' ' + n(p[1]) + 'L' + n(tx) + ' ' + n(ty);
      for (var k = 0; k <= 6; k++) { // хвоинки ёлочкой вдоль веточки
        var f = k / 6, nx = p[0] + (tx - p[0]) * f, ny = p[1] + (ty - p[1]) * f, nl = 19 * (1 - f * 0.45) + R() * 5;
        for (var sd = -1; sd <= 1; sd += 2) {
          var na = ta + sd * 1.0 + 0.35;
          needles += 'M' + n(nx) + ' ' + n(ny) + 'L' + n(nx + Math.cos(na) * nl) + ' ' + n(ny + Math.sin(na) * nl);
        }
      }
      // снег лежит сверху на веточке комьями
      if (R() < 0.8) {
        for (var c = 0; c < 2; c++) {
          var cf = 0.12 + c * 0.3, cx = p[0] + (tx - p[0]) * cf, cy = p[1] + (ty - p[1]) * cf - 5;
          snow += '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n((8 - c * 2.5) * (0.8 + R() * 0.4)) + '" ry="' + n((4.5 - c) * (0.8 + R() * 0.4)) + '" transform="rotate(' + n(ta * 57.3 + (flip ? 180 : 0)) + ' ' + n(cx) + ' ' + n(cy) + ')"/>';
        }
      }
      if (t > 0.3 && t < 0.85 && R() < 0.22) cones += cone(p[0] + (tx - p[0]) * 0.35, p[1] + (ty - p[1]) * 0.35 + 8, 0.85 + R() * 0.35);
    }
    return stem + '<path class="c-fir2s" d="' + needles + '" stroke-width="3.4" stroke-linecap="round" fill="none"/>' + cones + '<g class="c-fs">' + snow + '</g>';
  }

  // Шишка: чешуйки ромбиками, сверху шапочка снега
  function cone(x, y, k) {
    var s = '<g transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + n(k) + ')">' +
      '<path d="M0 -4L0 2" stroke="#3a2618" stroke-width="2"/>' +
      '<ellipse cx="0" cy="16" rx="9" ry="15" fill="#5a3a22"/>';
    for (var r = 0; r < 5; r++) {
      for (var c = -1; c <= 1; c++) {
        if (r === 0 && c !== 0) continue;
        var px = c * 5 + (r % 2 ? 2.5 : 0) - 1, py = 5 + r * 5.5;
        s += '<path d="M' + px + ' ' + py + 'l3.5 3l-3.5 3l-3.5-3z" fill="#7a5130" stroke="#3a2618" stroke-width=".7"/>';
      }
    }
    return s + '<ellipse class="c-fs" cx="0" cy="3" rx="8" ry="3.5"/></g>';
  }

  // Домик на скале: тёплые окна, снег на крыше, дым из трубы
  function cabin(x, y) {
    var s = '<g class="w-cabin" transform="translate(' + x + ' ' + y + ')">';
    s += '<path class="c-rock" d="M-120 40L-96 4L-60 -6L-20 0L40 -8L86 2L118 40Z"/>' +
      '<path class="c-snow" d="M-104 18L-92 4L-60 -6L-20 0L40 -8L86 2L100 14L60 6L20 9L-30 6L-70 4Z" opacity=".9"/>';
    s += '<rect class="c-wood" x="-54" y="-58" width="104" height="58"/>';
    for (var i = 0; i < 6; i++) s += '<path d="M-54 ' + (-50 + i * 9) + 'H50" stroke="#000" stroke-opacity=".25" stroke-width="1"/>';
    s += '<g class="w-win">' +
      '<circle cx="-24" cy="-30" r="46" fill="url(#wWinGlow)"/><circle cx="24" cy="-30" r="40" fill="url(#wWinGlow)"/>' +
      '<rect x="-34" y="-40" width="18" height="20" fill="#ffd66b"/><rect x="16" y="-40" width="16" height="20" fill="#ffc94d"/>' +
      // кошка в окне — видно, если заглянуть в домик (тайна)
      '<path class="w-cat" d="M-31 -20v-9l2-4l2 3h4l2-3l2 4v9z" fill="#2a1d14"/>' +
      '<path d="M-25 -40V-20M-34 -30H-16M24 -40V-20M16 -30H32" stroke="#4a2e16" stroke-width="2"/></g>';
    s += '<path class="c-wood" d="M-66 -54L0 -100L64 -54Z"/>' +
      '<path class="c-roof" d="M-74 -52L0 -106L72 -52L62 -48L0 -94L-64 -48Z"/>' +
      '<path class="c-roof" d="M-74 -52L-64 -48L-64 -42L-70 -44Z" opacity=".8"/>';
    s += '<rect class="c-wood" x="26" y="-112" width="14" height="32"/><rect class="c-roof" x="24" y="-116" width="18" height="6" rx="2"/>';
    // дым: несколько клубов поднимаются по очереди, ветер их сносит
    s += '<g class="w-smoke" transform="translate(33 -120)">';
    for (var p = 0; p < 6; p++) s += '<circle class="puff" r="9" style="animation-delay:' + (-p * 1.5) + 's"/>';
    s += '<path class="w-heart" d="M0 6C-14-4-10-16 0-9C10-16 14-4 0 6Z"/>';
    s += '</g></g>';
    return s;
  }

  // Фонарь. post — на столбе (свет ложится кругом на снег), иначе висит на цепочке (chain — длина).
  // Нажми — погаснет или загорится. Яркость зависит от погоды (--lamp)
  function lamp(x, y, k, post, chain) {
    var s = '<g class="w-lamp" data-lamp="' + x + '" transform="translate(' + x + ' ' + y + ') scale(' + k + ')">';
    if (post) {
      s += '<ellipse class="pool" cx="0" cy="' + post + '" rx="150" ry="34" fill="url(#wLampPool)"/>' +
        '<rect class="c-trunk" x="-5" y="-6" width="10" height="' + (post + 4) + '"/>' +
        '<path class="c-trunk" d="M-5 -6h40v6h-40z"/><path d="M30 0v10" stroke="#20160f" stroke-width="2"/>' +
        '<path class="c-fs2" d="M-7 -10h44q2 4-2 5h-40q-4-1-2-5z"/>';
      s += '<g transform="translate(30 10)">';
    } else {
      s += '<path d="M0 ' + (-chain) + 'V0" stroke="#2a2420" stroke-width="2" stroke-dasharray="3 2"/>';
      s += '<g>';
    }
    s += '<circle class="halo" cx="0" cy="22" r="170" fill="url(#wLampGlow)"/>' +
      '<path d="M-9 0h18l4 8h-26z" fill="#2b2a30"/><path class="c-fs2" d="M-10 0q10-6 20 0z"/>' +
      '<rect class="glass" x="-10" y="8" width="20" height="26" rx="2" fill="#ffd36b"/>' +
      '<path class="flame" d="M0 14q5 6 0 14q-5-8 0-14z" fill="#fff6d0"/>' +
      '<path d="M-10 8v26M10 8v26M0 8v4M-10 34h20" stroke="#2b2a30" stroke-width="2.2" fill="none"/>' +
      '<path d="M-12 34h24l-4 6h-16z" fill="#2b2a30"/></g></g>';
    return s;
  }

  // Морозные узоры в углу экрана: ветвистые линии
  function frost(x, y, dirX, dirY, R) {
    var s = '';
    function grow(px, py, ang, len, depth) {
      if (depth > 4 || len < 6) return;
      var ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len;
      s += 'M' + n(px) + ' ' + n(py) + 'L' + n(ex) + ' ' + n(ey);
      var k = 2 + Math.floor(R() * 2);
      for (var i = 1; i <= k; i++) {
        var t = i / (k + 1), bx = px + (ex - px) * t, by = py + (ey - py) * t;
        grow(bx, by, ang + (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.5), len * (0.38 + R() * 0.2), depth + 1);
      }
      grow(ex, ey, ang + (R() - 0.5) * 0.5, len * 0.62, depth + 1);
    }
    for (var i = 0; i < 9; i++) {
      var base = Math.atan2(dirY, dirX) + (i / 8 - 0.5) * 1.5;
      grow(x, y, base, 110 + R() * 140, 0);
    }
    return '<path d="' + s + '" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" fill="none"/>';
  }

  /* ---------- сборка леса ---------- */

  function defs() {
    return '<defs>' +
      '<linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" style="stop-color:var(--sky0)"/><stop offset=".55" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>' +
      '<radialGradient id="wGlow"><stop offset="0" style="stop-color:var(--glow)" stop-opacity=".9"/><stop offset=".25" style="stop-color:var(--glow)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--glow)" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="wCloud"><stop offset="0" style="stop-color:var(--cloudc)" stop-opacity=".95"/><stop offset=".6" style="stop-color:var(--cloudc)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--cloudc)" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="wFog"><stop offset="0" style="stop-color:var(--fog)" stop-opacity=".9"/><stop offset="1" style="stop-color:var(--fog)" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="wHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky2)" stop-opacity="0"/><stop offset="1" style="stop-color:var(--sky2)" stop-opacity=".75"/></linearGradient>' +
      '<linearGradient id="wAur" x1="0" y1="1" x2="0" y2="0">' +
      '<stop offset="0" stop-color="#7dffb2" stop-opacity="0"/><stop offset=".08" stop-color="#8dffb8" stop-opacity=".95"/>' +
      '<stop offset=".35" stop-color="#d9f56b" stop-opacity=".55"/><stop offset=".7" stop-color="#7a6cff" stop-opacity=".22"/><stop offset="1" stop-color="#7a6cff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="wWinGlow"><stop offset="0" stop-color="#ffd66b" stop-opacity=".55"/><stop offset=".4" stop-color="#ffb43c" stop-opacity=".18"/><stop offset="1" stop-color="#ffb43c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="wLampGlow"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".85"/><stop offset=".18" stop-color="#ffc85a" stop-opacity=".45"/><stop offset=".5" stop-color="#ffb03a" stop-opacity=".14"/><stop offset="1" stop-color="#ffb03a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="wLampPool"><stop offset="0" stop-color="#ffd27a" stop-opacity=".7"/><stop offset=".55" stop-color="#ffbd55" stop-opacity=".22"/><stop offset="1" stop-color="#ffbd55" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="wVignette" cx=".5" cy=".45" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
      '</defs>';
  }

  function svg(cls, extra) {
    return '<svg class="wl' + (cls ? ' ' + cls : '') + '"' + (extra || '') +
      ' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
  }
  function layer(depth, parts) {
    return '<div class="layer" data-depth="' + depth + '" style="--d:' + depth + '">' +
      parts.map(function (p) { return svg(p[0], p[2]) + p[1] + '</svg>'; }).join('') + '</div>';
  }

  function aurora(R) {
    var s = '';
    var bands = [[180, 270, 1500, 70, 0.006, 180], [80, 220, 1180, 55, 0.009, 140], [600, 320, 1600, 40, 0.011, 110]];
    bands.forEach(function (b, bi) {
      var g = '';
      for (var x = b[0]; x < b[2]; x += 7) {
        var y = b[1] + Math.sin(x * b[4] + bi) * b[3] + Math.sin(x * 0.023 + bi * 2) * 14;
        var hh = b[5] * (0.6 + 0.7 * Math.abs(Math.sin(x * 0.013 + bi))) + R() * 40;
        var edge = Math.min(1, (x - b[0]) / 140, (b[2] - x) / 140);
        g += '<rect x="' + n(x) + '" y="' + n(y - hh) + '" width="9" height="' + n(hh + 20) + '" opacity="' + n((0.25 + R() * 0.55) * edge) + '"/>';
      }
      s += '<g class="aur aur' + bi + '" fill="url(#wAur)">' + g + '</g>';
    });
    return '<g class="w-aur">' + s + '</g>';
  }

  function buildWinter() {
    var R = seeded(20260908), R2 = seeded(812), i, x, s = '';

    // небо, облака, солнце или луна, звёзды, сияние
    var stars = '';
    for (i = 0; i < 110; i++) {
      var big = R() < 0.12;
      stars += '<circle' + (big || R() < 0.3 ? ' class="tw"' : '') + ' cx="' + n(R() * W) + '" cy="' + n(R() * 520) + '" r="' + n(big ? 1.6 + R() : 0.5 + R() * 0.9) + '" style="animation-delay:' + n(-R() * 5) + 's"/>';
    }
    var clouds = '';
    for (i = 0; i < 9; i++) {
      clouds += '<ellipse cx="' + n(R() * W) + '" cy="' + n(60 + R() * 330) + '" rx="' + n(260 + R() * 320) + '" ry="' + n(50 + R() * 60) + '" fill="url(#wCloud)"/>';
    }
    s += svg('') + defs() +
      '<rect width="' + W + '" height="' + H + '" fill="url(#wSky)"/>' +
      '<g class="w-stars" fill="#fff">' + stars + '</g>' +
      '<g class="w-disc"><circle r="230" fill="url(#wGlow)"/><circle class="disc" r="34"/></g>' +
      aurora(R) +
      '<g class="w-clouds">' + clouds + '</g></svg>';

    // горы: дальний хребет и ближние холмы, снег на вершинах
    function ridge(y0, amp, step, R3) {
      var pts = [], px = -40;
      while (px < W + 80) { pts.push([px, y0 - R3() * amp - (pts.length % 2 ? 0 : amp * 0.5)]); px += step * (0.6 + R3() * 0.8); }
      return pts;
    }
    var far = ridge(560, 140, 150, R), near = ridge(615, 90, 120, R);
    function ridgePath(pts, bottom) { return 'M-40 ' + bottom + pts.map(function (p) { return 'L' + n(p[0]) + ' ' + n(p[1]); }).join('') + 'L' + (W + 80) + ' ' + bottom + 'Z'; }
    function caps(pts, depth) {
      var c = '';
      for (var k = 1; k < pts.length - 1; k++) {
        var p = pts[k];
        if (p[1] > pts[k - 1][1] || p[1] > pts[k + 1][1]) continue; // только вершины
        var l = pts[k - 1], r = pts[k + 1], t1 = depth / (l[1] - p[1] + 1e-3), t2 = depth / (r[1] - p[1] + 1e-3);
        t1 = Math.min(0.6, t1); t2 = Math.min(0.6, t2);
        var lx = p[0] + (l[0] - p[0]) * t1, ly = p[1] + (l[1] - p[1]) * t1, rx = p[0] + (r[0] - p[0]) * t2, ry = p[1] + (r[1] - p[1]) * t2;
        c += 'M' + n(p[0]) + ' ' + n(p[1]) + 'L' + n(lx) + ' ' + n(ly) + 'L' + n(lx + (p[0] - lx) * 0.4) + ' ' + n(ly - 6) + 'L' + n(p[0] - 4) + ' ' + n(ly + 8) +
          'L' + n(p[0] + (rx - p[0]) * 0.5) + ' ' + n(ry - 4) + 'L' + n(rx) + ' ' + n(ry) + 'Z';
      }
      return c;
    }
    var mtn = '<path class="c-mtnf" d="' + ridgePath(far, 720) + '"/><path class="c-peak" opacity=".85" d="' + caps(far, 46) + '"/>' +
      '<path class="c-mtn" d="' + ridgePath(near, 720) + '"/><path class="c-peak" opacity=".55" d="' + caps(near, 26) + '"/>' +
      '<rect y="380" width="' + W + '" height="340" fill="url(#wHaze)"/>';
    s += layer(0.03, [['', mtn]]);

    // дальний ельник на холме, озеро, домик
    var hill = 'M-40 720L-40 630Q200 600 420 628T860 640T1240 618T1640 636L1640 720Z';
    var firs = '';
    for (x = -20; x < W + 20; x += 9 + R() * 11) {
      var hy = 628 + Math.sin(x * 0.006) * 10 + Math.sin(x * 0.017) * 6;
      firs += farFir(x, hy + 8, 26 + R() * 46, R);
    }
    var lake = '<path class="c-ice" d="M-40 700Q300 676 700 682T1640 690L1640 760L-40 760Z"/>' +
      '<path class="c-icehi" opacity=".35" d="M120 702h260M520 714h340M980 706h220M1300 718h200M260 728h180M760 732h260" stroke-width="2" stroke-linecap="round" style="stroke:var(--icehi)"/>' +
      '<ellipse class="w-refl" cx="0" cy="0" rx="120" ry="10" fill="url(#wGlow)"/>';
    var farL = '<path class="c-firf" d="' + hill + '"/><path class="c-firf" d="' + firs + '"/>' + lake +
      '<rect y="560" width="' + W + '" height="200" fill="url(#wHaze)" opacity=".55"/>' + cabin(1290, 668);
    s += layer(0.07, [['', farL]]);

    // туман между дальним и средним планом
    var fog = '';
    for (i = 0; i < 6; i++) fog += '<ellipse cx="' + n(R() * W) + '" cy="' + n(640 + R() * 140) + '" rx="' + n(300 + R() * 280) + '" ry="' + n(50 + R() * 50) + '" fill="url(#wFog)"/>';
    s += svg('w-fog') + fog + '</svg>';

    // средние заснеженные ели и снежный вал под ними
    var mid = '<path class="c-shade" d="M-40 1000L-40 790Q240 760 520 784T1060 778T1640 770L1640 1000Z"/>' +
      '<path class="c-snow" d="M-40 1000L-40 806Q260 782 540 800T1080 794T1640 788L1640 1000Z"/>' +
      '<rect class="c-snow" x="-40" y="996" width="1680" height="1400"/>'; // снег уходит вниз — при прокрутке не видно пустоты
    var midX = [40, 230, 330, 470, 1110, 1430, 1550, 600, 1010];
    midX.forEach(function (mx, k) {
      var hh = (k > 6 ? 220 : 300) + R() * 140;
      mid += fir(mx + R() * 40 - 20, 800 + R() * 14, hh, R, 'c-fir', 'c-fs');
    });
    s += layer(0.13, [['', mid]]);

    // ближний план: высокие стволы, две большие ели, сугробы, камни, сухая трава
    var nearS = tallTrunk(52, 70, 18, R2) + tallTrunk(1585, 62, -14, R2);
    nearS += fir(190, 960, 640, R2, 'c-fir2', 'c-fs2') + fir(1525, 975, 600, R2, 'c-fir2', 'c-fs2');
    var ground = '<path class="c-shade" d="M-40 1010L-40 890Q160 856 380 884Q600 906 800 880Q1040 852 1260 886Q1460 910 1640 878L1640 1010Z"/>' +
      '<path class="c-snow" d="M-40 1010L-40 908Q180 880 400 902Q620 922 820 900Q1050 878 1270 904Q1470 926 1640 900L1640 1010Z"/>' +
      '<path class="c-shade" opacity=".5" d="M300 960Q420 940 560 958Q480 972 300 960ZM980 950Q1120 930 1240 952Q1100 966 980 950Z"/>';
    [[560, 912, 1], [1060, 902, 0.8], [140, 930, 0.7]].forEach(function (r) {
      ground += '<g transform="translate(' + r[0] + ' ' + r[1] + ') scale(' + r[2] + ')"><path class="c-rock" d="M-60 20L-48 -16L-12 -30L30 -22L58 0L64 20Z"/><path class="c-snow" d="M-50 -10L-12 -30L30 -22L52 -6L20 -12L-14 -18Z"/></g>';
    });
    var grass = '';
    for (i = 0; i < 40; i++) {
      var gx = R() < 0.5 ? R() * 520 : W - R() * 520, gy = 900 + R() * 40, gl = 16 + R() * 26;
      grass += 'M' + n(gx) + ' ' + n(gy) + 'q' + n((R() - 0.5) * 10) + ' ' + n(-gl * 0.6) + ' ' + n((R() - 0.5) * 16) + ' ' + n(-gl);
    }
    ground += '<path class="c-grass" d="' + grass + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    ground += lamp(430, 790, 1, 120) + lamp(1170, 800, 0.9, 118) + snowman(760, 930);
    // ниже края картинки: снег продолжается, на нём тени сугробов, следы и камни (видно при прокрутке)
    var R5 = seeded(5150), below = '<rect class="c-snow" x="-40" y="1005" width="1680" height="1400"/>';
    for (i = 0; i < 7; i++) {
      var by = 1040 + i * 60 + R5() * 30, bx = R5() * W;
      below += '<path class="c-shade" opacity=".45" d="M' + n(bx - 260) + ' ' + n(by) + 'Q' + n(bx) + ' ' + n(by - 30) + ' ' + n(bx + 260) + ' ' + n(by) + 'Q' + n(bx) + ' ' + n(by - 12) + ' ' + n(bx - 260) + ' ' + n(by) + 'Z"/>';
    }
    for (i = 0; i < 18; i++) { // цепочка следов поперёк снега
      var fx = 200 + i * 70, fy = 1110 + Math.sin(i * 0.7) * 18 + (i % 2) * 10;
      below += '<ellipse class="c-shade" opacity=".55" cx="' + fx + '" cy="' + n(fy) + '" rx="7" ry="3.4"/>';
    }
    [[260, 1180, 0.9], [1340, 1150, 1.1], [820, 1260, 0.7]].forEach(function (r) {
      below += '<g transform="translate(' + r[0] + ' ' + r[1] + ') scale(' + r[2] + ')"><path class="c-rock" d="M-60 20L-48 -16L-12 -30L30 -22L58 0L64 20Z"/><path class="c-snow" d="M-50 -10L-12 -30L30 -22L52 -6L20 -12L-14 -18Z"/></g>';
    });
    ground = below + ground;
    s += layer(0.22, [['', nearS], ['', ground]]);

    // еловые лапы сверху по углам (качаются на ветру) и сугробы в нижних углах
    var boughL = bough(-20, 40, 420, 18, R2, false) + bough(-30, 190, 300, 30, R2, false) + lamp(200, 190, 1.1, 0, 58) +
      bullfinch(118, 86, 1.15, false, -1) + bullfinch(282, 166, 1.05, true, -4);
    var boughR = bough(W + 20, 60, 400, 22, R2, true) + bough(W + 30, 230, 260, 34, R2, true) + bullfinch(1436, 143, 1.15, true, -2.5);
    var drifts = '<path class="c-snow" d="M-40 1010L-40 950Q120 930 260 960Q180 990 -40 1010Z"/><path class="c-snow" d="M1640 1010L1640 940Q1480 920 1340 958Q1440 994 1640 1010Z"/>' +
      // большой сугроб у самого края: при прокрутке поднимается снизу и закрывает низ экрана
      '<path class="c-shade" d="M-40 2400L-40 1040Q200 1010 420 1036Q700 1066 940 1030Q1200 996 1420 1032Q1560 1050 1640 1030L1640 2400Z"/>' +
      '<path class="c-snow" d="M-40 2400L-40 1052Q220 1024 430 1048Q700 1076 950 1042Q1200 1010 1420 1046Q1560 1062 1640 1044L1640 2400Z"/>';
    s += layer(0.34, [['sway', boughL, ' data-ox="0" data-oy="80"'], ['sway r', boughR, ' data-ox="1600" data-oy="100"'], ['', drifts]]);

    // поверх всего: туман у земли, белая пелена метели, морозные узоры, затемнение краёв
    var fog2 = '';
    for (i = 0; i < 5; i++) fog2 += '<ellipse cx="' + n(R() * W) + '" cy="' + n(860 + R() * 120) + '" rx="' + n(360 + R() * 300) + '" ry="' + n(60 + R() * 50) + '" fill="url(#wFog)"/>';
    s += svg('w-fog slow') + fog2 + '</svg>';
    var R4 = seeded(98);
    s += svg('top') + '<rect class="w-veil" width="' + W + '" height="' + H + '"/>' +
      '<g class="w-frost">' + frost(0, 0, 1, 1, R4) + frost(W, 0, -1, 1, R4) + frost(0, H, 1, -1, R4) + frost(W, H, -1, -1, R4) + '</g>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#wVignette)"/></svg>';
    return s;
  }

  /* ---------- снег, искры, падающие звёзды (canvas) ---------- */

  var st = null; // состояние открытой сцены
  var TAU = Math.PI * 2;

  function sprite(rgb, stops) {
    var c = document.createElement('canvas');
    c.width = c.height = 32;
    var g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    stops.forEach(function (s) { gr.addColorStop(s[0], 'rgba(' + rgb + ',' + s[1] + ')'); });
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return c;
  }
  function makeFlake(w, h, initial) {
    var z = Math.random(); // 0 — далеко (мелкая и медленная), 1 — близко
    return { x: Math.random() * w, y: initial ? Math.random() * h : -10 - Math.random() * 40, z: z, ph: Math.random() * 6.28, r: 0.8 + z * z * 3.2 };
  }
  function makeSpark(w, h) {
    return { x: Math.random() * w, y: Math.random() * h * 0.9, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 1.5, r: 0.6 + Math.random() * 1.6, vx: (Math.random() - 0.5) * 0.15, vy: 0.05 + Math.random() * 0.12 };
  }

  function resize() {
    var d = st.lowQ ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    st.w = window.innerWidth; st.h = window.innerHeight;
    st.c.width = Math.round(st.w * d); st.c.height = Math.round(st.h * d);
    st.g.setTransform(d, 0, 0, d, 0, 0);
    var vs = Math.max(st.w / W, st.h / H), ox = (st.w - W * vs) / 2, oy = (st.h - H * vs) / 2;
    Array.prototype.forEach.call(st.root.querySelectorAll('[data-ox]'), function (el) {
      el.style.transformOrigin = n(el.getAttribute('data-ox') * vs + ox) + 'px ' + n(el.getAttribute('data-oy') * vs + oy) + 'px';
    });
    st.scale = vs; st.ox = ox; st.oy = oy;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function adapt(dt) {
    if (st.lowQ || st.forceFull || dt > 400) return;
    st.measured += dt;
    if (st.measured < 2000) return;
    st.avg = st.avg * 0.95 + dt * 0.05;
    if (st.measured > 6000 && st.avg > 26) {
      st.lowQ = true;
      st.root.classList.add('lite');
      st.stage.classList.add('winter-lite');
      st.root.style.transition = 'none';
      resize();
    }
  }

  function parallax() {
    var sy = window.scrollY || 0;
    st.mx += (st.tx - st.mx) * 0.05;
    st.my += (st.ty - st.my) * 0.05;
    st.layers.forEach(function (L) {
      var d = L.depth;
      var v = st.cssScroll ? 'translate(' + n(-st.mx * d * 70) + 'px,' + n(-st.my * d * 35) + 'px)' :
        'translate(' + n(-st.mx * d * 70) + 'px,' + n(-Math.min(sy, 1000) * d * 0.8 - st.my * d * 35) + 'px) scale(' + (1 + Math.min(sy, 1000) * d * 0.0005).toFixed(4) + ')';
      if (v !== L.last) { L.el.style.transform = v; L.last = v; }
    });
  }

  function frame(t) {
    if (!st) return;
    var dt = st.last ? t - st.last : 16;
    st.last = t;
    adapt(dt);
    if (st.meter) st.meter.n++;
    parallax();
    st.acc += dt;
    if (st.lowQ && st.acc < 30 && st.drawn) { st.raf = requestAnimationFrame(frame); return; }
    var k = Math.min(3, st.acc / 16.67 || 1);
    st.acc = 0; st.drawn = true;

    // плавно подводим снег и ветер к новой погоде
    var P = st.p, T = st.pt, m = Math.min(1, dt / CHANGE_MS * 3);
    for (var key in T) P[key] = lerp(P[key], T[key], m);

    var g = st.g, w = st.w, h = st.h, i;
    g.clearRect(0, 0, w, h);

    if (t > st.lampT) { lampPositions(); st.lampT = t + 400; }

    // порывы ветра
    var gust = P.wind * (0.6 + 0.4 * Math.sin(t / 1700) + 0.25 * Math.sin(t / 530));

    // снег
    var want = Math.min(st.lowQ ? 320 : 700, Math.round(P.snow * w * 0.32));
    while (st.flakes.length < want) st.flakes.push(makeFlake(w, h, st.flakes.length < 5 || P.snow > 0.5));
    if (st.flakes.length > want) st.flakes.length = Math.max(want, st.flakes.length - 4); // лишние исчезают постепенно
    for (i = 0; i < st.flakes.length; i++) {
      var F = st.flakes[i];
      F.ph += 0.02 * k;
      var depth = 0.35 + F.z * 0.9;
      F.y += (0.35 + F.z * 1.1) * P.fall * k;
      F.x += (Math.sin(F.ph) * 0.35 + gust * depth) * k;
      if (F.y > h + 10) { st.flakes[i] = F = makeFlake(w, h, false); }
      if (F.x > w + 20) F.x -= w + 40; else if (F.x < -20) F.x += w + 40;
      var r = F.r * P.size;
      // снежинка рядом с фонарём вспыхивает тёплым светом
      for (var li = 0; li < st.lampPos.length; li++) {
        var Lp = st.lampPos[li], ldx = F.x - Lp.x, ldy = F.y - Lp.y, ld = ldx * ldx + ldy * ldy;
        if (ld < Lp.r * Lp.r) {
          g.globalCompositeOperation = 'lighter';
          g.globalAlpha = (1 - Math.sqrt(ld) / Lp.r) * Lp.k;
          g.drawImage(st.spr[2], F.x - r * 4, F.y - r * 4, r * 8, r * 8);
          g.globalCompositeOperation = 'source-over';
        }
      }
      g.globalAlpha = 0.45 + F.z * 0.5;
      if (gust > 2 && F.z > 0.4) { // в метель ближние хлопья — короткие штрихи
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = r * 0.9;
        g.beginPath(); g.moveTo(F.x, F.y); g.lineTo(F.x - gust * depth * 2.2, F.y - P.fall * 1.2); g.stroke();
      } else {
        g.drawImage(st.spr[0], F.x - r * 2, F.y - r * 2, r * 4, r * 4);
      }
    }

    drawCritters(g, t, k);

    // алмазная пыль: крошечные кристаллы вспыхивают на солнце
    var sparks = Math.round(P.sparkle * (st.lowQ ? 50 : 110));
    while (st.sparks.length < sparks) st.sparks.push(makeSpark(w, h));
    if (st.sparks.length > sparks) st.sparks.length = sparks;
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < st.sparks.length; i++) {
      var S = st.sparks[i];
      S.ph += 0.03 * S.sp * k; S.x += S.vx * k; S.y += S.vy * k;
      if (S.y > h || S.x < -10 || S.x > w + 10) st.sparks[i] = S = makeSpark(w, h);
      var a = Math.pow(Math.max(0, Math.sin(S.ph)), 6);
      if (a < 0.03) continue;
      g.globalAlpha = a;
      var sr = S.r * 3;
      g.drawImage(st.spr[1], S.x - sr * 2, S.y - sr * 2, sr * 4, sr * 4);
      if (S.r > 1.4) { // крупные — звёздочкой-крестиком
        g.strokeStyle = 'rgba(255,250,220,' + a + ')'; g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(S.x - sr * 2.2, S.y); g.lineTo(S.x + sr * 2.2, S.y); g.moveTo(S.x, S.y - sr * 2.2); g.lineTo(S.x, S.y + sr * 2.2); g.stroke();
      }
    }

    // падающие звёзды
    if (P.shoot > 0.05 && t > st.nextShoot) {
      var dir = Math.random() < 0.5 ? -1 : 1;
      st.shoots.push({ x: w * (0.2 + Math.random() * 0.6), y: h * (0.04 + Math.random() * 0.22), vx: dir * (7 + Math.random() * 5), vy: 2.5 + Math.random() * 2, life: 0, max: 40 + Math.random() * 30 });
      st.nextShoot = t + (2500 + Math.random() * 5000) / P.shoot;
    }
    for (i = st.shoots.length - 1; i >= 0; i--) {
      var Z = st.shoots[i];
      Z.life += k; Z.x += Z.vx * k; Z.y += Z.vy * k;
      if (Z.life > Z.max) { st.shoots.splice(i, 1); continue; }
      var fade = Math.sin(Z.life / Z.max * Math.PI);
      var tail = g.createLinearGradient(Z.x, Z.y, Z.x - Z.vx * 12, Z.y - Z.vy * 12);
      tail.addColorStop(0, 'rgba(255,248,220,' + fade + ')'); tail.addColorStop(1, 'rgba(255,248,220,0)');
      g.globalAlpha = 1; g.strokeStyle = tail; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(Z.x, Z.y); g.lineTo(Z.x - Z.vx * 12, Z.y - Z.vy * 12); g.stroke();
      g.globalAlpha = fade; g.drawImage(st.spr[1], Z.x - 8, Z.y - 8, 16, 16);
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;

    // погода «авто» меняется сама
    if (st.mode === 'auto' && t > st.nextAuto) {
      var pickFrom = ORDER.filter(function (k2) { return k2 !== st.weather; });
      setWeather(pickFrom[Math.floor(Math.random() * pickFrom.length)]);
      st.nextAuto = t + 80000 + Math.random() * 50000;
    }

    st.raf = requestAnimationFrame(frame);
  }

  /* ---------- звери и снег с веток ---------- */

  // svg-координаты → экран (без поправки на движение слоёв)
  function toScreen(x, y) { var vs = st.scale; return [st.ox + x * vs, st.oy + y * vs]; }
  // Где на экране сейчас земля ближнего плана (слой 0.22): он уезжает вверх и чуть растёт при прокрутке
  function groundY(svgY) {
    var p = Math.min(window.scrollY || 0, 1000) / 1000, d = 0.22, o = st.h * 0.7, y = st.oy + svgY * st.scale;
    return o + (y - o) * (1 + d * 0.5 * p) - p * d * 800;
  }

  // Заяц-беляк: прыжками перебегает поляну и оставляет следы
  function spawnHare() {
    var dir = Math.random() < 0.5 ? 1 : -1;
    st.critters.push({ kind: 'hare', dir: dir, x: dir > 0 ? -60 : st.w + 60, gy: 935 + Math.random() * 30, ph: 0, speed: 2.2 + Math.random() });
  }
  // Лиса: рысцой проходит по снегу, хвост покачивается
  function spawnFox() {
    var dir = Math.random() < 0.5 ? 1 : -1;
    st.critters.push({ kind: 'fox', dir: dir, x: dir > 0 ? -90 : st.w + 90, gy: 950 + Math.random() * 20, ph: 0, speed: 1.3 + Math.random() * 0.4 });
  }

  function drawHare(g, C) {
    var s = C.s, hop = Math.abs(Math.sin(C.ph)), up = hop * s * 0.35;
    g.save();
    g.translate(C.x, C.y - up);
    g.scale(C.dir, 1);
    g.rotate(C.sitting ? -0.45 : Math.cos(C.ph) * 0.12); // столбиком — привстал на задние лапы
    g.fillStyle = 'rgba(0,0,0,.18)'; // тень на снегу
    g.beginPath(); g.ellipse(0, up + 2, s * 0.45, s * 0.07, 0, 0, TAU); g.fill();
    g.fillStyle = '#eef3f6';
    g.beginPath(); g.ellipse(0, -s * 0.28, s * 0.42, s * 0.24, 0, 0, TAU); g.fill();       // тело
    g.beginPath(); g.ellipse(s * 0.38, -s * 0.44, s * 0.17, s * 0.14, 0.3, 0, TAU); g.fill(); // голова
    g.save(); g.translate(s * 0.34, -s * 0.54); g.rotate(-0.5 - hop * 0.3);                 // уши с чёрными кончиками
    g.beginPath(); g.ellipse(0, -s * 0.2, s * 0.05, s * 0.2, 0, 0, TAU); g.fill();
    g.fillStyle = '#1c1e22'; g.beginPath(); g.ellipse(0, -s * 0.37, s * 0.04, s * 0.06, 0, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = '#dde6ec';
    g.beginPath(); g.ellipse(-s * 0.2, -s * 0.12, s * 0.2, s * 0.13, -0.4 + hop * 0.6, 0, TAU); g.fill(); // задние лапы
    g.beginPath(); g.ellipse(s * 0.24, -s * 0.06, s * 0.06, s * 0.12, 0.6 - hop * 0.9, 0, TAU); g.fill(); // передние
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-s * 0.42, -s * 0.32, s * 0.08, 0, TAU); g.fill();     // хвостик
    g.fillStyle = '#1c1e22'; g.beginPath(); g.arc(s * 0.44, -s * 0.47, s * 0.025, 0, TAU); g.fill();    // глаз
    g.restore();
  }
  function drawFox(g, C) {
    var s = C.s, step = Math.sin(C.ph);
    g.save();
    g.translate(C.x, C.y);
    g.scale(C.dir, 1);
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.beginPath(); g.ellipse(0, 2, s * 0.6, s * 0.07, 0, 0, TAU); g.fill();
    if (C.jy || C.rot) { g.translate(0, C.jy - s * 0.3); g.rotate(C.rot); g.translate(0, s * 0.3); }
    // ноги
    g.strokeStyle = '#2a1a12'; g.lineWidth = s * 0.06; g.lineCap = 'round';
    [[-0.28, 1], [-0.18, -1], [0.22, -1], [0.32, 1]].forEach(function (l) {
      var sw = step * l[1] * s * 0.08;
      g.beginPath(); g.moveTo(l[0] * s, -s * 0.22); g.lineTo(l[0] * s + sw, 0); g.stroke();
    });
    // хвост
    g.save(); g.translate(-s * 0.42, -s * 0.3); g.rotate(0.35 + Math.sin(C.ph * 0.5) * 0.12);
    g.fillStyle = '#d8692c'; g.beginPath(); g.ellipse(-s * 0.28, 0, s * 0.32, s * 0.11, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff6ec'; g.beginPath(); g.ellipse(-s * 0.54, 0, s * 0.1, s * 0.08, 0, 0, TAU); g.fill();
    g.restore();
    // тело, грудка, голова, уши, нос
    g.fillStyle = '#e0743a'; g.beginPath(); g.ellipse(0, -s * 0.32, s * 0.42, s * 0.15, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff1e2'; g.beginPath(); g.ellipse(s * 0.3, -s * 0.28, s * 0.14, s * 0.1, 0, 0, TAU); g.fill();
    g.fillStyle = '#e0743a'; g.beginPath(); g.ellipse(s * 0.48, -s * 0.44, s * 0.15, s * 0.12, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(s * 0.56, -s * 0.46); g.lineTo(s * 0.76, -s * 0.4); g.lineTo(s * 0.56, -s * 0.36); g.fill();
    g.fillStyle = '#fff1e2'; g.beginPath(); g.moveTo(s * 0.5, -s * 0.38); g.lineTo(s * 0.74, -s * 0.39); g.lineTo(s * 0.56, -s * 0.34); g.fill();
    g.fillStyle = '#1c120c'; g.beginPath(); g.arc(s * 0.76, -s * 0.4, s * 0.025, 0, TAU); g.fill();
    g.fillStyle = '#c45e26';
    g.beginPath(); g.moveTo(s * 0.4, -s * 0.52); g.lineTo(s * 0.44, -s * 0.68); g.lineTo(s * 0.5, -s * 0.54); g.fill();
    g.beginPath(); g.moveTo(s * 0.5, -s * 0.53); g.lineTo(s * 0.56, -s * 0.67); g.lineTo(s * 0.6, -s * 0.52); g.fill();
    g.fillStyle = '#1c120c'; g.beginPath(); g.arc(s * 0.56, -s * 0.47, s * 0.02, 0, TAU); g.fill();
    g.restore();
  }

  // Ком снега срывается с еловой лапы и рассыпается
  function dropClump() {
    var left = Math.random() < 0.5, t = 0.25 + Math.random() * 0.55;
    var sx = left ? -20 + Math.cos(0.314) * 420 * t : 1620 - Math.cos(0.384) * 400 * t;
    var sy = left ? 40 + Math.sin(0.314) * 420 * t + 67 * t * t : 60 + Math.sin(0.384) * 400 * t + 64 * t * t;
    var p = toScreen(sx, sy);
    for (var i = 0; i < 26; i++) {
      st.clumps.push({ x: p[0] + (Math.random() - 0.5) * 22, y: p[1] + Math.random() * 6, vx: (Math.random() - 0.5) * 0.9, vy: Math.random() * 0.6, r: 1.2 + Math.random() * 2.6, life: 0 });
    }
  }

  function drawCritters(g, t, k) {
    // снег с веток
    if (t > st.nextClump) { dropClump(); st.nextClump = t + 7000 + Math.random() * 9000; }
    g.fillStyle = '#ffffff';
    for (var i = st.clumps.length - 1; i >= 0; i--) {
      var c = st.clumps[i];
      c.life += k; c.vy += 0.09 * k; c.x += (c.vx + st.p.wind * 0.4) * k; c.y += c.vy * k; c.vx *= 0.99;
      if (c.y > st.h + 10 || c.life > 260) { st.clumps.splice(i, 1); continue; }
      g.globalAlpha = Math.max(0, 1 - c.life / 260) * 0.95;
      g.beginPath(); g.arc(c.x, c.y, c.r, 0, TAU); g.fill();
    }
    // следы зайца тают
    g.fillStyle = 'rgba(90,110,130,.35)';
    for (i = st.prints.length - 1; i >= 0; i--) {
      var f = st.prints[i];
      f.life += k;
      if (f.life > 1500) { st.prints.splice(i, 1); continue; }
      g.globalAlpha = 1 - f.life / 1500;
      g.beginPath(); g.ellipse(f.x, f.y, f.r * 1.6, f.r * 0.7, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(f.x + f.r * 2.4 * f.dir, f.y - f.r * 0.4, f.r * 1.1, f.r * 0.6, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    // зверь (не в сильную метель — тогда они прячутся)
    if (t > st.nextCritter) {
      if (st.p.wind < 2) (Math.random() < 0.6 ? spawnHare : spawnFox)();
      st.nextCritter = t + (st.viewing ? 9000 + Math.random() * 8000 : 35000 + Math.random() * 45000);
    }
    for (i = st.critters.length - 1; i >= 0; i--) {
      var C = st.critters[i];
      if (C.gy) { C.y = groundY(C.gy); C.s = (C.kind === 'hare' ? 34 : 46) * st.scale + (C.kind === 'hare' ? 10 : 12); } // стоят на земле, даже если окно поменялось или страницу прокрутили
      if (C.kind === 'hare') {
        C.sitting = C.sitUntil > t; // окликнули — садится столбиком, потом удирает вдвое быстрее
        if (C.sitUntil && !C.sitting && !C.ran) { C.ran = true; C.speed *= 1.9; }
        if (!C.sitting) {
          var before = Math.sin(C.ph);
          C.ph += 0.11 * k; C.x += C.dir * C.speed * (0.4 + Math.abs(Math.sin(C.ph))) * k;
          if (before > 0 && Math.sin(C.ph) <= 0) st.prints.push({ x: C.x, y: C.y + 2, r: C.s * 0.07, dir: C.dir, life: 0 });
        } else C.ph = 0;
        drawHare(g, C);
      } else {
        C.jy = 0; C.rot = 0;
        if (C.pounceAt > 0) { // мышкует: прыжок дугой и нырок носом в снег
          var pp = (t - C.pounceAt) / 1400;
          if (pp < 1) {
            C.jy = -Math.sin(Math.min(1, pp / 0.8) * Math.PI) * C.s * 0.9;
            C.rot = -0.5 + Math.min(1, pp / 0.8) * 2.0;
            C.x += C.dir * 0.5 * k;
            if (pp > 0.78 && !C.puffed) {
              C.puffed = true;
              for (var q = 0; q < 26; q++) st.clumps.push({ x: C.x + C.dir * C.s * 0.5 + (Math.random() - 0.5) * 20, y: C.y - 4, vx: (Math.random() - 0.5) * 2.6, vy: -1.5 - Math.random() * 2.2, r: 1.2 + Math.random() * 2.4, life: 0 });
            }
          } else C.pounceAt = -1;
        } else { C.ph += 0.16 * k; C.x += C.dir * C.speed * k; }
        drawFox(g, C);
      }
      if (C.x < -140 || C.x > st.w + 140) st.critters.splice(i, 1);
    }
  }

  // Снегири на ветках (svg): серые спинки, красные грудки, чёрные шапочки
  function bullfinch(x, y, k, flip, delay) {
    return '<g class="w-finch" data-f="' + x + '" style="animation-delay:' + delay + 's" transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')">' +
      '<path d="M-10 -6L-20 -2L-19 2L-9 0Z" fill="#1d1e22"/>' +
      '<ellipse cx="0" cy="-7" rx="11" ry="8.5" fill="#5d6873"/>' +
      '<path d="M-2 -2Q8 6 11 -6Q10 -12 4 -12Q-3 -9 -2 -2Z" fill="#e5533f"/>' +
      '<path d="M-9 -9Q-2 -14 5 -10L4 -6Q-3 -9 -9 -5Z" fill="#26272c"/><path d="M-7 -7.5L3 -8" stroke="#eef1f3" stroke-width="1.6"/>' +
      '<circle cx="8" cy="-15" r="6.4" fill="#5d6873"/><path d="M3 -18Q8 -23 13 -18L13 -14Q8 -17 3 -14Z" fill="#1d1e22"/>' +
      '<path d="M8 -11Q13 -10 13 -14" fill="#e5533f"/><path d="M13.5 -16L17 -14.5L13.5 -13Z" fill="#1d1e22"/>' +
      '<circle cx="10.5" cy="-16" r="1.1" fill="#0d0d10"/>' +
      '<path d="M-2 1.5V4M2 1.5V4" stroke="#2a2420" stroke-width="1.2"/></g>';
  }

  /* ---------- фонари ---------- */

  // Где на экране горят фонари (для бликов на снежинках); слои двигаются, поэтому меряем заново
  function lampPositions() {
    var level = parseFloat(getComputedStyle(st.root).getPropertyValue('--lamp')) || 0;
    st.lampPos = [];
    if (level < 0.05) return;
    st.lamps.forEach(function (el) {
      if (el.classList.contains('off')) return;
      var b = el.querySelector('.glass').getBoundingClientRect();
      if (b.bottom < -200 || b.top > st.h + 200) return;
      st.lampPos.push({ x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.max(80, b.height * 6), k: level * 0.9 });
    });
  }


  /* ---------- украшения страницы: веточки, снег, сосульки, фонарь, венок ---------- */

  function coneSVG(x, y, rot) {
    var s = '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + rot + ')"><path d="M0-8v6" stroke="#4a3020" stroke-width="2"/>' +
      '<ellipse cx="0" cy="9" rx="7" ry="12" fill="#6b4428"/>';
    for (var r = 0; r < 4; r++) {
      for (var q = -1; q <= 1; q++) {
        if (r === 0 && q) continue;
        s += '<path d="M' + (q * 4 + (r % 2 ? 2 : 0) - 1) + ' ' + (1 + r * 4.5) + 'l3 2.5l-3 2.5l-3-2.5z" fill="#8a5a34" stroke="#3a2618" stroke-width=".6"/>';
      }
    }
    return s + '<ellipse cx="0" cy="-1" rx="6" ry="2.6" fill="#f4fbff"/></g>';
  }
  function berries(x, y) {
    var s = '';
    for (var i = 0; i < 3; i++) {
      var bx = x + (i - 1) * 6, by = y + (i % 2) * 5;
      s += '<circle cx="' + n(bx) + '" cy="' + n(by) + '" r="4.3" fill="#f5c84c" stroke="#c98a1c" stroke-width="1"/>' +
        '<circle cx="' + n(bx - 1.3) + '" cy="' + n(by - 1.4) + '" r="1.2" fill="#fff6d0"/>';
    }
    return s;
  }

  // Еловая гирлянда, обвивающая панель: две перекрученные веточки идут по краю то над рамкой, то под ней,
  // на них лапки хвои; сверху на лапках снег, в углах шишки, кое-где золотые ягоды.
  // Рисуется под точный размер панели (w × h), PAD — насколько ветки выступают за край.
  var PAD = 26;
  function garland(w, h, seed) {
    var R = seeded(seed), rr = 18, small = w < 480 ? 0.8 : 1;
    var sw = w - 2 * rr, sh = h - 2 * rr, arc = Math.PI * rr / 2;
    var L = 2 * sw + 2 * sh + 4 * arc;
    // точка на краю по расстоянию s (по часовой от левого верхнего угла): x, y, касательная, нормаль наружу
    function pt(s) {
      s = ((s % L) + L) % L;
      var segs = [
        ['line', rr, 0, 1, 0, sw], ['arc', w - rr, rr, -Math.PI / 2], ['line', w, rr, 0, 1, sh], ['arc', w - rr, h - rr, 0],
        ['line', w - rr, h, -1, 0, sw], ['arc', rr, h - rr, Math.PI / 2], ['line', 0, h - rr, 0, -1, sh], ['arc', rr, rr, Math.PI]
      ];
      for (var i = 0; i < segs.length; i++) {
        var g = segs[i], len = g[0] === 'line' ? g[5] : arc;
        if (s <= len) {
          if (g[0] === 'line') {
            var tx = g[3], ty = g[4];
            return { x: g[1] + tx * s, y: g[2] + ty * s, tx: tx, ty: ty, nx: ty, ny: -tx };
          }
          var a = g[3] + s / rr;
          return { x: g[1] + Math.cos(a) * rr, y: g[2] + Math.sin(a) * rr, tx: -Math.sin(a), ty: Math.cos(a), nx: Math.cos(a), ny: Math.sin(a) };
        }
        s -= len;
      }
      return { x: rr, y: 0, tx: 1, ty: 0, nx: 0, ny: -1 };
    }
    function X(v) { return n(v + PAD); }

    // две веточки, перекрученные вокруг края
    var twigA = '', twigB = '';
    for (var s = 0; s <= L + 6; s += 6) {
      var p = pt(s), oa = Math.sin(s / 34) * 5, ob = Math.sin(s / 34 + 2.4) * 4;
      twigA += (s ? 'L' : 'M') + X(p.x + p.nx * oa) + ' ' + X(p.y + p.ny * oa);
      twigB += (s ? 'L' : 'M') + X(p.x + p.nx * ob) + ' ' + X(p.y + p.ny * ob);
    }

    // лапки хвои вдоль края: гуще сверху и на углах, реже снизу
    var needles = '', light = '', snow = '', extra = '', side = 1;
    s = R() * 10;
    while (s < L) {
      p = pt(s);
      var top = p.ny < -0.5, bottom = p.ny > 0.5;
      var out = side > 0, len = (out ? 30 + R() * 14 : 15 + R() * 7) * small;
      // направление лапки: наружу (или чуть внутрь) и вдоль края
      var dx = p.tx * 0.75 + p.nx * (out ? 0.65 : -0.45), dy = p.ty * 0.75 + p.ny * (out ? 0.65 : -0.45);
      var dl = Math.sqrt(dx * dx + dy * dy); dx /= dl; dy /= dl;
      if (R() < 0.35) { dx = dx * 0.6 - p.tx * 0.8; dy = dy * 0.6 - p.ty * 0.8; dl = Math.sqrt(dx * dx + dy * dy); dx /= dl; dy /= dl; } // часть лапок — назад
      var bx = p.x + p.nx * Math.sin(s / 34) * 5, by = p.y + p.ny * Math.sin(s / 34) * 5;
      var ex = bx + dx * len, ey = by + dy * len, ta = Math.atan2(dy, dx);
      needles += 'M' + X(bx) + ' ' + X(by) + 'L' + X(ex) + ' ' + X(ey);
      for (var k = 1; k <= 6; k++) {
        var f = k / 6, nx = bx + (ex - bx) * f, ny = by + (ey - by) * f, nl = (12.5 - f * 5) * small;
        for (var sd = -1; sd <= 1; sd += 2) {
          var na = ta + sd * 0.95;
          var seg = 'M' + X(nx) + ' ' + X(ny) + 'L' + X(nx + Math.cos(na) * nl) + ' ' + X(ny + Math.sin(na) * nl);
          if (sd < 0 && k % 2) light += seg; else needles += seg;
        }
      }
      // снег на верхних лапках
      if (p.ny < -0.6 && R() < 0.8) {
        var mx = (bx + ex) / 2, my = Math.min(by, ey) + Math.abs(ey - by) * 0.35 - 3;
        snow += '<ellipse cx="' + X(mx) + '" cy="' + X(my) + '" rx="' + n((8 + R() * 6) * small) + '" ry="' + n(3.8 * small) + '"/>';
      }
      side = -side;
      s += (top ? 11 : bottom ? 19 : 15) * small * (0.8 + R() * 0.4);
    }

    // шишки у углов и ягоды вдоль края
    [[0.02, 1], [sw / L + 0.01, 1], [(2 * sw + sh + 2 * arc) / L + 0.03, 0], [(sw + sh + 2 * arc) / L - 0.02, 0]].forEach(function (c, i) {
      var q = pt(c[0] * L);
      extra += coneSVG(q.x + PAD + q.nx * 10, q.y + PAD + q.ny * 10 + 8, (i % 2 ? 14 : -10));
    });
    for (var b = 0; b < 6; b++) {
      var bq = pt(L * (0.08 + b * 0.16 + R() * 0.05));
      extra += berries(bq.x + PAD + bq.nx * 9, bq.y + PAD + bq.ny * 9);
    }
    // несколько сосулек с нижней веточки
    var ice = '';
    for (var c = 0; c < 9; c++) {
      var iq = pt(sw + sh + 2 * arc + sw * (0.06 + c * 0.11 + R() * 0.04)), il = 6 + R() * 11;
      ice += 'M' + X(iq.x - 2.4) + ' ' + X(iq.y + 3) + 'L' + X(iq.x) + ' ' + X(iq.y + 3 + il) + 'L' + X(iq.x + 2.4) + ' ' + X(iq.y + 3) + 'Z';
    }

    return '<svg viewBox="0 0 ' + (w + PAD * 2) + ' ' + (h + PAD * 2) + '" width="' + (w + PAD * 2) + '" height="' + (h + PAD * 2) + '" aria-hidden="true">' +
      '<path d="' + ice + '" fill="#e2f2fa" fill-opacity=".85"/>' +
      '<path d="' + twigB + '" stroke="#5e3d24" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<path d="' + needles + '" stroke="#2b5644" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<path d="' + light + '" stroke="#4f8a6c" stroke-width="2.2" stroke-linecap="round" fill="none"/>' +
      '<path d="' + twigA + '" stroke="#4a3020" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="70 26"/>' +
      '<g fill="#f4fbff">' + snow + '</g>' + extra + '</svg>';
  }

  function drawGarland(p, i) {
    var w = p.offsetWidth, h = p.offsetHeight, box = p.querySelector('.wd-garland');
    if (!box || !w || (box._w === w && box._h === h)) return;
    box._w = w; box._h = h;
    box.innerHTML = garland(w, h, 41 + i * 23);
  }

  // Фонарь, который висит над панелью и светит на неё
  function lanternSVG() {
    return '<svg viewBox="0 0 40 74" aria-hidden="true">' +
      '<circle cx="20" cy="5" r="4" fill="none" stroke="#2b2a30" stroke-width="2"/>' +
      '<path d="M10 14h20l5 9h-30z" fill="#2b2a30"/><path d="M8 15q12-9 24 0z" fill="#f4fbff"/>' +
      '<rect class="lg" x="8" y="23" width="24" height="32" rx="2" fill="#ffd36b"/>' +
      '<path class="lf" d="M20 31q6 8 0 17q-6-9 0-17z" fill="#fff6d0"/>' +
      '<path d="M8 23v32M32 23v32M20 23v4M8 55h24" stroke="#2b2a30" stroke-width="2.4" fill="none"/>' +
      '<path d="M5 55h30l-5 8h-20z" fill="#2b2a30"/><path d="M14 63h12l-2 5h-8z" fill="#2b2a30"/></svg>';
  }

  // Еловый венок вокруг аватарки
  function wreathSVG() {
    var R = seeded(908), needles = '', snow = '', extra = '';
    for (var a = 0; a < 360; a += 7) {
      var rad = a * Math.PI / 180, r0 = 80 + R() * 6, px = Math.cos(rad) * r0, py = Math.sin(rad) * r0;
      var ta = rad + Math.PI / 2 + (R() - 0.5) * 0.6, tl = 22 + R() * 8;
      var tx = px + Math.cos(ta) * tl, ty = py + Math.sin(ta) * tl;
      needles += 'M' + n(px) + ' ' + n(py) + 'L' + n(tx) + ' ' + n(ty);
      for (var k = 0; k <= 4; k++) {
        var f = k / 4, nx = px + (tx - px) * f, ny = py + (ty - py) * f;
        for (var sd = -1; sd <= 1; sd += 2) {
          var na = ta + sd * 1.1 + 0.25;
          needles += 'M' + n(nx) + ' ' + n(ny) + 'L' + n(nx + Math.cos(na) * 9) + ' ' + n(ny + Math.sin(na) * 9);
        }
      }
      if (py < -30 && R() < 0.7) snow += '<ellipse cx="' + n(px) + '" cy="' + n(py - 7) + '" rx="' + n(7 + R() * 5) + '" ry="3.6"/>';
    }
    [115, 70, 150].forEach(function (deg) { // шишки внизу
      var rad = deg * Math.PI / 180;
      extra += coneSVG(Math.cos(rad) * 92, Math.sin(rad) * 92 - 6, deg - 90);
    });
    [30, 95, 200, 330].forEach(function (deg) { // золотые ягоды
      var rad = deg * Math.PI / 180;
      extra += berries(Math.cos(rad) * 88, Math.sin(rad) * 88);
    });
    return '<svg viewBox="-130 -130 260 260" aria-hidden="true">' +
      '<path d="' + needles + '" stroke="#2f5d4a" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<path d="' + needles + '" stroke="#5f9c7c" stroke-width="1" stroke-linecap="round" fill="none" opacity=".45" transform="translate(-1 -1)"/>' +
      extra + '<g fill="#f4fbff">' + snow + '</g></svg>';
  }

  // С досок при наведении осыпается снег
  var PLANKS = '.scene-winter .back, .scene-winter .pager a, .scene-winter .profile-link[href], .winter-ui .wu-btn, .winter-ui .wu-view, .winter-ui .wu-sec, .scene-winter .chips li';
  function onOver(e) {
    if (!st || st.reduce) return;
    var el = e.target.closest && e.target.closest(PLANKS);
    if (!el || (el._shed && performance.now() - el._shed < 2600)) return;
    el._shed = performance.now();
    el.classList.remove('shed'); void el.offsetWidth; el.classList.add('shed');
    var r = el.getBoundingClientRect();
    for (var i = 0; i < 8; i++) {
      var f = document.createElement('i'), sz = 2 + Math.random() * 3;
      f.className = 'wd-flake';
      f.style.cssText = 'left:' + (r.left + 6 + Math.random() * (r.width - 12)) + 'px;top:' + (r.top - 3) + 'px;width:' + sz + 'px;height:' + sz + 'px;' +
        '--dx:' + ((Math.random() - 0.5) * 34) + 'px;--dy:' + (30 + Math.random() * 40) + 'px;animation-delay:' + (Math.random() * 0.2) + 's';
      st.flakeBox.appendChild(f);
      setTimeout(f.remove.bind(f), 1400);
    }
  }

  function decoratePage(app) {
    // венок вокруг аватарки
    var hero = app.querySelector('.hero'), emblem = hero && hero.querySelector('.emblem');
    if (emblem && !hero.querySelector('.wd-wreath')) {
      var wr = document.createElement('div');
      wr.className = 'wd-wreath';
      wr.innerHTML = wreathSVG();
      hero.insertBefore(wr, emblem);
      var place = function () {
        var size = Math.max(200, emblem.offsetWidth * 1.9);
        wr.style.width = wr.style.height = size + 'px';
        wr.style.marginLeft = (-size / 2) + 'px';
        wr.style.top = (emblem.offsetTop + emblem.offsetHeight / 2 - size / 2) + 'px';
      };
      place(); setTimeout(place, 600);
    }
    // панели обвиты еловыми ветками; над первой — фонарь.
    // Ветки рисуются под размер панели и перерисовываются, когда он меняется
    if (st.ro) st.ro.disconnect();
    st.ro = window.ResizeObserver ? new ResizeObserver(function (list) {
      list.forEach(function (en) { drawGarland(en.target, +en.target.getAttribute('data-gi')); });
    }) : null;
    Array.prototype.forEach.call(app.querySelectorAll('.panel'), function (p, i) {
      if (p.querySelector('.wd-garland')) return;
      p.setAttribute('data-gi', i);
      p.insertAdjacentHTML('afterbegin', '<span class="wd-garland" aria-hidden="true"></span>');
      drawGarland(p, i);
      if (st.ro) st.ro.observe(p);
      if (i === 0) {
        p.classList.add('lit');
        p.insertAdjacentHTML('afterbegin', '<span class="wd-light" aria-hidden="true"></span>' +
          '<button type="button" class="wd-lantern" aria-pressed="true" aria-label="Фонарь над панелью: включить или выключить">' + lanternSVG() + '</button>');
        p.querySelector('.wd-lantern').addEventListener('click', function (e) {
          var on = !p.classList.contains('lit');
          p.classList.toggle('lit', on);
          e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
    });
  }

  // Точка леса на экране с учётом того, как слой глубины d сдвинулся при прокрутке и за мышью
  function layerPt(x, y, d) {
    var p = Math.min(window.scrollY || 0, 1000) / 1000, o = st.h * 0.7, sx = st.ox + x * st.scale, sy = st.oy + y * st.scale;
    return { x: st.w / 2 + (sx - st.w / 2) * (1 + d * 0.5 * p) - st.mx * d * 70, y: o + (sy - o) * (1 + d * 0.5 * p) - p * d * 800 - st.my * d * 35 };
  }
  // Куда садятся вороны, когда ворон гневается: еловые лапы, верхушки елей, крыша домика, фонари
  function crowPerches() {
    if (!st) return null;
    var out = [], t;
    function add(x, y, d, s) { var p = layerPt(x, y, d); p.s = s * st.scale + 8; out.push(p); }
    [0.25, 0.4, 0.55, 0.7, 0.85].forEach(function (t) { add(-20 + Math.cos(0.314) * 420 * t, 36 + Math.sin(0.314) * 420 * t + 67 * t * t, 0.34, 40); });
    [0.25, 0.45, 0.65, 0.85].forEach(function (t) { add(1620 - Math.cos(0.384) * 400 * t, 56 + Math.sin(0.384) * 400 * t + 64 * t * t, 0.34, 40); });
    [0.4, 0.7].forEach(function (t) { add(-30 + Math.cos(0.524) * 300 * t, 186 + Math.sin(0.524) * 300 * t + 48 * t * t, 0.34, 36); });
    [0.45, 0.75].forEach(function (t) { add(1630 - Math.cos(0.593) * 260 * t, 226 + Math.sin(0.593) * 260 * t + 42 * t * t, 0.34, 36); });
    add(190, 322, 0.22, 34); add(1525, 377, 0.22, 34); add(1290, 562, 0.07, 22); add(445, 783, 0.22, 26); add(1185, 793, 0.22, 24);
    return out;
  }

  /* ---------- тайны зимнего леса ----------
     10 тайн, найденное запоминается в браузере. Найдёшь все — откроется награда.
     Подсказки видны в списке, пока тайна не найдена. */

  var SECRETS_KEY = 'cws-winter-secrets', SEEN_KEY = 'cws-winter-seen';
  // [id, что открыто, подсказка]
  var SECRETS = [
    ['lamps', 'Погасить все фонари в лесу', 'Иногда в темноте видно больше…'],
    ['owl', 'Сова повернула голову', 'Совы умеют то, чего не умеют другие птицы'],
    ['snowman', 'Слепить снеговика', 'Посреди поляны лежит подозрительный сугроб'],
    ['cabin', 'Заглянуть в домик у озера', 'Кто-то живёт в домике у озера'],
    ['hare', 'Окликнуть зайца', 'Заяц пробегает быстро — успей его остановить'],
    ['fox', 'Увидеть, как лиса ныряет в снег', 'Лиса тоже охотится зимой'],
    ['finch', 'Познакомиться со всеми снегирями', 'Снегирей на ветках трое'],
    ['wish', 'Поймать падающую звезду', 'Загадай желание, когда падают звёзды'],
    ['weather', 'Побывать в лесу в любую погоду', 'Лес бывает разным — проверь все восемь погод'],
    ['word', 'Позвать северное сияние', 'Набери на клавиатуре, что хочешь увидеть в небе'],
    ['anger', 'Разозлить ворона', 'Не обижай сову…']
  ];
  // Слова в награде — можно поменять на свои
  var REWARD_TEXT = 'Ты нашла все тайны зимнего леса ❄';
  var REWARD_NOTE = 'Ворон и сова будут ждать тебя здесь в любую погоду';
  var WORDS = ['сияние', 'cbzybt']; // второе — то же слово, набранное в английской раскладке

  function loadList(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } }
  function saveList(key, list) { try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {} }

  function found(id) {
    if (!st || st.found.indexOf(id) >= 0) return;
    st.found.push(id);
    saveList(SECRETS_KEY, st.found);
    var s = SECRETS.filter(function (x) { return x[0] === id; })[0];
    renderSecrets();
    toast('✦ Тайна найдена: ' + s[1] + ' · ' + st.found.length + ' / ' + SECRETS.length);
    if (st.found.length === SECRETS.length) setTimeout(function () { if (st) { toast('✦ Все тайны зимнего леса найдены!'); showReward(); } }, 2600);
  }

  function toast(text) {
    var el = st.toastEl;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(st.toastT);
    st.toastT = setTimeout(function () { el.classList.remove('show'); }, 3600);
  }

  function renderSecrets() {
    var n = st.found.length, all = n === SECRETS.length;
    st.secBtn.textContent = '✦ Тайны · ' + n + ' / ' + SECRETS.length;
    st.secBtn.classList.toggle('all', all);
    var h = '<b>Тайны зимнего леса</b><ol>';
    SECRETS.forEach(function (s) {
      var ok = st.found.indexOf(s[0]) >= 0;
      h += '<li class="' + (ok ? 'ok' : '') + '">' + esc(ok ? s[1] : s[2]) + '</li>';
    });
    h += '</ol>';
    if (all) h += '<button type="button" class="ws-reward">✦ Награда</button>';
    st.secList.innerHTML = h;
  }

  // Награда: ворон и сова под розово-золотым сиянием
  function showReward() {
    if (!st || document.querySelector('.winter-reward')) return;
    var el = document.createElement('div');
    el.className = 'winter-reward';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Награда за все тайны');
    el.innerHTML = '<figure><canvas width="720" height="420" aria-hidden="true"></canvas>' +
      '<figcaption>' + esc(REWARD_TEXT) + '<small>' + esc(REWARD_NOTE) + '</small></figcaption></figure>';
    document.body.appendChild(el);
    var c = el.querySelector('canvas'), g = c.getContext('2d'), t0 = performance.now();
    function paint(t) {
      if (!el.isConnected) return;
      var k = (t - t0) / 1000;
      var sky = g.createLinearGradient(0, 0, 0, 420);
      sky.addColorStop(0, '#060b1a'); sky.addColorStop(0.6, '#152a44'); sky.addColorStop(1, '#2a4a5e');
      g.fillStyle = sky; g.fillRect(0, 0, 720, 420);
      // сияние
      for (var b = 0; b < 3; b++) {
        for (var x = 0; x < 720; x += 6) {
          var y = 150 + b * 30 + Math.sin(x * 0.012 + k * 0.6 + b) * 26, hh = 120 + 60 * Math.sin(x * 0.02 + b * 2 + k * 0.4);
          var gr = g.createLinearGradient(0, y, 0, y - hh);
          gr.addColorStop(0, 'rgba(255,156,207,0)'); gr.addColorStop(0.1, 'rgba(255,156,207,.45)');
          gr.addColorStop(0.45, 'rgba(255,211,107,.25)'); gr.addColorStop(1, 'rgba(160,110,255,0)');
          g.fillStyle = gr; g.fillRect(x, y - hh, 7, hh);
        }
      }
      // звёзды
      g.fillStyle = '#fff';
      for (var i = 0; i < 60; i++) {
        var sx = (i * 137) % 720, sy = (i * 89) % 200, a = 0.4 + 0.6 * Math.abs(Math.sin(k * 1.5 + i));
        g.globalAlpha = a; g.fillRect(sx, sy, 1.6, 1.6);
      }
      g.globalAlpha = 1;
      // снег внизу и ветка
      g.fillStyle = '#eaf4fa'; g.beginPath(); g.moveTo(0, 420); g.lineTo(0, 380); g.quadraticCurveTo(360, 350, 720, 385); g.lineTo(720, 420); g.fill();
      g.strokeStyle = '#4a3020'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(120, 322); g.quadraticCurveTo(360, 300, 620, 318); g.stroke();
      g.fillStyle = '#f4fbff'; g.beginPath(); g.ellipse(360, 304, 190, 7, 0, 0, Math.PI * 2); g.fill();
      // птицы прижались друг к другу
      if (window.CWSBirds) {
        CWSBirds.draw.raven(g, 292, 308, 150, { dir: 1, look: 0.9, lean: 0.14 }, t);
        CWSBirds.draw.owl(g, 432, 308, 135, { dir: -1, look: 0.9, lean: 0.14, blink: 0.75 });
      }
      // сердечко
      var hy = 120 + Math.sin(k * 2) * 6, r = 14;
      g.fillStyle = '#ffd36b'; g.globalAlpha = 0.9;
      g.beginPath(); g.moveTo(362, hy + r * 0.7);
      g.bezierCurveTo(362 - r * 1.2, hy - r * 0.1, 362 - r * 0.6, hy - r * 1.1, 362, hy - r * 0.45);
      g.bezierCurveTo(362 + r * 0.6, hy - r * 1.1, 362 + r * 1.2, hy - r * 0.1, 362, hy + r * 0.7);
      g.fill(); g.globalAlpha = 1;
      requestAnimationFrame(paint);
    }
    requestAnimationFrame(paint);
    requestAnimationFrame(function () { el.classList.add('show'); });
    el.addEventListener('click', function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 500); });
  }

  function buildSecrets() {
    var wrap = document.createElement('div');
    wrap.className = 'wu-secrets';
    wrap.innerHTML = '<button type="button" class="wu-sec" aria-expanded="false" aria-controls="ws-list"></button><div class="ws-list" id="ws-list"></div>';
    st.ui.appendChild(wrap);
    st.secBtn = wrap.querySelector('.wu-sec');
    st.secList = wrap.querySelector('.ws-list');
    st.secBtn.addEventListener('click', function () {
      var open = !st.ui.classList.contains('sec-open');
      st.ui.classList.toggle('sec-open', open);
      st.ui.classList.remove('open');
      st.secBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    st.secList.addEventListener('click', function (e) { if (e.target.closest('.ws-reward')) showReward(); });
    var tEl = document.createElement('div');
    tEl.className = 'winter-toast';
    tEl.setAttribute('role', 'status');
    document.body.appendChild(tEl);
    st.toastEl = tEl;
    st.found = loadList(SECRETS_KEY).filter(function (id) { return SECRETS.some(function (s) { return s[0] === id; }); });
    st.seen = loadList(SEEN_KEY);
    renderSecrets();
  }

  // погода, в которой побывали
  function sawWeather(key) {
    if (!st.seen || st.seen.indexOf(key) >= 0) return;
    st.seen.push(key);
    saveList(SEEN_KEY, st.seen);
    if (ORDER.every(function (k) { return st.seen.indexOf(k) >= 0; })) found('weather');
  }

  // снеговик растёт с каждым нажатием на сугроб
  function buildSnowman(stage) {
    st.snow = stage;
    st.root.classList.remove('sm-1', 'sm-2', 'sm-3');
    if (stage) st.root.classList.add('sm-' + stage);
  }

  function burstNote(x, y, ch) {
    var f = document.createElement('i');
    f.className = 'wd-note';
    f.textContent = ch;
    f.style.left = x + 'px'; f.style.top = y + 'px';
    st.flakeBox.appendChild(f);
    setTimeout(f.remove.bind(f), 1600);
  }

  // Нажатия по самому лесу: фонари, снегири, сугроб, домик, звери, падающие звёзды
  function onSceneClick(e) {
    if (!st) return;
    var tg = e.target;
    var lampEl = tg.closest && tg.closest('.w-lamp');
    if (lampEl) {
      lampEl.classList.toggle('off');
      st.lampT = 0;
      var allOff = st.lamps.every(function (l) { return l.classList.contains('off'); });
      st.root.classList.toggle('dark', allOff);
      if (allOff) found('lamps');
      return;
    }
    var finch = tg.closest && tg.closest('.w-finch');
    if (finch) {
      finch.classList.remove('chirp'); void finch.getBoundingClientRect(); finch.classList.add('chirp');
      burstNote(e.clientX, e.clientY - 10, '♪');
      var fi = finch.getAttribute('data-f');
      if (st.finches.indexOf(fi) < 0) st.finches.push(fi);
      if (st.finches.length >= 3) found('finch');
      return;
    }
    if (tg.closest && tg.closest('.w-drift')) {
      if (st.snow < 3) {
        buildSnowman(st.snow + 1);
        burstNote(e.clientX, e.clientY - 10, '❄');
        if (st.snow === 3) found('snowman');
      }
      return;
    }
    if (tg.closest && tg.closest('.w-cabin')) {
      st.root.classList.add('peek');
      clearTimeout(st.peekT);
      st.peekT = setTimeout(function () { if (st) st.root.classList.remove('peek'); }, 6500);
      found('cabin');
      return;
    }
  }

  // Звери и звёзды нарисованы на canvas — проверяем, попал ли клик по ним
  function onCanvasClick(e) {
    if (!st) return;
    var tg = e.target;
    if (tg.closest && tg.closest('a, button, input, .panel, .rail, .topbar, .winter-ui, .wd-lantern')) return;
    var x = e.clientX, y = e.clientY, t = performance.now(), i;
    for (i = 0; i < st.critters.length; i++) {
      var C = st.critters[i], w = C.s * (C.kind === 'fox' ? 0.8 : 0.6);
      if (Math.abs(x - C.x) < w && y < C.y + 8 && y > C.y - C.s * 0.9) {
        if (C.kind === 'hare' && !C.sitUntil) { C.sitUntil = t + 2200; burstNote(x, y - 20, '!'); found('hare'); }
        if (C.kind === 'fox' && !C.pounceAt) { C.pounceAt = t; found('fox'); }
        return;
      }
    }
    for (i = 0; i < st.shoots.length; i++) {
      var Z = st.shoots[i];
      if (Math.abs(x - Z.x) < 60 && Math.abs(y - Z.y) < 45) {
        st.shoots.splice(i, 1);
        for (var k = 0; k < 6; k++) burstNote(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 30, '✦');
        found('wish');
        return;
      }
    }
  }

  function onKeyWord(e) {
    if (!st || !e.key || e.key.length !== 1 || (e.target && /input|textarea/i.test(e.target.tagName))) return;
    st.typed = (st.typed + e.key.toLowerCase()).slice(-12);
    if (WORDS.some(function (w) { return st.typed.slice(-w.length) === w; })) {
      st.typed = '';
      if (st.weather !== 'aurora') setWeather('aurora');
      st.root.classList.add('burst');
      clearTimeout(st.burstT);
      st.burstT = setTimeout(function () { if (st) st.root.classList.remove('burst'); }, 12000);
      found('word');
    }
  }

  // Снеговик (svg): три кома, угольки, морковка, жёлтый шарф с зелёной полоской, руки-веточки
  function snowman(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(1.5) translate(' + (-x) + ' ' + (-y) + ')">' + snowmanParts(x, y) + '</g>';
  }
  function snowmanParts(x, y) {
    return '<g class="w-drift"><path class="c-shade" d="M' + (x - 70) + ' ' + (y + 14) + 'Q' + x + ' ' + (y - 30) + ' ' + (x + 72) + ' ' + (y + 14) + 'Z"/>' +
      '<path class="c-snow" d="M' + (x - 62) + ' ' + (y + 14) + 'Q' + (x - 6) + ' ' + (y - 24) + ' ' + (x + 64) + ' ' + (y + 14) + 'Z"/></g>' +
      '<g class="sm sm1"><circle class="c-snow" cx="' + x + '" cy="' + (y - 18) + '" r="28"/><path class="c-shade" opacity=".5" d="M' + (x - 26) + ' ' + (y - 10) + 'Q' + x + ' ' + (y + 14) + ' ' + (x + 26) + ' ' + (y - 10) + 'Q' + x + ' ' + (y + 4) + ' ' + (x - 26) + ' ' + (y - 10) + 'Z"/></g>' +
      '<g class="sm sm2"><circle class="c-snow" cx="' + x + '" cy="' + (y - 58) + '" r="20"/>' +
      '<path d="M' + (x - 18) + ' ' + (y - 62) + 'L' + (x - 46) + ' ' + (y - 80) + 'M' + (x - 38) + ' ' + (y - 75) + 'L' + (x - 44) + ' ' + (y - 88) + 'M' + (x + 18) + ' ' + (y - 62) + 'L' + (x + 48) + ' ' + (y - 76) + 'M' + (x + 40) + ' ' + (y - 72) + 'L' + (x + 48) + ' ' + (y - 86) + '" stroke="#4a3020" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="' + x + '" cy="' + (y - 62) + '" r="2.4" fill="#1d1e22"/><circle cx="' + x + '" cy="' + (y - 52) + '" r="2.4" fill="#1d1e22"/></g>' +
      '<g class="sm sm3"><circle class="c-snow" cx="' + x + '" cy="' + (y - 90) + '" r="14"/>' +
      '<path d="M' + (x - 16) + ' ' + (y - 78) + 'Q' + x + ' ' + (y - 70) + ' ' + (x + 16) + ' ' + (y - 78) + 'L' + (x + 15) + ' ' + (y - 72) + 'Q' + x + ' ' + (y - 64) + ' ' + (x - 15) + ' ' + (y - 72) + 'Z" fill="#f5c84c"/>' +
      '<path d="M' + (x + 8) + ' ' + (y - 74) + 'l6 20l6-3l-6-17z" fill="#f5c84c"/><path d="M' + (x - 15) + ' ' + (y - 75) + 'Q' + x + ' ' + (y - 68) + ' ' + (x + 15) + ' ' + (y - 75) + '" stroke="#5f9c7c" stroke-width="2" fill="none"/>' +
      '<circle cx="' + (x - 5) + '" cy="' + (y - 93) + '" r="2" fill="#1d1e22"/><circle cx="' + (x + 5) + '" cy="' + (y - 93) + '" r="2" fill="#1d1e22"/>' +
      '<path d="M' + x + ' ' + (y - 89) + 'l14 3l-14 3z" fill="#f08a2c"/>' +
      '<path d="M' + (x - 13) + ' ' + (y - 100) + 'Q' + x + ' ' + (y - 122) + ' ' + (x + 13) + ' ' + (y - 100) + 'Z" fill="#2f5d4a"/><circle cx="' + x + '" cy="' + (y - 114) + '" r="4" fill="#f5c84c"/></g>';
  }

  /* ---------- переключение погоды ---------- */

  function setWeather(key, instant) {
    var Wt = WEATHER[key];
    if (!Wt || !st) return;
    st.weather = key;
    var root = st.root;
    if (instant || st.lowQ || st.reduce) root.style.transition = 'none';
    else root.style.transition = COLOR_VARS.concat(NUM_VARS).map(function (v) { return '--' + v + ' ' + CHANGE_MS + 'ms ease'; }).join(',');
    COLOR_VARS.forEach(function (v) { root.style.setProperty('--' + v, Wt.c[v]); });
    NUM_VARS.forEach(function (v) { root.style.setProperty('--' + v, Wt.v[v]); });
    root.setAttribute('data-weather', key);
    if (st.seen) sawWeather(key);
    for (var p in Wt.p) { st.pt[p] = Wt.p[p]; if (instant) st.p[p] = Wt.p[p]; }
    if (instant) { st.flakes.length = 0; }
    // табличка с погодой
    if (st.ui) {
      st.ui.querySelector('.wu-name').textContent = Wt.name;
      st.ui.querySelector('.wu-temp').textContent = '−' + Math.abs(Wt.temp) + '°';
      Array.prototype.forEach.call(st.ui.querySelectorAll('[data-w]'), function (b) {
        var on = b.getAttribute('data-w') === (st.mode === 'auto' ? 'auto' : key);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  function chooseMode(mode) {
    st.mode = mode;
    try { localStorage.setItem(STORE, mode); } catch (e) {}
    if (mode === 'auto') { st.nextAuto = performance.now() + 60000; setWeather(st.weather); }
    else setWeather(mode);
  }

  function buildUI() {
    var el = document.createElement('div');
    el.className = 'winter-ui';
    var h = '<button type="button" class="wu-btn" aria-expanded="false" aria-controls="wu-list">' +
      '<span class="wu-ico" aria-hidden="true">❄</span><span class="wu-name"></span><span class="wu-temp"></span></button>' +
      '<div class="wu-list" id="wu-list" role="group" aria-label="Погода в лесу"><b>Погода</b>' +
      '<button type="button" data-w="auto" aria-pressed="false">Сама меняется</button>';
    ORDER.forEach(function (k) { h += '<button type="button" data-w="' + k + '" aria-pressed="false">' + esc(WEATHER[k].name) + '</button>'; });
    el.innerHTML = h + '</div>' + '<button type="button" class="wu-view" aria-pressed="false">Смотреть лес</button>';
    document.body.appendChild(el);
    var vb = el.querySelector('.wu-view');
    vb.addEventListener('click', function () { if (typeof sceneView === 'function') sceneView(); });
    st.onView = function (e) {
      vb.setAttribute('aria-pressed', e.detail ? 'true' : 'false');
      vb.textContent = e.detail ? 'Вернуть страницу' : 'Смотреть лес';
      if (e.detail) { st.viewing = true; st.nextCritter = Math.min(st.nextCritter, performance.now() + 2500); } // пока смотрят — звери выходят чаще
      else st.viewing = false;
    };
    document.addEventListener('sceneview', st.onView);
    var btn = el.querySelector('.wu-btn');
    btn.addEventListener('click', function () {
      var open = !el.classList.contains('open');
      el.classList.toggle('open', open);
      el.classList.remove('sec-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    el.querySelector('.wu-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-w]');
      if (b) chooseMode(b.getAttribute('data-w'));
    });
    st.onDocClick = function (e) {
      if (!el.contains(e.target)) { el.classList.remove('open', 'sec-open'); btn.setAttribute('aria-expanded', 'false'); }
    };
    document.addEventListener('click', st.onDocClick);
    st.ui = el;
  }

  function onMouse(e) {
    if (!st) return;
    st.tx = (e.clientX / st.w - 0.5) * 2;
    st.ty = (e.clientY / st.h - 0.5) * 2;
  }

  /* ---------- сцена ---------- */

  SCENES.winter = {
    debug: function () { return st; }, // для проверки из консоли браузера
    mount: function (stage) {
      loadFonts();
      registerVars();
      var root = document.createElement('div');
      root.className = 'winter';
      root.setAttribute('aria-hidden', 'true');
      root.innerHTML = buildWinter();
      var c = document.createElement('canvas');
      root.appendChild(c);
      stage.insertBefore(root, stage.firstChild);
      stage.classList.add('scene-winter');

      var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      st = {
        stage: stage, root: root, c: c, g: c.getContext('2d'), reduce: reduce,
        layers: Array.prototype.map.call(root.querySelectorAll('.layer'), function (el) { return { el: el, depth: parseFloat(el.getAttribute('data-depth')) }; }),
        spr: [sprite('255,255,255', [[0, 1], [0.35, 0.8], [1, 0]]), sprite('255,248,214', [[0, 1], [0.2, 0.7], [1, 0]])],
        avg: 16, measured: 0, lowQ: false, acc: 0, drawn: false, meter: null,
        cssScroll: !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')),
        forceFull: /[?&]full\b/.test(location.search),
        flakes: [], sparks: [], shoots: [], nextShoot: 0, nextAuto: 0,
        p: { snow: 0, size: 1, fall: 0.5, wind: 0, sparkle: 0, shoot: 0 }, pt: {},
        mx: 0, my: 0, tx: 0, ty: 0, mode: 'auto', weather: 'aurora',
        lamps: Array.prototype.slice.call(root.querySelectorAll('.w-lamp')), lampPos: [], lampT: 0,
        critters: [], prints: [], clumps: [], nextCritter: performance.now() + 12000 + Math.random() * 10000,
        nextClump: performance.now() + 4000
      };
      st.spr.push(sprite('255,214,120', [[0, 0.9], [0.3, 0.45], [1, 0]]));
      if (/[?&]zveri/.test(location.search)) st.nextCritter = performance.now() + 1500; // ?zveri — заяц или лиса выбегают сразу
      root.addEventListener('click', onSceneClick);
      st.finches = []; st.typed = ''; st.snow = 0;
      document.addEventListener('click', onCanvasClick);
      document.addEventListener('keydown', onKeyWord);
      st.flakeBox = document.createElement('div');
      st.flakeBox.className = 'wd-flakes';
      st.flakeBox.setAttribute('aria-hidden', 'true');
      document.body.appendChild(st.flakeBox);
      document.addEventListener('pointerover', onOver);
      resize();
      buildUI();
      buildSecrets();
      if (st.found.indexOf('snowman') >= 0) buildSnowman(3); // снеговик, однажды слепленный, так и стоит

      var saved = null;
      try { saved = localStorage.getItem(STORE); } catch (e) {}
      if (saved && (saved === 'auto' || WEATHER[saved])) st.mode = saved;
      // в режиме «сама меняется» начинаем со случайной погоды, но чаще — с сияния
      var first = st.mode !== 'auto' ? st.mode : (Math.random() < 0.4 ? 'aurora' : ORDER[Math.floor(Math.random() * ORDER.length)]);
      // 8 сентября — их день: сияние становится розовым и с него всё начинается (?sept8 — посмотреть заранее)
      if (window.CWSBirds && (CWSBirds.special() || /[?&]sept8\b/.test(location.search))) {
        root.classList.add('special');
        if (!saved || saved === 'auto') first = 'aurora';
      }
      setWeather(first, true);
      st.nextAuto = performance.now() + 70000 + Math.random() * 40000;

      st.onResize = function () { resize(); };
      window.addEventListener('resize', st.onResize);
      if (!reduce) {
        window.addEventListener('pointermove', onMouse);
        st.raf = requestAnimationFrame(frame);
      }
      requestAnimationFrame(function () { root.classList.add('on'); });

      // ?fps — счётчик кадров для проверки, ?full — без облегчённого режима
      if (/[?&]fps\b/.test(location.search)) {
        var m = document.createElement('div');
        m.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;padding:4px 8px;border-radius:4px;background:rgba(0,0,0,.7);color:#d9f56b;font:12px monospace;pointer-events:none';
        document.body.appendChild(m);
        st.meter = { el: m, n: 0 };
        st.meterT = setInterval(function () {
          if (!st || !st.meter) return;
          m.textContent = (st.meter.n * 2) + ' кадров/с' + (st.lowQ ? ' · облегчённый режим' : '');
          st.meter.n = 0;
        }, 500);
      }
    },

    decorate: function (app) {
      var h1 = app.querySelector('.hero h1');
      if (h1) h1.setAttribute('data-text', h1.textContent);
      decoratePage(app);
      // сова Розы сидит на аватарке, к ней прилетает ворон DasMotheus (scenes/birds.js)
      var emblem = app.querySelector('.hero .emblem');
      if (emblem && window.CWSBirds) CWSBirds.mount({ anchor: emblem, host: 'owl', perches: crowPerches, onSecret: function (id) { if (id === 'owl' || id === 'anger') found(id); } });
    },

    unmount: function () {
      if (!st) return;
      cancelAnimationFrame(st.raf);
      if (st.meter) { clearInterval(st.meterT); st.meter.el.remove(); }
      window.removeEventListener('resize', st.onResize);
      window.removeEventListener('pointermove', onMouse);
      document.removeEventListener('click', st.onDocClick);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('sceneview', st.onView);
      document.removeEventListener('click', onCanvasClick);
      document.removeEventListener('keydown', onKeyWord);
      clearTimeout(st.toastT); clearTimeout(st.peekT); clearTimeout(st.burstT);
      if (st.toastEl) st.toastEl.remove();
      var rw = document.querySelector('.winter-reward'); if (rw) rw.remove();
      if (st.ro) st.ro.disconnect();
      if (window.CWSBirds) CWSBirds.unmount();
      st.flakeBox.remove();
      if (st.ui) st.ui.remove();
      st.stage.classList.remove('scene-winter', 'winter-lite');
      if (st.root.parentNode) st.root.parentNode.removeChild(st.root);
      st = null;
    }
  };
})();
