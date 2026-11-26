/* ============================================================
   СЦЕНА «ИНДУСТРИАЛЬНЫЙ АД» — страница TheKuCJloTa (Кислота).
   Включается у участника полем scene: 'ultrakill' в data.js.
   Вдохновлено настроением ULTRAKILL, но всё нарисовано своё: ни картинок,
   ни логотипов, ни звуков из игры здесь нет.

   Слои (сверху вниз): багровое небо с чёрным солнцем → парящие обломки и далёкие шпили →
   колоссальная машина «ГОРНИЛО-IX» → руины: колонны, арки, цепи с клетками →
   море лавы → передний план: камни и арматура → виньетка. Поверх — canvas с угольками и пеплом.
   ============================================================ */

var SCENES = window.SCENES || {};
window.SCENES = SCENES;

(function () {
  var W = 1600, H = 1000;
  var MACHINE = 'ГОРНИЛО-IX';
  var FONTS = 'https://fonts.googleapis.com/css2?family=Russo+One&family=Press+Start+2P&family=Exo+2:ital,wght@0,400;0,600;0,800;1,400&display=swap';

  function seeded(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function n(v) { return Math.round(v * 10) / 10; }

  // Каждый кусок — отдельный <svg>, слои глубины (div.layer) двигает видеокарта
  function svg(cls, extra) {
    return '<svg class="uk' + (cls ? ' ' + cls : '') + '"' + (extra || '') +
      ' xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
  }
  function layer(depth, parts) {
    return '<div class="layer" data-depth="' + depth + '" style="--d:' + depth + '">' +
      parts.map(function (p) { return svg(p[0], p[2]) + p[1] + '</svg>'; }).join('') + '</div>';
  }

  function defs() {
    return '<defs>' +
      '<linearGradient id="ukSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050203"/><stop offset=".42" stop-color="#2a0507"/><stop offset=".66" stop-color="#7a0d0f"/><stop offset=".8" stop-color="#c3320f"/><stop offset="1" stop-color="#ff7a1a"/></linearGradient>' +
      '<radialGradient id="ukSun"><stop offset="0" stop-color="#ffb36b" stop-opacity=".95"/><stop offset=".45" stop-color="#e0441b" stop-opacity=".55"/><stop offset="1" stop-color="#7a0d0f" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ukSmoke"><stop offset="0" stop-color="#140405" stop-opacity=".85"/><stop offset=".6" stop-color="#2a0708" stop-opacity=".45"/><stop offset="1" stop-color="#2a0708" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ukHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a1f" stop-opacity="0"/><stop offset=".6" stop-color="#ff6a1f" stop-opacity=".35"/><stop offset="1" stop-color="#ffb04a" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="ukMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3f41"/><stop offset=".5" stop-color="#2b2426"/><stop offset="1" stop-color="#151012"/></linearGradient>' +
      '<linearGradient id="ukSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7d7a"/><stop offset=".35" stop-color="#4b4244"/><stop offset="1" stop-color="#1a1416"/></linearGradient>' +
      '<linearGradient id="ukUnder" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a1f" stop-opacity=".6"/><stop offset=".45" stop-color="#ff4a1a" stop-opacity=".18"/><stop offset="1" stop-color="#ff4a1a" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="ukCore"><stop offset="0" stop-color="#ff3b3b" stop-opacity=".9"/><stop offset=".4" stop-color="#ff1f2d" stop-opacity=".35"/><stop offset="1" stop-color="#ff1f2d" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ukEmber"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset=".5" stop-color="#ff6a1f" stop-opacity=".35"/><stop offset="1" stop-color="#ff6a1f" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ukLava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb04a"/><stop offset=".12" stop-color="#ff6a1f"/><stop offset=".45" stop-color="#c2260e"/><stop offset="1" stop-color="#3d0505"/></linearGradient>' +
      '<linearGradient id="ukRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5a1f" stop-opacity="0"/><stop offset="1" stop-color="#ff5a1f" stop-opacity=".55"/></linearGradient>' +
      '<radialGradient id="ukVignette" cx=".5" cy=".45" r=".8"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient>' +
      '<pattern id="ukHazard" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="24" fill="#ffd400"/><rect x="12" width="12" height="24" fill="#111"/></pattern>' +
      '<clipPath id="ukDrillClip"><path d="M-290-322L-290-178L-525-250Z"/></clipPath>' +
      '<filter id="ukGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>';
  }

  /* ---------- детали ---------- */

  function gearPath(r, teeth, depth) {
    var p = [], step = Math.PI * 2 / teeth;
    for (var i = 0; i < teeth; i++) {
      var a = i * step, w = step * 0.18;
      [[a, r], [a + w, r + depth], [a + step * 0.5 - w, r + depth], [a + step * 0.5, r]].forEach(function (q) {
        p.push(n(Math.cos(q[0]) * q[1]) + ',' + n(Math.sin(q[0]) * q[1]));
      });
    }
    return p.join(' ');
  }
  function gear(x, y, r, teeth, cls) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="' + cls + '">' +
      '<polygon points="' + gearPath(r, teeth, r * 0.2) + '" fill="#3d3436" stroke="#0a0708" stroke-width="3"/>' +
      '<circle r="' + n(r * 0.62) + '" fill="#2b2426" stroke="#0a0708" stroke-width="2"/>' +
      '<circle r="' + n(r * 0.22) + '" fill="#5a4a48"/>' +
      [0, 1, 2, 3, 4, 5].map(function (k) { var a = k * Math.PI / 3; return '<circle cx="' + n(Math.cos(a) * r * 0.42) + '" cy="' + n(Math.sin(a) * r * 0.42) + '" r="' + n(r * 0.07) + '" fill="#120d0e"/>'; }).join('') +
      '</g></g>';
  }
  // Заклёпки вдоль ломаной
  function rivets(pts, gap) {
    var s = '';
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.floor(len / gap));
      for (var j = 0; j < k; j++) {
        var t = (j + 0.5) / k, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        s += '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="2.6" fill="#6a5a58"/><circle cx="' + n(x - 0.8) + '" cy="' + n(y - 0.8) + '" r="0.9" fill="#a89a96"/>';
      }
    }
    return s;
  }
  function core(x, y, r, id) {
    return '<g class="m-core egg" data-egg="core" data-core="' + id + '" style="animation-delay:' + n(-id * 0.7) + 's">' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 3) + '" fill="url(#ukCore)"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#d0101e" stroke="#2a0507" stroke-width="3"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + n(r * 0.55) + '" fill="#ff3b3b"/>' +
      '<circle cx="' + n(x - r * 0.25) + '" cy="' + n(y - r * 0.25) + '" r="' + n(r * 0.22) + '" fill="#ffd0c0"/>' +
      '</g>';
  }

  // Колоссальная машина «ГОРНИЛО-IX»: гусеницы, корпус, бур, орудия, трубы, шестерни, уязвимые ядра
  function machine() {
    var M2 = '#3d3436', M3 = '#1a1517', EDGE = '#5a4a48', RUST = '#6b2d16';
    var treads = '', body = '';
    // гусеницы (стоят на месте, корпус над ними «дышит»)
    [-265, 45].forEach(function (x0) {
      treads += '<rect x="' + x0 + '" y="-95" width="220" height="95" rx="40" fill="' + M3 + '" stroke="#0a0708" stroke-width="3"/>';
      for (var i = 0; i < 11; i++) {
        treads += '<rect x="' + (x0 + 10 + i * 19) + '" y="-100" width="11" height="9" fill="#2a2224"/>' +
          '<rect x="' + (x0 + 10 + i * 19) + '" y="-8" width="11" height="9" fill="#2a2224"/>';
      }
      for (var k = 0; k < 4; k++) {
        var cx = x0 + 35 + k * 50;
        treads += '<circle cx="' + cx + '" cy="-47" r="24" fill="' + M2 + '" stroke="#0a0708" stroke-width="3"/><circle cx="' + cx + '" cy="-47" r="8" fill="' + EDGE + '"/>';
      }
    });
    treads += '<rect x="-270" y="-60" width="540" height="60" fill="url(#ukUnder)"/>';

    // нижний корпус и полоса «осторожно»
    body += '<path d="M-232-88L232-88L196-176L-196-176Z" fill="url(#ukMetal)" stroke="#0a0708" stroke-width="3"/>';
    body += '<rect x="-196" y="-176" width="392" height="16" fill="url(#ukHazard)" opacity=".85"/>';
    // главный корпус
    var hull = [[-205, -176], [205, -176], [246, -266], [186, -406], [-186, -406], [-246, -266], [-205, -176]];
    body += '<path d="M' + hull.map(function (p) { return p.join(' '); }).join('L') + 'Z" fill="url(#ukMetal)" stroke="#0a0708" stroke-width="4"/>';
    body += '<path d="M-160-196L160-196L192-266L146-382L-146-382L-192-266Z" fill="none" stroke="#120d0e" stroke-width="3"/>';
    body += '<path d="M0-196V-382M-192-266H192M-110-196L-96-382M110-196L96-382" stroke="#120d0e" stroke-width="2"/>';
    body += '<path d="M-150-300q4 40-4 80l8 0q-2-40 6-80zM120-340q3 50-3 110l7 0q-1-60 5-110zM30-250q2 30-2 55l6 0q0-30 3-55z" fill="' + RUST + '" opacity=".55"/>';
    body += rivets(hull, 30);
    // шипы по верху
    for (var i = 0; i < 9; i++) {
      var sx = -160 + i * 40;
      body += '<path d="M' + (sx - 9) + ' -406L' + sx + ' -430L' + (sx + 9) + ' -406Z" fill="#2b2426" stroke="#0a0708" stroke-width="2"/>';
    }
    // табличка с именем
    body += '<rect x="-74" y="-238" width="148" height="26" fill="#120d0e" stroke="#ffd400" stroke-width="1.5"/>' +
      '<text x="0" y="-219" text-anchor="middle" font-size="15" letter-spacing="2" fill="#ffd400" style="font-family:\'Russo One\',Impact,sans-serif">' + MACHINE + '</text>';
    // голова-сенсор со сканирующим глазом
    body += '<path d="M-92-406L92-406L72-472L-72-472Z" fill="' + M2 + '" stroke="#0a0708" stroke-width="3"/>' +
      '<rect x="-60" y="-448" width="120" height="16" fill="#0a0506" stroke="#2a0507" stroke-width="2"/>' +
      '<g class="m-eye"><rect x="-58" y="-446" width="24" height="12" fill="#ff1f2d"/><rect x="-62" y="-452" width="32" height="24" fill="url(#ukCore)"/></g>' +
      '<path d="M-50-472L-62-520M50-472L66-512M66-512h-14" stroke="#4b4244" stroke-width="4" fill="none"/>' +
      '<circle cx="-62" cy="-522" r="4" fill="#ff1f2d" class="m-blink"/>';
    // бур слева: крепление, конус, бегущие витки (иллюзия вращения)
    body += '<rect x="-300" y="-292" width="100" height="84" fill="' + M2 + '" stroke="#0a0708" stroke-width="3"/>' +
      '<rect x="-300" y="-292" width="100" height="10" fill="url(#ukHazard)" opacity=".7"/>' +
      '<path d="M-290-322L-290-178L-525-250Z" fill="url(#ukSteel)" stroke="#0a0708" stroke-width="3"/>' +
      '<g clip-path="url(#ukDrillClip)"><g class="m-drill">';
    for (var g = 0; g < 14; g++) {
      var gx = -560 + g * 26;
      body += '<path d="M' + gx + ' -330L' + (gx + 46) + ' -170" stroke="#120d0e" stroke-width="7"/>';
    }
    body += '</g></g><circle cx="-525" cy="-250" r="6" fill="#ffb04a" filter="url(#ukGlow)" class="m-tip"/>';
    // два орудия на плечах
    [[-150, -395, -14, 260], [125, -405, -30, 300]].forEach(function (c, k) {
      body += '<g transform="translate(' + c[0] + ' ' + c[1] + ')"><g class="m-gun m-gun-' + k + '" style="--rot:' + c[2] + 'deg">' +
        '<rect x="' + (-c[3]) + '" y="-13" width="' + c[3] + '" height="26" fill="url(#ukSteel)" stroke="#0a0708" stroke-width="3"/>' +
        '<rect x="' + (-c[3] * 0.25) + '" y="-17" width="14" height="34" fill="' + M3 + '"/>' +
        '<rect x="' + (-c[3] * 0.6) + '" y="-17" width="14" height="34" fill="' + M3 + '"/>' +
        '<rect x="' + (-c[3] - 28) + '" y="-19" width="30" height="38" fill="' + M3 + '" stroke="#0a0708" stroke-width="3"/>' +
        '<circle class="m-muzzle" cx="' + (-c[3] - 34) + '" cy="0" r="26" fill="url(#ukEmber)"/>' +
        '<circle r="34" fill="' + M2 + '" stroke="#0a0708" stroke-width="3"/><circle r="12" fill="' + EDGE + '"/>' +
        '</g></g>';
    });
    // трубы с паром
    [[150, -560, 22], [182, -612, 26], [216, -540, 20]].forEach(function (p, k) {
      body += '<rect x="' + p[0] + '" y="' + p[1] + '" width="' + p[2] + '" height="' + (-406 - p[1] + 8) + '" fill="' + M3 + '" stroke="#0a0708" stroke-width="2"/>' +
        '<rect x="' + (p[0] - 4) + '" y="' + (p[1] - 8) + '" width="' + (p[2] + 8) + '" height="12" fill="' + M2 + '" stroke="#0a0708" stroke-width="2"/>';
      for (var q = 0; q < 3; q++) {
        body += '<ellipse class="m-steam" cx="' + (p[0] + p[2] / 2) + '" cy="' + (p[1] - 20) + '" rx="' + (p[2] * 0.9) + '" ry="' + (p[2] * 0.7) + '" fill="#d8c8c0" style="animation-delay:' + n(-(k * 0.8 + q * 1.1)) + 's"/>';
      }
    });
    // шестерни
    body += gear(238, -300, 62, 14, 'm-gear') + gear(200, -212, 34, 10, 'm-gear2');
    // уязвимые ядра
    body += core(0, -300, 24, 0) + core(-205, -236, 14, 1) + core(58, -438, 9, 2);
    // подсветка лавой снизу
    body += '<path d="M-246-266L-205-176L205-176L246-266L232-88L-232-88Z" fill="url(#ukUnder)"/>';
    return { treads: treads, body: body };
  }

  function column(x, base, h, w, R) {
    var top = base - h, s = '';
    s += '<rect x="' + n(x - w / 2 - 8) + '" y="' + n(base - 18) + '" width="' + n(w + 16) + '" height="18" fill="#1e0c0c"/>';
    s += '<rect x="' + n(x - w / 2) + '" y="' + n(top) + '" width="' + w + '" height="' + n(h) + '" fill="#2a1212"/>';
    for (var f = 1; f < 4; f++) s += '<line x1="' + n(x - w / 2 + f * w / 4) + '" y1="' + n(top + 10) + '" x2="' + n(x - w / 2 + f * w / 4) + '" y2="' + n(base - 20) + '" stroke="#1a0909" stroke-width="2"/>';
    s += '<rect x="' + n(x + w / 2 - 6) + '" y="' + n(top) + '" width="6" height="' + n(h) + '" fill="url(#ukRim)"/>';
    // обломанная верхушка
    var jag = 'M' + n(x - w / 2) + ' ' + n(top);
    for (var j = 0; j <= 5; j++) jag += 'L' + n(x - w / 2 + j * w / 5) + ' ' + n(top - (j % 2 ? 6 + R() * 22 : R() * 8));
    s += '<path d="' + jag + 'L' + n(x + w / 2) + ' ' + n(top + 2) + 'Z" fill="#2a1212"/>';
    return s;
  }
  function arch(x1, x2, base, h, w) {
    var top = base - h, mid = (x1 + x2) / 2, r = (x2 - x1) / 2;
    return '<rect x="' + (x1 - w / 2) + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="#241010"/>' +
      '<rect x="' + (x2 - w / 2) + '" y="' + (top + 60) + '" width="' + w + '" height="' + (h - 60) + '" fill="#241010"/>' +
      '<path d="M' + (x1 - w / 2) + ' ' + top + 'A' + (r + w / 2) + ' ' + (r + w / 2) + ' 0 0 1 ' + (mid + 30) + ' ' + (top - r * 0.95) +
      'L' + (mid + 46) + ' ' + (top - r * 0.7) + 'L' + (mid + 20) + ' ' + (top - r * 0.62) + 'A' + (r - w / 2) + ' ' + (r - w / 2) + ' 0 0 0 ' + (x1 + w / 2) + ' ' + top + 'Z" fill="#241010"/>' +
      '<rect x="' + (x1 + w / 2 - 5) + '" y="' + top + '" width="5" height="' + h + '" fill="url(#ukRim)"/>';
  }
  function chain(x, y0, links, cage, delay) {
    var s = '<g class="u-sway" style="transform-origin:' + x + 'px ' + y0 + 'px;animation-delay:' + delay + 's">';
    for (var i = 0; i < links; i++) {
      var y = y0 + i * 13;
      s += i % 2 ? '<rect x="' + (x - 1.5) + '" y="' + (y - 6) + '" width="3" height="12" rx="1.5" fill="#3a2a28"/>' :
        '<ellipse cx="' + x + '" cy="' + y + '" rx="4.5" ry="7" fill="none" stroke="#3a2a28" stroke-width="2.4"/>';
    }
    var ye = y0 + links * 13;
    if (cage) {
      s += '<path d="M' + (x - 22) + ' ' + (ye + 18) + 'Q' + x + ' ' + (ye - 8) + ' ' + (x + 22) + ' ' + (ye + 18) + '" fill="none" stroke="#2a1e1c" stroke-width="4"/>';
      for (var b = -2; b <= 2; b++) s += '<line x1="' + (x + b * 11) + '" y1="' + (ye + 16) + '" x2="' + (x + b * 11) + '" y2="' + (ye + 78) + '" stroke="#2a1e1c" stroke-width="3"/>';
      s += '<rect x="' + (x - 26) + '" y="' + (ye + 76) + '" width="52" height="7" fill="#2a1e1c"/>' +
        '<circle cx="' + (x + 4) + '" cy="' + (ye + 52) + '" r="3" fill="#ff1f2d" class="m-blink"/>';
    } else {
      s += '<path d="M' + x + ' ' + ye + 'v12q0 14 -12 14q-10 0 -10 -10" fill="none" stroke="#3a2a28" stroke-width="4" stroke-linecap="round"/>';
    }
    return s + '</g>';
  }

  /* ---------- сборка сцены ---------- */

  function buildScene() {
    var R = seeded(31337), i, x, s = '';

    // небо, чёрное солнце, дым, трещины
    var sky = defs() + '<rect width="' + W + '" height="' + H + '" fill="url(#ukSky)"/>';
    sky += '<circle cx="430" cy="300" r="230" fill="url(#ukSun)"/><circle cx="430" cy="300" r="96" fill="#0c0304"/>' +
      '<circle cx="430" cy="300" r="98" fill="none" stroke="#ff6a2a" stroke-width="3" opacity=".85" filter="url(#ukGlow)"/>';
    for (i = 0; i < 26; i++) {
      sky += '<ellipse cx="' + n(R() * W) + '" cy="' + n(40 + R() * 420) + '" rx="' + n(140 + R() * 260) + '" ry="' + n(30 + R() * 60) + '" fill="url(#ukSmoke)" opacity="' + n(0.5 + R() * 0.5) + '"/>';
    }
    for (i = 0; i < 5; i++) {
      x = 100 + R() * 1400;
      var cr = 'M' + n(x) + ' 0';
      for (var c = 1; c < 6; c++) cr += 'L' + n(x + (R() - 0.5) * 90) + ' ' + n(c * (40 + R() * 30));
      sky += '<path d="' + cr + '" stroke="#ffb066" stroke-width="1.6" fill="none" opacity=".18"/>';
    }
    sky += '<rect y="560" width="' + W + '" height="260" fill="url(#ukHaze)"/>';
    s += svg('') + sky + '</svg>';

    // далёкие шпили и парящие обломки
    var far = '';
    for (i = 0; i < 18; i++) {
      x = i * 92 + R() * 50; var sh = 120 + R() * 220, sw = 18 + R() * 30, by = 760;
      far += '<path d="M' + n(x - sw) + ' ' + by + 'L' + n(x - sw * 0.6) + ' ' + n(by - sh * 0.6) + 'L' + n(x) + ' ' + n(by - sh) + 'L' + n(x + sw * 0.6) + ' ' + n(by - sh * 0.55) + 'L' + n(x + sw) + ' ' + by + 'Z" fill="#2c0c0c" opacity=".9"/>';
      if (R() < 0.6) far += '<rect x="' + n(x - 2) + '" y="' + n(by - sh * 0.45) + '" width="4" height="6" fill="#ff7a2a" opacity=".8"/>';
    }
    var debris = '';
    for (i = 0; i < 16; i++) {
      var dx = R() * W, dy = 90 + R() * 380, dsz = 8 + R() * 30;
      debris += '<g class="u-float" style="animation-delay:' + n(-R() * 8) + 's;animation-duration:' + n(6 + R() * 6) + 's">' +
        '<path d="M' + n(dx) + ' ' + n(dy) + 'l' + n(dsz) + ' ' + n(dsz * 0.3) + 'l' + n(-dsz * 0.3) + ' ' + n(dsz * 0.8) + 'l' + n(-dsz * 0.9) + ' ' + n(-dsz * 0.2) + 'z" fill="#1b0909" transform="rotate(' + n(R() * 360) + ' ' + n(dx) + ' ' + n(dy) + ')"/></g>';
    }
    s += layer(0.03, [['', far], ['', debris]]);

    // машина: гусеницы отдельно, корпус «дышит» отдельным слоем
    var mch = machine();
    s += layer(0.07, [
      ['', '<g class="m-pos" transform="translate(1265 776) scale(.92)">' + mch.treads + '</g>'],
      ['m-breath', '<g class="m-pos" transform="translate(1265 776) scale(.92)">' + mch.body + '</g>']
    ]);

    // руины: колонны, арки, террасы, цепи
    var ruins = '';
    ruins += arch(250, 520, 820, 330, 46);
    [[90, 830, 380, 54], [640, 840, 250, 44], [760, 845, 170, 40], [1420, 835, 360, 52], [1540, 840, 270, 46]].forEach(function (c) {
      ruins += column(c[0], c[1], c[2], c[3], R);
    });
    ruins += '<path d="M0 840L180 812L420 826L700 806L980 828L1240 810L1600 830L1600 880L0 880Z" fill="#1e0b0b"/>' +
      '<path d="M0 840L180 812L420 826L700 806L980 828L1240 810L1600 830" fill="none" stroke="#ff5a1f" stroke-width="2" opacity=".45"/>';
    var chains = chain(200, -10, 26, true, -1) + chain(560, -10, 17, false, -3) + chain(1340, -10, 22, true, -2) + chain(1495, -10, 12, false, -4);
    s += layer(0.12, [['', ruins], ['', chains]]);

    // море лавы
    var lava = '<rect y="860" width="' + W + '" height="140" fill="url(#ukLava)"/>';
    var crustA = '', crustB = '', glints = '';
    for (i = 0; i < 22; i++) {
      var lx = R() * (W + 200) - 100, ly = 880 + R() * 110, lw = 60 + R() * 160;
      crustA += '<path d="M' + n(lx) + ' ' + n(ly) + 'q' + n(lw * 0.3) + ' -' + n(6 + R() * 8) + ' ' + n(lw) + ' 0q-' + n(lw * 0.5) + ' ' + n(8 + R() * 8) + ' -' + n(lw) + ' 0z" fill="#3d0505" opacity=".75"/>';
      var gx = R() * W, gy = 870 + R() * 120;
      glints += '<path d="M' + n(gx) + ' ' + n(gy) + 'h' + n(20 + R() * 60) + '" stroke="#ffd27a" stroke-width="2" opacity=".6"/>';
    }
    for (i = 0; i < 16; i++) {
      var bx = R() * (W + 200) - 100, by2 = 900 + R() * 90, bw = 40 + R() * 120;
      crustB += '<path d="M' + n(bx) + ' ' + n(by2) + 'q' + n(bw * 0.4) + ' -' + n(5 + R() * 6) + ' ' + n(bw) + ' 0q-' + n(bw * 0.4) + ' ' + n(7) + ' -' + n(bw) + ' 0z" fill="#250303" opacity=".8"/>';
    }
    var bubbles = '';
    for (i = 0; i < 12; i++) {
      bubbles += '<circle class="u-bubble" cx="' + n(R() * W) + '" cy="' + n(890 + R() * 90) + '" r="' + n(4 + R() * 7) + '" fill="#ffb04a" stroke="#ff5a1f" stroke-width="2" style="animation-delay:' + n(-R() * 5) + 's;animation-duration:' + n(3 + R() * 4) + 's"/>';
    }
    s += layer(0.18, [['', lava + glints], ['u-lava-a', crustA], ['u-lava-b', crustB], ['', bubbles]]);

    // передний план: камни, арматура, шипы
    var fg = '<path d="M0 1000L0 860L60 880L110 850L170 900L240 880L300 940L330 1000Z" fill="#0a0404"/>' +
      '<path d="M1600 1000L1600 850L1530 880L1490 845L1420 900L1350 885L1300 950L1270 1000Z" fill="#0a0404"/>';
    for (i = 0; i < 7; i++) {
      var rx = i < 4 ? 40 + i * 60 : 1350 + (i - 4) * 70, rh = 80 + R() * 120;
      fg += '<path d="M' + n(rx) + ' 960L' + n(rx + (R() - 0.5) * 30) + ' ' + n(960 - rh) + 'l' + n(18 + R() * 14) + ' ' + n(-10 - R() * 10) + '" stroke="#1a0c0a" stroke-width="5" fill="none" stroke-linecap="round"/>';
    }
    for (i = 0; i < 10; i++) {
      var sx = i < 5 ? 10 + i * 34 : 1430 + (i - 5) * 34;
      fg += '<path d="M' + n(sx) + ' 1000L' + n(sx + 12) + ' ' + n(900 - R() * 60) + 'L' + n(sx + 24) + ' 1000Z" fill="#080303"/>';
    }
    s += layer(0.3, [['', fg]]);

    s += svg('top') + '<rect class="u-rage" width="' + W + '" height="' + H + '" fill="#ff1f2d"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#ukVignette)"/></svg>';
    return s;
  }

  /* ---------- угольки и пепел (canvas) ---------- */

  var st = null;

  function glowSprite(rgb) {
    var c = document.createElement('canvas'); c.width = c.height = 32;
    var g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(0.3, 'rgba(' + rgb + ',.7)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return c;
  }
  function makeEmber(initial) {
    return {
      x: Math.random() * st.w, y: initial ? Math.random() * st.h : st.h + 10,
      vx: (Math.random() - 0.5) * 0.6, vy: -(0.5 + Math.random() * 1.6), ph: Math.random() * 6.28,
      sz: 2 + Math.random() * 4, spr: Math.random() < 0.7 ? 0 : 1, life: 0, max: 200 + Math.random() * 300
    };
  }
  function makeAsh(initial) {
    return { x: Math.random() * st.w, y: initial ? Math.random() * st.h : -10, vx: 0.3 + Math.random() * 0.6, vy: 0.3 + Math.random() * 0.7, ph: Math.random() * 6.28, sz: 1 + Math.random() * 2.2 };
  }

  function resize() {
    var d = st.lowQ ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    st.w = window.innerWidth; st.h = window.innerHeight;
    st.c.width = Math.round(st.w * d); st.c.height = Math.round(st.h * d);
    st.g.setTransform(d, 0, 0, d, 0, 0);
    var want = Math.max(30, Math.min(110, Math.round(st.w / 13)));
    if (st.lowQ) want = Math.ceil(want / 2);
    while (st.embers.length < want) st.embers.push(makeEmber(true));
    st.embers.length = want;
    var ash = Math.round(want * 0.5);
    while (st.ash.length < ash) st.ash.push(makeAsh(true));
    st.ash.length = ash;
    // на узком (вертикальном) экране видна только середина картинки — ставим машину ближе к центру
    var pos = st.w / st.h < 0.9 ? 'translate(980 776) scale(.78)' : 'translate(1265 776) scale(.92)';
    Array.prototype.forEach.call(st.root.querySelectorAll('.m-pos'), function (g) { g.setAttribute('transform', pos); });
  }

  function adapt(dt) {
    if (st.lowQ || st.forceFull || dt > 400) return;
    st.measured += dt;
    if (st.measured < 2000) return;
    st.avg = st.avg * 0.95 + dt * 0.05;
    if (st.measured > 6000 && st.avg > 26) {
      st.lowQ = true;
      st.root.classList.add('lite');
      st.stage.classList.add('ukill-lite');
      resize();
    }
  }

  function parallax() {
    st.mx += (st.tx - st.mx) * 0.06;
    st.my += (st.ty - st.my) * 0.06;
    var sy = window.scrollY || 0;
    st.layers.forEach(function (L) {
      var d = L.depth;
      var v = st.cssScroll ? 'translate(' + n(-st.mx * d * 90) + 'px,' + n(-st.my * d * 40) + 'px)' :
        'translate(' + n(-st.mx * d * 90) + 'px,' + n(-sy * d * 0.8 - st.my * d * 40) + 'px) scale(' + (1 + Math.min(sy, 1600) * d * 0.0005).toFixed(4) + ')';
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
    var k = Math.min(3, st.acc / 16.67 || 1), g = st.g, w = st.w, h = st.h, i;
    st.acc = 0; st.drawn = true;
    g.clearRect(0, 0, w, h);
    // пепел
    g.fillStyle = 'rgba(200,190,185,.55)';
    for (i = 0; i < st.ash.length; i++) {
      var A = st.ash[i];
      A.ph += 0.03 * k; A.x += (A.vx + Math.sin(A.ph) * 0.4) * k; A.y += A.vy * k;
      if (A.y > h + 10 || A.x > w + 10) st.ash[i] = A = makeAsh(false);
      g.fillRect(A.x, A.y, A.sz, A.sz);
    }
    // угольки поднимаются от лавы
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < st.embers.length; i++) {
      var E = st.embers[i];
      E.life += k; E.ph += 0.05 * k;
      E.x += (E.vx + Math.sin(E.ph) * 0.5) * k; E.y += E.vy * k;
      if (E.y < -20 || E.life > E.max) st.embers[i] = E = makeEmber(false);
      var a = Math.min(1, E.life / 30) * (1 - E.life / E.max);
      g.globalAlpha = Math.max(0, a);
      g.drawImage(st.spr[E.spr], E.x - E.sz * 2, E.y - E.sz * 2, E.sz * 4, E.sz * 4);
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    st.raf = requestAnimationFrame(frame);
  }

  function onMouse(e) {
    if (st.lowQ) return;
    st.tx = (e.clientX / st.w - 0.5) * 2;
    st.ty = (e.clientY / st.h - 0.5) * 2;
  }

  function loadFonts() {
    if (document.getElementById('ukill-fonts')) return;
    var l = document.createElement('link');
    l.id = 'ukill-fonts'; l.rel = 'stylesheet'; l.href = FONTS;
    document.head.appendChild(l);
  }

  SCENES.ultrakill = {
    mount: function (stage) {
      loadFonts();
      var root = document.createElement('div');
      root.className = 'ukill';
      root.setAttribute('aria-hidden', 'true');
      root.innerHTML = buildScene();
      var c = document.createElement('canvas');
      root.appendChild(c);
      stage.insertBefore(root, stage.firstChild);
      stage.classList.add('scene-ultrakill');
      var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      st = {
        stage: stage, root: root, c: c, g: c.getContext('2d'), reduce: reduce,
        layers: Array.prototype.map.call(root.querySelectorAll('.layer'), function (el) { return { el: el, depth: parseFloat(el.getAttribute('data-depth')) }; }),
        spr: [glowSprite('255,140,50'), glowSprite('255,210,120')],
        embers: [], ash: [], mx: 0, my: 0, tx: 0, ty: 0,
        avg: 16, measured: 0, lowQ: false, acc: 0, drawn: false, meter: null,
        cssScroll: !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()')),
        forceFull: /[?&]full\b/.test(location.search)
      };
      resize();
      st.onResize = function () { resize(); };
      window.addEventListener('resize', st.onResize);
      if (!reduce) {
        window.addEventListener('pointermove', onMouse);
        st.raf = requestAnimationFrame(frame);
      }
      requestAnimationFrame(function () { root.classList.add('on'); });
      if (/[?&]fps\b/.test(location.search)) {
        var m = document.createElement('div');
        m.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;padding:4px 8px;background:rgba(0,0,0,.75);color:#ffd400;font:12px monospace;pointer-events:none';
        document.body.appendChild(m);
        st.meter = { el: m, n: 0 };
        st.meterT = setInterval(function () {
          if (!st) return;
          m.textContent = (st.meter.n * 2) + ' кадров/с' + (st.lowQ ? ' · облегчённый режим' : st.forceFull ? ' · полный режим (?full)' : '');
          st.meter.n = 0;
        }, 500);
      }
    },

    // После каждой отрисовки страницы: глитч-ник, прицел вокруг аватарки, табличка статуса
    decorate: function (app) {
      var hero = app.querySelector('.hero');
      if (!hero || hero.querySelector('.uk-target')) return;
      var h1 = hero.querySelector('h1');
      if (h1) h1.setAttribute('data-text', h1.textContent);
      var pill = hero.querySelector('.pill');
      var status = document.createElement('div');
      status.className = 'uk-status';
      status.innerHTML = '<span>СТАТУС: ' + (pill ? pill.textContent.replace(' CWS', '').toUpperCase() : 'НЕИЗВЕСТЕН') + '</span>' +
        '<span>УГРОЗА: ' + MACHINE + '</span><span class="uk-blink">● В ЭФИРЕ</span>';
      hero.insertBefore(status, hero.firstChild);
      var emblem = hero.querySelector('.emblem');
      if (!emblem) return;
      var t = document.createElement('div');
      t.className = 'uk-target';
      t.innerHTML = '<i></i><i></i><i></i><i></i><b class="uk-scan"></b><em>ЦЕЛЬ ЗАХВАЧЕНА</em>';
      hero.insertBefore(t, emblem);
      var place = function () {
        t.style.top = (emblem.offsetTop - 14) + 'px';
        t.style.width = (emblem.offsetWidth + 28) + 'px';
        t.style.height = (emblem.offsetHeight + 28) + 'px';
        t.style.marginLeft = (-(emblem.offsetWidth + 28) / 2) + 'px';
        t.style.setProperty('--h', emblem.offsetHeight + 'px'); // докуда ходит сканирующая линия
      };
      place();
      setTimeout(place, 600);
    },

    unmount: function () {
      if (!st) return;
      cancelAnimationFrame(st.raf);
      window.removeEventListener('resize', st.onResize);
      window.removeEventListener('pointermove', onMouse);
      if (st.meter) { clearInterval(st.meterT); st.meter.el.remove(); }
      st.stage.classList.remove('scene-ultrakill', 'ukill-lite');
      if (st.root.parentNode) st.root.parentNode.removeChild(st.root);
      st = null;
    }
  };
})();
