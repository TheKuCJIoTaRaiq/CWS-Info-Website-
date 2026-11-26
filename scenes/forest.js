/* ============================================================
   СЦЕНА «ЗАЧАРОВАННЫЙ ТЁМНЫЙ ЛЕС» (Enchanted Dark Forest)
   Включается у участника полем scene: 'forest' в data.js.

   Что здесь:
     • лес из нескольких слоёв (дальние и ближние деревья, туман, лучи света,
       папоротники, светящиеся грибы, багровые цветы, фиолетовые кристаллы,
       рунный камень, луна, силуэты и глаза в темноте);
     • светлячки, падающие листья, мотыльки и редкий ворон;
     • слои двигаются при прокрутке и за мышью — эффект глубины;
     • магический круг за аватаркой.

   Опасное и магическое: резной тотем с оленьим черепом, колдовской круг на земле,
   знаки на стволах, фигурки из веток и обереги на нитках, сидящие и летящие вороны.

   Случайные события (раз в 20–40 секунд, никогда не знаешь какое):
     стая воронов • из темноты смотрят десятки глаз • вспыхивают знаки и тотем •
     мимо проходит огромная тень • из круга поднимаются руны •
     лес затихает, темнеет и открываются огромные глаза.

   Пасхалки:
     • клик по сидящему ворону — он улетает и через 20 секунд возвращается;
     • клик по тотему — просыпаются знаки и руны;
     • клик по глазам в темноте — они зажмуриваются и пролетает ворон;
     • клик по луне — из неё вылетают мотыльки;
     • клик по рунному камню или по аватарке — руны и магический круг вспыхивают;
     • набрать на клавиатуре lumos — светлячков становится больше.
   ============================================================ */

var SCENES = window.SCENES || {};
window.SCENES = SCENES;

