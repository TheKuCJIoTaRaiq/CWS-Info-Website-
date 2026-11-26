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

   Пасхалки:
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
    return '<g class="shroom" filter="url(#fGlowS)" style="animation-delay:' + delay + 's">' +
      '<rect x="' + n(x - size * 0.11) + '" y="' + n(y - size * 0.62) + '" width="' + n(size * 0.22) + '" height="' + n(size * 0.62) + '" rx="' + n(size * 0.1) + '" fill="#cfd8c6" opacity=".75"/>' +
      '<path d="' + cap + '" fill="' + col + '"/>' +
      '<circle cx="' + n(x - size * 0.18) + '" cy="' + n(y - size * 0.8) + '" r="' + n(size * 0.06) + '" fill="#f2f7e8" opacity=".8"/>' +
      '<circle cx="' + n(x + size * 0.15) + '" cy="' + n(y - size * 0.72) + '" r="' + n(size * 0.05) + '" fill="#f2f7e8" opacity=".7"/>' +
      '</g>';
  }

  function shroomCluster(x, y, s, col, R) {
    var out = '';
    var k = 2 + Math.floor(R() * 3);
    for (var i = 0; i < k; i++) out += shroom(x + (R() - 0.5) * s * 2.2, y + R() * 6, s * (0.55 + R() * 0.6), col, -R() * 6);
    return out;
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
    var out = '<g class="crystal" filter="url(#fGlowS)" style="animation-delay:' + n(-R() * 8) + 's">';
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

  function eyes(x, y, col, delay, dur) {
    return '<g class="eyes egg" data-egg="eyes" style="animation-delay:' + delay + 's;animation-duration:' + dur + 's">' +
      '<rect x="' + (x - 22) + '" y="' + (y - 14) + '" width="44" height="28" fill="transparent"/>' +
      '<g filter="url(#fGlowS)">' +
      '<ellipse cx="' + (x - 7) + '" cy="' + y + '" rx="4.6" ry="2.5" fill="' + col + '"/>' +
      '<ellipse cx="' + (x + 7) + '" cy="' + y + '" rx="4.6" ry="2.5" fill="' + col + '"/>' +
      '</g>' +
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
      s += '<text x="' + n((R() - 0.5) * 6) + '" y="' + (-142 + i * 25) + '" font-size="21" text-anchor="middle" fill="#C9A35A" filter="url(#fGlowS)" ' +
        'style="font-family:' + RUNE_FONT.replace(/'/g, '&#39;') + ';animation-delay:' + n(-R() * 5) + 's">' + pick(R, RUNES) + '</text>';
    }
    return s + '</g>';
  }

  function defs() {
    return '<defs>' +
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

  function buildForest() {
    var R = seeded(20261126);
    var i, x, w, s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + defs();

    // небо и свечение
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#fSky)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fGlow)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fHaze)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#fHaze2)"/>';

    // звёзды и луна
    s += '<g class="layer" data-depth="0.02">';
    for (i = 0; i < 34; i++) {
      s += '<circle class="star" cx="' + n(R() * W) + '" cy="' + n(R() * 280) + '" r="' + n(0.6 + R() * 1.2) + '" fill="#efe6cf" style="animation-delay:' + n(-R() * 4) + 's;animation-duration:' + n(3 + R() * 4) + 's"/>';
    }
    s += '<g class="egg" data-egg="moon" transform="translate(1405 128)">' +
      '<circle r="70" fill="transparent"/>' +
      '<circle r="58" fill="none" stroke="#C9A35A" stroke-opacity=".18" stroke-width="1"/>' +
      '<circle r="66" fill="none" stroke="#C9A35A" stroke-opacity=".1" stroke-width="1" stroke-dasharray="2 6"/>' +
      '<g filter="url(#fGlowL)"><circle r="36" fill="#e9e2cf" mask="url(#fMoonMask)"/></g>' +
      '</g>';
    s += '</g>';

    // лучи света сквозь кроны
    s += '<g class="rays" style="mix-blend-mode:screen">';
    for (i = 0; i < 7; i++) {
      var tx = 1080 + i * 70 + R() * 40, tw = 30 + R() * 60, bx = tx - 520 - R() * 380, bw = tw * (3 + R() * 2);
      s += '<polygon points="' + n(tx) + ',-20 ' + n(tx + tw) + ',-20 ' + n(bx + bw) + ',' + H + ' ' + n(bx) + ',' + H + '" fill="url(#fRay)" opacity="' + n(0.45 + R() * 0.5) + '"/>';
    }
    s += '</g>';

    // дальние деревья в дымке
    s += '<g class="layer" data-depth="0.06"><g filter="url(#fBlur)" opacity=".8">';
    for (i = 0; i < 26; i++) {
      x = i * 64 + R() * 40 - 20; w = 10 + R() * 14;
      s += trunk(x, 800 + R() * 40, -20, w, (R() - 0.5) * 22, '#1f332a');
    }
    s += canopy(30, -30, 110, 40, 95, '#18281f', R, moonGap(150));
    s += '</g></g>';

    // туман и существа в глубине
    s += '<g class="fog">';
    for (i = 0; i < 6; i++) {
      s += '<ellipse cx="' + n(R() * W) + '" cy="' + n(560 + R() * 200) + '" rx="' + n(300 + R() * 260) + '" ry="' + n(60 + R() * 60) + '" fill="url(#' + (i % 2 ? 'fFogV' : 'fFogG') + ')"/>';
    }
    s += '</g>';
    s += silhouette(250, 805, 1, -8) + silhouette(1330, 790, 0.82, -31);

    // средние деревья, глаза и рунный камень
    s += '<g class="layer" data-depth="0.13">';
    var midCol = '#122019';
    for (i = 0; i < 11; i++) {
      x = 70 + i * 148 + R() * 60; w = 26 + R() * 22;
      var base = 865 + R() * 25;
      s += trunk(x, base, -20, w, (R() - 0.5) * 30, midCol) + roots(x, base, w, midCol, R);
      for (var b = 0; b < 3; b++) {
        var side = R() < 0.5 ? -1 : 1;
        s += branch(x + side * w * 0.2, 160 + R() * 360, 70 + R() * 130, side > 0 ? -40 + R() * 30 : -140 - R() * 30, 3 + R() * 4, midCol, R);
      }
    }
    s += canopy(70, -30, 110, 28, 70, '#0f1a15', R, moonGap(160));
    s += eyes(150, 590, '#C9A35A', -2, 19) + eyes(330, 700, '#8A1F3D', -9, 23) + eyes(1260, 610, '#C9A35A', -14, 21) +
      eyes(1490, 540, '#b5d6c2', -5, 27) + eyes(720, 660, '#8A1F3D', -17, 31) + eyes(1000, 720, '#C9A35A', -24, 29);
    s += runeStone(1440, 880, R);
    s += '</g>';

    s += '<g class="fog slow">';
    for (i = 0; i < 5; i++) {
      s += '<ellipse cx="' + n(R() * W) + '" cy="' + n(820 + R() * 120) + '" rx="' + n(360 + R() * 300) + '" ry="' + n(50 + R() * 50) + '" fill="url(#' + (i % 2 ? 'fFogG' : 'fFogV') + ')"/>';
    }
    s += '</g>';

    // земля: мох, папоротники, грибы, цветы, кристаллы
    s += '<g class="layer" data-depth="0.2">';
    s += '<path d="M0 868C200 838 380 888 600 866C820 846 1000 890 1200 864C1380 846 1500 874 1600 856L1600 1000L0 1000Z" fill="#0c1611"/>';
    s += '<path d="M0 868C200 838 380 888 600 866C820 846 1000 890 1200 864C1380 846 1500 874 1600 856" fill="none" stroke="#2d4a3a" stroke-width="3" opacity=".55"/>';
    for (i = 0; i < 26; i++) s += fern(R() * W, 880 + R() * 70, 40 + R() * 55, pick(R, ['#1F352D', '#2a4538', '#365244']), R);
    var shroomCols = ['#9fe0bd', '#b892ea', '#e2c47e'];
    [[120, 905], [420, 935], [610, 900], [905, 940], [1180, 915], [1350, 950], [1530, 920]].forEach(function (p, k) {
      s += shroomCluster(p[0], p[1], 14 + R() * 8, shroomCols[k % 3], R);
    });
    for (i = 0; i < 22; i++) s += flower(R() * W, 900 + R() * 80, 6 + R() * 5, R);
    s += crystals(1520, 905, 54, R) + crystals(70, 945, 44, R) + crystals(1330, 960, 30, R);
    s += '</g>';

    // ближние огромные деревья, ветви и лианы по краям
    s += '<g class="layer" data-depth="0.32">';
    var near = '#070c0a';
    s += trunk(40, 1000, -30, 175, 26, near) + roots(40, 1000, 175, near, R);
    s += trunk(1565, 1000, -30, 160, -24, near) + roots(1565, 1000, 160, near, R);
    s += '<g class="sway" style="transform-origin:110px 200px">' +
      branch(100, 200, 420, -12, 15, near, R) + branch(90, 420, 300, 8, 10, near, R);
    for (i = 0; i < 7; i++) {
      x = 160 + i * 52 + R() * 20;
      var vy = 175 + (x - 100) * -0.2;
      s += '<path d="M' + n(x) + ' ' + n(vy) + ' q' + n((R() - 0.5) * 30) + ' ' + n(60 + R() * 60) + ' ' + n((R() - 0.5) * 12) + ' ' + n(100 + R() * 130) + '" stroke="#1F352D" stroke-width="' + n(1.5 + R() * 2) + '" fill="none" opacity=".75"/>';
    }
    s += '</g>';
    s += '<g class="sway r" style="transform-origin:1500px 240px">' +
      branch(1505, 240, 380, -168, 14, near, R) + branch(1520, 470, 260, 172, 9, near, R);
    for (i = 0; i < 6; i++) {
      x = 1440 - i * 50 - R() * 20;
      var vy2 = 230 + (1505 - x) * -0.2;
      s += '<path d="M' + n(x) + ' ' + n(vy2) + ' q' + n((R() - 0.5) * 30) + ' ' + n(60 + R() * 60) + ' ' + n((R() - 0.5) * 12) + ' ' + n(90 + R() * 120) + '" stroke="#1F352D" stroke-width="' + n(1.5 + R() * 2) + '" fill="none" opacity=".75"/>';
    }
    s += '</g>';
    s += canopy(60, -60, 25, 40, 90, '#060a08', R, moonGap(190)) + canopy(110, 15, 70, 9, 24, '#060a08', R, moonGap(175));
    for (i = 0; i < 12; i++) s += fern(R() < 0.5 ? R() * 260 : W - R() * 260, 985 + R() * 20, 70 + R() * 50, '#0d1a13', R);
    s += '</g>';

    s += '<rect width="' + W + '" height="' + H + '" fill="url(#fVignette)" pointer-events="none"/>';
    return s + '</svg>';
  }

  // Магический круг за аватаркой
  function circleSVG() {
    var i, a, s = '<svg viewBox="-135 -135 270 270" aria-hidden="true">';
    s += '<g class="fc-outer">' +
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
    s += '</g><g class="fc-mid">';
    function tri(rot) {
      var p = [];
      for (var k = 0; k < 3; k++) { var t = (rot + k * 120 - 90) * Math.PI / 180; p.push(n(Math.cos(t) * 100) + ',' + n(Math.sin(t) * 100)); }
      return '<polygon points="' + p.join(' ') + '" fill="none" stroke="#9b77cc" stroke-opacity=".5" stroke-width="1"/>';
    }
    s += tri(0) + tri(180) + '<circle r="100" fill="none" stroke="#8A1F3D" stroke-opacity=".45" stroke-width="1" stroke-dasharray="6 4 1 4"/>';
    s += '</g><g class="fc-inner">' + '<circle r="84" fill="none" stroke="#8FA39A" stroke-opacity=".35" stroke-width="1" stroke-dasharray="1 6"/>';
    for (i = 0; i < 4; i++) {
      a = i * 90;
      // полумесяцы по сторонам света
      s += '<g transform="rotate(' + a + ') translate(0 -92)"><path d="M-5-5A7 7 0 1 0 5-5A5.5 5.5 0 1 1-5-5Z" fill="#D8D2C5" fill-opacity=".7"/></g>';
      // звёздочки между ними
      s += '<g transform="rotate(' + (a + 45) + ') translate(0 -92)"><path d="M0-5L1.2-1.2L5 0L1.2 1.2L0 5L-1.2 1.2L-5 0L-1.2-1.2Z" fill="#C9A35A" fill-opacity=".8"/></g>';
    }
    return s + '</g></svg>';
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
    return {
      x: Math.random() * w, y: initial ? Math.random() * h : -20,
      vy: 0.35 + Math.random() * 0.55, ph: Math.random() * 6.28, amp: 0.4 + Math.random() * 0.9,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03, size: 5 + Math.random() * 5,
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
  function spawnRaven() {
    if (!st || st.raven) return;
    st.raven = { x: st.w + 60, y: st.h * (0.1 + Math.random() * 0.2), vx: -(3 + Math.random() * 1.5), vy: 0.25, ph: 0, s: 16 + Math.random() * 8 };
  }

  function drawLeaf(g, L) {
    g.save();
    g.translate(L.x, L.y); g.rotate(L.rot);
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
    var d = Math.min(window.devicePixelRatio || 1, 2);
    st.w = window.innerWidth; st.h = window.innerHeight;
    st.c.width = Math.round(st.w * d); st.c.height = Math.round(st.h * d);
    st.g.setTransform(d, 0, 0, d, 0, 0);
    var want = Math.max(18, Math.min(60, Math.round(st.w / 28)));
    while (st.flies.length < want) st.flies.push(makeFirefly(st.w, st.h));
    st.flies.length = want;
  }

  function parallax() {
    var sy = window.scrollY || 0;
    st.mx += (st.tx - st.mx) * 0.05;
    st.my += (st.ty - st.my) * 0.05;
    st.layers.forEach(function (L) {
      var d = L.depth;
      var sc = 1 + Math.min(sy, 1600) * d * 0.0005;
      L.el.style.transform = 'translate(' + n(-st.mx * d * 70) + 'px,' + n(-sy * d * 0.8 - st.my * d * 35) + 'px) scale(' + sc.toFixed(4) + ')';
    });
  }

  function frame(t) {
    if (!st) return;
    var k = Math.min(3, (t - (st.last || t)) / 16.67 || 1);
    st.last = t;
    var g = st.g, w = st.w, h = st.h, i;
    parallax();
    g.clearRect(0, 0, w, h);

    // листья
    for (i = 0; i < st.leaves.length; i++) {
      var L = st.leaves[i];
      L.ph += 0.02 * k; L.y += L.vy * k; L.x += (Math.sin(L.ph) * L.amp + 0.15) * k; L.rot += (L.vr + Math.cos(L.ph) * 0.012) * k;
      if (L.y > h + 20 || L.x > w + 30) st.leaves[i] = L = makeLeaf(w, h, false);
      g.globalAlpha = 0.8; drawLeaf(g, L);
    }

    // светлячки
    var boost = st.boostUntil > t;
    g.globalCompositeOperation = 'lighter';
    var list = boost ? st.flies.concat(st.extra) : st.flies;
    for (i = 0; i < list.length; i++) {
      var F = list[i];
      F.ph += 0.016 * F.sp * k;
      F.vx += (Math.random() - 0.5) * 0.04 * k; F.vy += (Math.random() - 0.5) * 0.04 * k;
      F.vx *= 0.985; F.vy *= 0.985;
      F.x += F.vx * k; F.y += F.vy * k;
      if (F.x < -20) F.x = w + 20; if (F.x > w + 20) F.x = -20;
      if (F.y < h * 0.15) F.vy += 0.02; if (F.y > h + 10) F.y = h * 0.3;
      var a = Math.pow(Math.max(0, Math.sin(F.ph)), 2) * (boost ? 1 : 0.85);
      if (a < 0.02) continue;
      g.globalAlpha = a;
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

    // ворон
    if (t > st.nextRaven) { spawnRaven(); st.nextRaven = t + 40000 + Math.random() * 40000; }
    if (st.raven) {
      var B = st.raven;
      B.ph += 0.22 * k; B.x += B.vx * k; B.y += (B.vy + Math.sin(B.ph * 0.5) * 0.3) * k;
      g.globalAlpha = 0.95; drawRaven(g, B);
      if (B.x < -80) st.raven = null;
    }
    g.globalAlpha = 1;
    st.raf = window.requestAnimationFrame(frame);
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
        spr: [glowSprite('236,208,130'), glowSprite('170,232,180'), glowSprite('196,160,245')],
        flies: [], extra: [], leaves: [], moths: [], raven: null,
        mx: 0, my: 0, tx: 0, ty: 0, typed: '', boostUntil: 0,
        nextMoth: performance.now() + 4000, nextRaven: performance.now() + 25000
      };
      resize();
      for (var i = 0; i < 14; i++) st.leaves.push(makeLeaf(st.w, st.h, true));

      st.onResize = function () { resize(); };
      st.onScroll = function () { if (st.reduce) parallax(); };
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
    },

    // Вызывается после каждой отрисовки страницы участника
    decorate: function (app) {
      var hero = app.querySelector('.hero');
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
      clearTimeout(st.flareT);
      window.removeEventListener('resize', st.onResize);
      window.removeEventListener('scroll', st.onScroll);
      window.removeEventListener('pointermove', onMouse);
      document.removeEventListener('click', onEmblem);
      document.removeEventListener('keydown', onKey);
      st.stage.classList.remove('scene-forest');
      if (st.root.parentNode) st.root.parentNode.removeChild(st.root);
      st = null;
    }
  };
})();
