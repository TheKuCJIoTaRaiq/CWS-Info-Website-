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
      '<ellipse class="pupil" cx="' + (x - 7) + '" cy="' + y + '" rx=".8" ry="2.2" fill="#070b09"/>' +
      '<ellipse class="pupil" cx="' + (x + 7) + '" cy="' + y + '" rx=".8" ry="2.2" fill="#070b09"/>' +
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
    var STONE = ['ᚹ', 'ᚱ', 'ᚾ', 'ᚨ', 'ᛖ']; // руны загадки, перемешаны
    for (var i = 0; i < 5; i++) {
      var ty = -142 + i * 25, tx = n((R() - 0.5) * 6), dl = n(-R() * 5); R();
      s += '<g class="rune-key" data-ch="' + STONE[i] + '"><rect x="-18" y="' + (ty - 20) + '" width="36" height="25" fill="transparent"/>' +
        '<text x="' + tx + '" y="' + ty + '" font-size="21" text-anchor="middle" fill="#C9A35A" stroke="#C9A35A" stroke-opacity=".28" stroke-width="5" paint-order="stroke" ' +
        'style="font-family:' + RUNE_FONT.replace(/'/g, '&#39;') + ';animation-delay:' + dl + 's">' + STONE[i] + '</text></g>';
    }
    return s + '</g>';
  }

  /* ---------- вороны, тотем, обереги, знаки ---------- */

  // Сидящий ворон; (x, y) — где лапы, flip — смотрит влево. Если кликнуть — улетит и потом вернётся
  function perchedRaven(x, y, sc, flip, eye, delay) {
    return '<g class="perch egg" data-egg="perch" data-flip="' + (flip ? 1 : 0) + '" transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -sc : sc) + ' ' + sc + ')">' +
      '<g class="perch-face"><rect x="-36" y="-52" width="74" height="58" fill="transparent"/>' +
      '<g class="perch-body" style="animation-delay:' + delay + 's">' +
      '<path d="M-13-8L-34 5L-30 10L-7-2Z" fill="#030504"/>' +
      '<path d="M-16-6C-22-20-14-34 0-36C6-44 16-46 22-40L33-37L22-33C22-22 14-10 0-6Z" fill="#030504"/>' +
      '<path d="M-12-20C-4-29 8-29 13-22" fill="none" stroke="#2a3138" stroke-width="1.3" opacity=".7"/>' +
      '<path d="M-3-7L-5 2M4-8L4 2" stroke="#030504" stroke-width="1.8" stroke-linecap="round"/>' +
      '<g class="perch-eye" style="animation-delay:' + delay + 's">' + halo(15, -38, 7, 6, eye, 1) + '<circle cx="15" cy="-38" r="1.7" fill="' + eye + '"/></g>' +
      '</g></g></g>';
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
      '<linearGradient id="fGroundFar" gradientUnits="userSpaceOnUse" x1="0" y1="805" x2="0" y2="920"><stop offset="0" stop-color="#2b3d35"/><stop offset=".5" stop-color="#1b2a23"/><stop offset="1" stop-color="#142019"/></linearGradient>' +
      '<linearGradient id="fGroundMid" gradientUnits="userSpaceOnUse" x1="0" y1="870" x2="0" y2="960"><stop offset="0" stop-color="#1a2822"/><stop offset="1" stop-color="#101b16"/></linearGradient>' +
      '<radialGradient id="pGlow"><stop offset="0" stop-color="#bfe6ff" stop-opacity=".5"/><stop offset=".35" stop-color="#8cc8ee" stop-opacity=".18"/><stop offset="1" stop-color="#8cc8ee" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050c16"/><stop offset=".6" stop-color="#0f2b33"/><stop offset="1" stop-color="#1d4648"/></linearGradient>' +
      '<linearGradient id="wAurP" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8dffb8" stop-opacity="0"/><stop offset=".15" stop-color="#8dffb8" stop-opacity=".9"/><stop offset=".55" stop-color="#d9f56b" stop-opacity=".45"/><stop offset="1" stop-color="#7a6cff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="pPath" gradientUnits="userSpaceOnUse" x1="0" y1="850" x2="0" y2="1010"><stop offset="0" stop-color="#2f4650"/><stop offset=".35" stop-color="#1d2b25"/><stop offset="1" stop-color="#16221c"/></linearGradient>' +
      '<clipPath id="pClip"><path d="M748 822V702A52 52 0 0 1 852 702V822Z"/></clipPath>' +
      '<mask id="fMoonMask"><circle r="36" fill="#fff"/><circle cx="15" cy="-9" r="31" fill="#000"/></mask>' +
      '<filter id="fBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      '<filter id="fGlowS" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="fGlowL" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>';
  }

  /* ---------- центр: тропа, каменный круг, арка в зимний лес ---------- */

  // Руины арки вдалеке. Внутри — другой мир: снег, ёлки и северное сияние зимнего леса Розы.
  // Холодный свет из арки ложится на камни и землю. Нажми на арку — откроется её страница.
  function portal() {
    var x = 800, base = 822, s = '';
    s += '<circle class="pglow" cx="' + x + '" cy="742" r="190" fill="url(#pGlow)"/>';
    s += '<ellipse class="pglow" cx="' + x + '" cy="' + (base + 6) + '" rx="150" ry="20" fill="url(#pGlow)"/>';
    // что видно сквозь арку
    var inner = '<rect x="730" y="630" width="140" height="200" fill="url(#pSky)"/>';
    for (var i = 0; i < 22; i++) {
      var ax = 735 + i * 6, ah = 40 + Math.abs(Math.sin(i * 0.7)) * 40;
      inner += '<rect class="pa" x="' + ax + '" y="' + (690 - ah * 0.4) + '" width="5" height="' + n(ah) + '" fill="url(#wAurP)" style="animation-delay:' + n(-i * 0.37) + 's"/>';
    }
    inner += '<path d="M730 790Q770 774 800 784T870 778V830H730Z" fill="#cfe6f2"/><path d="M730 804Q780 792 820 802T870 798V830H730Z" fill="#e8f4fa"/>';
    [[752, 790, 26], [776, 786, 18], [838, 788, 30], [858, 792, 16]].forEach(function (f) {
      inner += '<path d="M' + f[0] + ' ' + (f[1] - f[2]) + 'L' + (f[0] - f[2] * 0.32) + ' ' + f[1] + 'H' + (f[0] + f[2] * 0.32) + 'Z" fill="#1d3a48"/>' +
        '<path d="M' + f[0] + ' ' + (f[1] - f[2]) + 'L' + (f[0] - f[2] * 0.16) + ' ' + (f[1] - f[2] * 0.55) + 'H' + (f[0] + f[2] * 0.1) + 'Z" fill="#e8f4fa"/>';
    });
    for (i = 0; i < 16; i++) inner += '<circle class="psnow" cx="' + (734 + (i * 37) % 134) + '" cy="640" r="' + (0.9 + (i % 3) * 0.5) + '" fill="#fff" style="animation-delay:' + n(-i * 0.55) + 's;animation-duration:' + n(5 + (i % 4)) + 's"/>';
    s += '<g clip-path="url(#pClip)">' + inner + '</g>';
    // снег, просочившийся наружу, и следы ворона и совы рядом
    s += '<ellipse cx="' + x + '" cy="' + (base + 2) + '" rx="74" ry="9" fill="#cfe6f2" opacity=".8"/>' +
      '<ellipse cx="' + (x + 14) + '" cy="' + (base + 10) + '" rx="46" ry="6" fill="#cfe6f2" opacity=".55"/>';
    var tracks = '';
    for (i = 0; i < 5; i++) { // две цепочки вмятин: поменьше — ворон, покрупнее — сова
      var ty = base - 3 + i * 3.4;
      tracks += '<ellipse cx="' + (x - 20 - i * 4 + (i % 2) * 4) + '" cy="' + n(ty) + '" rx="2.2" ry="1.2"/>';
      tracks += '<ellipse cx="' + (x + 12 + i * 5 + (i % 2) * 5) + '" cy="' + n(ty) + '" rx="2.8" ry="1.6"/>';
    }
    s += '<g fill="#7d97a6" opacity=".75">' + tracks + '</g>';
    // камни арки: левая опора целая, правая обломана, свод обрушен справа
    var stones = '';
    for (i = 0; i < 6; i++) stones += '<rect x="722" y="' + (802 - i * 20) + '" width="' + (24 + (i % 2) * 4) + '" height="19" rx="3"/>';
    for (i = 0; i < 3; i++) stones += '<rect x="' + (852 - (i % 2) * 2) + '" y="' + (802 - i * 20) + '" width="26" height="19" rx="3"/>';
    stones += '<path d="M852 762l8-9l6 6l6-8l6 11z"/>'; // обломанный верх правой опоры
    for (var a = 180; a <= 300; a += 24) {
      var r0 = 55, r1 = 80, a0 = (a - 11) * Math.PI / 180, a1 = (a + 11) * Math.PI / 180, cy = 702;
      stones += '<path d="M' + n(x + Math.cos(a0) * r0) + ' ' + n(cy + Math.sin(a0) * r0) + 'L' + n(x + Math.cos(a0) * r1) + ' ' + n(cy + Math.sin(a0) * r1) +
        'L' + n(x + Math.cos(a1) * r1) + ' ' + n(cy + Math.sin(a1) * r1) + 'L' + n(x + Math.cos(a1) * r0) + ' ' + n(cy + Math.sin(a1) * r0) + 'Z"/>';
    }
    stones += '<path d="M884 812l30 -2l4 12l-36 2z"/>'; // упавший камень
    s += '<g fill="#232d29" stroke="#0c120f" stroke-width="1.2">' + stones + '</g>';
    // холодный отсвет на внутренних краях
    s += '<path d="M748 822V705A52 52 0 0 1 822 656M852 822V746" stroke="#9fd2ee" stroke-width="2.4" fill="none" opacity=".55"/>' +
      '<path d="M724 700q8 -4 18 2M726 760q6 -3 14 1M858 790q8 -3 16 1" stroke="#2d4a3a" stroke-width="5" stroke-linecap="round" fill="none"/>'; // мох
    // невидимая область нажатия
    s += '<path d="M716 826V700A84 84 0 0 1 884 700V826Z" fill="transparent"/>';
    return '<g class="portal egg" data-egg="portal">' + s + '</g>';
  }

  // Булыжник: неровный, сверху светлее и во мху. tone: 0 — вдали (в дымке), 1 — ближе (темнее)
  function boulder(x, y, r, R, tone) {
    var pts = [], k = 7 + Math.floor(R() * 3),
      base = tone === 2 ? ['#34433c', '#46584f', '#3e6a52'] : tone ? ['#1c2621', '#29352f', '#2d4a3a'] : ['#2a3832', '#34443d', '#3a5a4a'];
    for (var i = 0; i < k; i++) {
      var a = Math.PI + (i / (k - 1)) * Math.PI, rr = r * (0.8 + R() * 0.35);
      pts.push([x + Math.cos(a) * rr * (1.2 + R() * 0.2), y + Math.sin(a) * rr * (0.75 + R() * 0.2)]);
    }
    var d = 'M' + n(x - r * 1.25) + ' ' + n(y + 2) + pts.map(function (p) { return 'L' + n(p[0]) + ' ' + n(p[1]); }).join('') + 'L' + n(x + r * 1.25) + ' ' + n(y + 2) + 'Z';
    var top = 'M' + n(pts[1][0]) + ' ' + n(pts[1][1] + 2) + pts.slice(2, k - 2).map(function (p) { return 'L' + n(p[0]) + ' ' + n(p[1] + 2); }).join('') + 'L' + n(pts[k - 2][0]) + ' ' + n(pts[k - 2][1] + 2) + 'L' + n(x + r * 0.2) + ' ' + n(y - r * 0.25) + 'Z';
    var s = '<path d="' + d + '" fill="' + base[0] + '"/><path d="' + top + '" fill="' + base[1] + '"/>';
    if (R() < 0.6) s += '<path d="M' + n(pts[2][0]) + ' ' + n(pts[2][1] + 1) + 'Q' + n(x) + ' ' + n(y - r * 1.05) + ' ' + n(pts[k - 3][0]) + ' ' + n(pts[k - 3][1] + 1) + '" stroke="' + base[2] + '" stroke-width="' + n(Math.max(2, r * 0.22)) + '" stroke-linecap="round" fill="none"/>';
    return s;
  }
  function boulders(list, R, tone) {
    return list.map(function (b) { return boulder(b[0], b[1], b[2], R, tone); }).join('');
  }

  // Гроздь листвы: много листочков-лодочек; цвета склеены по одному пути на цвет, чтобы было дёшево.
  // cols — цвета от частых к редким (последний — редкий осенний)
  function leafCluster(x, y, r, R, cols, count) {
    var paths = cols.map(function () { return ''; }), weights = [0.4, 0.3, 0.22, 0.08];
    count = count || Math.round(r * 0.9);
    for (var i = 0; i < count; i++) {
      var a = R() * Math.PI * 2, d = Math.sqrt(R()) * r, lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * 0.7;
      var L = 4 + R() * 6, wd = L * 0.42, rot = R() * Math.PI, c = Math.cos(rot), s = Math.sin(rot);
      var P = function (px, py) { return n(lx + px * c - py * s) + ' ' + n(ly + px * s + py * c); };
      var q = R(), idx = 0, acc = 0;
      for (var k = 0; k < cols.length; k++) { acc += weights[k] || 0.1; if (q <= acc) { idx = k; break; } idx = k; }
      paths[idx] += 'M' + P(-L, 0) + 'Q' + P(0, -wd) + ' ' + P(L, 0) + 'Q' + P(0, wd) + ' ' + P(-L, 0) + 'Z';
    }
    return paths.map(function (p, i) { return p ? '<path d="' + p + '" fill="' + cols[i] + '"/>' : ''; }).join('');
  }

  // Дерево, которое растёт прямо у арки и обнимает её: ствол слева вдавлен там, где в него упирается арка,
  // толстая ветвь лежит поверх свода и уходит вправо и вверх. Камни арки целы.
  // back — за аркой, front — корень, переползающий через основание левой опоры
  function portalTree() {
    var cx = 800, cy = 702, c = '#1d2c25', sh = '#14201a', R = seeded(2424);
    function arcPt(r, deg) { var a = deg * Math.PI / 180; return n(cx + Math.cos(a) * r) + ' ' + n(cy + Math.sin(a) * r); }
    var back = '';
    // ствол: слева расширяется к корням, справа вмят дугой арки
    var trunk = 'M600 840C650 824 640 760 642 700C646 560 628 420 642 250C650 120 636 40 640 -30L716 -30C712 60 724 160 718 300C712 420 706 520 712 600' +
      'L' + arcPt(90, 205) + 'A90 90 0 0 0 ' + arcPt(90, 180) + 'L714 760C712 800 724 826 752 842Z';
    back += '<path d="' + trunk + '" fill="' + c + '"/>';
    // тень на левой стороне ствола
    back += '<path d="M600 840C650 824 640 760 642 700C646 560 628 420 642 250C650 120 636 40 640 -30L664 -30C662 100 668 260 660 420C654 560 666 700 650 800Q640 830 600 840Z" fill="' + sh + '"/>';
    // толстая ветвь: нижний край прижат к своду (идёт по дуге арки), верхний — неровный, как у настоящей ветви;
    // дальше ветвь уходит вправо и вверх
    var outer = [], ang;
    for (ang = 214; ang <= 330; ang += 8) outer.push(arcPt(118 + Math.sin(ang * 0.21) * 6 + (R() - 0.5) * 6, ang));
    var limb = 'M' + arcPt(91, 210) + 'A91 91 0 0 1 ' + arcPt(91, 332) + 'Q925 618 962 528Q985 474 1008 432' +
      'L1022 444Q1002 500 978 562Q948 636 ' + outer[outer.length - 1] + outer.slice(0, -1).reverse().map(function (p) { return 'L' + p; }).join('') + 'L' + arcPt(104, 206) + 'Z';
    back += '<path d="' + limb + '" fill="#22332a"/>';
    // низ ветви в тени (там, где она лежит на арке), кора штрихами, сучок
    back += '<path d="M' + arcPt(91, 214) + 'A91 91 0 0 1 ' + arcPt(91, 330) + '" stroke="' + sh + '" stroke-width="9" fill="none"/>';
    var lb = '';
    for (ang = 222; ang < 326; ang += 7) lb += 'M' + arcPt(100 + (R() - 0.5) * 8, ang) + 'L' + arcPt(100 + (R() - 0.5) * 8, ang + 3 + R() * 3);
    back += '<path d="' + lb + '" stroke="#121c17" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/>' +
      '<ellipse cx="' + arcPt(106, 262).split(' ')[0] + '" cy="' + arcPt(106, 262).split(' ')[1] + '" rx="6" ry="4" fill="#121c17"/>';
    // ветви наверху
    var limbs = [
      [690, 260, 220, -150, 14], [700, 180, 260, -30, 12], [990, 470, 160, -70, 9], [680, 420, 140, -160, 9],
      [668, 560, 200, -152, 16], [708, 380, 230, -38, 14], [664, 310, 180, -168, 11], [706, 220, 210, -62, 12],
      [884, 610, 160, -82, 10], [950, 540, 140, -118, 8], [712, 470, 150, -20, 10], [652, 640, 150, -175, 12]
    ];
    limbs.forEach(function (l) { back += branch(l[0], l[1], l[2], l[3], l[4], c, R); });
    // кора, мох, холодный отсвет со стороны арки
    var bark = '';
    for (var i = 0; i < 6; i++) { var bx = 652 + i * 10; bark += 'M' + bx + ' 820Q' + (bx + (i % 2 ? 6 : -6)) + ' 600 ' + (bx - 2) + ' 380T' + (bx + 3) + ' 40'; }
    back += '<path d="' + bark + '" stroke="#0f1813" stroke-width="2" fill="none" opacity=".7"/>' +
      '<path d="M' + arcPt(112, 236) + 'A112 112 0 0 1 ' + arcPt(112, 262) + '" stroke="#2d4a3a" stroke-width="8" stroke-linecap="round" fill="none" opacity=".75"/>' +
      '<path d="M712 600L' + arcPt(90, 205) + 'A90 90 0 0 0 ' + arcPt(90, 180) + 'L714 760" stroke="#8cc8ee" stroke-width="3" fill="none" opacity=".35"/>' +
      '';
    // дупло
    back += '<ellipse cx="676" cy="470" rx="14" ry="24" fill="#070c0a"/><ellipse cx="676" cy="470" rx="17" ry="27" fill="none" stroke="#2a3a32" stroke-width="4"/>';
    // корни слева
    [[520, 846, 600, 828], [560, 852, 620, 836], [470, 840, 610, 822]].forEach(function (r) {
      back += '<path d="M' + r[2] + ' ' + (r[3] - 8) + 'Q' + ((r[0] + r[2]) / 2) + ' ' + (r[3] - 12) + ' ' + r[0] + ' ' + r[1] + 'Q' + ((r[0] + r[2]) / 2) + ' ' + (r[3] + 4) + ' ' + r[2] + ' ' + (r[3] + 6) + 'Z" fill="' + c + '"/>';
    });
    // листва: кроны наверху и на ветви над аркой
    var cols = ['#1f3329', '#29412f', '#35523d', '#5a2030'];
    var ends = limbs.map(function (l) { var a = l[3] * Math.PI / 180; return [l[0] + Math.cos(a) * l[2] * 0.85, l[1] + Math.sin(a) * l[2] * 0.85, 26 + l[4] * 2]; });
    [[640, 230, 70], [740, 150, 80], [600, 330, 50], [880, 420, 46], [960, 450, 58], [1010, 400, 50], [760, 60, 70], [830, 560, 34], [905, 520, 40]].concat(ends).forEach(function (f) {
      back += leafCluster(f[0], f[1], f[2], R, cols);
    });
    // грибы-трутовики на стволе — тлеют бирюзовым
    var fungi = '';
    [[642, 640, -12], [646, 620, -9], [712, 380, 11], [640, 300, -10]].forEach(function (f, k) {
      fungi += '<path class="shroom" d="M' + f[0] + ' ' + f[1] + 'q' + f[2] + ' -4 ' + n(f[2] * 1.1) + ' 4z" fill="#9fe0bd" opacity=".85" style="animation-delay:' + (-k * 1.3) + 's"/>';
    });
    back += '<g filter="url(#fGlowS)">' + fungi + '</g>';
    // корень, переползающий через основание левой опоры
    var front = '<path d="M700 842Q712 826 738 822Q756 820 768 832Q752 828 738 832Q720 838 714 846Z" fill="' + c + '"/>' +
      '<path d="M704 840Q716 828 736 826" stroke="#2d4a3a" stroke-width="3" fill="none" opacity=".7"/>';
    return { back: back, front: front };
  }

  // Тварь между деревьями: высокая, худая, с оленьим черепом вместо головы и руками до колен.
  // Видна, только если какое-то время не шевелить мышкой. Если потревожить — указывает на тебя.
  // CREATURE_ART: тело твари — нарисованная картинка (силуэт, img/members/dasmotheus/creature-body.webp),
  // череп с рогами — свой, векторный. false — вернуть прежнюю, целиком векторную тварь
  var CREATURE_ART = true;
  function creature(x, base) {
    var b = '#040605', s = '<g class="creature egg" data-egg="creature" transform="translate(' + x + ' ' + base + ')">';
    s += '<g class="c-body">';
    if (CREATURE_ART) {
      s += '<image href="img/members/dasmotheus/creature-body.webp" x="-62.9" y="-270.4" width="134" height="270.4" preserveAspectRatio="none"/>';
    } else {
    // ноги
    s += '<path d="M-12 -150Q-20 -80 -16 0M12 -150Q21 -80 16 0M-16 0l-8 3M16 0l8 3" stroke="' + b + '" stroke-width="8" stroke-linecap="round" fill="none"/>';
    // туловище, рёбра, шея
    s += '<path d="M-18 -150Q-27 -200 -40 -250L40 -250Q27 -200 18 -150Z" fill="' + b + '"/>';
    s += '<path d="M-24 -232Q0 -224 24 -232M-21 -218Q0 -210 21 -218M-18 -204Q0 -196 18 -204M-15 -190Q0 -183 15 -190" stroke="#1f1416" stroke-width="2" fill="none" opacity=".8"/>';
    s += '<rect x="-5" y="-270" width="10" height="24" fill="' + b + '"/>';
    // руки до колен с длинными пальцами (правая — пока опущена)
    function arm(sd, cls) {
      return '<g class="' + cls + '"><path d="M' + (sd * 36) + ' -246Q' + (sd * 54) + ' -180 ' + (sd * 50) + ' -108" stroke="' + b + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
        '<path d="M' + (sd * 50) + ' -108l' + (sd * -8) + ' 40M' + (sd * 50) + ' -108l' + (sd * -2) + ' 44M' + (sd * 50) + ' -108l' + (sd * 5) + ' 42M' + (sd * 50) + ' -108l' + (sd * 10) + ' 34" stroke="' + b + '" stroke-width="2.6" stroke-linecap="round"/></g>';
    }
    s += arm(-1, 'arm-l') + arm(1, 'arm-r');
    }
    // череп с рогами: трещины, кончики самых высоких отростков обломаны, рот-щель (может расползтись в оскал)
    s += '<g class="c-head">' +
      '<path d="M-12 -304Q-30 -340 -26 -382M12 -304Q27.3 -334.6 26.7 -369.5" stroke="#1b1612" stroke-width="3.6" stroke-linecap="round" fill="none"/>' +
      '<path d="M-12 -304Q-22 -322 -23 -336M12 -304Q22 -322 23 -336" stroke="#1b1612" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M-22 -330Q-38 -329 -51 -341M-26 -349Q-37 -353 -45 -366M-26.7 -369.5Q-31 -379 -35 -388M22 -330Q38 -329 51 -341M26 -349Q37 -353 45 -366M26.7 -369.5Q30 -377 33 -383" stroke="#1b1612" stroke-width="2.8" stroke-linecap="round" fill="none"/>' +
      '<path d="M-35 -388l-2.5 -1.5l1 -2.5l-2 -2M26.7 -369.5l2.5 -2.5l-1.5 -2l2 -3M33 -383l2.5 -1l-.5 -3" stroke="#1b1612" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M-15 -300Q-18 -280 -10 -262L-4 -246Q0 -240 4 -246L10 -262Q18 -280 15 -300Q0 -312 -15 -300Z" fill="#c9c1ad"/>' +
      '<path d="M-2 -308.5l1.6 4.5l-2.2 3.6l1.8 4.4l-.8 2.5M-.6 -304l2.4 1.6M9.5 -302l-2.8 3.4l1.2 3l-2 3.2M-14.2 -289l3 1.2l-.6 3.4l2 2.4M12.5 -276l-2.2 2.4l1.4 3M-9.5 -258.5l2.2 -2.4" stroke="#5d5547" stroke-width=".75" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' +
      '<path d="M-1.2 -279.5l-1.6 3.6l1.6 -.6ZM1.2 -279.5l1.6 3.6l-1.6 -.6Z" fill="#2a2420"/>' +
      '<ellipse cx="-7" cy="-288" rx="4.5" ry="6" fill="' + b + '"/><ellipse cx="7" cy="-288" rx="4.5" ry="6" fill="' + b + '"/>' +
      '<g class="mouth"><path d="M-12 -270Q0 -259 12 -270Q0 -253 -12 -270Z" fill="#0a0606"/><path d="M-9.74 -267.55l1.10 0.79l1.10 -0.79ZM-7.26 -265.97l1.50 1.96l1.50 -1.96ZM-3.98 -265.02l1.10 1.55l1.10 -1.55ZM-1.10 -264.70l1.10 1.65l1.10 -1.65ZM1.78 -265.02l1.10 1.55l1.10 -1.55ZM4.26 -265.97l1.50 1.96l1.50 -1.96ZM7.54 -267.55l1.10 0.79l1.10 -0.79ZM-8.10 -264.36l0.90 -0.77l0.90 0.77ZM-5.22 -262.40l0.90 -1.04l0.90 1.04ZM-2.34 -261.42l0.90 -1.18l0.90 1.18ZM0.54 -261.42l0.90 -1.18l0.90 1.18ZM3.42 -262.40l0.90 -1.04l0.90 1.04ZM6.30 -264.36l0.90 -0.77l0.90 0.77Z" fill="#d6cdb8"/></g>' +
      '<g filter="url(#fGlowS)"><circle class="c-eye" cx="-7" cy="-287" r="2" fill="#ff3a3a"/><circle class="c-eye" cx="7" cy="-287" r="2" fill="#ff3a3a"/></g></g>';
    s += '</g>';
    // невидимая область нажатия чуть больше самой твари
    s += '<rect x="-60" y="-400" width="120" height="404" fill="transparent"/>';
    return s + '</g>';
  }

  // Та же тварь, но ближе: k — во сколько раз крупнее, cls — c2 (среди средних деревьев) или c3 (среди ближних)
  function creatureStep(x, base, k, cls) {
    return creature(0, 0).replace('class="creature egg" data-egg="creature" transform="translate(0 0)"',
      'class="c-step ' + cls + '" transform="translate(' + x + ' ' + base + ') scale(' + k + ')"');
  }

  // Только рога (без черепа) — их край выглядывает сбоку, когда она подошла вплотную
  function antlersSVG() {
    var head = creature(0, 0), a = head.indexOf('<g class="c-head">'), b = head.indexOf('<path d="M-15 -300');
    return '<svg viewBox="-58 -400 116 104" aria-hidden="true">' + head.slice(a, b) + '</g></svg>';
  }

  /* ---------- гнев леса ----------
     Нажать на тварь (или тронуть кости и клинок у камня) — и она рывками приближается: моргнул — она ближе,
     ещё раз — уже среди ближних деревьев, в половину экрана. Поднимает руку и указывает на тебя.
     Все глаза в лесу открываются и смотрят туда же, лес темнеет, края краснеют и пульсируют.
     Потом веки: опускаются, ты будто дёргаешься и снова открываешь глаза — каждый раз медленнее
     и не до конца, картинка плывёт и бледнеет — и последний раз они закрываются совсем.
     Просыпаешься на главной: веки медленно приоткрываются. */

  // Веки на весь экран (canvas поверх страницы). keys — [секунда, насколько открыты 0..1]
  function eyelids(keys, onDone) {
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.className = 'wrath-lids';
    document.body.appendChild(c);
    var d = 1, w, h, veins = [], lashes = [], t0 = performance.now(), raf, R = seeded(3131); // веки мягкие — высокая чёткость им не нужна
    function size() {
      w = window.innerWidth; h = window.innerHeight;
      c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0);
      veins = [];
      for (var i = 0; i < 14; i++) {
        var x = R() * w, side = i % 2 ? 1 : -1, len = 14 + R() * 26, pts = [[x, 0]];
        for (var k = 1; k < 4; k++) pts.push([x + (R() - 0.5) * 14 * k, side * len * k / 3]);
        veins.push({ side: side, pts: pts });
      }
      // ресницы: неровно, разной длины — мягкие тёмные пряди у самого края
      lashes = [];
      for (var lx = 0; lx < w; lx += 9 + R() * 16) lashes.push({ x: lx, len: 18 + R() * 26, bend: (R() - 0.5) * 14, wd: 1.6 + R() * 2.2 });
    }
    size();
    function openAt(sec) {
      if (sec <= keys[0][0]) return keys[0][1];
      for (var i = 0; i < keys.length - 1; i++) {
        var a = keys[i], b = keys[i + 1];
        if (sec <= b[0]) { var k = (sec - a[0]) / (b[0] - a[0]); k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return a[1] + (b[1] - a[1]) * k; }
      }
      return keys[keys.length - 1][1];
    }
    // край века: посередине открыто больше всего, к уголкам — меньше (форма глаза)
    function edge(x, o, sgn) {
      var gap = o * h * 0.95, f = (x - w / 2) / (w * 0.72);
      return h / 2 + sgn * gap * Math.max(0, 1 - f * f) * 0.5;
    }
    function draw(sec) {
      var o = Math.max(0, Math.min(1, openAt(sec)));
      g.clearRect(0, 0, w, h);
      if (o < 0.995) {
        [-1, 1].forEach(function (sgn) {
          // само веко
          g.beginPath();
          g.moveTo(-10, sgn < 0 ? -10 : h + 10);
          for (var x = -10; x <= w + 10; x += 12) g.lineTo(x, edge(x, o, sgn));
          g.lineTo(w + 10, sgn < 0 ? -10 : h + 10);
          g.closePath();
          var gy = edge(w / 2, o, sgn), gr = g.createLinearGradient(0, gy, 0, gy + sgn * 140);
          gr.addColorStop(0, '#1d0a0b'); gr.addColorStop(0.25, '#0d0405'); gr.addColorStop(1, '#000');
          g.fillStyle = gr; g.fill();
          // прожилки у края
          g.strokeStyle = 'rgba(110,14,22,.22)'; g.lineWidth = 0.9;
          veins.forEach(function (v) {
            if (v.side !== sgn) return;
            var by = edge(v.pts[0][0], o, sgn);
            g.beginPath();
            v.pts.forEach(function (p, i) { var px = p[0], py = by + p[1] * 1.4 + sgn * 6; if (i) g.lineTo(px, py); else g.moveTo(px, py); });
            g.stroke();
          });
          // кромка века и ресницы
          g.strokeStyle = '#3a0c10'; g.lineWidth = 4;
          g.beginPath();
          for (x = -10; x <= w + 10; x += 12) { var y = edge(x, o, sgn); if (x === -10) g.moveTo(x, y); else g.lineTo(x, y); }
          g.stroke();
          // ресницы вблизи — не в фокусе: мягкие, полупрозрачные, свисают в щель
          g.lineCap = 'round';
          [[3.2, 'rgba(8,3,3,.28)'], [1, 'rgba(8,3,3,.7)']].forEach(function (pass) { // мягкая «тень» и сама ресница
            g.strokeStyle = pass[1];
            g.beginPath();
            lashes.forEach(function (L) {
              var ey = edge(L.x, o, sgn), len = L.len * (sgn < 0 ? 1 : 0.55) * (0.6 + 0.4 * o);
              g.moveTo(L.x, ey);
              g.quadraticCurveTo(L.x + L.bend * 0.4, ey - sgn * len * 0.6, L.x + L.bend, ey - sgn * len);
            });
            g.lineWidth = pass[0] * (sgn < 0 ? 1.6 : 1.1);
            g.stroke();
          });
        });
      }
      if (o <= 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); } // сомкнулись — полная темнота
      // за веками всё тускнеет: сероватая дымка поверх, чем сильнее закрыты глаза — тем гуще
      // (без фильтров на всю страницу — они очень тяжёлые)
      if (o < 0.995) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = 'rgba(14,10,12,' + ((1 - o) * 0.55).toFixed(3) + ')'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
    }
    function loop(now) {
      var sec = (now - t0) / 1000;
      draw(sec);
      if (sec < keys[keys.length - 1][0] + 0.05) raf = requestAnimationFrame(loop);
      else onDone && onDone();
    }
    raf = requestAnimationFrame(loop);
    window.addEventListener('resize', size);
    return {
      el: c,
      stop: function () { cancelAnimationFrame(raf); window.removeEventListener('resize', size); c.remove(); }
    };
  }

  // Тень руки: тёмный силуэт ладони с длинными костлявыми пальцами, тянется к экрану и растёт
  function shadowHand() {
    var f = [[-62, -92, -0.45], [-24, -118, -0.15], [14, -122, 0.1], [50, -104, 0.38]], d = '';
    f.forEach(function (p) { // пальцы: из трёх фаланг, слегка согнуты, на концах когти
      var x0 = 100 + p[0] * 0.45, y0 = 188, a = p[2], L = -p[1];
      var x1 = x0 + Math.sin(a) * L * 0.42, y1 = y0 - Math.cos(a) * L * 0.42;
      var x2 = x1 + Math.sin(a + 0.12) * L * 0.33, y2 = y1 - Math.cos(a + 0.12) * L * 0.33;
      var x3 = x2 + Math.sin(a + 0.3) * L * 0.3, y3 = y2 - Math.cos(a + 0.3) * L * 0.3;
      d += '<path d="M' + n(x0) + ' ' + y0 + 'L' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2) + 'L' + n(x3) + ' ' + n(y3) + '" stroke="#060304" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<circle cx="' + n(x1) + '" cy="' + n(y1) + '" r="7.5" fill="#060304"/><circle cx="' + n(x2) + '" cy="' + n(y2) + '" r="6.5" fill="#060304"/>' +
        '<path d="M' + n(x3 - 4) + ' ' + n(y3 + 2) + 'L' + n(x3 + Math.sin(a + 0.5) * 16) + ' ' + n(y3 - Math.cos(a + 0.5) * 16) + 'L' + n(x3 + 4) + ' ' + n(y3) + 'Z" fill="#060304"/>';
    });
    return '<svg viewBox="0 0 200 300" aria-hidden="true">' +
      '<path d="M70 300L74 236Q60 214 66 190Q100 168 136 190Q144 214 128 236L132 300Z" fill="#060304"/>' +
      '<path d="M68 214Q44 206 30 178Q28 168 36 168Q52 186 72 194Z" fill="#060304"/>' + // большой палец
      d + '</svg>';
  }

  // Засыпаешь: веки борются со сном, каждый раз открываются медленнее и не до конца
  var LIDS_CLOSE = [[0, 1], [1.2, 0.55], [1.6, 0.85], [3.0, 0.34], [3.5, 0.62], [4.8, 0.17], [5.4, 0.4], [6.4, 0.06], [6.8, 0.18], [7.6, 0], [8.1, 0]];
  // Просыпаешься на главной
  var LIDS_OPEN = [[0, 0], [0.6, 0], [1.6, 0.25], [2.0, 0.1], [3.1, 0.6], [3.6, 0.45], [4.8, 1]];

  function wrath() {
    if (!st || st.wrathAt) return;
    st.wrathAt = performance.now();
    var root = st.root;
    found('wrath');
    st.nextEvent = Infinity; // обычные события леса больше не начинаются
    if (typeof sceneView === 'function') sceneView(true); // блоки уезжают, чтобы ничего не закрывало лес
    root.classList.add('wrath', 'still', 'blinking');
    var T = st.wrathT = [];
    function at(ms, fn) { T.push(setTimeout(fn, ms)); }
    function blink(then) { root.classList.add('blink'); at(240, function () { then(); root.classList.remove('blink'); }); }
    var peek = document.createElement('div'), hand = document.createElement('div'), red = document.createElement('div');
    peek.className = 'wrath-peek'; peek.innerHTML = antlersSVG();
    hand.className = 'wrath-hand'; hand.innerHTML = shadowHand();
    red.className = 'wrath-red';
    st.wrathEls = [peek, hand, red];
    at(700, function () { blink(function () { root.classList.add('step2'); }); });   // рывок ближе
    at(2000, function () { blink(function () { root.classList.add('step3'); }); });  // ещё ближе — среди ближних деревьев
    at(2400, function () { root.classList.remove('blinking'); root.classList.add('grin'); }); // стоит и медленно расплывается в оскале
    at(4200, function () { root.classList.add('point'); });                          // на пике: голова наклоняется, глаза вспыхивают
    at(5000, function () { root.classList.add('blinking'); blink(function () { root.classList.add('gone'); }); }); // шаг — и она вплотную, за краем экрана
    at(5500, function () { document.body.appendChild(peek); });                      // сбоку видна только часть рогов
    at(6000, function () { document.body.appendChild(hand); });                      // и к экрану тянется её лапа
    at(6100, function () { root.classList.add('watching'); });
    at(7300, function () { root.classList.add('hush'); });
    at(8500, function () { document.body.appendChild(red); requestAnimationFrame(function () { red.classList.add('on'); }); });
    at(10100, function () {
      st.lids = eyelids(LIDS_CLOSE, function () {
        // глаза закрылись — просыпаемся на главной
        var lids = st && st.lids;
        if (st) { st.lids = null; st.wrathEls = null; }
        location.hash = '#hub';
        [peek, hand, red].forEach(function (el) { el.remove(); });
        if (lids) lids.stop();
        var wake = eyelids(LIDS_OPEN, function () { wake.stop(); });
      });
    });
  }

  // Неподвижность: если мышку не трогали 7 секунд, между деревьями проступает тварь
  function stillCheck() {
    if (!st || st.wrathAt) return;
    st.root.classList.toggle('still', performance.now() - st.lastMove > 7000);
  }
  function moved() { if (st) st.lastMove = performance.now(); }

  // Олень с огромными рогами иногда выходит из тумана у арки, смотрит и уходит
  function deer(x, y) {
    var s = '<g class="deer" transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M-26 -38Q-30 -50 -14 -54H18Q30 -54 30 -42L32 -36Q30 -30 22 -30H-20Q-28 -30 -26 -38Z" fill="#0b120f"/>' +
      '<path d="M18 -50L28 -76L40 -78L36 -66L26 -46Z" fill="#0b120f"/>' +
      '<path d="M28 -78l14 4l-4 4l-12 -2z" fill="#0b120f"/>' +
      '<path d="M-20 -32v32M-12 -32v32M14 -32v32M22 -32v32" stroke="#0b120f" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M32 -80Q22 -96 12 -100M24 -91L18 -104M28 -84Q40 -100 50 -104M40 -95L44 -108M46 -101L56 -108M18 -97L8 -106" stroke="#0b120f" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<path d="M30 -54Q34 -44 30 -36M38 -76L36 -66" stroke="#9fd2ee" stroke-width="1.4" fill="none" opacity=".7"/>' +
      '</g>';
    return s;
  }

  // Пучок травы
  function tuft(x, y, h, col, R) {
    var d = '';
    for (var i = 0; i < 6; i++) {
      var dx = (R() - 0.5) * h * 0.7, lean = (R() - 0.5) * h * 0.9;
      d += 'M' + n(x + dx) + ' ' + n(y) + 'q' + n(lean * 0.3) + ' ' + n(-h * 0.55) + ' ' + n(lean) + ' ' + n(-h * (0.6 + R() * 0.5));
    }
    return '<path d="' + d + '" stroke="' + col + '" stroke-width="1.6" stroke-linecap="round" fill="none"/>';
  }
  // Куст: несколько кругов листвы, сверху светлее
  function bush(x, y, r, cols, R) {
    var s = '', k = 5 + Math.floor(R() * 3);
    for (var i = 0; i < k; i++) {
      var a = Math.PI + (i / (k - 1)) * Math.PI, rr = r * (0.45 + R() * 0.25);
      s += '<circle cx="' + n(x + Math.cos(a) * r * 0.75) + '" cy="' + n(y + Math.sin(a) * r * 0.55) + '" r="' + n(rr) + '" fill="' + cols[0] + '"/>';
    }
    s += '<ellipse cx="' + x + '" cy="' + n(y - r * 0.2) + '" rx="' + n(r * 0.8) + '" ry="' + n(r * 0.55) + '" fill="' + cols[0] + '"/>';
    for (i = 0; i < 4; i++) s += '<circle cx="' + n(x + (R() - 0.6) * r) + '" cy="' + n(y - r * (0.35 + R() * 0.4)) + '" r="' + n(r * (0.18 + R() * 0.12)) + '" fill="' + cols[1] + '"/>';
    return s;
  }

  // Края тропы на высоте y (тропа задана точками левого и правого края)
  var TRAIL_L = [[740, 1400], [748, 1000], [745, 960], [715, 920], [772, 890], [775, 868], [790, 852]];
  var TRAIL_R = [[1060, 1400], [1052, 1000], [975, 960], [865, 920], [868, 890], [835, 868], [810, 852]];
  function trailEdge(side, y) {
    for (var i = 0; i < side.length - 1; i++) {
      var a = side[i], b = side[i + 1];
      if (y <= a[1] && y >= b[1]) return a[0] + (b[0] - a[0]) * (a[1] - y) / (a[1] - b[1]);
    }
    return side[side.length - 1][0];
  }

  // Тропа: утоптанная земля с колеями, камешками, листьями и трещинами; по обочинам трава, папоротники, камни
  function trail() {
    var R = seeded(3030), L = TRAIL_L, Rr = TRAIL_R;
    var d = 'M' + L[0][0] + ' ' + L[0][1];
    for (var i = 1; i < L.length; i++) d += 'L' + L[i][0] + ' ' + L[i][1];
    for (i = Rr.length - 1; i >= 0; i--) d += 'L' + Rr[i][0] + ' ' + Rr[i][1];
    var s = '<path d="' + d + 'Z" fill="url(#pPath)" stroke="#0e1712" stroke-width="5" stroke-linejoin="round"/>';
    // колеи и трещины
    var ruts = '', cracks = '', pebbles = '', leaves = '', edgeL = '', edgeR = '';
    for (var side = -1; side <= 1; side += 2) {
      var rp = '';
      for (var y = 1000; y >= 860; y -= 10) {
        var l = trailEdge(L, y), r = trailEdge(Rr, y), c = (l + r) / 2, hw = (r - l) / 2;
        rp += (y === 1000 ? 'M' : 'L') + n(c + side * hw * 0.38) + ' ' + y;
      }
      ruts += rp;
    }
    s += '<path d="' + ruts + '" stroke="#121d17" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".28"/>';
    for (i = 0; i < 70; i++) {
      var yy = 862 + R() * 136, ll = trailEdge(L, yy), rr2 = trailEdge(Rr, yy), xx = ll + 6 + R() * Math.max(2, rr2 - ll - 12), sz = 1.2 + R() * (yy - 840) / 45;
      if (i < 34) pebbles += '<ellipse cx="' + n(xx) + '" cy="' + n(yy) + '" rx="' + n(sz * 1.5) + '" ry="' + n(sz) + '" fill="' + (R() < 0.5 ? '#2c3a33' : '#232f29') + '"/>';
      else if (i < 54) leaves += '<ellipse cx="' + n(xx) + '" cy="' + n(yy) + '" rx="' + n(sz * 1.6) + '" ry="' + n(sz * 0.7) + '" transform="rotate(' + n(R() * 180) + ' ' + n(xx) + ' ' + n(yy) + ')" fill="' + ['#4f6b43', '#7a6536', '#8A1F3D', '#5c4a2a'][Math.floor(R() * 4)] + '" opacity=".85"/>';
      else cracks += 'M' + n(xx) + ' ' + n(yy) + 'l' + n((R() - 0.5) * sz * 6) + ' ' + n(sz * 1.5) + 'l' + n((R() - 0.5) * sz * 4) + ' ' + n(sz * 1.2);
    }
    s += '<path d="' + cracks + '" stroke="#0e1712" stroke-width="1.2" fill="none" opacity=".8"/>' + pebbles + leaves;
    // обочины: трава, папоротники, камешки
    for (y = 995; y >= 862; y -= 9) {
      var k = (y - 840) / 160, lx = trailEdge(L, y), rx = trailEdge(Rr, y);
      edgeL += tuft(lx - 2 + (R() - 0.5) * 6, y, 8 + k * 16, R() < 0.5 ? '#2a4538' : '#365244', R);
      edgeR += tuft(rx + 2 + (R() - 0.5) * 6, y, 8 + k * 16, R() < 0.5 ? '#2a4538' : '#365244', R);
      if (R() < 0.25) edgeL += '<ellipse cx="' + n(lx + 4) + '" cy="' + n(y + 1) + '" rx="' + n(3 + k * 5) + '" ry="' + n(2 + k * 3) + '" fill="#26332c"/>';
      if (R() < 0.25) edgeR += '<ellipse cx="' + n(rx - 4) + '" cy="' + n(y + 1) + '" rx="' + n(3 + k * 5) + '" ry="' + n(2 + k * 3) + '" fill="#26332c"/>';
    }
    [[0.95, -1], [0.7, 1], [0.45, -1], [0.85, 1]].forEach(function (f) {
      var fy = 860 + f[0] * 135, fx = f[1] < 0 ? trailEdge(L, fy) - 10 : trailEdge(Rr, fy) + 10;
      edgeL += fern(fx, fy, 30 + f[0] * 30, '#2a4538', R);
    });
    return s + edgeL + edgeR;
  }

  // Растительность на земле: кусты, трава, папоротники. y0/y1 — полоса, avoid — где не сажать (поляна, тропа)
  function undergrowth(R, count, y0, y1, size, cols, avoid) {
    var s = '';
    for (var i = 0; i < count; i++) {
      var x = -20 + R() * (W + 40), y = y0 + R() * (y1 - y0);
      if (avoid && avoid(x, y)) continue;
      var t = R();
      if (t < 0.45) s += bush(x, y, size * (0.6 + R() * 0.7), cols, R);
      else if (t < 0.8) s += tuft(x, y, size * (0.5 + R() * 0.6), cols[1], R);
      else s += fern(x, y, size * (0.9 + R() * 0.8), cols[0], R);
    }
    return s;
  }

  // Каменный круг: старые камни во мху, на них тлеют знаки; один повален, на нём сидит ворон;
  // у правого камня — кости и ржавый клинок
  function stoneCircle(R) {
    var cx = 800, cy = 905, s = '';
    var STONES = [[200, 62, 30], [240, 70, 34], [300, 72, 32], [340, 64, 30], [160, 100, 44], [20, 104, 46]];
    STONES.sort(function (a, b) { return Math.sin(a[0] * Math.PI / 180) - Math.sin(b[0] * Math.PI / 180); }); // дальние раньше
    STONES.forEach(function (st0, k) {
      var a = st0[0] * Math.PI / 180, x = cx + Math.cos(a) * 250, y = cy + Math.sin(a) * 50, h = st0[1], w = st0[2], tilt = (R() - 0.5) * 8;
      s += '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(tilt) + ')">' +
        '<path d="M' + n(-w / 2) + ' 4L' + n(-w * 0.46) + ' ' + n(-h * 0.7) + 'Q' + n(-w * 0.34) + ' ' + n(-h) + ' ' + n(w * 0.05) + ' ' + n(-h * 1.02) + 'Q' + n(w * 0.42) + ' ' + n(-h * 0.92) + ' ' + n(w * 0.48) + ' ' + n(-h * 0.6) + 'L' + n(w / 2) + ' 4Z" fill="#1b2420"/>' +
        '<path d="M' + n(-w / 2) + ' 4L' + n(-w * 0.46) + ' ' + n(-h * 0.7) + 'Q' + n(-w * 0.34) + ' ' + n(-h) + ' ' + n(w * 0.05) + ' ' + n(-h * 1.02) + 'L' + n(-w * 0.1) + ' ' + n(-h * 0.7) + 'L' + n(-w * 0.2) + ' 4Z" fill="#26322c"/>' +
        '<path d="M' + n(-w * 0.4) + ' ' + n(-h * 0.86) + 'Q' + n(-w * 0.1) + ' ' + n(-h * 1.04) + ' ' + n(w * 0.3) + ' ' + n(-h * 0.92) + '" stroke="#2d4a3a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
        '<path class="mrune" d="' + RUNEP[(k * 5 + 3) % RUNEP.length] + '" transform="translate(0 ' + n(-h * 0.5) + ') scale(' + n(w / 34) + ')" stroke="' + (k % 2 ? '#C9A35A' : '#c22a45') + '" stroke-width="2" fill="none" stroke-linecap="round" filter="url(#fGlowS)" style="animation-delay:' + n(-k * 1.7) + 's"/>' +
        '</g>';
    });
    // поваленный камень и ворон на нём
    s += '<path d="M556 940L572 914L650 906L668 926L650 944Z" fill="#1b2420"/><path d="M572 914L650 906L660 916L580 924Z" fill="#26322c"/>' +
      '<path d="M584 914q30 -8 60 -6" stroke="#2d4a3a" stroke-width="4" stroke-linecap="round" fill="none"/>';
    s += perchedRaven(618, 910, 0.8, false, '#C9A35A', -3);
    // кости и ржавый клинок
    s += '<g class="egg" data-egg="bones" transform="translate(1080 934)">' + // тронешь кости — лес разгневается
      '<path d="M-90 10L-6 -10" stroke="#6b3a22" stroke-width="4" stroke-linecap="round"/><path d="M-80 2L-76 14M-84 4l8 4" stroke="#3a2a20" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-60 6L-56 3" stroke="#a5703f" stroke-width="2"/>' +
      '<ellipse cx="6" cy="-4" rx="11" ry="9" fill="#cfc7b4"/><path d="M0 2h12v5h-12z" fill="#cfc7b4"/><circle cx="2" cy="-4" r="2.6" fill="#0c120f"/><circle cx="10" cy="-4" r="2.6" fill="#0c120f"/>' +
      '<path d="M20 6L44 2M22 2l-3 6M42 -2l3 7M-24 8L-4 12M-24 6l-3 5" stroke="#bfb7a4" stroke-width="3" stroke-linecap="round"/></g>';
    return s;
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
    TREES = [];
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
      '<g filter="url(#fGlowL)"><circle class="moon-disc" r="36" fill="#e9e2cf" mask="url(#fMoonMask)"/></g>' +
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
    // земля дальнего плана: арка и дальние деревья стоят на ней, при прокрутке под ними не открывается пустота
    var farGround = '<path d="M-40 2300L-40 830Q220 812 430 826T840 818T1250 828T1640 818L1640 2300Z" fill="url(#fGroundFar)"/>' +
      '<path d="M790 822L812 822L836 872L766 872Z" fill="#3b5560" opacity=".55"/>' + // начало тропы у арки, в холодном свете
      '<path d="M600 826Q700 816 800 820T1000 824" stroke="#3a5048" stroke-width="3" fill="none" opacity=".5"/>' +
      undergrowth(seeded(6060), 46, 826, 866, 13, ['#22332b', '#2f4439'], function (x) { return x > 700 && x < 900; });
    var PT = portalTree();
    s += layer(0.06, [['', farGround + far], ['', silhouette(250, 805, 1, -8) + silhouette(1330, 790, 0.82, -31)],
      ['', PT.back + '<g transform="translate(1975 0) scale(-1 1)">' + deer(990, 826) + '</g>' + creature(1052, 834) + portal() + PT.front +
        boulders([[652, 846, 16], [942, 846, 16]], seeded(8181), 0) +
        boulders([[708, 842, 30], [900, 840, 32], [748, 850, 12], [868, 850, 11]], seeded(8282), 2) +
        // холодный блик от арки на валунах
        '<path d="M726 818Q738 826 742 840M878 816Q866 824 862 840" stroke="#9fd2ee" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".45"/>']]);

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
      var clearing = x > 600 && x < 930; // поляна с каменным кругом, аркой и огромным деревом — обычных деревьев там нет
      if (!clearing) { midTrees.push(x); TREES.push({ x: x + bend * 0.8, w: w }); }
      var tr = trunk(x, base, -20, w, bend, midCol) + roots(x, base, w, midCol, R);
      for (var b = 0; b < 3; b++) {
        var side = R() < 0.5 ? -1 : 1;
        tr += branch(x + side * w * 0.2, 160 + R() * 360, 70 + R() * 130, side > 0 ? -40 + R() * 30 : -140 - R() * 30, 3 + R() * 4, midCol, R);
      }
      if (!clearing) mid += tr;
      // знаки на стволах
      if (i % 2 === 0) midAnim += treeSigil(x + bend * 0.8, 430 + R2() * 220, i / 2, n(-R2() * 13), n(11 + R2() * 9));
    }
    var RB = seeded(4747);
    mid += boulders([[470, 892, 18], [430, 902, 10], [752, 890, 13], [780, 896, 8]], RB, 1);
    // листва на части средних деревьев
    var RL = seeded(5555), midCols = ['#162820', '#1d3328', '#24402f', '#4a1726'];
    midTrees.forEach(function (tx, k) {
      if (k % 3 === 2) return;
      for (var q = 0; q < 2 + Math.floor(RL() * 2); q++) {
        var side = RL() < 0.5 ? -1 : 1;
        mid += leafCluster(tx + side * (40 + RL() * 70), 170 + RL() * 380, 30 + RL() * 26, RL, midCols);
      }
    });
    mid += canopy(70, -30, 110, 28, 70, '#0f1a15', R, moonGap(160));
    midAnim += eyes(90, 470, '#C9A35A', -2, 19) + eyes(330, 700, '#8A1F3D', -9, 23) + eyes(1260, 610, '#C9A35A', -14, 21) +
      eyes(1490, 540, '#b5d6c2', -5, 27) + eyes(612, 690, '#8A1F3D', -17, 31) + eyes(1000, 720, '#C9A35A', -24, 29);
    [[95, 760, '#8A1F3D'], [520, 560, '#C9A35A'], [990, 590, '#8A1F3D'], [1120, 690, '#b5d6c2'], [1380, 560, '#8A1F3D'],
      [600, 770, '#C9A35A'], [1545, 700, '#8A1F3D'], [260, 450, '#b5d6c2'], [1180, 470, '#C9A35A'], [430, 800, '#8A1F3D']].forEach(function (e) {
      midAnim += eyes(e[0], e[1], e[2], 0, 1, true);
    });
    // ветка с вороном почти посередине (её видно и на телефоне)
    var bx2 = midTrees.reduce(function (a, c) { return Math.abs(c - 1010) < Math.abs(a - 1010) ? c : a; });
    mid += branch(bx2 - 8, 300, 160, -170, 6, midCol, R2);
    midAnim += perchedRaven(bx2 - 86, 278, 0.75, true, '#8A1F3D', -7) + stickWard(640, 40, 230, 0.8);
    midAnim += runeStone(1440, 880, R) + perchedRaven(1432, 702, 0.9, true, '#C9A35A', -11);
    midAnim += creatureStep(1075, 905, 1.15, 'c2'); // тварь после первого рывка
    // земля среднего плана — тоже уходит вниз
    mid = '<path d="M-40 2300L-40 884Q300 870 620 884T1100 878T1640 884L1640 2300Z" fill="url(#fGroundMid)"/>' +
      undergrowth(seeded(7070), 80, 884, 940, 22, ['#15231c', '#21362b'], function (x) { return x > 700 && x < 920; }) + mid;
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
    ground += trail();
    ground += undergrowth(seeded(8080), 70, 885, 995, 26, ['#13211a', '#24392e'], function (x, y) {
      return x > trailEdge(TRAIL_L, y) - 16 && x < trailEdge(TRAIL_R, y) + 16;
    });
    groundAnim += creatureStep(975, 992, 1.3, 'c3'); // после второго рывка — среди ближних деревьев, в половину экрана
    groundAnim += stoneCircle(seeded(1313)) +
      boulders([[520, 930, 22], [548, 952, 14], [470, 915, 12], [1120, 930, 26], [1160, 948, 16], [1092, 960, 11],
        [690, 902, 10], [930, 902, 12], [985, 916, 9], [640, 962, 18], [1210, 925, 9], [420, 940, 15]], seeded(9292), 1);
    // ниже края картинки: тёмная почва с мхом, папоротниками и грибами (видно при прокрутке)
    var R5 = seeded(5150), below = '<rect x="-40" y="995" width="1680" height="1400" fill="#0c1611"/>';
    for (i = 0; i < 6; i++) below += '<ellipse cx="' + n(R5() * W) + '" cy="' + n(1040 + i * 55) + '" rx="' + n(220 + R5() * 200) + '" ry="' + n(18 + R5() * 14) + '" fill="#13221b" opacity=".8"/>';
    for (i = 0; i < 26; i++) below += fern(R5() * W, 1030 + R5() * 280, 34 + R5() * 40, pick(R5, ['#16281f', '#1F352D', '#223b30']), R5);
    for (i = 0; i < 14; i++) below += flower(R5() * W, 1040 + R5() * 260, 5 + R5() * 4, R5);
    [[300, 1120], [980, 1180], [1420, 1090], [640, 1260]].forEach(function (p, k) { groundAnim += shroomCluster(p[0], p[1], 12 + R5() * 6, shroomCols[k % 3], R5); });
    ground = below + ground;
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
    var nearCols = ['#0c1711', '#12211a', '#1a2e23', '#3d1220'], RN = seeded(6767);
    swayL += leafCluster(430, 128, 58, RN, nearCols) + leafCluster(505, 110, 44, RN, nearCols) + leafCluster(300, 440, 44, RN, nearCols) + leafCluster(380, 456, 36, RN, nearCols);
    swayL += stickWard(462, 116, 110, 1) + perchedRaven(326, 121, 1.25, false, '#8A1F3D', -5);
    swayR += branch(1505, 240, 380, -168, 14, near, R) + branch(1520, 470, 260, 172, 9, near, R);
    for (i = 0; i < 6; i++) {
      x = 1440 - i * 50 - R() * 20;
      var vy2 = 230 + (1505 - x) * -0.2;
      swayR += '<path d="M' + n(x) + ' ' + n(vy2) + ' q' + n((R() - 0.5) * 30) + ' ' + n(60 + R() * 60) + ' ' + n((R() - 0.5) * 12) + ' ' + n(90 + R() * 120) + '" stroke="#1F352D" stroke-width="' + n(1.5 + R() * 2) + '" fill="none" opacity=".75"/>';
    }
    swayR += leafCluster(1190, 168, 54, RN, nearCols) + leafCluster(1140, 158, 40, RN, nearCols) + leafCluster(1300, 500, 42, RN, nearCols) + leafCluster(1372, 488, 34, RN, nearCols);
    swayR += boneCharm(1189, 164, 120) + perchedRaven(1319, 167, 1.2, true, '#C9A35A', -9);
    nearFront += canopy(60, -60, 25, 40, 90, '#060a08', R, moonGap(190)) + canopy(110, 15, 70, 9, 24, '#060a08', R, moonGap(175));
    for (i = 0; i < 12; i++) nearFront += fern(R() < 0.5 ? R() * 260 : W - R() * 260, 985 + R() * 20, 70 + R() * 50, '#0d1a13', R);
    // подлесок у самого края: при прокрутке поднимается снизу и закрывает низ экрана
    var R6 = seeded(6161);
    nearFront += '<path d="M-40 2400L-40 1046Q240 1020 520 1044T1080 1040T1640 1036L1640 2400Z" fill="#060a08"/>';
    for (i = 0; i < 30; i++) nearFront += fern(R6() * W, 1050 + R6() * 30, 60 + R6() * 50, pick(R6, ['#0d1a13', '#0a140f']), R6);
    s += layer(0.32, [['', nearBack], ['sway', swayL, ' data-ox="110" data-oy="200"'], ['sway r', swayR, ' data-ox="1500" data-oy="240"'], ['', nearFront]]);

    // затемнение и огромные глаза по бокам и за блоками (событие hush)
    s += svg('top') + '<rect class="veil" width="' + W + '" height="' + H + '" fill="#020403"/>' +
      bigEyes(130, 340) + bigEyes(1470, 360) + bigEyes(800, 720) +
      '<rect class="blood" width="' + W + '" height="' + H + '" fill="#3d0710"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fVignette)" pointer-events="none"/></svg>';
    return s;
  }

  /* ---------- то, что видно только в свете огонька ---------- */

  var TREES = []; // где стоят средние деревья (заполняет buildForest)
  // Руны, нарисованные линиями: в картинке-«тайнике» веб-шрифты недоступны
  var RUNEP = [
    'M0-9V9M0-9L6-4M0-3L6 2', 'M-3-9V9M-3-9L4-3L4 9', 'M-3-9V9M-3-5L3 0L-3 5', 'M-3-9V9M-3-9L4-5L-3 0L4 9',
    'M4-9L-3 0L4 9', 'M-5-9L5 9M5-9L-5 9', 'M-3-9V9M-3-9L4-5L-3-1', 'M0-9V9M-5-9L0-3L5-9', 'M-4-9V9M4-9V9M-4-3L4 3',
    'M-5 9V-9L0-3L5-9V9', 'M0-9V9M0-9L6-3', 'M0-9L-6 0L0 9L6 0Z', 'M-5-9L5 9V-9L-5 9Z', 'M-5 9L0 2L5 9M0 2L-5-4L0-9L5-4Z'
  ];
  function runeColumn(x, y, count, col, seed) {
    var s = '';
    for (var i = 0; i < count; i++) {
      s += '<path d="' + RUNEP[(seed * 7 + i * 5) % RUNEP.length] + '" transform="translate(' + n(x) + ' ' + (y + i * 26) + ')" stroke="' + col + '" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return '<g filter="url(#hGlow)">' + s + '</g>';
  }
  function claws(x, y) {
    var s = '';
    for (var j = 0; j < 3; j++) s += '<path d="M' + n(x - 10 + j * 9) + ' ' + (y - 34) + 'q7 32-2 68" stroke="#c22a45" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    return '<g filter="url(#hGlow)" opacity=".9">' + s + '</g>';
  }
  function barkFace(x, y) {
    return '<g filter="url(#hGlow)" opacity=".85">' +
      '<ellipse cx="' + n(x - 9) + '" cy="' + y + '" rx="6" ry="8" fill="#050605" stroke="#9b77cc" stroke-width="1.6"/>' +
      '<ellipse cx="' + n(x + 9) + '" cy="' + y + '" rx="6" ry="8" fill="#050605" stroke="#9b77cc" stroke-width="1.6"/>' +
      '<circle cx="' + n(x - 9) + '" cy="' + (y + 1) + '" r="1.6" fill="#e0344f"/><circle cx="' + n(x + 9) + '" cy="' + (y + 1) + '" r="1.6" fill="#e0344f"/>' +
      '<path d="M' + n(x - 12) + ' ' + (y + 22) + 'Q' + n(x) + ' ' + (y + 34) + ' ' + n(x + 12) + ' ' + (y + 22) + 'Q' + n(x) + ' ' + (y + 27) + ' ' + n(x - 12) + ' ' + (y + 22) + 'Z" fill="#050605" stroke="#9b77cc" stroke-width="1.2"/>' +
      '</g>';
  }
  function whisper(x, y, text, rot, size, col) {
    return '<text x="' + x + '" y="' + y + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-size="' + size + '" fill="' + col + '" opacity=".85" filter="url(#hGlow)">' + text + '</text>';
  }
  function manyEyed(x, y) {
    var s = '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M-22 0C-26-90-30-170-18-230Q0-262 18-230C30-170 26-90 22 0Z" fill="#020302" opacity=".92"/>' +
      '<path d="M-10-246q-16-30-40-40M-26-270q-6-14-20-18M10-246q16-30 40-40M26-270q6-14 20-18" stroke="#020302" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-18-200q-22 60-14 170M18-200q22 60 14 170" stroke="#020302" stroke-width="5" fill="none" stroke-linecap="round"/>';
    [[-7, -236], [7, -236], [0, -222], [-10, -208], [10, -208], [0, -194], [-6, -180], [6, -180]].forEach(function (e) {
      s += '<ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="2.6" ry="1.5" fill="#e0344f" filter="url(#hGlow)"/>';
    });
    return s + '</g>';
  }
  function footprints(x0, y0, x1, y1, count) {
    var s = '';
    for (var i = 0; i < count; i++) {
      var t = i / (count - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + (i % 2 ? 8 : -8);
      s += '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(80)" fill="#8A1F3D">' +
        '<ellipse rx="5" ry="6"/><ellipse cx="-6" cy="-9" rx="1.8" ry="3.4" transform="rotate(-20 -6 -9)"/><ellipse cx="0" cy="-11" rx="1.8" ry="3.6"/><ellipse cx="6" cy="-9" rx="1.8" ry="3.4" transform="rotate(20 6 -9)"/></g>';
    }
    return '<g opacity=".8" filter="url(#hGlow)">' + s + '</g>';
  }
  function hiddenSigil(x, y) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(1 .24)" fill="none" stroke="#9b77cc" stroke-width="3" filter="url(#hGlow)">' +
      '<circle r="190"/><circle r="160" stroke-dasharray="14 8"/>';
    for (var k = 0; k < 5; k++) {
      var a = (k * 144 - 90) * Math.PI / 180, b = ((k + 1) * 144 - 90) * Math.PI / 180;
      s += '<path d="M' + n(Math.cos(a) * 150) + ' ' + n(Math.sin(a) * 150) + 'L' + n(Math.cos(b) * 150) + ' ' + n(Math.sin(b) * 150) + '"/>';
    }
    return s + '</g>';
  }
  function hiddenSVG() {
    var T = TREES, s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' +
      '<defs><filter id="hGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    [[1, 250, '#e8c77a'], [3, 300, '#b892ea'], [6, 230, '#e8c77a'], [9, 280, '#b892ea']].forEach(function (c, k) {
      if (T[c[0]]) s += runeColumn(T[c[0]].x, c[1], 6, c[2], k + 1);
    });
    if (T[2]) s += claws(T[2].x, 620);
    if (T[8]) s += claws(T[8].x + 4, 560);
    if (T[5]) s += barkFace(T[5].x, 420);
    if (T[10]) s += barkFace(T[10].x, 520);
    if (T[0]) s += barkFace(T[0].x, 600);
    s += whisper(300, 360, 'не оборачивайся', -4, 24, '#d8d2c5');
    s += whisper(800, 640, 'лес помнит тебя', 0, 26, '#c4b0e6');
    s += whisper(1290, 300, 'вороны всё видят', 3, 24, '#d8d2c5');
    s += whisper(1000, 560, 'он уже рядом', -2, 22, '#e0344f');
    s += hiddenSigil(800, 948) + footprints(330, 975, 1260, 945, 14) + manyEyed(1010, 880);
    return s + '</svg>';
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
      ph: Math.random() * 6.28, s: o.s || 15 + Math.random() * 9, dir: dir, orbit: o.orbit || null
    });
  }
  // Стая воронов клином
  // Звук из scenes/forest-sound.js (если подключён). panX — где на экране, слева или справа
  function snd(name) {
    if (window.ForestSound && ForestSound.isOn() && ForestSound[name]) ForestSound[name].apply(null, [].slice.call(arguments, 1));
  }
  function panX(x) { return Math.max(-1, Math.min(1, x / (st.w || 1) * 2 - 1)); }

  function flock() {
    var dir = Math.random() < 0.5 ? -1 : 1, k = 3 + Math.floor(Math.random() * 5), y = st.h * (0.08 + Math.random() * 0.2);
    snd('caw', 3, dir < 0 ? 0.7 : -0.7); snd('flap', 5, dir < 0 ? 0.6 : -0.6);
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
    st.vs = vs; st.ox = ox; st.oy = oy;
    Array.prototype.forEach.call(st.root.querySelectorAll('[data-ox]'), function (el) {
      el.style.transformOrigin = n(el.getAttribute('data-ox') * vs + ox) + 'px ' + n(el.getAttribute('data-oy') * vs + oy) + 'px';
    });
    var want = Math.max(18, Math.min(60, Math.round(st.w / 28)));
    if (st.lowQ) want = Math.ceil(want / 2);
    while (st.flies.length < want) st.flies.push(makeFirefly(st.w, st.h));
    st.flies.length = want;
  }

  // Точка леса на экране с учётом того, как слой глубины d сдвинулся при прокрутке
  function layerScreen(x, y, d) {
    var p = Math.min(window.scrollY || 0, 1000) / 1000, o = st.h * 0.7, sx = st.ox + x * st.vs, sy = st.oy + y * st.vs;
    return [st.w / 2 + (sx - st.w / 2) * (1 + d * 0.5 * p) - st.mx * d * 70, o + (sy - o) * (1 + d * 0.5 * p) - p * d * 800 - st.my * d * 35];
  }

  // Блуждающие огоньки над тропой: если подвести к ним курсор, уплывают вглубь, к арке, будто заманивают
  var LURES = [[812, 880], [836, 910], [828, 948], [880, 980]];
  function drawLures(g, t, k, dim) {
    if (!st.lures) st.lures = LURES.map(function (p, i) { return { x: p[0], y: p[1], pull: 0, ph: i * 1.7 }; });
    var arch = layerScreen(800, 760, 0.06);
    g.globalCompositeOperation = 'lighter';
    st.lures.forEach(function (L) {
      var b = layerScreen(L.x, L.y, 0.2);
      L.ph += 0.03 * k;
      var cx = b[0] + (arch[0] - b[0]) * L.pull, cy = b[1] + (arch[1] - b[1]) * L.pull + Math.sin(L.ph) * 8;
      var near = st.px != null && Math.abs(st.px - cx) < 130 && Math.abs(st.py - cy) < 110;
      L.pull += ((near ? 0.85 : 0) - L.pull) * (near ? 0.03 : 0.006) * k;
      var a = (0.55 + 0.45 * Math.sin(L.ph * 1.7)) * dim * (1 - L.pull * 0.5), r = 16 + 6 * Math.sin(L.ph);
      g.globalAlpha = a;
      g.drawImage(st.lureSpr, cx - r, cy - r, r * 2, r * 2);
    });
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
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
        'translate(' + n(-st.mx * d * 70) + 'px,' + n(-Math.min(sy, 1000) * d * 0.8 - st.my * d * 35) + 'px) scale(' + (1 + Math.min(sy, 1000) * d * 0.0005).toFixed(4) + ')';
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

    var boost = st.boostUntil > t, dim = st.hushUntil > t ? 0.25 : 1;
    moveWisp(t, k);
    drawReveal(g, dim);
    track(t);

    // светлячки (во время затишья почти гаснут, от тени разлетаются, к огоньку тянутся)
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
      var fdx = st.wx - F.x, fdy = st.wy - F.y, fd = Math.sqrt(fdx * fdx + fdy * fdy);
      if (fd < 190 && fd > 30) { F.vx += fdx / fd * 0.025 * k; F.vy += fdy / fd * 0.025 * k; }
      F.x += F.vx * k; F.y += F.vy * k;
      if (F.x < -20) F.x = w + 20; if (F.x > w + 20) F.x = -20;
      if (F.y < h * 0.15) F.vy += 0.02; if (F.y > h + 10) F.y = h * 0.3;
      var a = Math.pow(Math.max(0, Math.sin(F.ph)), 2) * (boost ? 1 : 0.85);
      if (a < 0.02) continue;
      g.globalAlpha = a * dim;
      var sz = F.sz * (boost ? 1.4 : 1);
      g.drawImage(st.spr[st.bloodUntil > t && F.spr === 0 ? 3 : F.spr], F.x - sz, F.y - sz, sz * 2, sz * 2);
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
    if (t > st.nextRaven) { spawnRaven(); snd('caw', 1 + (Math.random() < 0.5 ? 1 : 0), st.ravens[st.ravens.length - 1].dir < 0 ? 0.8 : -0.8); st.nextRaven = t + 14000 + Math.random() * 16000; }
    for (i = st.ravens.length - 1; i >= 0; i--) {
      var B = st.ravens[i];
      if (B.orbit) {
        var O = B.orbit;
        if (t > O.until) { B.orbit = null; B.vx = B.dir * (3 + Math.random()); B.vy = -0.5 - Math.random(); }
        else {
          O.a += O.va * k;
          var ocx = O.cx != null ? O.cx : st.wx, ocy = O.cy != null ? O.cy : st.wy;
          var nx = B.x + (ocx + Math.cos(O.a) * O.r - B.x) * Math.min(1, 0.07 * k);
          B.y += (ocy + Math.sin(O.a) * O.r * O.squash - B.y) * Math.min(1, 0.07 * k);
          if (Math.abs(nx - B.x) > 0.05) B.dir = nx > B.x ? 1 : -1;
          B.x = nx; B.ph += 0.22 * k;
          g.globalAlpha = 0.95; drawRaven(g, B);
          continue;
        }
      }
      B.ph += 0.22 * k; B.x += B.vx * k; B.y += (B.vy + Math.sin(B.ph * 0.5) * 0.3) * k;
      if (B.x < -120 || B.x > w + 120 || B.y < -120 || B.y > h + 120) { st.ravens.splice(i, 1); continue; }
      g.globalAlpha = 0.95; drawRaven(g, B);
    }

    drawLures(g, t, k, dim);
    drawWisp(g, k, dim);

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
    else if (kind === 'watchers') { pulse('watching', 4500); snd('whispers', 4); }           // из темноты смотрят десятки глаз
    else if (kind === 'awaken') { pulse('awaken', 4200); wakeRunes(); snd('sparkle', 10, 0.6); snd('whispers', 2.5); } // вспыхивают знаки, тотем и колдовской круг
    else if (kind === 'shadow') {                                    // мимо проходит что-то огромное
      snd('shadow');
      st.shadow = { x: -st.w * 0.35, y: st.h * (0.35 + Math.random() * 0.3), r: Math.max(st.w, st.h) * 0.38, vx: st.w / 260 };
    } else if (kind === 'runes') {                                   // из круга поднимаются руны
      var p = sigilPoint();
      for (var i = 0; i < 28; i++) emitGlyph(p.x + (Math.random() - 0.5) * 140, p.y, true);
      snd('sparkle', 18);
    } else if (kind === 'hush') {                                    // лес затихает и открываются огромные глаза
      pulse('hush', 6500);
      snd('hush', 6.5);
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
    var key = e.target.closest('.rune-key');
    if (key) { found('runestone'); riddle(key); return; }
    if (kind === 'eyes') {
      found('eyes');
      egg.classList.add('shut');
      setTimeout(function () { egg.classList.remove('shut'); }, 2600);
      spawnRaven();
      snd('swish', 0); snd('caw', 1);
    } else if (kind === 'moon') {
      var b = egg.getBoundingClientRect();
      swarm(b.left + b.width / 2, b.top + b.height / 2);
      snd('flap', 8, panX(b.left)); snd('sparkle', 6, 1.4);
      found('moon');
    } else if (kind === 'runes') {
      found('runestone');
      wakeRunes();
    } else if (kind === 'perch') {
      flyOff(egg);
    } else if (kind === 'totem') {
      found('totem');
      forestEvent('awaken');
    } else if (kind === 'portal') {
      openPortal();
    } else if (kind === 'creature') {
      if (st.wrathAt || parseFloat(getComputedStyle(egg).opacity) > 0.3) wrath(); // нажать можно, только пока её видно
    } else if (kind === 'bones') {
      wrath();
    }
  }
  // Арка: снег внутри закручивается, и открывается страница с зимним лесом (если такая есть)
  function openPortal() {
    if (st.root.classList.contains('portal-open')) return;
    st.root.classList.add('portal-open');
    found('portal');
    var to = (typeof LIST !== 'undefined') ? LIST.filter(function (m) { return m.scene === 'winter'; })[0] : null;
    toast(to ? '❄ Проход в зимний лес открывается…' : '❄ За аркой идёт снег…');
    setTimeout(function () {
      if (!st) return;
      st.root.classList.remove('portal-open');
      if (to && typeof link === 'function') location.hash = link(to);
    }, 1800);
  }

  // Ворон взлетает с ветки и через 20 секунд возвращается
  function flyOff(egg) {
    if (egg.classList.contains('gone')) return;
    var r = egg.getBoundingClientRect();
    egg.classList.add('gone');
    snd('flap', 4, panX(r.left)); snd('caw', 1, panX(r.left));
    found('raven');
    spawnRaven({ x: r.left + r.width / 2, y: r.top + r.height / 2, vy: -1.3, speed: 3, s: Math.max(14, Math.min(30, r.width * 0.4)) });
    setTimeout(function () { egg.classList.remove('gone'); }, 20000);
  }

  function onKey(e) {
    if (!e.key || e.key.length !== 1) return;
    st.typed = (st.typed + e.key.toLowerCase()).slice(-9);
    if (/(nevermore|тумукьщку)$/.test(st.typed)) { st.typed = ''; nevermore(); return; } // и в русской раскладке
    if (/(lumos|дгьщы)$/.test(st.typed)) { // «lumos», даже если раскладка русская
      st.typed = '';
      found('lumos');
      snd('lumos');
      st.extra = [];
      for (var i = 0; i < 70; i++) st.extra.push(makeFirefly(st.w, st.h));
      st.boostUntil = performance.now() + 12000;
    }
  }
  function onEmblem(e) {
    if (e.target.closest && e.target.closest('.hero .emblem')) { wakeRunes(); }
  }
  function onMouse(e) {
    var now = performance.now();
    if (st.px != null) st.speed = Math.sqrt(Math.pow(e.clientX - st.px, 2) + Math.pow(e.clientY - st.py, 2)) / Math.max(8, now - st.pt);
    st.px = e.clientX; st.py = e.clientY; st.pt = now; st.active = now; st.moved = true;
    st.overEgg = !!(e.target && e.target.closest && e.target.closest('[data-egg]'));
    st.overUI = isUI(e.target);
    if (!st.lowQ) {
      st.tx = (e.clientX / st.w - 0.5) * 2;
      st.ty = (e.clientY / st.h - 0.5) * 2;
    }
  }

  /* ---------- блуждающий огонёк ---------- */

  // Над этим показывается обычный курсор, а огонёк кружит рядом (совпадает с правилами cursor в forest.css)
  var UI = '.panel, .back, .pager a, .hero h1, .hero .real, .hero .eyebrow, .profile-link, .pill, .hero .emblem, .forest-secrets, a[href]';
  function isUI(el) { return !!(el && el.closest && el.closest(UI)); }

  function softSprite(rgb, stops) {
    var c = document.createElement('canvas');
    c.width = c.height = 256;
    var g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(function (s) { gr.addColorStop(s[0], 'rgba(' + rgb + ',' + s[1] + ')'); });
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return c;
  }

  function moveWisp(t, k) {
    // без мыши (или на телефоне, пока не коснулись) огонёк сам блуждает по лесу
    var idle = !st.active || t - st.active > 5000;
    var gx = idle ? st.w * (0.5 + 0.3 * Math.sin(t / 5200)) : st.px;
    var gy = idle ? st.h * (0.34 + 0.14 * Math.sin(t / 3700 + 1)) : st.py;
    var ease = Math.min(1, (idle ? 0.015 : 0.2) * k);
    if (!idle && st.overUI) {
      // над текстом и кнопками огонёк отрывается от курсора и кружит вокруг него, как спутник
      st.orb += 0.022 * k;
      var rad = 70 + Math.sin(t / 900) * 14;
      gx = st.px + Math.cos(st.orb) * rad;
      gy = st.py + Math.sin(st.orb) * rad * 0.62;
      ease = Math.min(1, 0.07 * k);
    }
    var ox = st.wx, oy = st.wy;
    st.wx += (gx - st.wx) * ease;
    st.wy += (gy - st.wy) * ease + Math.sin(t / 420) * 0.25 * k;
    var mv = Math.abs(st.wx - ox) + Math.abs(st.wy - oy);
    var emit = Math.min(4, mv * 0.25) + (Math.random() < 0.15 ? 1 : 0);
    for (var i = 0; i < emit && st.sparks.length < 140; i++) {
      st.sparks.push({ x: st.wx + (Math.random() - 0.5) * 8, y: st.wy + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.5, vy: -0.15 - Math.random() * 0.45, life: 0, max: 35 + Math.random() * 40, s: 2 + Math.random() * 3,
        spr: Math.random() < 0.7 ? 0 : 1 });
    }
  }

  // Где точка экрана находится в «скрытом» слое (он двигается вместе со средними деревьями)
  function layerPoint(sx, sy, d) {
    var y0 = window.scrollY || 0, ox = st.w * 0.5, oy = st.h * 0.7;
    var jx = -st.mx * d * 70, jy = -st.my * d * 35;
    if (st.cssScroll) {
      var p = Math.min(Math.max(y0 / 1000, 0), 1), sc = 1 + p * d * 0.5, ty = -p * d * 800;
      return { x: (sx - ox) / sc + ox - jx, y: (sy - ty - oy) / sc + oy - jy, sc: sc };
    }
    var sc2 = 1 + Math.min(y0, 1600) * d * 0.0005;
    return { x: (sx - ox - jx) / sc2 + ox, y: (sy - oy - jy + y0 * d * 0.8) / sc2 + oy, sc: sc2 };
  }

  function drawReveal(g, dim) {
    var R0 = st.overEgg ? 175 : 150, D = R0 * 2;
    // тёплый свет вокруг огонька
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = (st.overEgg ? 0.75 : 0.5) * dim;
    g.drawImage(st.light, st.wx - R0 * 1.3, st.wy - R0 * 1.3, R0 * 2.6, R0 * 2.6);
    g.globalCompositeOperation = 'source-over';
    // спрятанное: вырезаем кусок вокруг огонька и мягко гасим к краям
    if (!st.hiddenImg || !st.hiddenImg.width || !st.hiddenImg.height) return;
    var tg = st.tmpG;
    if (st.tmp.width !== D) { st.tmp.width = st.tmp.height = D; }
    tg.globalCompositeOperation = 'source-over';
    tg.clearRect(0, 0, D, D);
    var lp = layerPoint(st.wx, st.wy, 0.13), r = R0 / lp.sc;
    var vs = Math.max(st.w / W, st.h / H), wdx = lp.x - (1010 * vs + (st.w - W * vs) / 2), wdy = lp.y - (770 * vs + (st.h - H * vs) / 2);
    if (wdx * wdx + wdy * wdy < 90 * 90) { if (!st.watchT) st.watchT = performance.now(); else if (performance.now() - st.watchT > 1200) found('watcher'); }
    else st.watchT = 0;
    tg.drawImage(st.hiddenImg, lp.x - r, lp.y - r, r * 2, r * 2, 0, 0, D, D);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(st.mask, 0, 0, D, D);
    g.globalAlpha = 0.95 * dim;
    g.drawImage(st.tmp, st.wx - R0, st.wy - R0);
  }

  function drawWisp(g, k, dim) {
    g.globalCompositeOperation = 'lighter';
    for (var i = st.sparks.length - 1; i >= 0; i--) {
      var S = st.sparks[i];
      S.life += k; S.x += S.vx * k; S.y += S.vy * k;
      if (S.life > S.max) { st.sparks.splice(i, 1); continue; }
      g.globalAlpha = (1 - S.life / S.max) * 0.9;
      g.drawImage(st.spr[S.spr], S.x - S.s * 2, S.y - S.s * 2, S.s * 4, S.s * 4);
    }
    var pulse = 1 + Math.sin(performance.now() / 260) * 0.12 + (st.overEgg ? 0.35 : 0);
    g.globalAlpha = 0.9;
    g.drawImage(st.spr[1], st.wx - 26 * pulse, st.wy - 26 * pulse, 52 * pulse, 52 * pulse);
    g.globalAlpha = 1;
    g.drawImage(st.spr[0], st.wx - 11 * pulse, st.wy - 11 * pulse, 22 * pulse, 22 * pulse);
    g.globalCompositeOperation = 'source-over';
  }

  // Рисуем тайник в картинку один раз (и заново при смене размера окна)
  function renderHidden() {
    var w = st.w, h = st.h, img = new Image(), mine = st;
    if (!w || !h) return; // окно ещё без размера (вкладка скрыта) — нарисуем при следующей смене размера
    img.onload = function () {
      if (st !== mine) return;
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      drawRiddleHint(c, w, h);
      st.hiddenImg = c;
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(hiddenSVG().replace('<svg ', '<svg width="' + w + '" height="' + h + '" '));
  }

  /* ---------- глаза следят, вороны оборачиваются ---------- */

  function cacheTargets(t) {
    st.cacheT = t;
    st.eyeC = Array.prototype.map.call(st.root.querySelectorAll('.eyes'), function (el) {
      var b = el.getBoundingClientRect();
      return { el: el, x: b.left + b.width / 2, y: b.top + b.height / 2, p: el.querySelectorAll('.pupil') };
    });
    st.perchC = Array.prototype.map.call(st.root.querySelectorAll('.perch'), function (el) {
      var b = el.getBoundingClientRect();
      return { el: el, x: b.left + b.width / 2, y: b.top + b.height / 2, flip: el.getAttribute('data-flip') === '1', face: el.querySelector('.perch-face'), turned: false };
    });
  }

  function track(t) {
    if (t - st.trackT < 60) return;
    st.trackT = t;
    if (!st.eyeC || t - st.cacheT > 800) cacheTargets(t);
    var i, E, dx, dy, d;
    // глаза: зрачки смотрят на огонёк, а если он подлетел близко — глаза прячутся
    for (i = 0; i < st.eyeC.length; i++) {
      E = st.eyeC[i];
      dx = st.wx - E.x; dy = st.wy - E.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d < 115 && !E.el.classList.contains('flee')) {
        if (t - (st.swishT || 0) > 900) { st.swishT = t; snd('swish', panX(E.x)); }
        (function (el) { el.classList.add('flee'); setTimeout(function () { el.classList.remove('flee'); }, 4000); })(E.el);
      }
      if (st.moved) {
        var v = 'translate(' + n(dx / d * 1.5) + 'px,' + n(dy / d * 0.9) + 'px)';
        E.p[0].style.transform = v; E.p[1].style.transform = v;
      }
    }
    if (!st.moved || st.px == null) return;
    st.moved = false;
    // вороны: поворачиваются к курсору, а от резкого движения рядом взлетают
    for (i = 0; i < st.perchC.length; i++) {
      var P = st.perchC[i];
      if (P.el.classList.contains('gone')) continue;
      var wantLeft = st.px < P.x, turned = wantLeft !== P.flip;
      if (turned !== P.turned) { P.turned = turned; P.face.classList.toggle('turned', turned); }
      dx = st.px - P.x; dy = st.py - P.y;
      if (st.speed > 2.2 && dx * dx + dy * dy < 95 * 95) flyOff(P.el);
    }
  }

  /* ---------- тайны леса: счётчик, подсказки, кровавая луна, стая, час ведьм ---------- */

  var SECRETS = [
    ['raven', 'Спугнуть ворона', 'Кто-то сидит на ветках…'],
    ['eyes', 'Заставить глаза зажмуриться', 'Из темноты на тебя смотрят'],
    ['moon', 'Выпустить мотыльков из луны', 'Луна полна крыльев'],
    ['totem', 'Разбудить тотем', 'Старое дерево спит'],
    ['runestone', 'Коснуться рунного камня', 'Камень помнит руки'],
    ['watcher', 'Найти того, кто уже рядом', 'Он уже рядом. Посвети'],
    ['lumos', 'Произнести заклинание света', 'Скажи слово света'],
    ['nevermore', 'Призвать стаю', 'Скажи то, что каркал ворон'],
    ['bloodmoon', 'Назвать его по имени', 'Назови его по имени. Руны подскажут'],
    ['witching', 'Прийти в час ведьм', 'Приходи, когда все спят'],
    ['portal', 'Пройти через арку', 'Тропа куда-то ведёт…'],
    ['wrath', 'Разгневать лес', 'Не тревожь того, кто стоит меж деревьев. И не трогай чужие кости']
  ];
  var STORE = 'cws-forest-secrets';
  var RIDDLE = ['ᚱ', 'ᚨ', 'ᚹ', 'ᛖ', 'ᚾ']; // RAVEN

  function loadFound() { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (e) { return []; } }
  function saveFound(list) { try { localStorage.setItem(STORE, JSON.stringify(list)); } catch (e) {} }

  function buildSecretsUI(stage) {
    var box = document.createElement('div');
    box.className = 'forest-secrets';
    box.innerHTML = '<button type="button" class="fs-btn" aria-expanded="false"></button>' +
      '<button type="button" class="fs-sound" aria-pressed="false"></button>' +
      '<button type="button" class="fs-sound fs-view" aria-pressed="false">👁 Смотреть лес</button>' +
      '<input class="fs-vol" type="range" min="0" max="100" aria-label="Громкость звуков леса" hidden>' +
      '<ol class="fs-list"></ol>';
    stage.appendChild(box);
    var toast = document.createElement('div');
    toast.className = 'forest-toast';
    toast.setAttribute('role', 'status');
    stage.appendChild(toast);
    box.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.fs-reward')) showReward(); });
    box.querySelector('.fs-btn').addEventListener('click', function () {
      var open = box.classList.toggle('open');
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    st.secretsEl = box; st.toastEl = toast;
    var vb = box.querySelector('.fs-view');
    vb.addEventListener('click', function () { if (typeof sceneView === 'function') sceneView(); });
    st.onView = function (e) {
      vb.setAttribute('aria-pressed', e.detail ? 'true' : 'false');
      vb.textContent = e.detail ? '👁 Вернуть страницу' : '👁 Смотреть лес';
    };
    document.addEventListener('sceneview', st.onView);
    if (window.ForestSound) soundUI(box); else box.querySelector('.fs-sound').hidden = true;
    renderSecrets();
  }
  // Звук: выключен, пока не нажмёшь кнопку. Выбор и громкость запоминаются.
  function soundUI(box) {
    var btn = box.querySelector('.fs-sound'), vr = box.querySelector('.fs-vol');
    var get = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
    var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
    vr.value = get('cws-forest-vol', '50');
    ForestSound.setVolume(vr.value / 100 * 0.9);
    var show = function (isOn) {
      btn.textContent = isOn ? '🔊 Звук' : '🔇 Звук';
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      vr.hidden = !isOn;
    };
    btn.addEventListener('click', function () {
      var next = !ForestSound.isOn();
      if (next) ForestSound.start(); else ForestSound.stop();
      set('cws-forest-sound', next ? 'on' : 'off');
      show(next);
    });
    vr.addEventListener('input', function () { ForestSound.setVolume(vr.value / 100 * 0.9); set('cws-forest-vol', vr.value); });
    // Если звук был включён в прошлый раз — включаем при первом нажатии на странице (раньше браузер не даст)
    var wanted = get('cws-forest-sound', 'off') === 'on';
    show(wanted);
    if (wanted) {
      st.armSound = function (e) {
        if (e.target && e.target.closest && e.target.closest('.fs-sound')) return;
        ForestSound.start(); disarm();
      };
      var disarm = function () {
        document.removeEventListener('pointerdown', st.armSound, true);
        document.removeEventListener('keydown', st.armSound, true);
      };
      st.disarmSound = disarm;
      document.addEventListener('pointerdown', st.armSound, true);
      document.addEventListener('keydown', st.armSound, true);
    }
  }

  // Награда за все 10 тайн: комикс, где человека облепили каркающие вороны
  var REWARD = 'img/members/dasmotheus/reward.webp';
  function showReward() {
    if (!st || document.querySelector('.forest-reward')) return;
    var el = document.createElement('div');
    el.className = 'forest-reward';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Награда леса');
    el.innerHTML = '<figure><img src="' + REWARD + '" alt="Комикс: человека облепили каркающие вороны">' +
      '<figcaption>Лес признал тебя. Вороны тоже.<small>нажми, чтобы закрыть</small></figcaption></figure>';
    st.stage.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    snd('caw', 4); snd('flap', 6, 0);
    var esc = function (e) { if (e.key === 'Escape') close(); };
    var close = function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 600);
      document.removeEventListener('keydown', esc);
    };
    el.addEventListener('click', close);
    document.addEventListener('keydown', esc);
  }

  function renderSecrets() {
    var f = loadFound(), box = st.secretsEl;
    box.querySelector('.fs-btn').textContent = '✦ Тайны леса · ' + f.length + ' / ' + SECRETS.length;
    box.querySelector('.fs-list').innerHTML = SECRETS.map(function (s) {
      var ok = f.indexOf(s[0]) >= 0;
      return '<li class="' + (ok ? 'ok' : '') + '">' + (ok ? '✦ ' + s[1] : '· ' + s[2]) + '</li>';
    }).join('');
    box.classList.toggle('all', f.length === SECRETS.length);
    if (f.length === SECRETS.length) box.querySelector('.fs-list').insertAdjacentHTML('beforeend', '<li><button type="button" class="fs-reward">✦ Награда леса</button></li>');
  }
  function toast(text) {
    var el = st.toastEl;
    el.textContent = text;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(st.toastT);
    st.toastT = setTimeout(function () { el.classList.remove('show'); }, 3600);
  }
  function found(id) {
    if (!st) return;
    var f = loadFound();
    if (f.indexOf(id) >= 0) return;
    f.push(id); saveFound(f); renderSecrets();
    snd('chime');
    var s = SECRETS.filter(function (x) { return x[0] === id; })[0];
    toast(f.length === SECRETS.length ? '✦ Все тайны леса открыты. Лес признал тебя ✦' : '✦ Тайна найдена: ' + s[1] + ' (' + f.length + '/' + SECRETS.length + ')');
    if (f.length === SECRETS.length) setTimeout(showReward, 2500);
  }

  // nevermore: стая слетается и кружит вокруг огонька
  function nevermore() {
    found('nevermore');
    snd('caw', 6); snd('flap', 10, 0);
    var until = performance.now() + 5500;
    for (var i = 0; i < 14; i++) {
      var left = Math.random() < 0.5;
      spawnRaven({ x: left ? -60 : st.w + 60, y: Math.random() * st.h * 0.7, s: 12 + Math.random() * 9,
        orbit: { a: Math.random() * 6.28, va: 0.035 + Math.random() * 0.025, r: 70 + Math.random() * 110, squash: 0.6, until: until + Math.random() * 1200 } });
    }
  }

  // Руническая загадка на камне: руны RAVEN по порядку
  function riddle(key) {
    var stone = st.root.querySelector('.runes');
    var ch = key.getAttribute('data-ch');
    if (ch === RIDDLE[st.seq.length]) {
      st.seq.push(ch); key.classList.add('lit');
      snd('runeTone', st.seq.length - 1);
      if (st.seq.length === RIDDLE.length) { st.seq = []; setTimeout(resetRiddle, 1500); bloodMoon(); }
    } else {
      st.seq = [];
      stone.classList.add('wrong');
      snd('wrong');
      setTimeout(function () { stone.classList.remove('wrong'); resetRiddle(); }, 600);
    }
  }
  function resetRiddle() {
    if (!st) return;
    Array.prototype.forEach.call(st.root.querySelectorAll('.rune-key.lit'), function (el) { el.classList.remove('lit'); });
  }

  // Кровавая луна: луна краснеет, лес темнеет багровым, вороны кружат у луны, все глаза открыты
  function bloodMoon() {
    found('bloodmoon');
    snd('bloodmoon', 60);
    var dur = 60000, until = performance.now() + dur;
    st.root.classList.add('bloodmoon'); st.stage.classList.add('bloodmoon');
    st.bloodUntil = until;
    clearTimeout(st.bloodT);
    st.bloodT = setTimeout(function () { if (!st) return; st.root.classList.remove('bloodmoon'); st.stage.classList.remove('bloodmoon'); }, dur);
    var mb = st.root.querySelector('[data-egg="moon"]').getBoundingClientRect();
    var mx = mb.left + mb.width / 2, my = mb.top + mb.height / 2;
    for (var i = 0; i < 9; i++) {
      spawnRaven({ x: Math.random() < 0.5 ? -60 : st.w + 60, y: Math.random() * st.h * 0.4, s: 13 + Math.random() * 8,
        orbit: { cx: mx, cy: my, a: i * 0.7, va: 0.012 + Math.random() * 0.01, r: 90 + i * 16, squash: 0.45, until: until } });
    }
    forestEvent('watchers');
    toast('✦ Взошла кровавая луна ✦');
  }

  // Час ведьм: с полуночи до 4 утра лес темнее и глаз больше, а в 3 часа ночи луна сама становится кровавой
  function witchingHour() {
    var hr = new Date().getHours();
    if (hr >= 4) return;
    st.root.classList.add('witching');
    setTimeout(function () {
      if (!st) return;
      found('witching');
      if (hr === 3) { st.root.classList.add('bloodmoon'); st.stage.classList.add('bloodmoon'); toast('✦ Три часа ночи. Лес не спит ✦'); }
    }, 2500);
  }

  // Подсказка к загадке — видна только в свете огонька, рядом с рунным камнем
  function drawRiddleHint(c, w, h) {
    var vs = Math.max(w / W, h / H), ox = (w - W * vs) / 2, oy = (h - H * vs) / 2;
    var g = c.getContext('2d'), x = 1440 * vs + ox, y = 640 * vs + oy;
    var draw = function () {
      g.save();
      g.textAlign = 'center';
      g.shadowColor = 'rgba(232,199,122,.9)'; g.shadowBlur = 10;
      g.fillStyle = '#e8c77a';
      g.font = Math.round(26 * vs) + "px 'Noto Sans Runic', 'Segoe UI Historic', serif";
      g.fillText(RIDDLE.join(' '), x, y);
      g.shadowColor = 'rgba(196,176,230,.8)';
      g.fillStyle = '#d8d2c5';
      g.font = 'italic ' + Math.round(17 * vs) + "px Georgia, 'Times New Roman', serif";
      g.fillText('назови его по имени', x, y + 26 * vs);
      g.restore();
    };
    if (document.fonts && document.fonts.load) document.fonts.load("26px 'Noto Sans Runic'", RIDDLE.join('')).then(draw, draw);
    else draw();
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
        nextEvent: performance.now() + 12000 + Math.random() * 8000,
        wx: window.innerWidth * 0.5, wy: window.innerHeight * 0.3, px: null, py: null, pt: 0, speed: 0, active: 0, moved: false,
        overEgg: false, overUI: false, orb: 0, sparks: [], trackT: 0, cacheT: 0, eyeC: null, perchC: null, hiddenImg: null,
        light: softSprite('236,208,130', [[0, 0.32], [0.35, 0.12], [1, 0]]),
        mask: softSprite('0,0,0', [[0, 1], [0.55, 0.85], [1, 0]]),
        tmp: document.createElement('canvas'),
        lureSpr: glowSprite('190,228,255')
      };
      st.tmpG = st.tmp.getContext('2d');
      resize();
      for (var i = 0; i < 14; i++) st.leaves.push(makeLeaf(st.w, st.h, true));

      renderHidden();
      st.onResize = function () { resize(); st.eyeC = null; clearTimeout(st.hidT); st.hidT = setTimeout(renderHidden, 300); };
      st.onScroll = function () {
        if (st.reduce && !st.cssScroll) parallax();
        // при прокрутке под неподвижным курсором проезжает то текст, то лес
        if (st.px != null) { st.overUI = isUI(document.elementFromPoint(st.px, st.py)); st.overEgg = false; }
      };
      window.addEventListener('resize', st.onResize);
      window.addEventListener('scroll', st.onScroll, { passive: true });
      root.addEventListener('click', onClick);
      // тварь между деревьями видна, только если какое-то время не шевелиться (?tvar — сразу)
      st.lastMove = /[?&]tvar\b/.test(location.search) ? -1e9 : performance.now();
      ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) { window.addEventListener(ev, moved, { passive: true }); });
      st.stillT = setInterval(stillCheck, 400);
      document.addEventListener('click', onEmblem);
      document.addEventListener('keydown', onKey);
      if (!reduce) {
        window.addEventListener('pointermove', onMouse);
        window.addEventListener('pointerdown', onMouse);
        stage.classList.add('wisp-on'); // курсор-огонёк
        st.raf = window.requestAnimationFrame(frame);
      }
      requestAnimationFrame(function () { root.classList.add('on'); });
      st.seq = []; st.bloodUntil = 0;
      buildSecretsUI(stage);
      witchingHour();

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
      // ворон DasMotheus сидит на аватарке, к нему прилетает сова Розы (scenes/birds.js)
      if (window.CWSBirds) CWSBirds.mount({ anchor: emblem, host: 'raven' });
    },

    unmount: function () {
      if (!st) return;
      window.cancelAnimationFrame(st.raf);
      if (st.meter) { clearInterval(st.meterT); st.meter.el.remove(); }
      clearTimeout(st.bloodT); clearTimeout(st.toastT);
      st.secretsEl.remove(); st.toastEl.remove();
      var rw = document.querySelector('.forest-reward'); if (rw) rw.remove();
      if (st.disarmSound) st.disarmSound();
      if (window.ForestSound) ForestSound.stop();
      if (window.CWSBirds) CWSBirds.unmount();
      st.stage.classList.remove('bloodmoon');
      clearTimeout(st.flareT);
      window.removeEventListener('resize', st.onResize);
      window.removeEventListener('scroll', st.onScroll);
      window.removeEventListener('pointermove', onMouse);
      window.removeEventListener('pointerdown', onMouse);
      clearTimeout(st.hidT);
      document.removeEventListener('click', onEmblem);
      document.removeEventListener('sceneview', st.onView);
      clearInterval(st.stillT);
      ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) { window.removeEventListener(ev, moved); });
      if (st.wrathT) st.wrathT.forEach(clearTimeout);
      if (st.wrathEls) st.wrathEls.forEach(function (el) { el.remove(); });
      if (st.lids) st.lids.stop();
      document.removeEventListener('keydown', onKey);
      st.stage.classList.remove('scene-forest', 'forest-lite', 'wisp-on');
      if (st.root.parentNode) st.root.parentNode.removeChild(st.root);
      st = null;
    }
  };
})();