(function () {
  var W = 1600, H = 1000; // размер «холста» леса, он растягивается на весь экран
  var RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  var FONT_LINKS = [
    'https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,500;0,700;1,400&family=Cinzel+Decorative:wght@400;700&family=Kurale&display=swap',
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Runic&display=swap&text=' + encodeURIComponent(RUNES)
  ];
  var RUNE_FONT = "'Noto Sans Runic', 'Segoe UI Historic', serif";

  // Случайные числа с «зерном»: лес каждый раз одинаковый
  function seeded(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function pick(R, list) { return list[Math.floor(R() * list.length)]; }

  /* ---------- детали леса ---------- */

  function trunk(x, base, top, w, bend, fill) {
    var t = w * 0.45, m = (base + top) / 2;
    return '<path d="M' + n(x - w / 2) + ' ' + n(base) +
      ' C' + n(x - w / 2 + bend) + ' ' + n(m) + ' ' + n(x - t / 2 + bend) + ' ' + n(m) + ' ' + n(x - t / 2 + bend * 1.5) + ' ' + n(top) +
      ' L' + n(x + t / 2 + bend * 1.5) + ' ' + n(top) +
      ' C' + n(x + t / 2 + bend) + ' ' + n(m) + ' ' + n(x + w / 2 + bend) + ' ' + n(m) + ' ' + n(x + w / 2) + ' ' + n(base) + 'Z" fill="' + fill + '"/>';
  }

  function roots(x, base, w, fill, R) {
    var s = '';
    [-1, 1].forEach(function (d) {
      var len = w * (1.1 + R() * 1.3);
      s += '<path d="M' + n(x + d * w * 0.15) + ' ' + n(base - w * 0.9) +
        ' Q' + n(x + d * w * 0.55) + ' ' + n(base - w * 0.12) + ' ' + n(x + d * len) + ' ' + n(base + 8) +
        ' Q' + n(x + d * w * 0.35) + ' ' + n(base + 2) + ' ' + n(x) + ' ' + n(base + 6) + 'Z" fill="' + fill + '"/>';
      if (w > 40) { // у толстых деревьев ещё один корень
        var l2 = len * 0.7;
        s += '<path d="M' + n(x + d * w * 0.3) + ' ' + n(base - w * 0.4) +
          ' Q' + n(x + d * l2 * 0.6) + ' ' + n(base - 10) + ' ' + n(x + d * l2) + ' ' + n(base + 22) +
          ' Q' + n(x + d * l2 * 0.5) + ' ' + n(base + 6) + ' ' + n(x + d * w * 0.1) + ' ' + n(base) + 'Z" fill="' + fill + '"/>';
      }
    });
    return s;
  }

  function branch(x, y, len, ang, w, stroke, R) {
    var a = ang * Math.PI / 180;
    var ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    var cx = x + Math.cos(a) * len * 0.5, cy = y + Math.sin(a) * len * 0.5 - len * 0.12;
    var s = '<path d="M' + n(x) + ' ' + n(y) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(ex) + ' ' + n(ey) +
      '" fill="none" stroke="' + stroke + '" stroke-width="' + n(w) + '" stroke-linecap="round"/>';
    if (len > 60) { // веточки
      var k = 2 + Math.floor(R() * 2);
      for (var i = 0; i < k; i++) {
        var t = 0.35 + R() * 0.5;
        var bx = x + (ex - x) * t, by = y + (ey - y) * t - len * 0.08;
        s += branch(bx, by, len * (0.25 + R() * 0.25), ang + (R() < 0.5 ? -1 : 1) * (25 + R() * 30), Math.max(1, w * 0.45), stroke, R);
      }
    }
    return s;
  }

  function canopy(count, y0, y1, r0, r1, fill, R, skip) {
    var s = '';
    for (var i = 0; i < count; i++) {
      var x = (i / count) * W + R() * 80 - 40;
      if (skip && skip(x)) continue;
      s += '<circle cx="' + n(x) + '" cy="' + n(y0 + R() * (y1 - y0)) + '" r="' + n(r0 + R() * (r1 - r0)) + '" fill="' + fill + '"/>';
    }
    return s;
  }

  function fern(x, y, size, col, R) {
    var s = '<g opacity="' + n(0.75 + R() * 0.25) + '">';
    for (var k = -3; k <= 3; k++) {
      var ang = (-90 + k * 21 + (R() - 0.5) * 10) * Math.PI / 180;
      var len = size * (1 - Math.abs(k) * 0.11);
      var ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len * 0.9;
      var cx = x + Math.cos(ang) * len * 0.55 + k * size * 0.08, cy = y + Math.sin(ang) * len * 0.75;
      var d = 'M' + n(x) + ' ' + n(y) + ' Q' + n(cx) + ' ' + n(cy) + ' ' + n(ex + k * size * 0.12) + ' ' + n(ey + Math.abs(k) * size * 0.12);
      s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.4"/>';
      s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + n(size * 0.12) + '" stroke-dasharray="1.6 2.6" opacity=".85"/>';
    }
    return s + '</g>';
  }

  function shroom(x, y, size, col, delay) {
    var cap = 'M' + n(x - size * 0.55) + ' ' + n(y - size * 0.55) + ' Q' + n(x) + ' ' + n(y - size * 1.3) + ' ' + n(x + size * 0.55) + ' ' + n(y - size * 0.55) + 'Z';
    return '<g>' + halo(x, y - size * 0.7, size * 1.2, size * 1, col, 0.9) +
      '<rect x="' + n(x - size * 0.11) + '" y="' + n(y - size * 0.62) + '" width="' + n(size * 0.22) + '" height="' + n(size * 0.62) + '" rx="' + n(size * 0.1) + '" fill="#cfd8c6" opacity=".75"/>' +
      '<path d="' + cap + '" fill="' + col + '"/>' +
      '<circle cx="' + n(x - size * 0.18) + '" cy="' + n(y - size * 0.8) + '" r="' + n(size * 0.06) + '" fill="#f2f7e8" opacity=".8"/>' +
      '<circle cx="' + n(x + size * 0.15) + '" cy="' + n(y - size * 0.72) + '" r="' + n(size * 0.05) + '" fill="#f2f7e8" opacity=".7"/>' +
      '</g>';
  }

  function shroomCluster(x, y, s, col, R) {
    var out = '<g class="shroom" style="animation-delay:' + n(-R() * 6) + 's">';
    var k = 2 + Math.floor(R() * 3);
    for (var i = 0; i < k; i++) out += shroom(x + (R() - 0.5) * s * 2.2, y + R() * 6, s * (0.55 + R() * 0.6), col, 0);
    return out + '</g>';
  }

  function flower(x, y, size, R) {
    var s = '<path d="M' + n(x) + ' ' + n(y) + ' q' + n((R() - 0.5) * 10) + ' ' + n(-size * 0.8) + ' 0 ' + n(-size * 1.6) + '" stroke="#24402f" stroke-width="1.5" fill="none"/>';
    var fx = x, fy = y - size * 1.6;
    for (var i = 0; i < 5; i++) {
      var a = i * 72 + R() * 10;
      s += '<ellipse cx="' + n(fx) + '" cy="' + n(fy - size * 0.32) + '" rx="' + n(size * 0.2) + '" ry="' + n(size * 0.36) + '" fill="#8A1F3D" transform="rotate(' + n(a) + ' ' + n(fx) + ' ' + n(fy) + ')"/>';
    }
    return s + '<circle cx="' + n(fx) + '" cy="' + n(fy) + '" r="' + n(size * 0.13) + '" fill="#C9A35A"/>';
  }

  function crystals(x, y, s, R) {
    var out = '<g class="crystal" style="animation-delay:' + n(-R() * 8) + 's">' + halo(x, y - s * 0.45, s * 1.1, s * 0.9, '#b892ea', 0.8);
    var k = 3 + Math.floor(R() * 2);
    for (var i = 0; i < k; i++) {
      var cx = x + (i - k / 2) * s * 0.35 + (R() - 0.5) * 6, h = s * (0.6 + R() * 0.8), w = s * (0.12 + R() * 0.08);
      var tilt = (cx - x) * 0.4;
      out += '<path d="M' + n(cx - w) + ' ' + n(y) + ' L' + n(cx - w + tilt * 0.3) + ' ' + n(y - h * 0.75) + ' L' + n(cx + tilt * 0.5) + ' ' + n(y - h) +
        ' L' + n(cx + w + tilt * 0.3) + ' ' + n(y - h * 0.75) + ' L' + n(cx + w) + ' ' + n(y) + 'Z" fill="url(#fCrystal)" opacity=".92"/>';
      out += '<path d="M' + n(cx + tilt * 0.5) + ' ' + n(y - h) + ' L' + n(cx + w + tilt * 0.3) + ' ' + n(y - h * 0.75) + ' L' + n(cx + w * 0.2) + ' ' + n(y - h * 0.2) + 'Z" fill="#d9c2f2" opacity=".35"/>';
    }
    return out + '</g>';
  }

  // extra — глаза, которые видно только когда «лес смотрит» (событие watchers)
  function eyes(x, y, col, delay, dur, extra) {
    return '<g class="eyes egg' + (extra ? ' extra' : '') + '" data-egg="eyes" style="animation-delay:' + delay + 's;animation-duration:' + dur + 's">' +
      '<rect x="' + (x - 22) + '" y="' + (y - 14) + '" width="44" height="28" fill="transparent"/>' +
      halo(x, y, 26, 12, col, 0.9) +
      '<ellipse cx="' + (x - 7) + '" cy="' + y + '" rx="4.6" ry="2.5" fill="' + col + '"/>' +
      '<ellipse cx="' + (x + 7) + '" cy="' + y + '" rx="4.6" ry="2.5" fill="' + col + '"/>' +
      '<ellipse cx="' + (x - 7) + '" cy="' + y + '" rx=".8" ry="2.2" fill="#070b09"/>' +
      '<ellipse cx="' + (x + 7) + '" cy="' + y + '" rx=".8" ry="2.2" fill="#070b09"/>' +
      '</g>';
  }

  // Неизвестное существо с рогами между деревьями
  function silhouette(x, y, scale, delay) {
    return '<g class="silhouette" style="animation-delay:' + delay + 's" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
      '<path d="M-15 0C-18-80-22-140-12-188Q0-204 12-188C22-140 18-80 15 0Z" fill="#040705"/>' +
      '<circle cx="0" cy="-200" r="11" fill="#040705"/>' +
      '<path d="M-6-206q-10-22-28-32M-20-226q-5-11-16-14M-28-234q2-12 6-20M6-206q10-22 28-32M20-226q5-11 16-14M28-234q-2-12-6-20" stroke="#040705" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M-12-172q-16 44-10 118M12-172q16 44 10 118" stroke="#040705" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="-4" cy="-201" r="1.6" fill="#C9A35A"/><circle cx="4" cy="-201" r="1.6" fill="#C9A35A"/>' +
      '</g>';
  }

  function runeStone(x, y, R) {
    var s = '<g class="runes egg" data-egg="runes" transform="translate(' + x + ' ' + y + ')">';
    s += '<path d="M-40 0L-46-62L-32-150L-8-180L22-168L42-112L44-42L38 0Z" fill="#1a2520"/>';
    s += '<path d="M-46-62L-32-150L-8-180L4-176L-18-150L-30-70Z" fill="#26372f"/>';
    s += '<path d="M-44-20Q-20-34 0-26Q20-18 40-30L42-6Q10 4-42 2Z" fill="#2d4a3a" opacity=".85"/>';
    s += '<path d="M-8-180L22-168L18-160Q4-170-10-168Z" fill="#365244" opacity=".9"/>';
    for (var i = 0; i < 5; i++) {
      s += '<text x="' + n((R() - 0.5) * 6) + '" y="' + (-142 + i * 25) + '" font-size="21" text-anchor="middle" fill="#C9A35A" stroke="#C9A35A" stroke-opacity=".28" stroke-width="5" paint-order="stroke" ' +
        'style="font-family:' + RUNE_FONT.replace(/'/g, '&#39;') + ';animation-delay:' + n(-R() * 5) + 's">' + pick(R, RUNES) + '</text>';
    }
    return s + '</g>';
  }

  /* ---------- вороны, тотем, обереги, знаки ---------- */

  // Сидящий ворон; (x, y) — где лапы, flip — смотрит влево. Если кликнуть — улетит и потом вернётся
  function perchedRaven(x, y, sc, flip, eye, delay) {
    return '<g class="perch egg" data-egg="perch" transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -sc : sc) + ' ' + sc + ')">' +
      '<rect x="-36" y="-52" width="74" height="58" fill="transparent"/>' +
      '<g class="perch-body" style="animation-delay:' + delay + 's">' +
      '<path d="M-13-8L-34 5L-30 10L-7-2Z" fill="#030504"/>' +
      '<path d="M-16-6C-22-20-14-34 0-36C6-44 16-46 22-40L33-37L22-33C22-22 14-10 0-6Z" fill="#030504"/>' +
      '<path d="M-12-20C-4-29 8-29 13-22" fill="none" stroke="#2a3138" stroke-width="1.3" opacity=".7"/>' +
      '<path d="M-3-7L-5 2M4-8L4 2" stroke="#030504" stroke-width="1.8" stroke-linecap="round"/>' +
      '<g class="perch-eye" style="animation-delay:' + delay + 's">' + halo(15, -38, 7, 6, eye, 1) + '<circle cx="15" cy="-38" r="1.7" fill="' + eye + '"/></g>' +
      '</g></g>';
  }

  // Резной тотем: три лика с горящими глазами, олений череп с рогами, перья и кости на нитках, ворон наверху
  function totem(x, y, R) {
    var wood = '#1d1914', wood2 = '#28211a', cut = '#0b0907', bone = '#b9b098';
    var s = '<g class="totem egg" data-egg="totem" transform="translate(' + x + ' ' + y + ')">';
    s += '<path d="M-15 4L-13-236L13-236L15 4Z" fill="' + wood + '"/>';
    s += '<path d="M-27-128Q-58-150-66-112Q-48-122-27-104Z" fill="' + wood2 + '" stroke="' + cut + '" stroke-width="1.5"/>' +
      '<path d="M27-128Q58-150 66-112Q48-122 27-104Z" fill="' + wood2 + '" stroke="' + cut + '" stroke-width="1.5"/>';
    [-58, -120, -182].forEach(function (cy, k) {
      s += '<path d="M-27 ' + (cy + 27) + 'Q-32 ' + cy + ' -25 ' + (cy - 25) + 'L25 ' + (cy - 25) + 'Q32 ' + cy + ' 27 ' + (cy + 27) + 'Z" fill="' + wood2 + '" stroke="' + cut + '" stroke-width="2"/>';
      s += '<path d="M-20 ' + (cy - 14) + 'L-4 ' + (cy - 8) + 'M20 ' + (cy - 14) + 'L4 ' + (cy - 8) + '" stroke="' + cut + '" stroke-width="2.5" stroke-linecap="round"/>';
      s += '<g class="t-eye" style="animation-delay:' + n(-R() * 5) + 's">' + halo(-11, cy - 2, 14, 8, '#b3263f', 0.9) + halo(11, cy - 2, 14, 8, '#b3263f', 0.9) +
        '<path d="M-18 ' + (cy - 5) + 'L-5 ' + (cy - 2) + 'L-17 ' + (cy + 1) + 'Z" fill="#b3263f"/>' +
        '<path d="M18 ' + (cy - 5) + 'L5 ' + (cy - 2) + 'L17 ' + (cy + 1) + 'Z" fill="#b3263f"/></g>';
      if (k === 0) s += '<path d="M-15 ' + (cy + 10) + 'L-10 ' + (cy + 18) + 'L-5 ' + (cy + 10) + 'L0 ' + (cy + 18) + 'L5 ' + (cy + 10) + 'L10 ' + (cy + 18) + 'L15 ' + (cy + 10) + '" fill="none" stroke="' + cut + '" stroke-width="2.2" stroke-linejoin="round"/>';
      else if (k === 1) s += '<ellipse cx="0" cy="' + (cy + 13) + '" rx="7" ry="9" fill="' + cut + '"/>';
      else s += '<path d="M-13 ' + (cy + 13) + 'H13M-9 ' + (cy + 9) + 'V' + (cy + 17) + 'M-3 ' + (cy + 9) + 'V' + (cy + 17) + 'M3 ' + (cy + 9) + 'V' + (cy + 17) + 'M9 ' + (cy + 9) + 'V' + (cy + 17) + '" stroke="' + cut + '" stroke-width="1.8"/>';
    });
    s += '<path d="M-10-266Q-22-282-36-300M-28-290Q-40-292-46-304M-30-294Q-28-306-32-316M10-266Q22-282 36-300M28-290Q40-292 46-304M30-294Q28-306 32-316" stroke="' + bone + '" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85"/>';
    s += '<path d="M-14-236Q-18-266 0-272Q18-266 14-236Q8-224 0-218Q-8-224-14-236Z" fill="' + bone + '" opacity=".88"/>';
    s += '<ellipse cx="-6" cy="-250" rx="4" ry="5" fill="' + cut + '"/><ellipse cx="6" cy="-250" rx="4" ry="5" fill="' + cut + '"/>';
    s += '<g class="t-eye">' + halo(0, -249, 16, 8, '#e0344f', 0.9) + '<circle cx="-6" cy="-249" r="1.4" fill="#e0344f"/><circle cx="6" cy="-249" r="1.4" fill="#e0344f"/></g>';
    s += '<path d="M-2-238L0-230L2-238Z" fill="' + cut + '"/>';
    [[-36, 50], [-22, 72], [24, 60], [38, 44]].forEach(function (h, k) {
      var hx = h[0], top = n(-296 + Math.abs(hx) * 0.2), len = h[1];
      s += '<g class="dangle" style="transform-origin:' + hx + 'px ' + top + 'px;animation-delay:' + n(-R() * 4) + 's">' +
        '<path d="M' + hx + ' ' + top + 'V' + n(top + len) + '" stroke="#4a3d2e" stroke-width=".8"/>' +
        (k % 2 ? '<rect x="' + (hx - 1.5) + '" y="' + n(top + len) + '" width="3" height="11" rx="1.5" fill="' + bone + '"/>' :
          '<path d="M' + hx + ' ' + n(top + len) + 'q-4 10 0 24q4-12 0-24Z" fill="#050706"/>') +
        '</g>';
    });
    s += perchedRaven(2, -272, 0.85, true, '#C9A35A', -3);
    return s + '</g>';
  }

  // Колдовской круг на земле (семиконечная звезда), сплюснутый — как будто лежит
  function groundSigil(x, y) {
    var p = [];
    for (var k = 0; k < 7; k++) { var a = (k * 3 * 360 / 7 - 90) * Math.PI / 180; p.push(n(Math.cos(a) * 104) + ',' + n(Math.sin(a) * 104)); }
    return '<g transform="translate(' + x + ' ' + y + ') scale(1 .28)"><g class="sigil-ring">' +
      '<circle r="125" fill="none" stroke="#d8304f" stroke-opacity=".18" stroke-width="14"/>' +
      '<polygon points="' + p.join(' ') + '" fill="none" stroke="#d8304f" stroke-opacity=".16" stroke-width="10"/>' +
      '<circle r="125" fill="none" stroke="#8A1F3D" stroke-width="2.5"/>' +
      '<circle r="108" fill="none" stroke="#8A1F3D" stroke-width="1.5" stroke-dasharray="10 6 2 6"/>' +
      '<polygon points="' + p.join(' ') + '" fill="none" stroke="#b3263f" stroke-width="1.8"/>' +
      '</g></g>';
  }

  // Знаки, вырезанные на стволах: иногда вспыхивают
  var SIGILS = [
    'M0-13L12 9L-12 9ZM-6 3Q0-3 6 3Q0 8-6 3Z',                               // глаз в треугольнике
    'M0-15V15M0-7L8-14M0-7L-8-14M0 5L8 12M0 5L-8 12',                         // связанная руна
    'M-12 0A12 12 0 1 0 12 0A12 12 0 1 0-12 0M0 12V-11M0-1L-8-9M0-1L8-9',     // руна защиты в круге
    'M-14 2A8 8 0 0 1-6-9M14 2A8 8 0 0 0 6-9M-5 0A5 5 0 1 0 5 0A5 5 0 1 0-5 0', // тройная луна
    'M0 0Q4-2 2-6Q-3-9-7-3Q-10 4-3 9Q6 13 11 4Q14-6 6-12'                    // спираль
  ];
  function treeSigil(x, y, k, delay, dur) {
    var t = ' transform="translate(' + n(x) + ' ' + n(y) + ')"';
    return '<g class="tsigil" style="animation-delay:' + delay + 's;animation-duration:' + dur + 's">' + halo(x, y, 30, 30, '#8A1F3D', 0.7) +
      '<path d="' + SIGILS[k % SIGILS.length] + '"' + t + ' fill="none" stroke="#d8304f" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="' + SIGILS[k % SIGILS.length] + '"' + t + ' fill="none" stroke="#c2304d" stroke-width="1.7" stroke-linecap="round"/></g>';
  }

  // Фигурка из веток на нитке; (x, y) — где нитка привязана
  function stickWard(x, y, len, sc) {
    return '<g class="ward" style="transform-origin:' + x + 'px ' + y + 'px">' +
      '<path d="M' + x + ' ' + y + 'V' + (y + len) + '" stroke="#4a3d2e" stroke-width="1"/>' +
      '<g transform="translate(' + x + ' ' + (y + len) + ') scale(' + sc + ')" stroke="#2e261c" stroke-width="3" stroke-linecap="round" fill="none">' +
      '<path d="M0 0V58M-18 14H18M0 58L-14 86M0 58L14 86M-16 0L16 36M16 0L-16 36"/>' +
      '<g stroke="none" fill="#8A1F3D"><ellipse cx="0" cy="14" rx="4" ry="3"/><ellipse cx="0" cy="19" rx="3" ry="2.4"/><ellipse cx="0" cy="58" rx="3.5" ry="2.6"/></g>' +
      '</g></g>';
  }

  // Оберег: диск с руной, кости и перо на нитках
  function boneCharm(x, y, len) {
    var bone = '#b9b098', cy = y + len;
    var s = '<g class="ward slow" style="transform-origin:' + x + 'px ' + y + 'px">' +
      '<path d="M' + x + ' ' + y + 'V' + cy + '" stroke="#4a3d2e" stroke-width="1"/>' +
      '<circle cx="' + x + '" cy="' + (cy + 12) + '" r="12" fill="#1d1914" stroke="' + bone + '" stroke-width="1.5"/>' +
      '<text class="charm-rune" x="' + x + '" y="' + (cy + 18) + '" font-size="15" text-anchor="middle" fill="#C9A35A" style="font-family:' + RUNE_FONT.replace(/'/g, '&#39;') + '">ᛟ</text>';
    [-10, 0, 10].forEach(function (dx, k) {
      var by = cy + 24, l = 22 + k * 8;
      s += '<path d="M' + (x + dx) + ' ' + by + 'V' + (by + l) + '" stroke="#4a3d2e" stroke-width=".7"/>';
      if (k === 1) s += '<path d="M' + (x + dx) + ' ' + (by + l) + 'q-5 13 0 30q5-15 0-30Z" fill="#050706"/>';
      else s += '<rect x="' + (x + dx - 1.6) + '" y="' + (by + l) + '" width="3.2" height="14" rx="1.6" fill="' + bone + '"/>' +
        '<circle cx="' + (x + dx) + '" cy="' + (by + l + 1) + '" r="2.2" fill="' + bone + '"/><circle cx="' + (x + dx) + '" cy="' + (by + l + 13) + '" r="2.2" fill="' + bone + '"/>';
    });
    return s + '</g>';
  }

  // Огромные глаза, которые открываются, когда лес затихает
  function bigEyes(x, y) {
    function eye(d) {
      return '<path d="M' + (x + d * 70) + ' ' + y + 'Q' + (x + d * 45) + ' ' + (y - 16) + ' ' + (x + d * 22) + ' ' + y + 'Q' + (x + d * 45) + ' ' + (y + 9) + ' ' + (x + d * 70) + ' ' + y + 'Z" fill="#c22a45"/>' +
        '<ellipse cx="' + (x + d * 46) + '" cy="' + y + '" rx="2" ry="6" fill="#0a0506"/>';
    }
    return '<g class="bigeyes" filter="url(#fGlowL)">' + eye(-1) + eye(1) + '</g>';
  }

  // Ореол вместо фильтра размытия: обычный градиент, браузеру почти ничего не стоит
  var HALO = { '#C9A35A': 'hGold', '#e2c47e': 'hGold', '#8A1F3D': 'hCrimson', '#b3263f': 'hCrimson', '#e0344f': 'hCrimson', '#b5d6c2': 'hMist', '#9fe0bd': 'hTeal', '#b892ea': 'hViolet' };
  function halo(x, y, rx, ry, col, op) {
    return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="url(#' + (HALO[col] || 'hGold') + ')" opacity="' + (op || 1) + '"/>';
  }
  function haloGrad(id, c) {
    return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".75"/><stop offset=".35" stop-color="' + c + '" stop-opacity=".3"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
  }

  function defs() {
    return '<defs>' +
      haloGrad('hGold', '#e8c77a') + haloGrad('hCrimson', '#d8304f') + haloGrad('hMist', '#c4e3d0') + haloGrad('hTeal', '#9fe0bd') + haloGrad('hViolet', '#b892ea') +
      '<linearGradient id="fSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2f27"/><stop offset=".5" stop-color="#14221d"/><stop offset="1" stop-color="#0b120f"/></linearGradient>' +
      '<radialGradient id="fGlow" cx=".82" cy=".1" r=".6"><stop offset="0" stop-color="#C9A35A" stop-opacity=".28"/><stop offset=".4" stop-color="#C9A35A" stop-opacity=".07"/><stop offset="1" stop-color="#C9A35A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="fHaze" cx=".25" cy=".65" r=".6"><stop offset="0" stop-color="#563478" stop-opacity=".38"/><stop offset="1" stop-color="#563478" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="fHaze2" cx=".78" cy=".72" r=".5"><stop offset="0" stop-color="#8A1F3D" stop-opacity=".16"/><stop offset="1" stop-color="#8A1F3D" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="fRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd08a" stop-opacity=".3"/><stop offset=".65" stop-color="#C9A35A" stop-opacity=".05"/><stop offset="1" stop-color="#C9A35A" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="fFogG"><stop offset="0" stop-color="#8FA39A" stop-opacity=".2"/><stop offset="1" stop-color="#8FA39A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="fFogV"><stop offset="0" stop-color="#7d55a8" stop-opacity=".22"/><stop offset="1" stop-color="#563478" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="fVignette" cx=".5" cy=".45" r=".78"><stop offset=".5" stop-color="#0F1714" stop-opacity="0"/><stop offset="1" stop-color="#040706" stop-opacity=".92"/></radialGradient>' +
      '<linearGradient id="fCrystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b993e6"/><stop offset=".5" stop-color="#6b3f96"/><stop offset="1" stop-color="#2a1640"/></linearGradient>' +
      '<mask id="fMoonMask"><circle r="36" fill="#fff"/><circle cx="15" cy="-9" r="31" fill="#000"/></mask>' +
      '<filter id="fBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      '<filter id="fGlowS" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="fGlowL" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>';
  }

  // просвет в кронах, через который видно луну
  function moonGap(d) { return function (cx) { return Math.abs(cx - 1405) < d; }; }

  // Каждый кусок леса — отдельный <svg>. Неподвижное браузер рисует один раз,
  // а слои глубины (div.layer) двигает видеокарта — без перерисовки каждый кадр.
  function svg(cls, extra) {
    return '<svg class="fl' + (cls ? ' ' + cls : '') + '"' + (extra || '') +
      ' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
  }
  function layer(depth, parts) {
    return '<div class="layer" data-depth="' + depth + '" style="--d:' + depth + '">' +
      parts.map(function (p) { return svg(p[0], p[2]) + p[1] + '</svg>'; }).join('') + '</div>';
  }

  function buildForest() {
    var R = seeded(20261126), R2 = seeded(777);
    var i, x, w, s = '';

    // небо и свечение
    s += svg('') + defs() +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fSky)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fGlow)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fHaze)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fHaze2)"/></svg>';

    // звёзды и луна
    var stars = '';
    for (i = 0; i < 34; i++) {
      stars += '<circle class="star" cx="' + n(R() * W) + '" cy="' + n(R() * 280) + '" r="' + n(0.6 + R() * 1.2) + '" fill="#efe6cf" style="animation-delay:' + n(-R() * 4) + 's;animation-duration:' + n(3 + R() * 4) + 's"/>';
    }
    var moon = '<g class="egg" data-egg="moon" transform="translate(1405 128)">' +
      '<circle r="70" fill="transparent"/>' +
      '<circle r="58" fill="none" stroke="#C9A35A" stroke-opacity=".18" stroke-width="1"/>' +
      '<circle r="66" fill="none" stroke="#C9A35A" stroke-opacity=".1" stroke-width="1" stroke-dasharray="2 6"/>' +
      '<g filter="url(#fGlowL)"><circle r="36" fill="#e9e2cf" mask="url(#fMoonMask)"/></g>' +
      '</g>';
    s += layer(0.02, [['', stars], ['', moon]]);

    // лучи света сквозь кроны
    var rays = '';
    for (i = 0; i < 7; i++) {
      var tx = 1080 + i * 70 + R() * 40, tw = 30 + R() * 60, bx = tx - 520 - R() * 380, bw = tw * (3 + R() * 2);
      rays += '<polygon points="' + n(tx) + ',-20 ' + n(tx + tw) + ',-20 ' + n(bx + bw) + ',' + H + ' ' + n(bx) + ',' + H + '" fill="url(#fRay)" opacity="' + n(0.45 + R() * 0.5) + '"/>';
    }
    s += svg('rays') + rays + '</svg>';

    // дальние деревья в дымке и существа между ними
    var far = '<g filter="url(#fBlur)" opacity=".8">';
    for (i = 0; i < 26; i++) {
      x = i * 64 + R() * 40 - 20; w = 10 + R() * 14;
      far += trunk(x, 800 + R() * 40, -20, w, (R() - 0.5) * 22, '#1f332a');
    }
    far += canopy(30, -30, 110, 40, 95, '#18281f', R, moonGap(150)) + '</g>';
    s += layer(0.06, [['', far], ['', silhouette(250, 805, 1, -8) + silhouette(1330, 790, 0.82, -31)]]);

    // туман
    var fog = '';
    for (i = 0; i < 6; i++) {
      fog += '<ellipse cx="' + n(R() * W) + '" cy="' + n(560 + R() * 200) + '" rx="' + n(300 + R() * 260) + '" ry="' + n(60 + R() * 60) + '" fill="url(#' + (i % 2 ? 'fFogV' : 'fFogG') + ')"/>';
    }
    s += svg('fog') + fog + '</svg>';

    // средние деревья (неподвижное) и глаза, знаки, вороны, камень (анимированное)
    var midCol = '#122019', midTrees = [], mid = '', midAnim = '';
    for (i = 0; i < 11; i++) {
      x = 70 + i * 148 + R() * 60; w = 26 + R() * 22;
      var base = 865 + R() * 25, bend = (R() - 0.5) * 30;
      midTrees.push(x);
      mid += trunk(x, base, -20, w, bend, midCol) + roots(x, base, w, midCol, R);
      for (var b = 0; b < 3; b++) {
        var side = R() < 0.5 ? -1 : 1;
        mid += branch(x + side * w * 0.2, 160 + R() * 360, 70 + R() * 130, side > 0 ? -40 + R() * 30 : -140 - R() * 30, 3 + R() * 4, midCol, R);
      }
      // знаки на стволах
      if (i % 2 === 0) midAnim += treeSigil(x + bend * 0.8, 430 + R2() * 220, i / 2, n(-R2() * 13), n(11 + R2() * 9));
    }
    mid += canopy(70, -30, 110, 28, 70, '#0f1a15', R, moonGap(160));
    midAnim += eyes(90, 470, '#C9A35A', -2, 19) + eyes(330, 700, '#8A1F3D', -9, 23) + eyes(1260, 610, '#C9A35A', -14, 21) +
      eyes(1490, 540, '#b5d6c2', -5, 27) + eyes(720, 660, '#8A1F3D', -17, 31) + eyes(1000, 720, '#C9A35A', -24, 29);
    [[95, 760, '#8A1F3D'], [520, 560, '#C9A35A'], [880, 600, '#8A1F3D'], [1120, 690, '#b5d6c2'], [1380, 560, '#8A1F3D'],
      [600, 770, '#C9A35A'], [1545, 700, '#8A1F3D'], [260, 450, '#b5d6c2'], [1180, 470, '#C9A35A'], [430, 800, '#8A1F3D']].forEach(function (e) {
      midAnim += eyes(e[0], e[1], e[2], 0, 1, true);
    });
    // ветка с вороном почти посередине (её видно и на телефоне)
    var bx2 = midTrees.reduce(function (a, c) { return Math.abs(c - 1010) < Math.abs(a - 1010) ? c : a; });
    mid += branch(bx2 - 8, 300, 160, -170, 6, midCol, R2);
    midAnim += perchedRaven(bx2 - 86, 278, 0.75, true, '#8A1F3D', -7) + stickWard(640, 40, 230, 0.8);
    midAnim += runeStone(1440, 880, R) + perchedRaven(1432, 702, 0.9, true, '#C9A35A', -11);
    s += layer(0.13, [['', mid], ['', midAnim]]);

    var fog2 = '';
    for (i = 0; i < 5; i++) {
      fog2 += '<ellipse cx="' + n(R() * W) + '" cy="' + n(820 + R() * 120) + '" rx="' + n(360 + R() * 300) + '" ry="' + n(50 + R() * 50) + '" fill="url(#' + (i % 2 ? 'fFogG' : 'fFogV') + ')"/>';
    }
    s += svg('fog slow') + fog2 + '</svg>';

    // земля: мох, папоротники, цветы (неподвижное); грибы, кристаллы, круг, тотем (анимированное)
    var ground = '<path d="M0 868C200 838 380 888 600 866C820 846 1000 890 1200 864C1380 846 1500 874 1600 856L1600 1000L0 1000Z" fill="#0c1611"/>' +
      '<path d="M0 868C200 838 380 888 600 866C820 846 1000 890 1200 864C1380 846 1500 874 1600 856" fill="none" stroke="#2d4a3a" stroke-width="3" opacity=".55"/>';
    var groundAnim = '';
    for (i = 0; i < 26; i++) ground += fern(R() * W, 880 + R() * 70, 40 + R() * 55, pick(R, ['#1F352D', '#2a4538', '#365244']), R);
    var shroomCols = ['#9fe0bd', '#b892ea', '#e2c47e'];
    [[120, 905], [420, 935], [610, 900], [905, 940], [1180, 915], [1350, 950], [1530, 920]].forEach(function (p, k) {
      groundAnim += shroomCluster(p[0], p[1], 14 + R() * 8, shroomCols[k % 3], R);
    });
    for (i = 0; i < 22; i++) ground += flower(R() * W, 900 + R() * 80, 6 + R() * 5, R);
    groundAnim += crystals(1520, 905, 54, R) + crystals(70, 945, 44, R) + crystals(1330, 960, 30, R);
    groundAnim += groundSigil(160, 930) + totem(160, 912, R2);
    s += layer(0.2, [['', ground], ['', groundAnim]]);

    // ближние огромные деревья; ветви с лианами качаются отдельными слоями
    var near = '#070c0a', nearBack = '', swayL = '', swayR = '', nearFront = '';
    nearBack += trunk(40, 1000, -30, 175, 26, near) + roots(40, 1000, 175, near, R);
    nearBack += trunk(1565, 1000, -30, 160, -24, near) + roots(1565, 1000, 160, near, R);
    swayL += branch(100, 200, 420, -12, 15, near, R) + branch(90, 420, 300, 8, 10, near, R);
    for (i = 0; i < 7; i++) {
      x = 160 + i * 52 + R() * 20;
      var vy = 175 + (x - 100) * -0.2;
      swayL += '<path d="M' + n(x) + ' ' + n(vy) + ' q' + n((R() - 0.5) * 30) + ' ' + n(60 + R() * 60) + ' ' + n((R() - 0.5) * 12) + ' ' + n(100 + R() * 130) + '" stroke="#1F352D" stroke-width="' + n(1.5 + R() * 2) + '" fill="none" opacity=".75"/>';
    }
    swayL += stickWard(462, 116, 110, 1) + perchedRaven(326, 121, 1.25, false, '#8A1F3D', -5);
    swayR += branch(1505, 240, 380, -168, 14, near, R) + branch(1520, 470, 260, 172, 9, near, R);
    for (i = 0; i < 6; i++) {
      x = 1440 - i * 50 - R() * 20;
      var vy2 = 230 + (1505 - x) * -0.2;
      swayR += '<path d="M' + n(x) + ' ' + n(vy2) + ' q' + n((R() - 0.5) * 30) + ' ' + n(60 + R() * 60) + ' ' + n((R() - 0.5) * 12) + ' ' + n(90 + R() * 120) + '" stroke="#1F352D" stroke-width="' + n(1.5 + R() * 2) + '" fill="none" opacity=".75"/>';
    }
    swayR += boneCharm(1189, 164, 120) + perchedRaven(1319, 167, 1.2, true, '#C9A35A', -9);
    nearFront += canopy(60, -60, 25, 40, 90, '#060a08', R, moonGap(190)) + canopy(110, 15, 70, 9, 24, '#060a08', R, moonGap(175));
    for (i = 0; i < 12; i++) nearFront += fern(R() < 0.5 ? R() * 260 : W - R() * 260, 985 + R() * 20, 70 + R() * 50, '#0d1a13', R);
    s += layer(0.32, [['', nearBack], ['sway', swayL, ' data-ox="110" data-oy="200"'], ['sway r', swayR, ' data-ox="1500" data-oy="240"'], ['', nearFront]]);

    // затемнение и огромные глаза по бокам и за блоками (событие hush)
    s += svg('top') + '<rect class="veil" width="' + W + '" height="' + H + '" fill="#020403"/>' +
      bigEyes(130, 340) + bigEyes(1470, 360) + bigEyes(800, 720) +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fVignette)" pointer-events="none"/></svg>';
    return s;
  }

  // Магический круг за аватаркой
  function circleSVG() {
    var VB = ' viewBox="-135 -135 270 270" aria-hidden="true">';
    var i, a, s = '<svg class="fc-outer"' + VB +
      '<circle r="128" fill="none" stroke="#C9A35A" stroke-opacity=".38" stroke-width="1"/>' +
      '<circle r="114" fill="none" stroke="#C9A35A" stroke-opacity=".28" stroke-width=".8"/>';
    for (i = 0; i < 24; i++) {
      a = i * 15;
      s += '<text x="0" y="-117" font-size="10" text-anchor="middle" fill="#C9A35A" fill-opacity=".7" transform="rotate(' + a + ')" style="font-family:' + RUNE_FONT.replace(/'/g, '&#39;') + '">' + RUNES.charAt(i % RUNES.length) + '</text>';
    }
    for (i = 0; i < 72; i++) {
      a = i * 5 * Math.PI / 180;
      var r1 = i % 6 === 0 ? 128 : 131;
      s += '<line x1="' + n(Math.cos(a) * r1) + '" y1="' + n(Math.sin(a) * r1) + '" x2="' + n(Math.cos(a) * 134) + '" y2="' + n(Math.sin(a) * 134) + '" stroke="#C9A35A" stroke-opacity=".35" stroke-width=".8"/>';
    }
    s += '</svg><svg class="fc-mid"' + VB;
    function tri(rot) {
      var p = [];
      for (var k = 0; k < 3; k++) { var t = (rot + k * 120 - 90) * Math.PI / 180; p.push(n(Math.cos(t) * 100) + ',' + n(Math.sin(t) * 100)); }
      return '<polygon points="' + p.join(' ') + '" fill="none" stroke="#9b77cc" stroke-opacity=".5" stroke-width="1"/>';
    }
    s += tri(0) + tri(180) + '<circle r="100" fill="none" stroke="#8A1F3D" stroke-opacity=".45" stroke-width="1" stroke-dasharray="6 4 1 4"/>';
    s += '</svg><svg class="fc-inner"' + VB + '<circle r="84" fill="none" stroke="#8FA39A" stroke-opacity=".35" stroke-width="1" stroke-dasharray="1 6"/>';
    for (i = 0; i < 4; i++) {
      a = i * 90;
      // полумесяцы по сторонам света
      s += '<g transform="rotate(' + a + ') translate(0 -92)"><path d="M-5-5A7 7 0 1 0 5-5A5.5 5.5 0 1 1-5-5Z" fill="#D8D2C5" fill-opacity=".7"/></g>';
      // звёздочки между ними
      s += '<g transform="rotate(' + (a + 45) + ') translate(0 -92)"><path d="M0-5L1.2-1.2L5 0L1.2 1.2L0 5L-1.2 1.2L-5 0L-1.2-1.2Z" fill="#C9A35A" fill-opacity=".8"/></g>';
    }
    return s + '</svg>';
  }

  /* ---------- светлячки, листья, мотыльки, ворон ---------- */

  function glowSprite(rgb) {
    var c = document.createElement('canvas');
    c.width = c.height = 48;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)');
    gr.addColorStop(0.16, 'rgba(' + rgb + ',.85)');
    gr.addColorStop(0.45, 'rgba(' + rgb + ',.2)');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    return c;
  }

  var st = null; // состояние открытой сцены

  function makeFirefly(w, h) {
    var r = Math.random();
    return {
      x: Math.random() * w, y: h * 0.25 + Math.random() * h * 0.75,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.3,
      ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.2, sz: 6 + Math.random() * 9,
      spr: r < 0.55 ? 0 : r < 0.85 ? 1 : 2
    };
  }
  function makeLeaf(w, h, initial) {
    var feather = Math.random() < 0.25; // каждое четвёртое — воронье перо
    return {
      x: Math.random() * w, y: initial ? Math.random() * h : -20, feather: feather,
      vy: (0.35 + Math.random() * 0.55) * (feather ? 0.65 : 1), ph: Math.random() * 6.28, amp: 0.4 + Math.random() * 0.9,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03, size: feather ? 8 + Math.random() * 5 : 5 + Math.random() * 5,
      col: Math.random() < 0.18 ? '#8A1F3D' : ['#365244', '#2a4538', '#4f6b43', '#7a6536'][Math.floor(Math.random() * 4)]
    };
  }
  function makeMoth(x, y, dir) {
    return {
      x: x, y: y, vx: dir * (0.7 + Math.random() * 1.1), vy: (Math.random() - 0.5) * 0.6,
      ph: Math.random() * 6.28, wob: Math.random() * 6.28, s: 5 + Math.random() * 4, life: 0
    };
  }
  function spawnMoth() {
    var dir = Math.random() < 0.5 ? 1 : -1;
    st.moths.push(makeMoth(dir > 0 ? -20 : st.w + 20, st.h * (0.2 + Math.random() * 0.6), dir));
  }
  function swarm(x, y) {
    for (var i = 0; i < 16; i++) {
      var m = makeMoth(x, y, Math.random() < 0.5 ? 1 : -1);
      m.vy = (Math.random() - 0.3) * 2; m.vx *= 1.3;
      st.moths.push(m);
    }
  }
  // Летящий ворон. dir: -1 — влево, 1 — вправо
  function spawnRaven(o) {
    if (!st) return;
    o = o || {};
    var dir = o.dir || (Math.random() < 0.5 ? -1 : 1);
    st.ravens.push({
      x: o.x != null ? o.x : (dir < 0 ? st.w + 60 : -60),
      y: o.y != null ? o.y : st.h * (0.08 + Math.random() * 0.25),
      vx: dir * (o.speed || 2.8 + Math.random() * 1.6), vy: o.vy != null ? o.vy : 0.15 + Math.random() * 0.25,
      ph: Math.random() * 6.28, s: o.s || 15 + Math.random() * 9, dir: dir
    });
  }
  // Стая воронов клином
  function flock() {
    var dir = Math.random() < 0.5 ? -1 : 1, k = 3 + Math.floor(Math.random() * 5), y = st.h * (0.08 + Math.random() * 0.2);
    for (var i = 0; i < k; i++) {
      var gap = i * (38 + Math.random() * 26);
      spawnRaven({ dir: dir, x: dir < 0 ? st.w + 60 + gap : -60 - gap, y: y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 16 + Math.random() * 8, speed: 3.4 + Math.random() * 0.4, vy: 0.1, s: 12 + Math.random() * 8 });
    }
  }
  // Светящаяся руна, которая поднимается и тает
  function emitGlyph(x, y, burst) {
    var r = Math.random();
    st.glyphs.push({
      x: x, y: y, vx: (Math.random() - 0.5) * (burst ? 1.4 : 0.3), vy: -(0.3 + Math.random() * (burst ? 1.5 : 0.5)),
      life: 0, max: 220 + Math.random() * 220, ch: RUNES.charAt(Math.floor(Math.random() * RUNES.length)),
      col: r < 0.55 ? '201,163,90' : r < 0.8 ? '178,140,230' : '194,48,77', spr: r < 0.55 ? 0 : r < 0.8 ? 2 : 3,
      size: 12 + Math.random() * 11
    });
  }

  function drawLeaf(g, L) {
    g.save();
    g.translate(L.x, L.y); g.rotate(L.rot);
    if (L.feather) {
      g.fillStyle = '#05080a';
      g.beginPath(); g.moveTo(-L.size * 1.3, 0);
      g.quadraticCurveTo(0, -L.size * 0.48, L.size * 1.3, 0); g.quadraticCurveTo(0, L.size * 0.3, -L.size * 1.3, 0); g.fill();
      g.strokeStyle = 'rgba(130,140,155,.4)'; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(-L.size * 1.7, 0); g.lineTo(L.size * 1.3, 0); g.stroke();
      g.restore();
      return;
    }
    g.fillStyle = L.col;
    g.beginPath(); g.ellipse(0, 0, L.size, L.size * 0.42, 0, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(-L.size, 0); g.lineTo(L.size * 1.25, 0); g.stroke();
    g.restore();
  }
  function drawMoth(g, M) {
    var flap = 0.35 + Math.abs(Math.sin(M.ph)) * 0.75;
    g.save();
    g.translate(M.x, M.y);
    g.globalAlpha = 0.18;
    g.drawImage(st.spr[0], -M.s * 2, -M.s * 2, M.s * 4, M.s * 4);
    g.globalAlpha = 0.65;
    g.fillStyle = '#D8D2C5';
    for (var side = -1; side <= 1; side += 2) {
      g.beginPath(); g.ellipse(side * M.s * 0.55 * flap, -M.s * 0.15, M.s * 0.6 * flap, M.s * 0.45, side * 0.5, 0, 6.2832); g.fill();
      g.beginPath(); g.ellipse(side * M.s * 0.35 * flap, M.s * 0.3, M.s * 0.38 * flap, M.s * 0.3, side * -0.4, 0, 6.2832); g.fill();
    }
    g.globalAlpha = 0.9; g.fillStyle = '#3a3128';
    g.beginPath(); g.ellipse(0, 0, M.s * 0.12, M.s * 0.5, 0, 0, 6.2832); g.fill();
    g.restore();
  }
  function drawRaven(g, B) {
    var wing = Math.sin(B.ph) * 0.9, s = B.s;
    g.save();
    g.translate(B.x, B.y);
    if (B.dir > 0) g.scale(-1, 1); // летит вправо — разворачиваем
    g.fillStyle = '#030504';
    g.beginPath(); g.ellipse(0, 0, s * 0.9, s * 0.3, -0.08, 0, 6.2832); g.fill();           // тело
    g.beginPath(); g.arc(-s * 0.85, -s * 0.12, s * 0.24, 0, 6.2832); g.fill();              // голова
    g.beginPath(); g.moveTo(-s * 1.05, -s * 0.16); g.lineTo(-s * 1.45, -s * 0.06); g.lineTo(-s * 1.05, -s * 0.02); g.fill(); // клюв
    g.beginPath(); g.moveTo(s * 0.8, -s * 0.05); g.lineTo(s * 1.5, -s * 0.2); g.lineTo(s * 1.45, s * 0.2); g.lineTo(s * 0.8, s * 0.12); g.fill(); // хвост
    for (var k = 0; k < 2; k++) {                                                              // крылья
      var tipY = -s * 1.5 * wing * (k ? 0.85 : 1);
      g.beginPath(); g.moveTo(-s * 0.3, -s * 0.05);
      g.quadraticCurveTo(-s * 0.1, tipY * 0.6 - s * 0.2, s * (0.5 + k * 0.2), tipY);
      g.quadraticCurveTo(s * 0.35, tipY * 0.4, s * 0.45, 0);
      g.fill();
    }
    g.restore();
  }

  function resize() {
    var d = st.lowQ ? 1 : Math.min(window.devicePixelRatio || 1, 2); // в облегчённом режиме — без высокой чёткости
    st.w = window.innerWidth; st.h = window.innerHeight;
    st.c.width = Math.round(st.w * d); st.c.height = Math.round(st.h * d);
    st.g.setTransform(d, 0, 0, d, 0, 0);
    // оси, вокруг которых качаются ветки, — из координат леса в пиксели экрана
    var vs = Math.max(st.w / W, st.h / H), ox = (st.w - W * vs) / 2, oy = (st.h - H * vs) / 2;
    Array.prototype.forEach.call(st.root.querySelectorAll('[data-ox]'), function (el) {
      el.style.transformOrigin = n(el.getAttribute('data-ox') * vs + ox) + 'px ' + n(el.getAttribute('data-oy') * vs + oy) + 'px';
    });
    var want = Math.max(18, Math.min(60, Math.round(st.w / 28)));
    if (st.lowQ) want = Math.ceil(want / 2);
    while (st.flies.length < want) st.flies.push(makeFirefly(st.w, st.h));
    st.flies.length = want;
  }

  // Если компьютер не успевает (меньше ~40 кадров в секунду), тихо убираем часть эффектов
  function adapt(dt) {
    if (st.lowQ || st.forceFull || dt > 400) return; // длинная пауза — это свёрнутая вкладка, а не тормоза
    st.measured += dt;
    if (st.measured < 2000) return; // первые 2 секунды страница ещё загружается и рисует лес — не считаем
    st.avg = st.avg * 0.95 + dt * 0.05;
    if (st.measured > 6000 && st.avg > 26) { // меньше ~38 кадров в секунду
      st.lowQ = true;
      st.flies.length = Math.ceil(st.flies.length / 2);
      st.leaves.length = 8;
      st.tx = st.ty = 0;
      st.root.classList.add('lite');
      st.stage.classList.add('forest-lite');
      resize();
    }
  }

  function parallax() {
    var sy = window.scrollY || 0;
    st.mx += (st.tx - st.mx) * 0.05;
    st.my += (st.ty - st.my) * 0.05;
    st.layers.forEach(function (L) {
      var d = L.depth;
      // если браузер умеет сам двигать слои при прокрутке (CSS), скрипт отвечает только за мышь
      var v = st.cssScroll ? 'translate(' + n(-st.mx * d * 70) + 'px,' + n(-st.my * d * 35) + 'px)' :
        'translate(' + n(-st.mx * d * 70) + 'px,' + n(-sy * d * 0.8 - st.my * d * 35) + 'px) scale(' + (1 + Math.min(sy, 1600) * d * 0.0005).toFixed(4) + ')';
      if (v !== L.last) { L.el.style.transform = v; L.last = v; } // трогаем только если что-то сдвинулось
    });
  }

  function frame(t) {
    if (!st) return;
    var dt = st.last ? t - st.last : 16;
    st.last = t;
    adapt(dt);
    if (st.meter) st.meter.n++;
    parallax(); // движение за мышью — каждый кадр, это дёшево
    // в облегчённом режиме частицы рисуются 30 раз в секунду вместо 60
    st.acc += dt;
    if (st.lowQ && st.acc < 30 && st.drawn) { st.raf = window.requestAnimationFrame(frame); return; }
    var k = Math.min(3, st.acc / 16.67 || 1);
    st.acc = 0; st.drawn = true;
    var g = st.g, w = st.w, h = st.h, i;
    g.clearRect(0, 0, w, h);

    // листья
    for (i = 0; i < st.leaves.length; i++) {
      var L = st.leaves[i];
      L.ph += 0.02 * k; L.y += L.vy * k; L.x += (Math.sin(L.ph) * L.amp + 0.15) * k; L.rot += (L.vr + Math.cos(L.ph) * 0.012) * k;
      if (L.y > h + 20 || L.x > w + 30) st.leaves[i] = L = makeLeaf(w, h, false);
      g.globalAlpha = 0.8; drawLeaf(g, L);
    }

    // что-то большое проходит в темноте (событие shadow)
    if (st.shadow) {
      var S = st.shadow;
      S.x += S.vx * k;
      var sg = g.createRadialGradient(S.x, S.y, 0, S.x, S.y, S.r);
      sg.addColorStop(0, 'rgba(2,4,3,.8)'); sg.addColorStop(0.6, 'rgba(2,4,3,.4)'); sg.addColorStop(1, 'rgba(2,4,3,0)');
      g.globalAlpha = 1; g.fillStyle = sg;
      g.fillRect(S.x - S.r, S.y - S.r, S.r * 2, S.r * 2);
      if (S.x - S.r > w) st.shadow = null;
    }

    // светлячки (во время затишья почти гаснут, от тени разлетаются)
    var boost = st.boostUntil > t, dim = st.hushUntil > t ? 0.25 : 1;
    g.globalCompositeOperation = 'lighter';
    var list = boost ? st.flies.concat(st.extra) : st.flies;
    for (i = 0; i < list.length; i++) {
      var F = list[i];
      F.ph += 0.016 * F.sp * k;
      F.vx += (Math.random() - 0.5) * 0.04 * k; F.vy += (Math.random() - 0.5) * 0.04 * k;
      F.vx *= 0.985; F.vy *= 0.985;
      if (st.shadow && Math.abs(F.x - st.shadow.x) < st.shadow.r * 0.7 && Math.abs(F.y - st.shadow.y) < st.shadow.r * 0.7) {
        F.vx += (F.x > st.shadow.x ? 0.12 : -0.12) * k; F.vy += (F.y > st.shadow.y ? 0.08 : -0.08) * k;
      }
      F.x += F.vx * k; F.y += F.vy * k;
      if (F.x < -20) F.x = w + 20; if (F.x > w + 20) F.x = -20;
      if (F.y < h * 0.15) F.vy += 0.02; if (F.y > h + 10) F.y = h * 0.3;
      var a = Math.pow(Math.max(0, Math.sin(F.ph)), 2) * (boost ? 1 : 0.85);
      if (a < 0.02) continue;
      g.globalAlpha = a * dim;
      var sz = F.sz * (boost ? 1.4 : 1);
      g.drawImage(st.spr[F.spr], F.x - sz, F.y - sz, sz * 2, sz * 2);
    }
    g.globalCompositeOperation = 'source-over';

    // мотыльки
    if (t > st.nextMoth) { spawnMoth(); st.nextMoth = t + 9000 + Math.random() * 9000; }
    for (i = st.moths.length - 1; i >= 0; i--) {
      var M = st.moths[i];
      M.ph += 0.45 * k; M.wob += 0.05 * k; M.life += k;
      M.x += M.vx * k; M.y += (M.vy + Math.sin(M.wob) * 0.8) * k; M.vy *= 0.99;
      if (M.x < -40 || M.x > w + 40 || M.y < -40 || M.y > h + 40 || M.life > 2400) { st.moths.splice(i, 1); continue; }
      drawMoth(g, M);
    }

    // руны, поднимающиеся от земли
    if (t > st.nextGlyph) {
      emitGlyph(Math.random() < 0.5 ? Math.random() * w * 0.25 : w - Math.random() * w * 0.25, h * (0.78 + Math.random() * 0.18), false);
      st.nextGlyph = t + (900 + Math.random() * 1400) * (st.lowQ ? 2 : 1);
    }
    g.textAlign = 'center';
    for (i = st.glyphs.length - 1; i >= 0; i--) {
      var G = st.glyphs[i];
      G.life += k; G.x += G.vx * k; G.y += G.vy * k; G.vx *= 0.995;
      if (G.life > G.max) { st.glyphs.splice(i, 1); continue; }
      var ga = Math.sin(G.life / G.max * Math.PI) * 0.75 * dim;
      g.globalAlpha = ga * 0.45; // свечение — готовой картинкой, это намного дешевле размытия
      g.drawImage(st.spr[G.spr], G.x - G.size * 1.1, G.y - G.size * 1.45, G.size * 2.2, G.size * 2.2);
      g.globalAlpha = ga;
      g.font = G.size + 'px ' + RUNE_FONT;
      g.fillStyle = 'rgba(' + G.col + ',1)';
      g.fillText(G.ch, G.x, G.y);
    }

    // вороны
    if (t > st.nextRaven) { spawnRaven(); st.nextRaven = t + 14000 + Math.random() * 16000; }
    for (i = st.ravens.length - 1; i >= 0; i--) {
      var B = st.ravens[i];
      B.ph += 0.22 * k; B.x += B.vx * k; B.y += (B.vy + Math.sin(B.ph * 0.5) * 0.3) * k;
      if (B.x < -120 || B.x > w + 120 || B.y < -120 || B.y > h + 120) { st.ravens.splice(i, 1); continue; }
      g.globalAlpha = 0.95; drawRaven(g, B);
    }

    // случайные события: в лесу никогда не знаешь, что будет дальше
    if (t > st.nextEvent) {
      var pickFrom = EVENTS.filter(function (ev) { return ev !== st.lastEvent; });
      forestEvent(pickFrom[Math.floor(Math.random() * pickFrom.length)]);
      st.nextEvent = t + 18000 + Math.random() * 24000;
    }

    g.globalAlpha = 1;
    st.raf = window.requestAnimationFrame(frame);
  }

  /* ---------- события леса ---------- */

  var EVENTS = ['flock', 'watchers', 'awaken', 'shadow', 'runes', 'hush'];
  function forestEvent(kind) {
    if (!st) return;
    var root = st.root;
    function pulse(cls, ms) {
      root.classList.add(cls);
      setTimeout(function () { root.classList.remove(cls); }, ms);
    }
    if (kind === 'flock') flock();                                   // пролетает стая воронов
    else if (kind === 'watchers') pulse('watching', 4500);           // из темноты смотрят десятки глаз
    else if (kind === 'awaken') { pulse('awaken', 4200); wakeRunes(); } // вспыхивают знаки, тотем и колдовской круг
    else if (kind === 'shadow') {                                    // мимо проходит что-то огромное
      st.shadow = { x: -st.w * 0.35, y: st.h * (0.35 + Math.random() * 0.3), r: Math.max(st.w, st.h) * 0.38, vx: st.w / 260 };
    } else if (kind === 'runes') {                                   // из круга поднимаются руны
      var p = sigilPoint();
      for (var i = 0; i < 28; i++) emitGlyph(p.x + (Math.random() - 0.5) * 140, p.y, true);
    } else if (kind === 'hush') {                                    // лес затихает и открываются огромные глаза
      pulse('hush', 6500);
      st.hushUntil = performance.now() + 6500;
    }
    st.lastEvent = kind;
  }
  function sigilPoint() {
    var el = st.root.querySelector('.sigil-ring');
    var b = el && el.getBoundingClientRect();
    if (b && b.width && b.right > 0 && b.left < st.w) return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    return { x: st.w * (0.2 + Math.random() * 0.6), y: st.h * 0.92 };
  }

  /* ---------- пасхалки ---------- */

  function flareCircle() {
    var c = document.querySelector('.forest-circle');
    if (!c) return;
    c.classList.add('flare');
    clearTimeout(st.flareT);
    st.flareT = setTimeout(function () { c.classList.remove('flare'); }, 3500);
  }
  function wakeRunes() {
    var r = st.root.querySelector('.runes');
    if (r) { r.classList.add('awake'); setTimeout(function () { r.classList.remove('awake'); }, 4000); }
    flareCircle();
  }
  function onClick(e) {
    var egg = e.target.closest && e.target.closest('[data-egg]');
    if (!egg) return;
    var kind = egg.getAttribute('data-egg');
    if (kind === 'eyes') {
      egg.classList.add('shut');
      setTimeout(function () { egg.classList.remove('shut'); }, 2600);
      spawnRaven();
    } else if (kind === 'moon') {
      var b = egg.getBoundingClientRect();
      swarm(b.left + b.width / 2, b.top + b.height / 2);
    } else if (kind === 'runes') {
      wakeRunes();
    } else if (kind === 'perch') {                    // ворон взлетает с ветки и через 20 секунд возвращается
      if (egg.classList.contains('gone')) return;
      var r = egg.getBoundingClientRect();
      egg.classList.add('gone');
      spawnRaven({ x: r.left + r.width / 2, y: r.top + r.height / 2, vy: -1.3, speed: 3, s: Math.max(14, Math.min(30, r.width * 0.4)) });
      setTimeout(function () { egg.classList.remove('gone'); }, 20000);
    } else if (kind === 'totem') {
      forestEvent('awaken');
    }
  }
  function onKey(e) {
    if (!e.key || e.key.length !== 1) return;
    st.typed = (st.typed + e.key.toLowerCase()).slice(-5);
    if (st.typed === 'lumos' || st.typed === 'дгьщы') { // «lumos», даже если раскладка русская
      st.extra = [];
      for (var i = 0; i < 70; i++) st.extra.push(makeFirefly(st.w, st.h));
      st.boostUntil = performance.now() + 12000;
    }
  }
  function onEmblem(e) {
    if (e.target.closest && e.target.closest('.hero .emblem')) { wakeRunes(); }
  }
  function onMouse(e) {
    if (st.lowQ) return;
    st.tx = (e.clientX / st.w - 0.5) * 2;
    st.ty = (e.clientY / st.h - 0.5) * 2;
  }

  /* ---------- подключение к сайту ---------- */

  function loadFonts() {
    FONT_LINKS.forEach(function (href, i) {
      var id = 'forest-font-' + i;
      if (document.getElementById(id)) return;
      var l = document.createElement('link');
      l.id = id; l.rel = 'stylesheet'; l.href = href;
      document.head.appendChild(l);
    });
  }

  SCENES.forest = {
    mount: function (stage) {
      loadFonts();
      var root = document.createElement('div');
      root.className = 'forest';
      root.setAttribute('aria-hidden', 'true');
      root.innerHTML = buildForest();
      var c = document.createElement('canvas');
      root.appendChild(c);
      stage.insertBefore(root, stage.firstChild);
      stage.classList.add('scene-forest');

      var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      st = {
        stage: stage, root: root, c: c, g: c.getContext('2d'), reduce: reduce,
        layers: Array.prototype.map.call(root.querySelectorAll('.layer'), function (el) { return { el: el, depth: parseFloat(el.getAttribute('data-depth')) }; }),
        spr: [glowSprite('236,208,130'), glowSprite('170,232,180'), glowSprite('196,160,245'), glowSprite('214,60,90')],
        avg: 16, measured: 0, lowQ: false, acc: 0, drawn: false, meter: null,
        cssScroll: !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')),
        forceFull: /[?&]full\b/.test(location.search), // ?full — никогда не включать облегчённый режим
        flies: [], extra: [], leaves: [], moths: [], ravens: [], glyphs: [], shadow: null,
        mx: 0, my: 0, tx: 0, ty: 0, typed: '', boostUntil: 0, hushUntil: 0, lastEvent: '',
        nextMoth: performance.now() + 4000, nextRaven: performance.now() + 5000, nextGlyph: 0,
        nextEvent: performance.now() + 12000 + Math.random() * 8000
      };
      resize();
      for (var i = 0; i < 14; i++) st.leaves.push(makeLeaf(st.w, st.h, true));

      st.onResize = function () { resize(); };
      st.onScroll = function () { if (st.reduce && !st.cssScroll) parallax(); };
      window.addEventListener('resize', st.onResize);
      window.addEventListener('scroll', st.onScroll, { passive: true });
      root.addEventListener('click', onClick);
      document.addEventListener('click', onEmblem);
      document.addEventListener('keydown', onKey);
      if (!reduce) {
        window.addEventListener('pointermove', onMouse);
        st.raf = window.requestAnimationFrame(frame);
      }
      requestAnimationFrame(function () { root.classList.add('on'); });

      // Счётчик кадров для проверки: добавь к адресу ?fps, например index.html?fps#m/DasMotheus
      // (?fps&full — то же, но облегчённый режим не включится никогда)
      if (/[?&]fps\b/.test(location.search)) {
        var m = document.createElement('div');
        m.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;padding:4px 8px;border-radius:4px;background:rgba(0,0,0,.7);color:#9fe0bd;font:12px monospace;pointer-events:none';
        document.body.appendChild(m);
        st.meter = { el: m, n: 0 };
        st.meterT = setInterval(function () {
          if (!st || !st.meter) return;
          m.textContent = (st.meter.n * 2) + ' кадров/с' + (st.lowQ ? ' · облегчённый режим' : st.forceFull ? ' · полный режим (?full)' : '');
          st.meter.n = 0;
        }, 500);
      }
    },

    // Вызывается после каждой отрисовки страницы участника
    decorate: function (app) {
      var hero = app.querySelector('.hero');
      var h1 = hero && hero.querySelector('h1');
      if (h1) h1.setAttribute('data-text', h1.textContent); // для свечения позади ника
      var emblem = hero && hero.querySelector('.emblem');
      if (!emblem || hero.querySelector('.forest-circle')) return;
      var c = document.createElement('div');
      c.className = 'forest-circle';
      c.innerHTML = circleSVG();
      hero.insertBefore(c, emblem);
      var place = function () { c.style.top = (emblem.offsetTop + emblem.offsetHeight / 2 - 135) + 'px'; };
      place();
      setTimeout(place, 600); // после анимации появления
    },

    unmount: function () {
      if (!st) return;
      window.cancelAnimationFrame(st.raf);
      if (st.meter) { clearInterval(st.meterT); st.meter.el.remove(); }
      clearTimeout(st.flareT);
      window.removeEventListener('resize', st.onResize);
      window.removeEventListener('scroll', st.onScroll);
      window.removeEventListener('pointermove', onMouse);
      document.removeEventListener('click', onEmblem);
      document.removeEventListener('keydown', onKey);
      st.stage.classList.remove('scene-forest', 'forest-lite');
      if (st.root.parentNode) st.root.parentNode.removeChild(st.root);
      st = null;
    }
  };
})();
