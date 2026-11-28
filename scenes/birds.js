/* ============================================================
   ВОРОН И СОВА — общие для страниц DasMotheus и Розы.
   Пара сидит на верхнем краю аватарки. Хозяин страницы сидит всегда
   (у Розы — белая полярная сова, у DasMotheus — его ворон), а второй
   время от времени прилетает в гости, и они что-нибудь делают вместе:
     • прижимаются друг к другу (между ними поднимается сердечко);
     • гость дарит подарок: ворон — золотое колечко, сова — шишку;
     • гость шутя стряхивает снег на хозяина, тот распушается и ворчит;
     • играют в догонялки вокруг аватарки;
     • вместе смотрят в небо.
   Нажми на птиц — они прижмутся друг к другу.
   8 сентября (день, когда они стали парой) гость не улетает весь день.

   Ворон DasMotheus крупнее обычных воронов и переливается фиолетовым и синим.

   Подключение: CWSBirds.mount({ anchor: элемент-аватарка, host: 'owl' или 'raven' }),
   при уходе со страницы — CWSBirds.unmount().
   ============================================================ */

(function () {
  var bs = null; // состояние, пока птицы на экране
  var TAU = Math.PI * 2;

  function seeded(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function isSpecialDay() { var d = new Date(); return d.getMonth() === 8 && d.getDate() === 8; } // 8 сентября

  // пестринки на груди совы — одни и те же, чтобы не мерцали
  var SPECKS = (function () {
    var R = seeded(88), a = [];
    for (var i = 0; i < 16; i++) a.push([(R() - 0.5) * 36, -14 - R() * 40, 2.5 + R() * 2.5]);
    return a;
  })();

  /* ---------- белая полярная сова ----------
     (x, y) — где лапы, s — рост в пикселях. o: dir (куда смотрит: 1 вправо, -1 влево), look (поворот головы -1..1),
     lean (наклон), blink (0..1), puff (распушилась 0..1), tilt (голова вверх), fly + ph (полёт и взмах крыльев) */
  function drawOwl(g, x, y, s, o) {
    var u = s / 100, dir = o.dir || 1;
    g.save();
    g.translate(x, y);
    g.rotate((o.lean || 0) * dir);
    var pf = 1 + (o.puff || 0) * 0.16;
    g.scale(pf, pf);
    if (o.fly) {
      g.rotate(dir * 0.35);
      owlWing(g, u, -1, o.ph, true);
    }
    // лапы
    if (!o.fly) {
      g.fillStyle = '#e6ddc8';
      for (var f = -1; f <= 1; f += 2) {
        g.beginPath(); g.ellipse(f * 9 * u, -3 * u, 7 * u, 5 * u, 0, 0, TAU); g.fill();
        g.strokeStyle = '#3b3530'; g.lineWidth = 1.4 * u;
        for (var c = -1; c <= 1; c++) { g.beginPath(); g.moveTo(f * 9 * u + c * 4 * u, 0); g.lineTo(f * 9 * u + c * 4.6 * u, 2.6 * u); g.stroke(); }
      }
    }
    // тело
    var gr = g.createRadialGradient(-10 * u, -58 * u, 4 * u, 0, -38 * u, 42 * u);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#eef3f6'); gr.addColorStop(1, '#c6d3dc');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(0, -38 * u, 27 * u, 35 * u, 0, 0, TAU); g.fill();
    // пестринки
    g.strokeStyle = 'rgba(58,62,74,.55)'; g.lineWidth = 1.6 * u; g.lineCap = 'round';
    SPECKS.forEach(function (p) {
      g.beginPath(); g.arc(p[0] * u, p[1] * u, p[2] * u, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    });
    // сложенные крылья по бокам
    if (!o.fly) {
      var flap = o.flap || 0;
      for (var sd = -1; sd <= 1; sd += 2) {
        g.save();
        g.translate(sd * 22 * u, -50 * u);
        g.rotate(sd * (0.08 + flap * 1.1));
        g.fillStyle = '#e8eef2';
        g.beginPath(); g.ellipse(0, 16 * u, 9 * u, 26 * u, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(58,62,74,.5)'; g.lineWidth = 1.4 * u;
        for (var b = 0; b < 4; b++) { g.beginPath(); g.moveTo(-6 * u, (6 + b * 9) * u); g.lineTo(5 * u, (9 + b * 9) * u); g.stroke(); }
        g.restore();
      }
    } else {
      owlWing(g, u, 1, o.ph, false);
    }
    // голова
    g.save();
    g.translate(0, -82 * u);
    g.rotate((o.tilt || 0) * -dir);
    var look = clamp((o.look || 0) * dir, -1, 1); // look > 0 — смотрит туда, куда повёрнута
    var hg = g.createRadialGradient(-8 * u, -10 * u, 2 * u, 0, 0, 27 * u);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#dbe4ea');
    g.fillStyle = hg;
    g.beginPath(); g.arc(0, 0, 25 * u, 0, TAU); g.fill();
    if (o.spin) { // голова поворачивается кругом: лицо уезжает вбок, видно затылок, лицо возвращается с другой стороны
      var sa = o.spin * TAU, face = Math.cos(sa);
      if (face < 0.05) {
        g.strokeStyle = 'rgba(58,62,74,.45)'; g.lineWidth = 1.4 * u;
        for (var sp = 0; sp < 5; sp++) { g.beginPath(); g.arc((sp % 3 - 1) * 8 * u + Math.sin(sa) * 6 * u, (-10 + sp * 5) * u, 3 * u, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
        g.restore();
        g.restore();
        return;
      }
      g.translate(Math.sin(sa) * 14 * u, 0);
      g.scale(face, 1);
      look = 0;
    }
    g.fillStyle = 'rgba(255,255,255,.9)';
    g.beginPath(); g.ellipse(look * 3 * u, 3 * u, 19 * u, 16 * u, 0, 0, TAU); g.fill();
    for (var e = -1; e <= 1; e += 2) {
      var ex = look * 5 * u + e * 9 * u, ey = -1 * u;
      g.fillStyle = '#f5c84c'; g.beginPath(); g.arc(ex, ey, 6.4 * u, 0, TAU); g.fill();
      g.strokeStyle = '#2b2a30'; g.lineWidth = 1 * u; g.stroke();
      g.fillStyle = '#16151b'; g.beginPath(); g.arc(ex + look * 1.6 * u, ey + (o.tilt ? -1.5 * u : 0), 3.2 * u, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + look * 1.6 * u - 1.2 * u, ey - 1.4 * u, 1.1 * u, 0, TAU); g.fill();
      var bl = clamp(o.blink || 0, 0, 1);
      if (bl > 0.02) { // веки
        g.fillStyle = '#e9eff3';
        g.beginPath(); g.ellipse(ex, ey - 6.8 * u + bl * 6.8 * u, 7.6 * u, bl * 6.9 * u + 0.1, 0, 0, TAU); g.fill();
      }
    }
    g.fillStyle = '#4a4952';
    g.beginPath(); g.moveTo(look * 5 * u - 3 * u, 5 * u); g.lineTo(look * 5 * u + 3 * u, 5 * u); g.lineTo(look * 5.6 * u, 11 * u); g.fill();
    g.restore();
    if (o.gift === 'cone') drawCone(g, look * 6 * u + dir * 2 * u, -70 * u, u);
    g.restore();
  }
  function owlWing(g, u, side, ph, back) {
    var up = Math.sin(ph || 0);
    g.save();
    g.translate(side * 16 * u, -52 * u);
    g.scale(side, 1);
    g.fillStyle = back ? '#d3dde4' : '#f2f6f8';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(34 * u, -30 * u * up - 14 * u, 72 * u, -44 * u * up);
    g.quadraticCurveTo(52 * u, -10 * u * up + 16 * u, 6 * u, 18 * u);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(58,62,74,.45)'; g.lineWidth = 1.5 * u;
    for (var k = 0; k < 4; k++) {
      var t = 0.45 + k * 0.14;
      g.beginPath(); g.moveTo(72 * u * t, -44 * u * up * t - 2 * u); g.lineTo(72 * u * t - 6 * u, -44 * u * up * t + 8 * u); g.stroke();
    }
    g.restore();
  }
  function drawCone(g, x, y, u) {
    g.save(); g.translate(x, y);
    g.fillStyle = '#6b4428'; g.beginPath(); g.ellipse(0, 6 * u, 5 * u, 8 * u, 0, 0, TAU); g.fill();
    g.strokeStyle = '#3a2618'; g.lineWidth = 0.9 * u;
    for (var r = 0; r < 3; r++) { g.beginPath(); g.moveTo(-4 * u, (2 + r * 4) * u); g.lineTo(4 * u, (4 + r * 4) * u); g.stroke(); }
    g.fillStyle = '#f4fbff'; g.beginPath(); g.ellipse(0, -1 * u, 4 * u, 2 * u, 0, 0, TAU); g.fill();
    g.restore();
  }

  /* ---------- ворон DasMotheus: крупный, с фиолетово-синими переливами ----------
     o: dir, look (повернуть голову к ...), lean, flap (поднял крылья 0..1), tilt, gift ('ring'), fly + ph */
  function sheen(g, x0, y0, x1, y1, t, a) {
    var sh = (Math.sin(t / 1100) + 1) / 2 * 0.6;
    var gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, 'rgba(120,70,220,0)');
    gr.addColorStop(sh, 'rgba(150,90,255,' + (0.75 * a) + ')');
    gr.addColorStop(Math.min(1, sh + 0.22), 'rgba(80,130,255,' + (0.55 * a) + ')');
    gr.addColorStop(Math.min(1, sh + 0.4), 'rgba(80,130,255,0)');
    return gr;
  }
  function drawRaven(g, x, y, s, o, t) {
    var u = s / 100, dir = o.dir || 1;
    g.save();
    g.translate(x, y);
    g.rotate((o.lean || 0) * dir);
    g.scale(dir, 1);
    if (o.fly) { flyingRaven(g, u, o.ph || 0, t, o); g.restore(); return; }
    // лапы
    g.strokeStyle = '#1b1a22'; g.lineWidth = 2.6 * u; g.lineCap = 'round';
    [[-3, -2], [7, 6]].forEach(function (l) {
      g.beginPath(); g.moveTo(l[0] * u, -16 * u); g.lineTo(l[1] * u, 0); g.stroke();
      g.beginPath(); g.moveTo(l[1] * u - 4 * u, 1 * u); g.lineTo(l[1] * u + 6 * u, 1 * u); g.stroke();
    });
    // хвост
    g.fillStyle = '#0b0a10';
    g.beginPath(); g.moveTo(-16 * u, -24 * u); g.lineTo(-60 * u, -8 * u); g.lineTo(-58 * u, 3 * u); g.lineTo(-14 * u, -13 * u); g.closePath(); g.fill();
    // тело
    g.fillStyle = '#0e0d14';
    g.beginPath(); g.ellipse(0, -32 * u, 33 * u, 19 * u, -0.32, 0, TAU); g.fill();
    // крыло: сложено или поднято (когда стряхивает снег / машет)
    var flap = o.flap || 0;
    g.save();
    g.translate(12 * u, -44 * u);
    g.rotate(flap * 1.25); // крыло поднимается вверх
    g.fillStyle = '#08070c';
    g.beginPath(); g.moveTo(4 * u, -2 * u);
    g.quadraticCurveTo(-26 * u, -14 * u, -56 * u, 22 * u);
    g.quadraticCurveTo(-30 * u, 30 * u, -2 * u, 14 * u);
    g.closePath(); g.fill();
    g.strokeStyle = sheen(g, -56 * u, 22 * u, 4 * u, -2 * u, t, 1); g.lineWidth = 2.6 * u;
    for (var k = 0; k < 3; k++) {
      g.beginPath(); g.moveTo(0, (2 + k * 5) * u); g.quadraticCurveTo(-24 * u, (-4 + k * 9) * u, -50 * u, (20 + k * 3) * u); g.stroke();
    }
    g.restore();
    // шея и голова
    g.fillStyle = '#0e0d14';
    g.beginPath(); g.moveTo(8 * u, -46 * u); g.lineTo(30 * u, -66 * u); g.lineTo(36 * u, -48 * u); g.lineTo(20 * u, -34 * u); g.closePath(); g.fill();
    g.save();
    g.translate(26 * u, -58 * u);
    g.rotate(-(o.tilt || 0) * 0.8 + (o.look || 0) * 0.08);
    g.fillStyle = '#0e0d14'; g.beginPath(); g.arc(0, 0, 14 * u, 0, TAU); g.fill();
    g.strokeStyle = sheen(g, -12 * u, 8 * u, 12 * u, -10 * u, t + 500, 0.9); g.lineWidth = 2.4 * u;
    g.beginPath(); g.arc(-1 * u, 1 * u, 10 * u, -2.6, -0.6); g.stroke();
    // клюв
    g.fillStyle = '#17161e';
    g.beginPath(); g.moveTo(9 * u, -5 * u); g.quadraticCurveTo(24 * u, -6 * u, 33 * u, 2 * u); g.quadraticCurveTo(22 * u, 4 * u, 9 * u, 6 * u); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1 * u;
    g.beginPath(); g.moveTo(11 * u, 0); g.lineTo(28 * u, 1 * u); g.stroke();
    // перья на горле
    g.fillStyle = '#0e0d14';
    for (var h = 0; h < 3; h++) { g.beginPath(); g.moveTo((2 + h * 4) * u, 9 * u); g.lineTo((4 + h * 4) * u, 17 * u); g.lineTo((7 + h * 4) * u, 9 * u); g.fill(); }
    // глаз
    g.fillStyle = '#2d2545'; g.beginPath(); g.arc(4 * u, -4 * u, 2.8 * u, 0, TAU); g.fill();
    g.fillStyle = '#efe6ff'; g.beginPath(); g.arc(4.8 * u, -4.8 * u, 1 * u, 0, TAU); g.fill();
    if (o.gift === 'ring') drawRing(g, 33 * u, 4 * u, u, t);
    g.restore();
    // перелив на спине
    g.strokeStyle = sheen(g, -30 * u, -20 * u, 20 * u, -48 * u, t + 900, 0.8); g.lineWidth = 3 * u;
    g.beginPath(); g.moveTo(-26 * u, -30 * u); g.quadraticCurveTo(-4 * u, -50 * u, 18 * u, -48 * u); g.stroke();
    g.restore();
  }
  function flyingRaven(g, u, ph, t, o) {
    var wing = Math.sin(ph); // 1 — крылья вверху, -1 — внизу
    // крыло: широкое, на конце «пальцы» маховых перьев
    function wingPath(k, far) {
      var sg = wing >= 0 ? 1 : -1, reach = 80 * u * Math.max(0.25, Math.abs(wing)) * k;
      var tipX = -26 * u, tipY = -34 * u - sg * reach, midY = -34 * u - sg * reach * 0.55;
      g.beginPath();
      g.moveTo(20 * u, -36 * u);                                       // плечо, передний край
      g.quadraticCurveTo(12 * u, midY - sg * 6 * u, tipX + 8 * u, tipY);
      for (var f = 0; f < 5; f++) {                                     // маховые перья «пальцами»
        var fx = tipX + 8 * u - f * 8 * u, fy = tipY + sg * f * 5 * u;
        g.lineTo(fx - 7 * u, fy - sg * 3 * u); g.lineTo(fx - 4 * u, fy + sg * 6 * u);
      }
      g.quadraticCurveTo(-40 * u, midY + sg * 18 * u, -24 * u, -30 * u); // задний край к телу
      g.closePath();
      g.fillStyle = far ? '#16141e' : '#08070c';
      g.fill();
    }
    wingPath(0.85, true);
    g.fillStyle = '#0b0a10';
    g.beginPath(); g.ellipse(0, -30 * u, 34 * u, 12 * u, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(34 * u, -34 * u, 11 * u, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(42 * u, -38 * u); g.quadraticCurveTo(52 * u, -37 * u, 60 * u, -32 * u); g.lineTo(42 * u, -28 * u); g.fill();
    g.beginPath(); g.moveTo(-30 * u, -32 * u); g.lineTo(-60 * u, -42 * u); g.lineTo(-62 * u, -24 * u); g.lineTo(-30 * u, -26 * u); g.fill();
    g.fillStyle = '#2d2545'; g.beginPath(); g.arc(38 * u, -37 * u, 2.2 * u, 0, TAU); g.fill();
    wingPath(1, false);
    if (!o.plain) g.strokeStyle = sheen(g, -30 * u, -34 * u - wing * 60 * u, 16 * u, -36 * u, t, 0.9); g.lineWidth = 2.4 * u;
    if (!o.plain) { g.beginPath(); g.moveTo(14 * u, -36 * u); g.quadraticCurveTo(4 * u, -34 * u - wing * 44 * u, -18 * u, -34 * u - wing * 70 * u); g.stroke(); }
    if (o.gift === 'ring') drawRing(g, 60 * u, -30 * u, u, t);
  }
  function drawRing(g, x, y, u, t) {
    g.strokeStyle = '#f5c84c'; g.lineWidth = 2 * u;
    g.beginPath(); g.ellipse(x, y + 4 * u, 4.4 * u, 5 * u, 0, 0, TAU); g.stroke();
    var a = (Math.sin(t / 180) + 1) / 2;
    g.fillStyle = 'rgba(255,246,208,' + a + ')';
    g.beginPath(); g.arc(x + 3 * u, y + 1 * u, 1.6 * u, 0, TAU); g.fill();
  }

  /* ---------- блёстки, снег, сердечко ---------- */

  function puff(x, y, n, spread) {
    for (var i = 0; i < n; i++) {
      bs.parts.push({ x: x + (Math.random() - 0.5) * spread, y: y - Math.random() * 8, vx: (Math.random() - 0.5) * 0.6, vy: 0.4 + Math.random() * 1.1, life: 0, max: 50 + Math.random() * 30, r: 1 + Math.random() * 2.2, kind: 'snow' });
    }
  }
  function sparkle(x, y, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * TAU, v = 0.4 + Math.random() * 1.2;
      bs.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, life: 0, max: 40 + Math.random() * 30, r: 1 + Math.random() * 1.5, kind: 'gold' });
    }
  }
  function heart(x, y) { bs.parts.push({ x: x, y: y, vx: 0, vy: -0.45, life: 0, max: 120, r: 7, kind: 'heart' }); }
  function drawParts(g, k) {
    for (var i = bs.parts.length - 1; i >= 0; i--) {
      var p = bs.parts[i];
      p.life += k; p.x += p.vx * k; p.y += p.vy * k;
      if (p.kind === 'gold') { p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.01; }
      if (p.life > p.max) { bs.parts.splice(i, 1); continue; }
      var a = 1 - p.life / p.max;
      if (p.kind === 'heart') {
        var r = p.r * (0.8 + Math.sin(p.life / p.max * Math.PI) * 0.3);
        g.globalAlpha = Math.sin(p.life / p.max * Math.PI) * 0.9;
        g.fillStyle = '#ffd36b';
        g.beginPath();
        g.moveTo(p.x, p.y + r * 0.7);
        g.bezierCurveTo(p.x - r * 1.2, p.y - r * 0.1, p.x - r * 0.6, p.y - r * 1.1, p.x, p.y - r * 0.45);
        g.bezierCurveTo(p.x + r * 0.6, p.y - r * 1.1, p.x + r * 1.2, p.y - r * 0.1, p.x, p.y + r * 0.7);
        g.fill();
      } else {
        g.globalAlpha = a;
        g.fillStyle = p.kind === 'gold' ? '#ffe08a' : '#ffffff';
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  /* ---------- что делают вместе ---------- */

  var ACTS = ['snuggle', 'gift', 'prank', 'play', 'look'];
  var DUR = { snuggle: 5500, gift: 6500, prank: 5200, play: 7000, look: 4500 };

  // Позы на этот кадр: базовые (сидят на местах, смотрят друг на друга) + то, что меняет занятие
  function poses(t) {
    var A = bs.anchor.getBoundingClientRect();
    var W = A.width, cx = A.left + W / 2, py = A.top + W * 0.06;
    var s = clamp(W * 0.5, 40, 82);
    var spots = { owl: cx + W * 0.27, raven: cx - W * 0.27 }; // сова всегда справа, ворон слева
    var P = {
      owl: { x: spots.owl, y: py, s: s, dir: -1, look: 0, lean: 0, blink: 0, puff: 0, tilt: 0, fly: false, ph: 0, gift: '',
        spin: bs.spinAt && t - bs.spinAt < 1800 ? (t - bs.spinAt) / 1800 : 0 },
      raven: { x: spots.raven, y: py, s: s * 1.12, dir: 1, look: 0, lean: 0, flap: 0, tilt: 0, fly: false, ph: 0, gift: '' },
      cx: cx, py: py, s: s, W: W, A: A
    };
    // хозяин моргает и иногда смотрит на гостя
    var host = P[bs.host];
    if (bs.host === 'owl' || bs.visitor === 'owl') {
      var bt = (t % bs.blinkEvery) / 180;
      P.owl.blink = bt < 1 ? Math.sin(bt * Math.PI) : 0;
    }
    host.look = Math.sin(t / 2600) * 0.4 + (bs.state === 'stay' ? 0.5 : 0);

    var V = bs.visitor, vis = P[V], other = P[bs.host];
    if (bs.state === 'away') { vis.hidden = true; return P; }
    var now = t - bs.since;
    var start = { x: bs.fromLeft ? -90 : window.innerWidth + 90, y: Math.max(40, py - 260) };
    if (bs.state === 'arrive' || bs.state === 'leave') {
      var k = clamp(now / (bs.state === 'arrive' ? 2600 : 2400), 0, 1), e = ease(k);
      var a = bs.state === 'arrive' ? start : { x: vis.x, y: vis.y }, b = bs.state === 'arrive' ? { x: vis.x, y: vis.y } : { x: bs.fromLeft ? window.innerWidth + 90 : -90, y: Math.max(30, py - 300) };
      var mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 90;
      vis.x = (1 - e) * (1 - e) * a.x + 2 * (1 - e) * e * mx + e * e * b.x;
      vis.y = (1 - e) * (1 - e) * a.y + 2 * (1 - e) * e * my + e * e * b.y;
      vis.fly = bs.state === 'leave' || k < 0.92;
      vis.ph = t / 90;
      vis.dir = (b.x > a.x) ? 1 : -1;
      if (bs.state === 'arrive' && k > 0.92) vis.dir = V === 'owl' ? -1 : 1;
      if (bs.state === 'arrive' && bs.plan[0] === 'gift') vis.gift = bs.giftKind; // летит с подарком
      other.look = (vis.x > other.x ? 1 : -1) * other.dir * 0.8;
      return P;
    }
    // stay: гость сидит; если идёт занятие — меняем позы
    vis.look = 0.6;
    if (bs.anger) { P.owl.puff = 0.55; P.owl.look = 0.9; P.owl.blink = Math.max(P.owl.blink, 0.25); return P; } // сова напугана
    if (bs.act) {
      var at = clamp((t - bs.actAt) / DUR[bs.act], 0, 1);
      var bump = Math.sin(at * Math.PI); // 0 → 1 → 0
      if (bs.act === 'snuggle') {
        var lean = Math.min(1, Math.sin(at * Math.PI) * 1.6) * 0.22;
        P.owl.lean = lean; P.raven.lean = lean;
        P.owl.x -= W * 0.06 * Math.min(1, bump * 1.6); P.raven.x += W * 0.06 * Math.min(1, bump * 1.6);
        P.owl.look = 0.9; P.raven.look = 0.9;
        P.owl.blink = Math.max(P.owl.blink, at > 0.25 && at < 0.75 ? 0.75 : 0); // жмурится от удовольствия
      } else if (bs.act === 'gift') {
        var hop = at < 0.35 ? at / 0.35 : at < 0.65 ? 1 : 1 - (at - 0.65) / 0.35;
        vis.x = lerp(vis.x, P.cx + (V === 'owl' ? 1 : -1) * W * 0.08, ease(hop));
        vis.y -= Math.abs(Math.sin(hop * Math.PI * 2)) * 6 * (at < 0.35 || at > 0.65 ? 1 : 0);
        vis.gift = at < 0.5 ? bs.giftKind : '';
        vis.lean = at > 0.4 && at < 0.55 ? 0.35 : 0;
        other.look = 0.9; other.tilt = at > 0.5 && at < 0.8 ? -0.15 : 0;
      } else if (bs.act === 'prank') {
        vis.flap = at < 0.4 ? Math.abs(Math.sin(at / 0.4 * Math.PI * 3)) : 0;
        if (bs.host === 'owl') P.owl.puff = at > 0.35 && at < 0.85 ? Math.sin((at - 0.35) / 0.5 * Math.PI) : 0;
        if (bs.host === 'raven') P.raven.flap = at > 0.4 && at < 0.8 ? Math.abs(Math.sin((at - 0.4) / 0.4 * Math.PI * 4)) * 0.5 : 0;
        other.x += at > 0.4 && at < 0.8 ? Math.sin(at * 90) * 1.5 : 0; // отряхивается
        other.look = 0.9;
      } else if (bs.act === 'play') {
        var take = clamp(at / 0.12, 0, 1), land = clamp((at - 0.85) / 0.15, 0, 1), fly = take * (1 - land);
        var ang = (at - 0.1) * TAU * 1.6, Rx = W * 0.9, Ry = W * 0.35;
        ['owl', 'raven'].forEach(function (b, i) {
          var q = P[b], phase = ang + i * Math.PI * 0.7;
          var fx = P.cx + Math.cos(phase) * Rx, fy = P.py - W * 0.55 + Math.sin(phase * 2) * Ry;
          q.x = lerp(q.x, fx, ease(fly)); q.y = lerp(q.y, fy, ease(fly));
          q.fly = fly > 0.05; q.ph = t / 85 + i;
          q.dir = -Math.sin(phase) > 0 ? 1 : -1;
          if (!q.fly) q.dir = b === 'owl' ? -1 : 1;
        });
      } else if (bs.act === 'look') {
        P.owl.tilt = bump * 0.45; P.raven.tilt = bump * 0.5;
        P.owl.look = 0.3; P.raven.look = 0.3;
      }
    }
    return P;
  }

  function startAct(t, name) {
    bs.act = name;
    bs.actAt = t;
    bs.actFx = {};
  }
  function actEffects(t, P) {
    if (!bs.act) return;
    var at = (t - bs.actAt) / DUR[bs.act], fx = bs.actFx, host = P[bs.host];
    if (bs.act === 'snuggle' && at > 0.3 && !fx.h) { fx.h = 1; heart(P.cx, P.py - P.s * 0.9); }
    if (bs.act === 'snuggle' && at > 0.55 && !fx.h2 && bs.special) { fx.h2 = 1; heart(P.cx + 8, P.py - P.s * 0.8); }
    if (bs.act === 'gift' && at > 0.48 && !fx.g) { fx.g = 1; sparkle(P.cx, P.py - P.s * 0.4, 18); }
    if (bs.act === 'prank' && at > 0.15 && !fx.p) { fx.p = 1; puff(host.x, host.y - host.s * 1.35, 34, host.s * 0.7); }
    if (bs.act === 'look' && at > 0.3 && !fx.l) { fx.l = 1; sparkle(P.cx, P.py - P.s * 1.6, 10); }
    if (at >= 1) bs.act = '';
  }

  /* ---------- гнев ворона: не обижай сову ----------
     Если долго тыкать в сову (10 нажатий за несколько секунд) или елозить по ней мышкой,
     ворон поворачивается к экрану и смотрит прямо на тебя. Слетаются вороны, садятся на ветки
     и тоже смотрят. Потом вся стая разом летит прямо в экран, становится темно — и выкидывает на главную. */

  var ANGER_CLICKS = 10, ANGER_WIGGLES = 24, ANGER_RUSH = 10500;

  // Ворон анфас: смотрит прямо на зрителя, глаза тлеют красным. spread — крылья раскрыты (летит в экран)
  function drawCrowFront(g, x, y, s, o, t) {
    var u = s / 100, sd;
    g.save();
    g.translate(x, y);
    if (o.spread) {
      var up = Math.sin(o.ph || 0);
      for (sd = -1; sd <= 1; sd += 2) {
        g.fillStyle = '#07060b';
        g.beginPath(); g.moveTo(sd * 14 * u, -44 * u);
        g.quadraticCurveTo(sd * 60 * u, (-72 - up * 30) * u, sd * 112 * u, (-52 - up * 52) * u);
        for (var f = 0; f < 4; f++) { g.lineTo(sd * (106 - f * 11) * u, (-38 - up * 40 + f * 8) * u); g.lineTo(sd * (99 - f * 11) * u, (-28 - up * 30 + f * 8) * u); }
        g.quadraticCurveTo(sd * 50 * u, -20 * u, sd * 12 * u, -24 * u);
        g.closePath(); g.fill();
      }
    } else {
      g.fillStyle = '#07060b';
      for (sd = -1; sd <= 1; sd += 2) { g.beginPath(); g.ellipse(sd * 20 * u, -32 * u, 12 * u, 28 * u, sd * 0.15, 0, TAU); g.fill(); }
      g.strokeStyle = '#1b1a22'; g.lineWidth = 2.4 * u; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-6 * u, -6 * u); g.lineTo(-8 * u, 0); g.moveTo(6 * u, -6 * u); g.lineTo(8 * u, 0); g.stroke();
    }
    g.fillStyle = '#0d0c13';
    g.beginPath(); g.ellipse(0, -34 * u, 22 * u, 30 * u, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(0, -70 * u, 17 * u, 0, TAU); g.fill();
    // взъерошенные перья на горле
    for (var h = -2; h <= 2; h++) { g.beginPath(); g.moveTo(h * 5 * u - 3 * u, -56 * u); g.lineTo(h * 5 * u, -44 * u); g.lineTo(h * 5 * u + 3 * u, -56 * u); g.fill(); }
    if (o.sheen) { // переливы у ворона DasMotheus
      g.strokeStyle = sheen(g, -16 * u, -80 * u, 16 * u, -40 * u, t, 0.9); g.lineWidth = 2.6 * u;
      g.beginPath(); g.arc(0, -70 * u, 13 * u, -2.6, -0.5); g.stroke();
      g.beginPath(); g.moveTo(-18 * u, -44 * u); g.quadraticCurveTo(0, -60 * u, 18 * u, -44 * u); g.stroke();
    }
    // клюв смотрит на нас
    g.fillStyle = '#1c1b24';
    g.beginPath(); g.moveTo(-6 * u, -68 * u); g.lineTo(6 * u, -68 * u); g.lineTo(0, -52 * u); g.closePath(); g.fill();
    // глаза
    var gl = o.glow == null ? 1 : o.glow;
    for (sd = -1; sd <= 1; sd += 2) {
      var ex = sd * 8 * u, ey = -74 * u, gr = g.createRadialGradient(ex, ey, 0, ex, ey, 8 * u);
      gr.addColorStop(0, 'rgba(255,70,60,' + (0.85 * gl) + ')'); gr.addColorStop(1, 'rgba(255,40,40,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(ex, ey, 8 * u, 0, TAU); g.fill();
      g.fillStyle = '#ff5a44'; g.beginPath(); g.arc(ex, ey, 2.2 * u, 0, TAU); g.fill();
    }
    g.restore();
  }

  // Куда садятся вороны, если страница не подсказала свои ветки
  function defaultPerches() {
    var w = bs.w, h = bs.h;
    return [[0.07, 0.2], [0.16, 0.3], [0.26, 0.17], [0.74, 0.17], [0.84, 0.3], [0.93, 0.2], [0.05, 0.48], [0.95, 0.46],
      [0.17, 0.6], [0.83, 0.6], [0.34, 0.12], [0.66, 0.12], [0.1, 0.75], [0.9, 0.74]].map(function (p) { return { x: p[0] * w, y: p[1] * h }; });
  }

  function startAnger(t) {
    if (bs.anger) return;
    bs.anger = { at: t, crows: [] };
    if (bs.onSecret) bs.onSecret('anger');
    bs.act = ''; bs.leaveAt = Infinity;
    if (bs.visitor === 'raven' && bs.state !== 'stay') { bs.state = 'arrive'; bs.since = t; bs.fromLeft = true; bs.plan = []; } // ворон прилетает заступиться
    var list = bs.perches ? bs.perches() : defaultPerches();
    list.forEach(function (p, i) {
      bs.anger.crows.push({
        px: p.x, py: p.y, s: p.s || 30 + Math.random() * 12, from: p.x < bs.w / 2 ? -1 : 1,
        arriveAt: t + 1800 + i * 380, ph: Math.random() * 6,
        rx: bs.w / 2 + (Math.random() - 0.5) * bs.w * 0.7, ry: bs.h / 2 + (Math.random() - 0.5) * bs.h * 0.6
      });
    });
  }

  function drawAnger(g, t, k) {
    var A = bs.anger, at = t - A.at, rushK = clamp((at - ANGER_RUSH) / 1700, 0, 1);
    if (rushK > 0) bs.c.style.zIndex = 80; // стая летит поверх всего
    A.crows.sort(function (a, b) { return (a.big || 0) - (b.big || 0); });
    A.crows.forEach(function (C) {
      var ct = t - C.arriveAt;
      if (ct < 0) return;
      C.ph += 0.3 * k;
      if (rushK > 0) {
        var e = Math.pow(rushK, 1.6);
        C.big = e;
        drawCrowFront(g, lerp(C.px, C.rx, e), lerp(C.py, C.ry, e) + C.s * 6 * e, C.s * (1 + e * 13), { spread: true, ph: C.ph * 1.6, glow: 1 }, t);
        return;
      }
      if (ct < 1400) { // подлетает сбоку
        var e2 = ease(ct / 1400), sx = C.from < 0 ? -80 : bs.w + 80, sy = C.py - 160;
        var x = (1 - e2) * (1 - e2) * sx + 2 * (1 - e2) * e2 * ((sx + C.px) / 2) + e2 * e2 * C.px;
        var y = (1 - e2) * (1 - e2) * sy + 2 * (1 - e2) * e2 * (Math.min(sy, C.py) - 60) + e2 * e2 * C.py;
        drawRaven(g, x, y, C.s, { fly: true, ph: C.ph, dir: -C.from, plain: true }, t);
      } else {
        drawCrowFront(g, C.px, C.py + Math.sin(C.ph * 0.2) * 1.2, C.s, { glow: 0.6 + 0.4 * Math.sin(C.ph * 0.15) }, t);
      }
    });
    // темнеет: сначала чуть-чуть, потом крылья закрывают всё
    var dark = clamp((at - 3000) / 7000, 0, 0.35) + clamp((at - ANGER_RUSH - 600) / 1100, 0, 0.65);
    if (dark > 0) { g.fillStyle = 'rgba(0,0,0,' + dark + ')'; g.fillRect(0, 0, bs.w, bs.h); }
    if (at > ANGER_RUSH + 1900 && !A.done) {
      A.done = true;
      var black = document.createElement('div');
      black.style.cssText = 'position:fixed;inset:0;z-index:90;background:#000;transition:opacity .9s ease;pointer-events:none';
      document.body.appendChild(black);
      location.hash = '#hub';
      setTimeout(function () { black.style.opacity = '0'; setTimeout(function () { black.remove(); }, 1000); }, 250);
    }
  }

  // Елозить мышкой по сове туда-сюда — тоже обижать её
  function onMoveOwl(e) {
    if (!bs || !bs.P || bs.anger) return;
    var q = bs.P.owl;
    if (q.hidden || Math.abs(e.clientX - q.x) > q.s * 0.55 || e.clientY > q.y + 6 || e.clientY < q.y - q.s * 1.15) { bs.lastDir = 0; return; }
    var dx = e.clientX - (bs.lastMX == null ? e.clientX : bs.lastMX), dir = dx > 1 ? 1 : dx < -1 ? -1 : 0;
    bs.lastMX = e.clientX;
    if (!dir) return;
    if (bs.lastDir && dir !== bs.lastDir) {
      var t = performance.now();
      bs.wiggles = (bs.wiggles || []).filter(function (w) { return t - w < 5000; });
      bs.wiggles.push(t);
      if (bs.wiggles.length >= ANGER_WIGGLES) startAnger(t);
    }
    bs.lastDir = dir;
  }

  /* ---------- цикл ---------- */

  function resize() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    bs.w = window.innerWidth; bs.h = window.innerHeight;
    bs.c.width = Math.round(bs.w * d); bs.c.height = Math.round(bs.h * d);
    bs.g.setTransform(d, 0, 0, d, 0, 0);
  }

  function frame(t) {
    if (!bs) return;
    var dt = bs.last ? Math.min(100, t - bs.last) : 16, k = dt / 16.67;
    bs.last = t;
    var g = bs.g;
    g.clearRect(0, 0, bs.w, bs.h);
    if (!bs.anchor || !bs.anchor.isConnected) { bs.raf = requestAnimationFrame(frame); return; }

    // расписание визитов
    if (bs.state === 'away' && t > bs.next) { bs.state = 'arrive'; bs.since = t; bs.fromLeft = bs.visitor === 'raven'; bs.act = ''; bs.giftKind = bs.visitor === 'raven' ? 'ring' : 'cone'; bs.plan = pickActs(); }
    if (bs.state === 'arrive' && t - bs.since > 2600) { bs.state = 'stay'; bs.since = t; bs.act = ''; bs.nextAct = t + 1200; bs.leaveAt = (bs.special || bs.anger) ? Infinity : t + 22000 + Math.random() * 12000; }
    if (bs.state === 'stay' && !bs.anger) {
      if (!bs.act && t > bs.nextAct) {
        var name = bs.plan.length ? bs.plan.shift() : ACTS[Math.floor(Math.random() * ACTS.length)];
        startAct(t, name);
        bs.nextAct = t + DUR[name] + (bs.special ? 9000 : 5000) + Math.random() * 6000;
      }
      if (!bs.act && t > bs.leaveAt) { bs.state = 'leave'; bs.since = t; }
    }
    if (bs.state === 'leave' && t - bs.since > 2400) { bs.state = 'away'; bs.next = t + 45000 + Math.random() * 35000; }

    var P = poses(t);
    actEffects(t, P);
    bs.last = t;
    bs.P = P;
    if (P.A.bottom > -200 && P.A.top < bs.h + 200) {
      // проявляются вместе со страницей, а не раньше аватарки
      g.globalAlpha = clamp((t - bs.born - 300) / 700, 0, 1);
      if (!P.raven.hidden) {
        if (bs.anger && !P.raven.fly) drawCrowFront(g, P.raven.x, P.raven.y, P.raven.s, { sheen: true, glow: clamp((t - bs.anger.at) / 1500, 0, 1) }, t);
        else drawRaven(g, P.raven.x, P.raven.y, P.raven.s, P.raven, t);
      }
      if (!P.owl.hidden) drawOwl(g, P.owl.x, P.owl.y, P.owl.s, P.owl);
      g.globalAlpha = 1;
      // подарок, оставленный между ними
      if (bs.act === 'gift' && (t - bs.actAt) / DUR.gift > 0.5) {
        var fade = 1 - clamp(((t - bs.actAt) / DUR.gift - 0.8) / 0.2, 0, 1);
        g.globalAlpha = fade;
        if (bs.giftKind === 'ring') drawRing(g, P.cx - 4, P.py - 10, P.s / 100 * 1.3, t);
        else drawCone(g, P.cx, P.py - 14, P.s / 100 * 1.3);
        g.globalAlpha = 1;
      }
      drawParts(g, k);
    }
    if (bs.anger) drawAnger(g, t, k);
    bs.raf = requestAnimationFrame(frame);
  }

  function pickActs() {
    var list = ACTS.slice().sort(function () { return Math.random() - 0.5; });
    return list.slice(0, bs.special ? 5 : 2);
  }

  // Нажатие на птиц — прижимаются друг к другу (если гость рядом), иначе хозяин просто моргает и оглядывается
  function onClick(e) {
    if (!bs || !bs.P) return;
    var P = bs.P, hit = '';
    ['owl', 'raven'].forEach(function (b) {
      var q = P[b];
      if (q.hidden) return;
      if (Math.abs(e.clientX - q.x) < q.s * 0.5 && e.clientY < q.y + 6 && e.clientY > q.y - q.s * 1.1) hit = b;
    });
    if (!hit || bs.anger) return;
    var t = performance.now();
    if (hit === 'owl') { // 10 нажатий по сове за несколько секунд — это уже обида
      bs.angerClicks = (bs.angerClicks || []).filter(function (c) { return t - c < 6000; });
      bs.angerClicks.push(t);
      if (bs.angerClicks.length >= ANGER_CLICKS) { startAnger(t); return; }
    }
    // три быстрых нажатия по сове — она поворачивает голову кругом (тайна на странице Розы)
    if (hit === 'owl' && !P.owl.fly) {
      bs.owlClicks = (bs.owlClicks || []).filter(function (c) { return t - c < 1600; });
      bs.owlClicks.push(t);
      if (bs.owlClicks.length >= 3) {
        bs.owlClicks = [];
        bs.spinAt = t;
        if (bs.onSecret) bs.onSecret('owl');
        return;
      }
    }
    if (bs.state === 'stay' && (!bs.act || bs.act === 'look')) startAct(t, 'snuggle');
    else if (bs.state === 'away') { bs.blinkEvery = 900; setTimeout(function () { if (bs) bs.blinkEvery = 4200; }, 2000); }
  }

  window.CWSBirds = {
    // anchor — аватарка; host — кто тут живёт ('owl' у Розы, 'raven' у DasMotheus)
    mount: function (opts) {
      if (bs) { bs.anchor = opts.anchor; bs.onSecret = opts.onSecret; bs.perches = opts.perches; return; } // перерисовали страницу — просто новая аватарка
      var c = document.createElement('canvas');
      c.className = 'cws-birds';
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15';
      document.body.appendChild(c);
      var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      var special = isSpecialDay() || /[?&]sept8\b/.test(location.search); // ?sept8 — посмотреть, как будет 8 сентября
      bs = {
        c: c, g: c.getContext('2d'), anchor: opts.anchor, host: opts.host, visitor: opts.host === 'owl' ? 'raven' : 'owl',
        state: 'away', next: performance.now() + (special ? 1500 : 7000 + Math.random() * 5000), since: 0,
        act: '', actAt: 0, actFx: {}, plan: [], parts: [], blinkEvery: 4200, special: special, reduce: reduce, born: performance.now(),
        onSecret: opts.onSecret, spinAt: 0, perches: opts.perches
      };
      if (reduce && !special) bs.next = Infinity; // просили без анимаций — гость не прилетает (кроме 8 сентября)
      if (/[?&]birds\b/.test(location.search)) bs.next = performance.now() + 800; // ?birds — гость прилетает сразу
      resize();
      bs.onResize = resize;
      window.addEventListener('resize', bs.onResize);
      document.addEventListener('click', onClick);
      window.addEventListener('pointermove', onMoveOwl, { passive: true });
      if (/[?&]gnev\b/.test(location.search)) setTimeout(function () { if (bs) startAnger(performance.now()); }, 2500); // ?gnev — посмотреть гнев ворона
      bs.raf = requestAnimationFrame(frame);
    },
    unmount: function () {
      if (!bs) return;
      cancelAnimationFrame(bs.raf);
      window.removeEventListener('resize', bs.onResize);
      document.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onMoveOwl);
      bs.c.remove();
      bs = null;
    },
    special: isSpecialDay,
    // рисунки птиц — чтобы можно было показать их и в другом месте
    draw: { owl: drawOwl, raven: drawRaven }
  };
})();
