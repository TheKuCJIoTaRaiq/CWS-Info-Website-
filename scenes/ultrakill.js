/* ============================================================
   СЦЕНА «ГЛАВНОЕ МЕНЮ» — страница TheKuCJIoTa (Кислота).
   Включается у участника полем scene: 'ultrakill' в data.js.
   Фанатская стилизация под меню ULTRAKILL: чёрно-белый терминал, схема
   на фоне, пиксельный логотип и кнопки. Всё нарисовано заново: логотипа,
   персонажей, фраз и картинок из игры здесь нет.

   Порядок: загрузка (строчки терминала) → «нажмите любую клавишу» →
   меню: логотип, статус, кнопки; справа аватарка участника в 1-битном стиле.

   Что можно поменять без программирования:
     Надпись-логотип — это ник участника (nick в data.js)
     BUTTONS — кнопки (порядок = порядок на экране)
     STUB    — что пишется, когда нажали кнопку, которая пока ничего не делает
     Видео для «Воспроизвести» — поле video у участника в data.js:
       video: { src: 'video/файл.mp4', eject: 86 } (eject — на какой секунде выбросит на главную)
   ============================================================ */

var SCENES = window.SCENES || {};
window.SCENES = SCENES;

(function () {
  var TITLE = 'TheKuCJIoTa'; // запасной вариант, обычно берётся ник
  var PROFILE_NAME = 'Кислота'; // так называется профиль в строке «ПРОФИЛЬ … ЗАГРУЖЕН» в меню
  var IDLE_MS = 2500; // сколько мс без движения мыши до скрытия кнопок во время видео
  var FONTS = 'https://fonts.googleapis.com/css2?family=Tiny5&family=Geist+Mono:wght@400;500;700&display=swap'; // Tiny5 — логотип и схема, Geist Mono — кнопки и текст

  // act: video | profile | creatures | exit | stub
  var BUTTONS = [
    { label: 'Воспроизвести',     act: 'video' },
    { label: 'Перейти в профиль', act: 'profile' },
    { label: 'О себе',            act: 'about' },
    { label: 'Любимые существа',  act: 'creatures' },
    { label: 'Скины',             act: 'skins' },
    { label: 'Галерея',           act: 'stub' },
    { label: 'Выйти',             act: 'exit' }
  ];
  var STUB = 'МОДУЛЬ ЕЩЁ НЕ ПОДКЛЮЧЁН';

  var DIAGRAM_LABELS = ['Ядро кислоты', 'Регистр крыльев', 'Буфер неба', 'Счётчик рейдов', 'Стек основателя',
    'Канал CWS', 'Шина данных', 'Модуль Raiquazok', 'Модуль Sarchias', 'Таймер и контроль', 'Ввод / вывод',
    'Декодер команд', 'Аккумулятор', 'Флаги', 'Защёлка адреса', 'Охрана неба', 'Память состава',
    'Контроль прерываний', 'Сумматор', 'Логика клыков', 'Синхронизация', 'Регистр ярости'];

  var st = null; // состояние, пока сцена на экране

  /* ---------- мелочи ---------- */

  function seeded(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function up(s) { return String(s).toUpperCase(); }
  function later(fn, ms) { var id = setTimeout(fn, ms); st.timers.push(id); return id; }
  function on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); st.off.push(function () { el.removeEventListener(ev, fn, opt); }); }

  /* ---------- звуки ----------
     Файлы из папки sfx/: terminal.mp3 (печать терминала + шум), hum.mp3 (фоновый шум, зациклен на экране
     «нажмите любую клавишу»), buttons.mp3 (появление кнопок), exit.mp3 (кнопка «Выйти»),
     launch.mp3 (только перед запуском видео, играет целиком; видео стартует после его окончания).
     Всё играет через обычный <audio>, поэтому работает и по http, и при открытии файла с диска (file://).
     Остальные короткие звуки (наведение, нажатие, окна, отказ) пока собирает сам браузер (WebAudio).
     Громкость идёт от общего ползунка «Громкость»; если он на нуле — тишина. */
  var sfx = (function () {
    var ctx = null, master = null, buf = null, ok = true, files = {};
    var GAINS = { buttons: 0.5, exit: 0.5, launch: 0.8, outro: 0.8 }; // насколько тише общей громкости играют файлы (1 = как есть)
    var HUM_GAIN = 0.7, HUM_XF = 0.5; // громкость шума относительно общей и длина перекрытия повтора, с
    var hum = { a: null, b: null, cur: null, on: false, cross: false, k0: 0, mul: 0, to: 0, rate: 0.002, last: 0, timer: 0, retry: 0 };
    function humMake() { var x = new Audio('sfx/hum.mp3'); x.preload = 'auto'; return x; }
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }
    // Шум зациклен вручную: два <audio> по очереди, конец одного плавно перетекает в начало другого.
    // Так нет щелчка на стыке, который бывает у обычного loop у mp3.
    function humTick() {
      var now = Date.now(), dt = now - hum.last; hum.last = now;
      if (hum.mul < hum.to) hum.mul = Math.min(hum.to, hum.mul + dt * hum.rate);
      else if (hum.mul > hum.to) hum.mul = Math.max(hum.to, hum.mul - dt * hum.rate);
      var base = level() * HUM_GAIN * hum.mul;
      var c = hum.cur, o = c === hum.a ? hum.b : hum.a, d = c.duration;
      if (!hum.cross && isFinite(d) && d > HUM_XF * 2 && d - c.currentTime <= HUM_XF) {
        hum.cross = true; hum.k0 = now;
        try { o.currentTime = 0; } catch (e) {}
        var p = o.play(); if (p && p.catch) p.catch(function () {});
      }
      if (hum.cross) {
        var k = Math.min(1, (now - hum.k0) / (HUM_XF * 1000));
        c.volume = clamp01(base * Math.cos(k * Math.PI / 2));
        o.volume = clamp01(base * Math.sin(k * Math.PI / 2));
        if (k >= 1) { c.pause(); hum.cur = o; hum.cross = false; }
      } else {
        c.volume = clamp01(base);
        if (c.paused && !c.ended && base > 0 && now - hum.retry > 400) { // браузер не дал включить сразу — пробуем ещё
          hum.retry = now;
          var q = c.play(); if (q && q.catch) q.catch(function () {});
        }
        if (c.ended) { try { c.currentTime = 0; } catch (e) {} var r = c.play(); if (r && r.catch) r.catch(function () {}); }
      }
      if (hum.to === 0 && hum.mul <= 0) humKill();
    }
    function humKill() {
      clearInterval(hum.timer); hum.timer = 0; hum.on = false; hum.cross = false;
      [hum.a, hum.b].forEach(function (x) { if (x) { try { x.pause(); } catch (e) {} } });
    }
    function init() {
      if (ctx || !ok) return !!ctx;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { ok = false; return false; }
        ctx = new AC();
        master = ctx.createGain();
        master.connect(ctx.destination);
        buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); // секунда белого шума для щелчков
        var d = buf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ok = false; ctx = null; return false; }
      return true;
    }
    function level() {
      var v = (typeof volume === 'function') ? volume() : 0.12;
      return v <= 0 ? 0 : Math.min(1, 0.3 + v * 1.4);
    }
    function ready() {
      if (!init()) return false;
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      master.gain.value = level();
      return master.gain.value > 0;
    }
    function tone(freq, dur, type, gain, at, slideTo) {
      var t = ctx.currentTime + (at || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.02);
    }
    function click(dur, gain, hp, at) {
      var t = ctx.currentTime + (at || 0), src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf;
      f.type = 'highpass'; f.frequency.value = hp;
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t, Math.random() * 0.8, dur + 0.02);
    }
    return {
      hover: function () { if (ready()) { click(0.008, 0.2, 6000); tone(2300, 0.03, 'sine', 0.07); } },
      select: function () { if (ready()) { click(0.01, 0.22, 4000); tone(900, 0.05, 'square', 0.07); tone(1350, 0.09, 'square', 0.06, 0.05); } },
      deny: function () { if (ready()) tone(120, 0.16, 'square', 0.1, 0, 70); },
      open: function () { if (ready()) { click(0.01, 0.18, 4500); tone(620, 0.09, 'triangle', 0.18, 0, 1240); } },
      close: function () { if (ready()) { click(0.01, 0.18, 4500); tone(1240, 0.09, 'triangle', 0.16, 0, 620); } },
      // ---- настоящие звуки из папки sfx/ (terminal, buttons, exit, launch) ----
      level: level,
      file: function (name, gain) {
        var a = files[name];
        if (!a) { a = files[name] = new Audio('sfx/' + name + '.mp3'); a.preload = 'auto'; }
        var v = level();
        if (v <= 0) return null;
        a.volume = Math.min(1, v * (gain || 1) * (GAINS[name] || 1));
        try { a.pause(); a.currentTime = 0; } catch (e) {}
        var p = a.play(); if (p && p.catch) p.catch(function () {});
        a._p = p;
        return a;
      },
      preload: function () { ['terminal', 'buttons', 'exit', 'launch', 'outro'].forEach(function (n) { if (!files[n]) { files[n] = new Audio('sfx/' + n + '.mp3'); files[n].preload = 'auto'; } }); },
      // остановить звук из файла сразу (например, запуск отменили)
      stopFile: function (name) { var a = files[name]; if (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} } },
      // фоновый шум: start(мс плавного появления), stop(мс плавного затухания)
      hum: {
        start: function (ms) {
          hum.to = 1; hum.rate = 1 / (ms || 600);
          if (hum.on) return;
          if (level() <= 0) return;
          hum.a = hum.a || humMake(); hum.b = hum.b || humMake();
          hum.cur = hum.a; hum.on = true; hum.cross = false; hum.mul = 0; hum.last = Date.now(); hum.retry = 0;
          try { hum.cur.currentTime = 0; } catch (e) {}
          hum.cur.volume = 0;
          var p = hum.cur.play(); if (p && p.catch) p.catch(function () {});
          hum.timer = setInterval(humTick, 40);
        },
        stop: function (ms) { hum.to = 0; hum.rate = 1 / (ms || 400); if (!hum.on || !ms) { if (hum.on) humKill(); } },
        isOn: function () { return hum.on; }
      },
      // плавно глушит звук из файла (exit не трогаем — он должен доиграть при выходе на главную)
      fade: function (name, ms) {
        var a = files[name]; if (!a || a.paused) return;
        var v0 = a.volume, t0 = Date.now();
        (function f() {
          var k = Math.min(1, (Date.now() - t0) / (ms || 150));
          a.volume = Math.max(0, v0 * (1 - k));
          if (k < 1) setTimeout(f, 20); else { a.pause(); a.volume = v0; }
        })();
      },
      stop: function () {
        ['terminal', 'buttons', 'launch', 'outro'].forEach(function (n) { var a = files[n]; if (a) { try { a.pause(); } catch (e) {} } });
        humKill();
        if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; master = null; }
      }
    };
  })();

  var fontCss = null; // ждём, пока загрузится описание шрифта, а потом сам шрифт
  function loadFonts() {
    if (fontCss) return;
    fontCss = new Promise(function (resolve) {
      var l = document.createElement('link');
      l.id = 'ukm-fonts'; l.rel = 'stylesheet'; l.href = FONTS;
      l.onload = l.onerror = function () { resolve(); };
      document.head.appendChild(l);
    });
  }
  function fontsReady(spec, cb) {
    var done = false;
    function go() { if (!done) { done = true; cb(); } }
    setTimeout(go, 2500); // шрифт так и не загрузился — рисуем запасным
    fontCss.then(function () {
      if (document.fonts && document.fonts.load) document.fonts.load(spec, 'TheKuCJIoTa').then(go, go);
      else go();
    });
  }

  /* ---------- фон: схема из блоков и проводов ---------- */

  function diagram() {
    var W = 1600, H = 1000, COLS = 8, ROWS = 7, cw = W / COLS, ch = H / ROWS;
    var rnd = seeded(27), boxes = [], grid = [], out = [], wires = [];
    var labels = DIAGRAM_LABELS.slice();
    for (var r = 0; r < ROWS; r++) {
      grid.push([]);
      for (var c = 0; c < COLS; c++) {
        if (grid[r][c] === null) continue;
        if (rnd() < 0.32) { grid[r][c] = undefined; continue; }
        var wide = c < COLS - 1 && rnd() < 0.25;
        var w = (wide ? cw * 2 : cw) * (0.62 + rnd() * 0.22), h = ch * (0.34 + rnd() * 0.3);
        var x = c * cw + ((wide ? cw * 2 : cw) - w) / 2 + (rnd() - 0.5) * 16, y = r * ch + (ch - h) / 2 + (rnd() - 0.5) * 12;
        var b = { x: x, y: y, w: w, h: h, r: r, c: c, cx: x + w / 2, cy: y + h / 2 };
        boxes.push(b);
        grid[r][c] = b;
        if (wide) { grid[r][c + 1] = null; c++; }
      }
    }
    var li = 0;
    boxes.forEach(function (b) {
      out.push('<rect x="' + b.x.toFixed(1) + '" y="' + b.y.toFixed(1) + '" width="' + b.w.toFixed(1) + '" height="' + b.h.toFixed(1) + '"/>');
      // внутри некоторых блоков — сетка ячеек, как у регистров
      if (b.h > 70 && rnd() < 0.35) {
        var rows = 2 + Math.floor(rnd() * 2);
        for (var k = 1; k < rows; k++) {
          var yy = b.y + b.h * k / rows;
          out.push('<path d="M' + b.x.toFixed(1) + ' ' + yy.toFixed(1) + 'h' + b.w.toFixed(1) + '"/>');
        }
        out.push('<path d="M' + b.cx.toFixed(1) + ' ' + b.y.toFixed(1) + 'v' + b.h.toFixed(1) + '"/>');
      } else {
        var text = labels[li++ % labels.length];
        // если подпись шире блока — сжимаем её по длине, чтобы не вылезала за рамку
        var room = b.w - 16, fit = text.length * 9.2 > room ? ' textLength="' + Math.max(20, room).toFixed(1) + '" lengthAdjust="spacingAndGlyphs"' : '';
        out.push('<text x="' + b.cx.toFixed(1) + '" y="' + (b.cy + 5).toFixed(1) + '"' + fit + '>' + esc(text) + '</text>');
      }
    });
    function next(b, dr, dc) {
      for (var k = 1; k < 4; k++) {
        var rr = b.r + dr * k, cc = b.c + dc * k;
        if (rr >= ROWS || cc >= COLS) return null;
        var t = grid[rr] && grid[rr][cc];
        if (t) return t;
      }
      return null;
    }
    boxes.forEach(function (b) {
      var R = next(b, 0, 1);
      if (R && rnd() < 0.8) {
        var y1 = b.cy + (rnd() - 0.5) * b.h * 0.5, y2 = R.cy + (rnd() - 0.5) * R.h * 0.5, mx = (b.x + b.w + R.x) / 2;
        wires.push('M' + (b.x + b.w).toFixed(1) + ' ' + y1.toFixed(1) + 'H' + mx.toFixed(1) + 'V' + y2.toFixed(1) + 'H' + R.x.toFixed(1));
      }
      var D = next(b, 1, 0);
      if (D && rnd() < 0.7) {
        var x1 = b.cx + (rnd() - 0.5) * b.w * 0.5, x2 = D.cx + (rnd() - 0.5) * D.w * 0.4, my = (b.y + b.h + D.y) / 2;
        wires.push('M' + x1.toFixed(1) + ' ' + (b.y + b.h).toFixed(1) + 'V' + my.toFixed(1) + 'H' + x2.toFixed(1) + 'V' + D.y.toFixed(1));
      }
    });
    var h = '<svg class="ukm-grid" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><marker id="ukmArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M0 0L8 4L0 8Z" fill="#6b6b6b"/></marker></defs>';
    // схема нарисована дважды (вторая копия выше первой) и медленно едет вниз по кругу — как водопад
    var inner = '<g class="ukm-wires">' + wires.map(function (d) { return '<path d="' + d + '" marker-end="url(#ukmArrow)"/>'; }).join('') + '</g>';
    inner += '<g class="ukm-boxes">' + out.join('') + '</g>';
    // по проводам бегают импульсы
    inner += '<g class="ukm-pulses">';
    for (var p = 0; p < Math.min(9, wires.length); p++) {
      var d = wires[Math.floor(rnd() * wires.length)];
      inner += '<rect x="-3" y="-3" width="6" height="6"><animateMotion dur="' + (2.6 + rnd() * 3).toFixed(1) + 's" begin="' + (rnd() * 4).toFixed(1) +
        's" repeatCount="indefinite" path="' + d + '"/></rect>';
    }
    inner += '</g>';
    h += '<g class="ukm-flow"><g>' + inner + '</g><g transform="translate(0 -' + H + ')">' + inner + '</g></g></svg>';
    return h;
  }

  /* ---------- 1-битная картинка (точки вместо оттенков) ---------- */

  // Перерисовывает картинку белыми точками на прозрачном фоне. Красное остаётся красным.
  function ditherTo(canvas, img, width, opts) {
    opts = opts || {};
    var w = width, h = Math.round(img.naturalHeight * width / img.naturalWidth);
    canvas.width = w; canvas.height = h;
    var g = canvas.getContext('2d');
    g.drawImage(img, 0, 0, w, h);
    var data;
    try { data = g.getImageData(0, 0, w, h); } catch (e) { return false; } // файл открыт без сервера
    var px = data.data, lum = new Float32Array(w * h), red = new Uint8Array(w * h);
    var gain = opts.gain || 1.5, lift = opts.lift || 0.04;
    for (var i = 0; i < w * h; i++) {
      var r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2], a = px[i * 4 + 3] / 255;
      var L = (0.3 * r + 0.59 * gg + 0.11 * b) / 255;
      lum[i] = Math.min(1, Math.pow(L, 0.8) * gain + lift) * a;
      red[i] = (r > 110 && r > gg * 1.7 && r > b * 1.5) ? 1 : 0;
    }
    // Флойд — Стейнберг
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var j = y * w + x, old = lum[j], nv = old > 0.5 ? 1 : 0, err = old - nv;
        lum[j] = nv;
        if (x + 1 < w) lum[j + 1] += err * 7 / 16;
        if (y + 1 < h) {
          if (x > 0) lum[j + w - 1] += err * 3 / 16;
          lum[j + w] += err * 5 / 16;
          if (x + 1 < w) lum[j + w + 1] += err / 16;
        }
      }
    }
    for (var k = 0; k < w * h; k++) {
      var onPx = lum[k] > 0.5;
      if (red[k] && opts.keepRed) { px[k * 4] = 224; px[k * 4 + 1] = 32; px[k * 4 + 2] = 42; px[k * 4 + 3] = onPx ? 255 : 150; }
      else { px[k * 4] = px[k * 4 + 1] = px[k * 4 + 2] = 240; px[k * 4 + 3] = onPx ? 255 : 0; }
    }
    g.putImageData(data, 0, 0);
    return true;
  }

  function withImage(src, cb) {
    var img = new Image();
    img.onload = function () { if (st) cb(img); };
    img.src = src;
  }

  /* ---------- логотип: пиксельные буквы с «потёртым» низом ---------- */

  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function drawLogo(canvas, text) {
    var size = 40, bold = 3, tmp = document.createElement('canvas'), t = tmp.getContext('2d');
    var font = size + 'px "Tiny5", "Courier New", monospace';
    t.font = font;
    var tw = Math.ceil(t.measureText(text).width) + 6 + bold, th = size + 6;
    tmp.width = tw; tmp.height = th;
    t.font = font; t.textBaseline = 'top'; t.fillStyle = '#fff';
    for (var b = 0; b <= bold; b++) t.fillText(text, 3 + b, 3); // жирнее: та же надпись со сдвигом
    var src = t.getImageData(0, 0, tw, th).data;
    // буквы вытягиваем вверх, как у старых терминальных логотипов
    var sy = 1.4, oh = Math.round(th * sy);
    canvas.width = tw; canvas.height = oh;
    var g = canvas.getContext('2d'), out = g.createImageData(tw, oh), o = out.data;
    var top = oh, bottom = 0, rows = [];
    for (var y = 0; y < oh; y++) {
      var syy = Math.min(th - 1, Math.floor(y / sy));
      rows.push(syy);
      for (var x = 0; x < tw; x++) if (src[(syy * tw + x) * 4 + 3] > 110) { if (y < top) top = y; if (y > bottom) bottom = y; }
    }
    for (var yy = 0; yy < oh; yy++) {
      var rel = (yy - top) / Math.max(1, bottom - top); // 0 сверху, 1 снизу
      for (var xx = 0; xx < tw; xx++) {
        if (src[(rows[yy] * tw + xx) * 4 + 3] <= 110) continue;
        // низ букв «осыпается» точками
        var wear = Math.max(0, rel - 0.6) * 1.6 * (0.7 + 0.3 * Math.sin(xx * 0.37 + yy * 0.11));
        if (BAYER[(yy % 4) * 4 + (xx % 4)] / 16 < wear) continue;
        var p = (yy * tw + xx) * 4;
        o[p] = o[p + 1] = o[p + 2] = 245; o[p + 3] = 255;
      }
    }
    g.putImageData(out, 0, 0);
  }

  /* ---------- шум «нет сигнала» ---------- */

  function noise(canvas) {
    var w = 160, h = 90, g = canvas.getContext('2d');
    canvas.width = w; canvas.height = h;
    var img = g.createImageData(w, h), d = img.data, last = 0;
    function frame(t) {
      if (!st || !canvas.isConnected) return;
      if (t - last > 80) { // ~12 кадров в секунду, мягкий серый, без вспышек
        last = t;
        for (var i = 0; i < d.length; i += 4) { var v = 18 + Math.random() * 46; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
        g.putImageData(img, 0, 0);
      }
      if (!st.reduce) st.noiseRaf = requestAnimationFrame(frame);
    }
    frame(1000);
  }

  /* ---------- окна: существа и видео ---------- */

  function openWindow(kind, fromBtn) {
    closeWindow(true);
    var m = st.m, win = st.win, body = '', title = '';
    if (kind === 'creatures') {
      title = 'Любимые существа';
      body = '<div class="ukm-creatures">' + st.m.mains.map(function (c, i) {
        return '<figure class="ukm-cr' + (c.icon ? ' zoomable' : '') + '" tabindex="0" data-i="' + i + '"' + (c.icon ? ' role="button" title="Нажмите, чтобы увеличить"' : '') + '>' +
          '<div class="ukm-cr-pic">' + (c.icon ? '<canvas data-src="' + esc(c.icon) + '" aria-hidden="true"></canvas><img src="' + esc(c.icon) + '" alt="' + esc(c.name) + '">' : '<span class="ukm-cr-none">?</span>') + '</div>' +
          '<figcaption><b>' + esc(c.name || '???') + '</b>' +
          '<span>Объект #' + (i + 1) + '</span>' +
          '<span>Статус: ' + (c.down ? '<em class="err">выведен из строя</em>' : '<em>в строю</em>') + '</span>' +
          '<span>Владелец: ' + esc(st.m.nick || TITLE) + '</span></figcaption></figure>';
      }).join('') + '</div>';
    } else if (kind === 'about') {
      title = 'О себе';
      body = '<div class="ukm-about"><small>' + esc(st.m.nick || TITLE) + ' &gt; о себе</small><p>' + esc(m.about) + '<i class="ukm-caret">_</i></p></div>';
    } else if (kind === 'skins') {
      title = 'Скины';
      body = skinsHtml(m.skins);
    } else if (kind === 'nosignal') {
      title = 'Воспроизведение';
      body = '<div class="ukm-screen ukm-nosignal"><canvas aria-hidden="true"></canvas><p>Нет сигнала<small>видео ещё не загружено</small></p></div>';
    }
    win.innerHTML = '<div class="ukm-win-bar"><span>[ ' + esc(up(title)) + ' ]</span>' +
      '<button type="button" class="ukm-close">Закрыть ✕</button></div><div class="ukm-win-body">' + body + '</div>';
    win.hidden = false;
    st.root.classList.add('win-open');
    st.winFrom = fromBtn || null;
    win.querySelector('.ukm-close').addEventListener('click', function () { closeWindow(); });
    // клик (или Enter/пробел) по существу — картинка открывается крупно
    Array.prototype.forEach.call(win.querySelectorAll('.ukm-cr.zoomable'), function (fig) {
      fig.addEventListener('click', function () { openZoom(Number(fig.getAttribute('data-i')), fig); });
      fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openZoom(Number(fig.getAttribute('data-i')), fig); } });
    });
    // вкладки скинов: EoG / NVS
    Array.prototype.forEach.call(win.querySelectorAll('.ukm-sk-plate'), function (pl) {
      pl.addEventListener('click', function () {
        var t = pl.getAttribute('data-tab');
        Array.prototype.forEach.call(win.querySelectorAll('.ukm-sk-plate'), function (x) { var on = x === pl; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on); });
        Array.prototype.forEach.call(win.querySelectorAll('.ukm-sk-sec'), function (sec) { sec.hidden = sec.getAttribute('data-sk') !== t; });
        var body = win.querySelector('.ukm-win-body'); if (body) body.scrollTop = 0;
        sfx.select();
      });
    });
    Array.prototype.forEach.call(win.querySelectorAll('.ukm-sk-zoom'), function (el) {
      var open = function () { openZoomItem(el.getAttribute('data-src'), el.getAttribute('data-name'), '<span>' + esc(el.getAttribute('data-sub') || '') + '</span>', el); };
      el.addEventListener('click', open);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(); } });
    });
    Array.prototype.forEach.call(win.querySelectorAll('canvas[data-src]'), function (cv) {
      withImage(cv.getAttribute('data-src'), function (img) {
        if (!ditherTo(cv, img, 128, { gain: 1.25, keepRed: true })) cv.remove();
      });
    });
    var nc = win.querySelector('.ukm-nosignal canvas');
    if (nc) noise(nc);
    win.querySelector('.ukm-close').focus({ preventScroll: true });
    fitNames();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames); // после загрузки шрифта размеры другие
  }

  // содержимое окна «Скины»
  function skinsHtml(s) {
    function plate(kind, label, sk) {
      var imgs = (sk.images || []).filter(function (i) { return i.img; }).length;
      return '<button type="button" class="ukm-sk-plate ' + kind + (kind === 'main' ? ' active' : '') + (imgs ? '' : ' empty') + '" data-tab="' + kind + '" aria-pressed="' + (kind === 'main') + '"><small>' + esc(label) + '</small>' +
        '<b class="ukm-sk-tag">' + esc(sk.tag) + '</b><span class="ukm-sk-name">' + esc(sk.name) + '</span>' +
        '<em>' + esc(sk.note) + '</em>' + (imgs ? '' : '<i>Изображения скоро будут</i>') + '</button>';
    }
    function spec(label, name, icon, extra, cls) {
      return '<div class="ukm-sk-spec ' + (cls || '') + '"><div class="ukm-sk-ico' + (icon ? ' ukm-sk-zoom" tabindex="0" role="button" data-src="' + esc(icon) + '" data-name="' + esc(name) + '" data-sub="' + esc(label) : '') + '">' +
        (icon ? '<img src="' + esc(icon) + '" alt="' + esc(name) + '">' : '') + '</div>' +
        '<div><small>' + esc(label) + '</small><b>' + esc(name) + '</b>' + (extra || '') + '</div></div>';
    }
    function section(sk, kind) {
      var h = '<div class="ukm-sk-sec" data-sk="' + kind + '"' + (kind === 'main' ? '' : ' hidden') + '><h3 class="ukm-sk-h">' + (kind === 'main' ? 'Основной скин' : 'Личный скин') + ' · ' + esc(sk.tag) + ' — ' + esc(sk.name) + '</h3><div class="ukm-sk-grid">' + sk.images.map(function (it) {
        if (it.lost || !it.img) return '<figure class="ukm-sk-card lost"><div class="ukm-sk-pic"><span>?</span></div><figcaption>' + esc(it.name) + '<small>данные утеряны</small></figcaption></figure>';
        return '<figure class="ukm-sk-card ukm-sk-zoom" tabindex="0" role="button" title="Нажмите, чтобы увеличить" data-src="' + esc(it.img) + '" data-name="' + esc(it.name) + '" data-sub="' + esc(sk.tag + ' · ' + sk.name) + '">' +
          '<div class="ukm-sk-pic"><img src="' + esc(it.img) + '" alt="' + esc(it.name) + '" loading="lazy"></div><figcaption>' + esc(it.name) + '</figcaption></figure>';
      }).join('') + '</div><div class="ukm-sk-specs">';
      h += spec('Палитра', sk.palette.name, sk.palette.icon, sk.palette.colors ? '<img class="ukm-sk-colors" src="' + esc(sk.palette.colors) + '" alt="Цвета палитры ' + esc(sk.palette.name) + '">' : '');
      h += sk.material ? spec('Материал', sk.material.name, sk.material.icon) : spec('Материал', 'Нет', '', '<span class="ukm-sk-aside">у этих скинов материала нет</span>', 'aside');
      h += spec('Обязательная мутация скина', sk.mutation.name, sk.mutation.icon);
      h += spec('Любимая мутация', sk.favorite.name, sk.favorite.icon, '<span class="ukm-sk-aside">к скину не относится</span>', 'aside');
      return h + '</div></div>';
    }
    return '<div class="ukm-skins"><div class="ukm-sk-plates">' + plate('main', 'Основной скин', s.main) + plate('personal', 'Личный скин', s.personal) + '</div>' + section(s.main, 'main') + section(s.personal, 'personal') + '</div>';
  }

  // длинные названия уменьшаем, чтобы они всегда влезали в одну строку
  function fitNames() {
    if (!st || st.win.hidden) return;
    Array.prototype.forEach.call(st.win.querySelectorAll('.ukm-cr figcaption b'), function (b) {
      b.style.fontSize = '';
      var size = parseFloat(getComputedStyle(b).fontSize);
      while (b.scrollWidth > b.clientWidth + 0.5 && size > 9) { size -= 0.5; b.style.fontSize = size + 'px'; }
    });
  }

  // увеличенная картинка существа поверх меню
  function openZoom(i, fromEl) {
    var c = st.m.mains[i]; if (!c || !c.icon) return;
    openZoomItem(c.icon, c.name, '<span>Объект #' + (i + 1) + ' · ' + (c.down ? '<em class="err">выведен из строя</em>' : '<em>в строю</em>') + '</span>', fromEl);
  }
  function openZoomItem(src, name, subHtml, fromEl) {
    closeZoom(true);
    var z = document.createElement('div');
    z.className = 'ukm-zoom';
    z.innerHTML = '<div class="ukm-zoom-box"><img src="' + esc(src) + '" alt="' + esc(name) + '">' +
      '<div class="ukm-zoom-cap"><b>' + esc(name) + '</b>' + subHtml + '</div>' +
      '<button type="button" class="ukm-close">Закрыть ✕</button></div>';
    z.addEventListener('click', function () { closeZoom(); });
    st.root.appendChild(z);
    st.zoom = z; st.zoomFrom = fromEl || null;
    sfx.open();
    z.querySelector('.ukm-close').focus({ preventScroll: true });
  }
  function closeZoom(silent) {
    if (!st || !st.zoom) return false;
    st.zoom.remove(); st.zoom = null;
    if (!silent) sfx.close();
    if (!silent && st.zoomFrom && document.contains(st.zoomFrom)) { st.quiet = true; st.zoomFrom.focus({ preventScroll: true }); st.quiet = false; }
    return true;
  }

  function closeWindow(silent) {
    closeZoom(true);
    if (!st || st.win.hidden) return;
    cancelAnimationFrame(st.noiseRaf);
    st.win.innerHTML = ''; // заодно останавливает видео
    st.win.hidden = true;
    st.root.classList.remove('win-open');
    if (!silent) sfx.close();
    if (!silent && st.winFrom) { st.quiet = true; st.winFrom.focus({ preventScroll: true }); st.quiet = false; }
  }

  /* ---------- нижняя строка: сообщения терминала ---------- */

  function say(text, warn) {
    var el = st.console;
    clearTimeout(st.typeTimer);
    el.classList.toggle('bad', !!warn);
    if (st.reduce) { el.textContent = '> ' + text; return; }
    var i = 0, full = '> ' + text;
    (function step() {
      el.textContent = full.slice(0, ++i);
      if (i < full.length) st.typeTimer = setTimeout(step, 22);
    })();
  }

  /* ---------- видео на весь экран ----------
     Само видео (и вылет на главную на секунде eject) крутит app.js — так же,
     как раньше на фоне. Сцена только убирает меню, пока оно играет. */

  /* ---------- запуск видео: звук launch.mp3 целиком + красный терминал ----------
     Пока играет sfx/launch.mp3, поверх сцены печатается диагностика огромным красным шрифтом.
     Видео стартует, когда звук закончился (событие ended; запасной таймер = длительность + 0,3 с).
     Esc и кнопка «Выйти» останавливают запуск вместе со звуком. */

  var LAUNCH_FALLBACK = 3500; // если звук не заиграл (громкость 0, браузер не разрешил): столько держим экран, мс

  function launchLines(m) {
    var cores = navigator.hardwareConcurrency ? navigator.hardwareConcurrency + ' ЯДЕР' : 'ОК';
    var mem = navigator.deviceMemory ? (navigator.deviceMemory >= 8 ? '8+ ГБ' : navigator.deviceMemory + ' ГБ') : 'ОК';
    var scr = Math.round(screen.width) + '×' + Math.round(screen.height);
    var rank = (typeof RANKS !== 'undefined' && RANKS[m.rank]) ? up(RANKS[m.rank].one.split(' ')[0]) : 'УЧАСТНИК';
    return [
      '> ПРОВЕРКА СИСТЕМЫ',
      'CPU ...... ' + cores,
      'GPU ...... ОК',
      'RAM ...... ' + mem,
      'ЭКРАН .... ' + scr,
      'ЗВУК ..... ОК',
      'СЕТЬ ..... ' + (navigator.onLine === false ? 'НЕТ' : 'ОК'),
      'ВИДЕО .... H.264 ОК',
      'ДОПУСК ... ' + rank,
      'КАНАЛ .... ОТКРЫТ',
      '> ЗАПУСК'
    ].join('\n');
  }

  function paintLaunch(n) {
    var box = st.launchLog, full = st.launchText;
    box.firstChild.nodeValue = full.slice(0, Math.max(0, Math.min(full.length, n)));
  }

  function endLaunch() {
    clearInterval(st.launchT); clearTimeout(st.launchFb); clearTimeout(st.launchSafe);
    st.launchT = st.launchFb = st.launchSafe = 0;
    var a = st.launchAudio;
    if (a) {
      a.removeEventListener('ended', st.launchEnded);
      a.removeEventListener('loadedmetadata', st.launchMeta);
      a.removeEventListener('error', st.launchErr);
    }
    st.launchAudio = null;
    st.launchEl.hidden = true;
    st.launchEl.classList.remove('credits', 'out');
    st.root.classList.remove('launching');
    st.launching = false;
  }

  // звук закончился (или вышло время): убираем терминал и включаем видео
  function launchDone(btn) {
    if (!st || !st.launching) return;
    endLaunch();
    playVideo(btn);
  }

  // отмена: Esc или «Выйти». keepMusic — не возвращать музыку (мы и так уходим со страницы)
  function cancelLaunch(keepQuiet) {
    if (!st || !st.launching) return;
    sfx.stopFile('launch');
    endLaunch();
    if (!keepQuiet) {
      if (typeof currentMusic !== 'undefined' && currentMusic && typeof startMusic === 'function') startMusic();
      say('ЗАПУСК ОТМЕНЁН');
      if (st.launchFrom) { st.quiet = true; st.launchFrom.focus({ preventScroll: true }); st.quiet = false; }
    }
  }

  // «Воспроизвести»
  function launchVideo(btn) {
    if (st.launching) return;
    if (!st.m.video || typeof vidPlay !== 'function') { playVideo(btn); return; }
    st.launching = true;
    st.launchFrom = btn;
    if (typeof player !== 'undefined') player.pause(); // музыка на паузе, чтобы был слышен звук запуска
    st.launchText = launchLines(st.m);
    st.launchLog.firstChild.nodeValue = st.reduce ? st.launchText : '';
    st.launchEl.classList.remove('credits', 'out'); st.creditsAt = 0;
    // терминал должен допечататься к тому моменту, когда раньше дописывалась строка «СЕТЬ»; остальное время — надпись автора видео
    var netAt = st.launchText.indexOf('СЕТЬ'), netEnd = st.launchText.indexOf('\n', netAt);
    st.launchTypeEnd = netAt < 0 ? 0.5 : Math.max(0.2, Math.min(0.9, (netEnd < 0 ? st.launchText.length : netEnd) / st.launchText.length * 0.9));
    st.launchEl.hidden = false;
    st.root.classList.add('launching');
    say('ЗАПУСК ВОСПРОИЗВЕДЕНИЯ...');

    var a = sfx.file('launch', 1), t0 = performance.now(), fallbackSet = false;
    st.launchAudio = a;
    function done() { launchDone(btn); }
    function armFallback(ms) { if (fallbackSet) return; fallbackSet = true; st.launchFb = setTimeout(done, ms); }
    function noSound() { armFallback(st.reduce ? 800 : LAUNCH_FALLBACK); }
    function dur() { return a && isFinite(a.duration) && a.duration > 0 ? a.duration : 0; }

    if (!a) {
      noSound(); // громкость на нуле
    } else {
      st.launchEnded = function () { done(); };
      st.launchMeta = function () { if (dur()) armFallback(dur() * 1000 + 300); };
      st.launchErr = function () { noSound(); };
      a.addEventListener('ended', st.launchEnded);
      a.addEventListener('loadedmetadata', st.launchMeta);
      a.addEventListener('error', st.launchErr);
      if (dur()) armFallback(dur() * 1000 + 300);
      if (a._p && a._p.catch) a._p.catch(function () { if (st && st.launching) noSound(); }); // браузер не разрешил звук
      st.launchSafe = setTimeout(done, 45000); // страховка: запуск не может зависнуть навсегда
    }

    // печать идёт под звук: сколько текста видно, зависит от того, какая часть звука уже сыграла
    if (!st.reduce) {
      st.launchT = setInterval(function () {
        if (!st || !st.launching) return;
        var p;
        if (a && dur() && !a.paused) p = a.currentTime / dur();
        else p = Math.min(1, (performance.now() - t0) / (dur() ? dur() * 1000 : LAUNCH_FALLBACK));
        paintLaunch(Math.round(Math.min(1, p / st.launchTypeEnd) * st.launchText.length));
        if (p >= st.launchTypeEnd + 0.04 && !st.creditsAt) { st.creditsAt = performance.now(); st.launchEl.classList.add('credits'); } // печать закончена — показываем автора видео
        // за ~0.9 с до конца звука надпись краснеет и резко пропадает
        var total = dur() ? dur() * 1000 : LAUNCH_FALLBACK;
        if (st.creditsAt && (1 - p) * total <= 900 && performance.now() - st.creditsAt > 800) st.launchEl.classList.add('out');
      }, 40);
    }
  }

  // Пока идёт видео и мышь не двигалась IDLE_MS, кнопки плавно прячутся; любое движение их возвращает
  function wake() {
    if (!st) return;
    var h = document.documentElement;
    h.classList.remove('ukm-idle');
    clearTimeout(st.idleT);
    if (st.root.classList.contains('playing')) {
      st.idleT = setTimeout(function () { if (st && st.root.classList.contains('playing')) h.classList.add('ukm-idle'); }, IDLE_MS);
    }
  }

  function playVideo(btn) {
    var m = st.m;
    if (!m.video || typeof vidPlay !== 'function') { openWindow('nosignal', btn); say('НЕТ СИГНАЛА', true); return; }
    closeWindow(true);
    st.playFrom = btn;
    if (typeof player !== 'undefined') player.pause(); // музыка на паузу, пока играет видео
    vidPlay(m);
    var srcA = st.root.querySelector('.ukm-src');
    if (srcA && m.video && m.video.url) { srcA.href = m.video.url; srcA.textContent = m.video.title || m.video.url; srcA.hidden = false; } // кликабельное название оригинала
    st.root.classList.add('playing');
    document.documentElement.classList.add('ukm-playing');
    wake();
    st.root.querySelector('.ukm-stop').focus({ preventScroll: true });
    clearInterval(st.watch);
    if (st.endH && vid.el) { vid.el.removeEventListener('ended', st.endH); vid.el.removeEventListener('timeupdate', st.endH); }
    st.endH = function () { // терминал: в секунду video.outro (сразу после белой вспышки) или, если её нет, когда видео кончилось
      if (!st || st.outro || !st.root.classList.contains('playing') || (vid.cfg && Number(vid.cfg.eject) > 0)) return;
      var at = vid.cfg && Number(vid.cfg.outro) > 0 ? Number(vid.cfg.outro) : 0;
      if (vid.el.ended || (at && vid.el.currentTime >= at)) startOutro();
    };
    if (vid && vid.el) { vid.el.addEventListener('ended', st.endH); vid.el.addEventListener('timeupdate', st.endH); }
    st.watch = setInterval(function () { // видео остановилось не само — возвращаем меню
      if (st && !st.outro && typeof vidPlaying === 'function' && !vidPlaying()) stopVideo();
    }, 500);
  }

  function stopVideo() {
    if (!st || !st.root.classList.contains('playing')) return;
    clearInterval(st.watch);
    if (st.endH && typeof vid !== 'undefined' && vid.el) { vid.el.removeEventListener('ended', st.endH); vid.el.removeEventListener('timeupdate', st.endH); }
    if (typeof vidStop === 'function' && typeof vidPlaying === 'function' && vidPlaying()) vidStop();
    st.root.classList.remove('playing');
    document.documentElement.classList.remove('ukm-playing');
    wake();
    if (typeof currentMusic !== 'undefined' && currentMusic && typeof startMusic === 'function') startMusic(); // музыка продолжается
    sfx.close();
    say('ВОСПРОИЗВЕДЕНИЕ ОСТАНОВЛЕНО');
    if (st.playFrom) { st.quiet = true; st.playFrom.focus({ preventScroll: true }); st.quiet = false; }
  }

  /* ---------- терминал после конца видео ----------
     Когда видео доиграло, на OUTRO_MS поверх сцены появляется красно-оранжевый терминал:
     весь текст печатается очень быстро (за OUTRO_TYPE_MS), на экране растут помехи, играет sfx/outro.mp3.
     Потом выброс на главную. Esc, Enter, пробел или нажатие мышью пропускают терминал.
     (Если у видео задан eject, зрителя выбрасывает раньше, и терминал не показывается.) */

  var OUTRO_MS = 2000, OUTRO_TYPE_MS = 1300;
  var OUTRO = [ // 'w' — предупреждение (оранжевый), 'e' — ошибка (красный)
    ['w', 'ПРЕДУПРЕЖДЕНИЕ: СЕАНС ЗАВЕРШЁН'],
    ['w', 'ЗАПУСК ДИАГНОСТИКИ'],
    ['e', 'ОШИБКА: КАНАЛ ВИДЕО НЕ ОТВЕЧАЕТ'],
    ['e', 'ОШИБКА: ЗВУКОВОЙ МОДУЛЬ НЕ ОТВЕЧАЕТ'],
    ['w', 'ПОПЫТКА УДЕРЖАТЬ СОЕДИНЕНИЕ'],
    ['e', 'ОШИБКА: УЗЕЛ CWS-07 НЕ ОТВЕЧАЕТ'],
    ['e', 'НЕДОСТАТОЧНО СИГНАЛА.'],
    ['e', 'НЕДОСТАТОЧНО СИГНАЛА.'],
    ['w', 'ЗАПУСК ПРОТОКОЛА ВЫХОДА'],
    ['w', 'ПОИСК ГЛАВНОГО МЕНЮ'],
    ['e', '! СБОЙ СВЯЗИ !'],
    ['e', '! СБОЙ СВЯЗИ !'],
    ['e', '! СБОЙ СВЯЗИ !'],
    ['e', '-!- ОТКЛЮЧЕНИЕ НЕИЗБЕЖНО -!-'],
    ['w', 'ВОЗВРАТ В ГЛАВНОЕ МЕНЮ...']
  ];
  var OUTRO_CHARS = OUTRO.reduce(function (n, l) { return n + l[1].length; }, 0);

  function outroPaint(rows, n) {
    var left = n;
    rows.forEach(function (d, i) {
      var t = OUTRO[i][1], k = Math.max(0, Math.min(t.length, left));
      left -= t.length;
      d.textContent = t.slice(0, k) + (k > 0 && k < t.length ? '█' : '');
    });
  }

  // помехи: тёмно-красные и серые блоки-«битые куски» и тонкие линии, их с каждым кадром больше
  function outroNoise(g, w, h, k) {
    g.clearRect(0, 0, w, h);
    var blocks = 2 + Math.round(k * 16), cols = ['rgba(150,12,12,', 'rgba(70,70,70,', 'rgba(255,90,40,'];
    for (var i = 0; i < blocks; i++) {
      var bw = (0.06 + Math.random() * 0.28) * w, bh = (0.008 + Math.random() * 0.05) * h;
      g.fillStyle = cols[Math.floor(Math.random() * 3)] + (0.12 + Math.random() * 0.3) + ')';
      g.fillRect(Math.random() * (w - bw), Math.random() * (h - bh), bw, bh);
    }
    g.fillStyle = 'rgba(255,255,255,.1)';
    for (var j = 0; j < 3 + k * 6; j++) g.fillRect(0, Math.random() * h, w, 1 + Math.random() * 1.5);
  }

  function startOutro() {
    if (!st || st.outro) return;
    st.outro = true;
    clearInterval(st.watch); clearInterval(st.launchT); clearTimeout(st.idleT);
    var el = st.outroEl, log = st.outroLog, cv = st.outroFx;
    log.textContent = '';
    var rows = OUTRO.map(function (l) { var d = document.createElement('div'); d.className = 'l ' + l[0]; log.appendChild(d); return d; });
    el.hidden = false;
    st.root.classList.add('outro');
    st.root.classList.remove('playing');
    document.documentElement.classList.remove('ukm-playing', 'ukm-idle'); // прячем кнопки и ползунок, остаётся только терминал
    sfx.file('outro', 1);

    var g = cv.getContext('2d'), w = cv.width = window.innerWidth, h = cv.height = window.innerHeight, t0 = performance.now();
    if (st.reduce) outroPaint(rows, OUTRO_CHARS); // без анимации: сразу весь текст
    else {
      st.outroT = setInterval(function () {
        if (!st) return;
        var e = performance.now() - t0, k = Math.min(1, e / OUTRO_MS);
        outroPaint(rows, Math.round(Math.min(1, e / OUTRO_TYPE_MS) * OUTRO_CHARS));
        outroNoise(g, w, h, k);
        log.style.transform = Math.random() < 0.25 ? 'translate(' + ((Math.random() - 0.5) * 16 * k).toFixed(1) + 'px,0)' : 'none'; // строки дёргаются вбок
      }, 40);
    }
    st.outroEnd = setTimeout(function () { finishOutro(false); }, OUTRO_MS);
  }

  function finishOutro(skipped) {
    if (!st || !st.outro) return;
    clearInterval(st.outroT); clearTimeout(st.outroEnd);
    if (skipped) sfx.stopFile('outro');
    st.outroLeaving = true;
    location.hash = '#hub';
  }

  /* ---------- меню ---------- */

  function act(btn) {
    var a = btn.getAttribute('data-act');
    if (st.launching) { // идёт запуск: нажатия блокируем, работает только «Выйти»
      if (a !== 'exit') return;
      cancelLaunch(true);
    }
    if (a === 'video') launchVideo(btn);
    else if (a === 'about' && st.m.about) { sfx.open(); openWindow('about', btn); say('ЗАГРУЖЕНО: О СЕБЕ'); }
    else if (a === 'skins' && st.m.skins) { sfx.open(); openWindow('skins', btn); say('ЗАГРУЖЕНЫ СКИНЫ'); }
    else if (a === 'creatures') { sfx.open(); openWindow('creatures', btn); say('ЗАГРУЖЕНО СУЩЕСТВ: ' + st.m.mains.length); }
    else if (a === 'exit') {
      if (st.leaving) return;
      st.leaving = true;
      sfx.file('exit', 1);
      say('ВЫХОД В ГЛАВНОЕ МЕНЮ...');
      if (st.reduce) { location.hash = '#hub'; return; }
      st.root.classList.add('tvoff'); // экран гаснет, как старый телевизор
      later(function () { location.hash = '#hub'; }, 650);
    }
    else if (a === 'stub') {
      sfx.deny();
      say(up(btn.textContent) + ': ' + STUB, true);
      btn.classList.remove('deny'); void btn.offsetWidth; btn.classList.add('deny');
    }
  }

  function menuHtml(m) {
    var rank = (typeof RANKS !== 'undefined' && RANKS[m.rank]) ? RANKS[m.rank].one : '';
    var h = '<div class="ukm-menu">';
    if (m.logo) {
      // картинка-надпись: белая основа + белые копии для глитча и полосы помех
      var white = esc(m.logo);
      h += '<h1 class="ukm-logo has-img"><span class="ukm-logo-art" aria-hidden="true">' +
        '<img class="lg-base" src="' + white + '" alt="" draggable="false">' +
        '<img class="lg-ghost" src="' + white + '" alt="" draggable="false">' +
        '<img class="lg-noise" src="' + white + '" alt="" draggable="false"></span>' +
        '<span class="ukm-sr">' + esc(m.nick || TITLE) + '</span></h1>';
    } else {
      h += '<h1 class="ukm-logo"><canvas aria-hidden="true"></canvas><span class="ukm-sr">' + esc(m.nick || TITLE) + '</span></h1>';
    }
    h += '<div class="ukm-sub">' + esc(up(rank || 'профиль')) + ' ГОТОВ</div>';
    h += '<div class="ukm-status"><span>ПРОФИЛЬ <b class="ukm-hl">' + esc(up(PROFILE_NAME)) + '</b> ЗАГРУЖЕН</span><span>ДИАГНОСТИКА...ОК</span><span>ОЖИДАНИЕ КОМАНДЫ<i class="ukm-caret">_</i></span></div>';
    h += '<nav class="ukm-btns" aria-label="Меню профиля">';
    BUTTONS.forEach(function (b, i) {
      var style = ' style="--i:' + i + '"';
      if (b.act === 'profile') {
        if (m.profile) h += '<a class="ukm-btn" href="' + esc(m.profile) + '" target="_blank" rel="noopener noreferrer"' + style + '>' + esc(b.label) + '</a>';
        else h += '<button type="button" class="ukm-btn" data-act="stub"' + style + '>' + esc(b.label) + '</button>';
      } else {
        h += '<button type="button" class="ukm-btn" data-act="' + b.act + '"' + style + '>' + esc(b.label) + '</button>';
      }
    });
    h += '</nav>';
    h += '<div class="ukm-foot"><span>СВЯЗЬ С НЕБОМ...ОК</span><span class="ukm-console" aria-live="polite"></span></div>';
    h += '</div>';
    return h;
  }

  function figureHtml(m) {
    var rank = (typeof RANKS !== 'undefined' && RANKS[m.rank]) ? up(RANKS[m.rank].one) : '';
    var notes = [
      ['n1', 'Визуальный модуль', ['Проверка...', 'Изображение: ОК', 'Режим: 1 бит']],
      ['n2', 'Модуль основателя', ['Ранг: ' + rank, 'Статус: в сети']],
      ['n3', 'Модуль существ', m.mains.map(function (c) { // длинные имена обрезаем, чтобы запись влезала у края экрана
        var nm = up(c.name); if (nm.length > 9) nm = nm.slice(0, 9).replace(/\s+$/, '') + '…';
        return nm + (c.down ? ': СБОЙ' : ': ОК');
      })],
      ['n4', 'Модуль связи', [m.profile ? 'Roblox: подключён' : 'Roblox: нет данных', 'Канал: открыт']]
    ];
    var h = '<div class="ukm-figure" aria-hidden="true"><div class="ukm-pic"><canvas></canvas><i></i><i></i><i></i><i></i></div>';
    notes.forEach(function (n) {
      h += '<div class="ukm-note ' + n[0] + '"><b>' + esc(up(n[1])) + '</b>' + n[2].map(function (s) { return '<span' + (/СБОЙ/.test(up(s)) ? ' class="err"' : '') + '>' + esc(up(s)) + '</span>'; }).join('') + '</div>';
    });
    return h + '</div>';
  }

  /* ---------- загрузка ---------- */

  function bootLines(m) {
    var rank = (typeof RANKS !== 'undefined' && RANKS[m.rank]) ? up(RANKS[m.rank].one) : '—';
    return [
      ['CWS//ТЕРМИНАЛ', 'ВЕРСИЯ 2.7'],
      [''],
      ['ПРОВЕРКА ПАМЯТИ:', 'ОК'],
      ['ПОИСК ПРОФИЛЯ:', m.nick || TITLE],
      ['РАНГ:', rank],
      ['ОБЪЕКТЫ:', 'НАЙДЕНО ' + m.mains.length],
      ['СВЯЗЬ С НЕБОМ:', 'УСТАНОВЛЕНА'],
      [''],
      ['КОСЕРИТЬ ЭТО ВЕСЕЛО.', '', 'red'],
      ['ИГРОКИ ОБРЕЧЕНЫ.', '', 'red'],
      ['СЕРВЕР ПОЛОН ИГРОКАМИ.', '', 'red']
    ];
  }

  // времена тиков печати из sfx/terminal.mp3 (секунды от начала записи)
  var TERM_TICKS = [0.02,0.05,0.1,0.14,0.18,0.22,0.27,0.33,0.59,0.82,1.1,1.33,1.38,1.4,1.45,1.49,2.32,2.36,2.4,2.45,2.49,2.55,2.6,2.66,2.92,3.18,3.44,3.67,3.71,3.75,3.78,3.82,3.86,3.88,3.93,3.99,4.05,4.12,4.16,4.2,4.24,4.29,4.35,4.39,4.42,4.46,4.5,4.54,4.57,4.63,4.67,5.47,5.51,5.55,5.62,5.66,5.72,5.75,5.81,5.85,5.89,5.93,6.19,6.42,6.68,6.94,6.96,7.0,7.04,7.07,7.11,7.16,7.2,7.24,7.3,7.35,7.39,7.43,7.48,7.54,7.58,7.61,7.65,7.69,7.73,7.75,7.8,7.86,7.92,7.97,8.01,8.07,8.11,8.16,8.22,8.26,8.29,8.37,8.41,8.44,8.5,8.54,9.72,9.76,9.81,9.83,9.87,9.93,9.96,10.0,10.04,10.1,10.15,10.94,10.98,11.03,11.07,11.11,11.15,11.22,11.26,11.3,11.32,11.39,11.43,12.95,12.99,13.04,13.08,13.12,13.16,13.21,13.27,13.34,13.4,13.44,13.46,13.51,13.55,13.59,13.63,13.68,13.72,13.78,13.82,15.37,15.43,15.47,15.51,15.54,15.58,15.62,15.66,15.69,15.73,15.77,15.81,15.86,15.9,15.96,16.0,16.05,16.09,16.15,16.2,16.24,16.28,16.31,16.37,17.91,17.95,18.01,18.06,18.12,18.16,18.21,18.27,18.31,18.35,18.38,18.41,18.44,18.48,18.51,20.04,20.09,20.15,20.19,20.24,20.3,20.34,20.39,20.43,20.48,20.54,20.56,21.7,21.73,21.79,21.86,22.1,22.14,22.18,22.21,22.27,22.31,22.39,22.42,22.46,22.52,22.57,23.11];

  // делит тики на n пачек по самым длинным паузам: одна пачка = одна строка терминала
  function splitTicks(T, n) {
    if (n <= 1) return [T];
    var gaps = [];
    for (var i = 0; i < T.length - 1; i++) gaps.push({ i: i, g: T[i + 1] - T[i] });
    var cuts = gaps.sort(function (a, b) { return b.g - a.g; }).slice(0, n - 1).map(function (x) { return x.i; }).sort(function (a, b) { return a - b; });
    var out = [], from = 0;
    cuts.forEach(function (c) { out.push(T.slice(from, c + 1)); from = c + 1; });
    out.push(T.slice(from));
    return out;
  }

  function runBoot(m) {
    var boot = st.boot, lines = bootLines(m);
    boot.innerHTML = '<div class="ukm-boot-text">' + lines.map(function (l) {
      return '<div class="ukm-line' + (l[2] ? ' ' + l[2] : '') + '"><span>' + esc(l[0]) + '</span><span>' + esc(l[1] || '') + '</span></div>';
    }).join('') + '<div class="ukm-press">[ НАЖМИТЕ ЛЮБУЮ КЛАВИШУ ]</div></div>';
    st.root.setAttribute('data-state', 'boot');
    var rows = boot.querySelectorAll('.ukm-line'), i = 0, finished = false, finishedEarly = false;
    var full = Array.prototype.map.call(rows, function (r) { return [r.children[0].textContent, r.children[1].textContent]; });
    // мигающая палочка «|» — каретка: стоит в конце печатаемой строки, а потом переезжает к «нажмите любую клавишу»
    var caret = document.createElement('i'); caret.className = 'ukm-caret'; caret.textContent = '|';
    var curRow = null;
    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(st.bootTimer);
      sfx.fade('terminal', 200);
      sfx.hum.start(finishedEarly ? 400 : 700); // шум остаётся, пока не нажмут клавишу
      Array.prototype.forEach.call(rows, function (r, k) { r.children[0].textContent = full[k][0]; r.children[1].textContent = full[k][1]; r.classList.add('on'); });
      if (curRow) curRow.classList.remove('cur');
      caret.classList.add('idle');
      boot.querySelector('.ukm-press').appendChild(caret);
      boot.classList.add('ready');
      // терминал сам не закрывается: меню откроется только после нажатия
    }
    // Печать привязана к звуку sfx/terminal.mp3: каждая строка занимает свою пачку тиков из записи
    // (TERM_TICKS — времена тиков в секундах), буквы появляются ровно под тики.
    var rowsIdx = [], k;
    for (k = 0; k < rows.length; k++) { if (full[k][0] || full[k][1]) rowsIdx.push(k); else rows[k].classList.add('on'); }
    var segs = splitTicks(TERM_TICKS, rowsIdx.length), plan = [], endAt = 0;
    rowsIdx.forEach(function (rk, n) {
      var len = full[rk][0].length + full[rk][1].length, seg = segs[n];
      for (var j = 1; j <= len; j++) plan.push({ row: rk, c: j, len: len, t: seg[Math.max(0, Math.ceil(j / len * seg.length) - 1)] * 1000 });
      endAt = Math.max(endAt, seg[seg.length - 1] * 1000);
    });
    var pi = 0, t0 = 0, audio = null;
    function paint(rk, c) {
      var l0 = full[rk][0].length;
      rows[rk].children[0].textContent = full[rk][0].slice(0, c);
      rows[rk].children[1].textContent = c > l0 ? full[rk][1].slice(0, c - l0) : '';
      rows[rk].classList.add('on');
      if (curRow !== rows[rk]) { if (curRow) curRow.classList.remove('cur'); curRow = rows[rk]; curRow.classList.add('cur'); }
      rows[rk].children[c > l0 ? 1 : 0].appendChild(caret); // палочка за последней напечатанной буквой
    }
    function tick() {
      if (finished) { clearInterval(st.bootTimer); return; }
      // запись терминала подходит к концу: шум плавно перетекает в зацикленный hum.mp3
      if (audio && !audio.paused && isFinite(audio.duration) && audio.currentTime > audio.duration - 0.8) sfx.hum.start(700);
      var now = (audio && !audio.paused && audio.currentTime > 0) ? audio.currentTime * 1000 : performance.now() - t0;
      while (pi < plan.length && plan[pi].t <= now) { paint(plan[pi].row, plan[pi].c); pi++; }
      if (pi >= plan.length) { clearInterval(st.bootTimer); later(finish, 250); }
    }
    function startTyping() {
      rowsIdx.forEach(function (rk) { rows[rk].children[0].textContent = ''; rows[rk].children[1].textContent = ''; });
      audio = sfx.file('terminal', 0.7);
      t0 = performance.now();
      st.bootTimer = setInterval(tick, 16);
    }
    st.bootSkip = function () { if (!finished) { finishedEarly = pi < plan.length; finish(); } else enterMenu(); };
    // терминал печатается заново при каждом открытии профиля
    if (st.reduce) finish(); else startTyping();
  }

  function enterMenu() {
    if (!st || st.root.getAttribute('data-state') !== 'boot') return;
    clearTimeout(st.autoGo);
    sfx.hum.stop(450); // шум глушится плавно, как только нажали клавишу
    st.root.setAttribute('data-state', st.reduce ? 'menu' : 'leaving');
    later(function () {
      st.root.setAttribute('data-state', 'menu');
      if (st.m && st.m.music && typeof setMusic === 'function') setMusic(st.m.music); // музыка — только после загрузки
      sfx.file('buttons', 1); // звук появления кнопок
      var first = st.root.querySelector('.ukm-btn');
      st.quiet = true; // первую кнопку выделяем без писка
      if (first && !(window.matchMedia && window.matchMedia('(hover: none)').matches)) first.focus({ preventScroll: true });
      st.quiet = false;
    }, st.reduce ? 0 : 320);
  }

  /* ---------- управление ---------- */

  function onKey(e) {
    if (!st) return;
    var state = st.root.getAttribute('data-state');
    if (state === 'boot') {
      if (e.key === 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault(); st.bootSkip(); return;
    }
    if (st.outro) { // идёт терминал после видео: Esc, Enter или пробел пропускают его
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finishOutro(true); }
      return;
    }
    if (st.launching) { // во время запуска работает только Esc
      if (e.key === 'Escape') { e.preventDefault(); cancelLaunch(); }
      return;
    }
    if (e.key === 'Escape' && st.root.classList.contains('playing')) { e.preventDefault(); stopVideo(); return; }
    if (e.key === 'Escape' && st.zoom) { e.preventDefault(); closeZoom(); return; }
    if (e.key === 'Escape' && !st.win.hidden) { e.preventDefault(); closeWindow(); return; }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && st.win.hidden) {
      var btns = Array.prototype.slice.call(st.root.querySelectorAll('.ukm-btn'));
      var k = btns.indexOf(document.activeElement);
      k = k < 0 ? 0 : (k + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
      btns[k].focus({ preventScroll: true });
      e.preventDefault();
    }
  }

  function onMove(e) {
    if (!st || st.reduce) return;
    st.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    st.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!st.raf) st.raf = requestAnimationFrame(tick);
  }
  function tick() {
    if (!st) return;
    st.mx += (st.tx - st.mx) * 0.08;
    st.my += (st.ty - st.my) * 0.08;
    st.grid.style.transform = 'translate3d(' + (-st.mx * 14).toFixed(2) + 'px,' + (-st.my * 9).toFixed(2) + 'px,0) scale(1.04)';
    st.fig.style.transform = 'translate3d(' + (st.mx * 8).toFixed(2) + 'px,' + (st.my * 6).toFixed(2) + 'px,0)';
    st.raf = (Math.abs(st.tx - st.mx) + Math.abs(st.ty - st.my) > 0.002) ? requestAnimationFrame(tick) : 0;
  }

  /* ---------- сцена ---------- */

  SCENES.ultrakill = {
    manualVideo: true, // видео не включается само, только кнопкой «Воспроизвести»
    holdMusic: true,   // музыка не играет на экране загрузки: её включает enterMenu()
    mount: function (stage) {
      loadFonts();
      var root = document.createElement('div');
      root.className = 'ukm';
      root.setAttribute('data-state', 'boot');
      root.innerHTML = diagram() + '<div class="ukm-fig-slot"></div><div class="ukm-menu-slot"></div>' +
        '<section class="ukm-win" role="dialog" aria-modal="false" hidden></section>' +
        '<button type="button" class="ukm-stop">[ ESC ] Остановить</button>' +
        '<a class="ukm-src" target="_blank" rel="noopener" hidden></a>' +
        '<div class="ukm-launch" hidden aria-hidden="true"><div class="ukm-launch-log">&nbsp;<i class="ukm-launch-cur">_</i></div><div class="ukm-launch-credit"><small>VIDEO BY</small><strong data-text="ICHELLOR">ICHELLOR</strong></div><div class="ukm-launch-hint">[ ESC ] отмена</div></div>' +
        '<div class="ukm-outro" hidden aria-hidden="true"><canvas class="ukm-outro-fx"></canvas><div class="ukm-outro-log"></div></div>' +
        '<div class="ukm-boot" role="status"></div><div class="ukm-crt" aria-hidden="true"></div>';
      stage.insertBefore(root, stage.firstChild);
      document.documentElement.classList.add('ukm-on');
      st = {
        stage: stage, root: root, timers: [], off: [],
        grid: root.querySelector('.ukm-grid'), win: root.querySelector('.ukm-win'), boot: root.querySelector('.ukm-boot'),
        reduce: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
        mx: 0, my: 0, tx: 0, ty: 0, raf: 0, noiseRaf: 0, watch: 0,
        outro: false, outroT: 0, outroEnd: 0, endH: null,
        launching: false, launchT: 0, launchFb: 0, launchSafe: 0, launchAudio: null, launchText: '', launchFrom: null
      };
      st.outroEl = root.querySelector('.ukm-outro');
      st.outroLog = root.querySelector('.ukm-outro-log');
      st.outroFx = root.querySelector('.ukm-outro-fx');
      st.outroEl.addEventListener('pointerdown', function () { finishOutro(true); });
      st.launchEl = root.querySelector('.ukm-launch');
      st.launchLog = root.querySelector('.ukm-launch-log');
      st.launchLog.firstChild.nodeValue = '';
      if (st.reduce) root.classList.add('ukm-still');
      on(document, 'keydown', onKey);
      on(window, 'resize', fitNames);
      on(window, 'pointermove', onMove, { passive: true });
      ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) { on(window, ev, wake, { passive: true }); });
      on(root, 'click', function (e) {
        if (root.getAttribute('data-state') === 'boot') { st.bootSkip(); return; }
        if (e.target.closest('.ukm-stop')) { stopVideo(); return; }
        var b = e.target.closest('button.ukm-btn');
        if (e.target.closest('a.ukm-btn')) sfx.select();
        if (b) act(b);
      });
      on(root, 'focusin', function (e) {
        var b = e.target.closest && e.target.closest('.ukm-btn');
        if (b && !b.classList.contains('sel') && !st.quiet && root.getAttribute('data-state') === 'menu') sfx.hover();
        if (b) Array.prototype.forEach.call(root.querySelectorAll('.ukm-btn'), function (x) { x.classList.toggle('sel', x === b); });
      });
      on(root, 'pointerover', function (e) {
        var b = e.target.closest && e.target.closest('.ukm-btn');
        if (b && root.getAttribute('data-state') === 'menu') b.focus({ preventScroll: true });
      });
    },

    decorate: function (app, m) {
      if (!st || !m) return;
      st.m = m;
      closeWindow(true);
      st.root.classList.remove('playing');
      var root = st.root;
      root.querySelector('.ukm-menu-slot').innerHTML = menuHtml(m);
      root.querySelector('.ukm-fig-slot').innerHTML = figureHtml(m);
      st.fig = root.querySelector('.ukm-figure');
      st.console = root.querySelector('.ukm-console');
      var logo = root.querySelector('.ukm-logo canvas');
      if (logo) fontsReady('40px "Tiny5"', function () { if (st && logo.isConnected) drawLogo(logo, m.nick || TITLE); });
      if (m.figure) {
        // готовая картинка: показываем как есть, без размытия и фильтров
        var fim = document.createElement('img');
        fim.src = m.figure; fim.alt = ''; fim.className = 'ukm-figimg';
        root.querySelector('.ukm-pic').classList.add('has-fig'); // прозрачный фон: за фигурой видна схема
        var fcv = root.querySelector('.ukm-pic canvas');
        if (fcv) fcv.replaceWith(fim);
      } else if (m.avatar) {
        withImage(m.avatar, function (img) {
          var cv = root.querySelector('.ukm-pic canvas');
          if (!cv || !ditherTo(cv, img, 220, { gain: 1.7, lift: 0.05, keepRed: true })) {
            // без сервера (file://) браузер не даёт читать пиксели — показываем как есть, в ч/б
            var im = document.createElement('img');
            im.src = m.avatar; im.alt = '';
            if (cv) cv.replaceWith(im);
          }
        });
      } else {
        root.querySelector('.ukm-pic').classList.add('empty');
      }
      runBoot(m);
    },

    unmount: function () {
      if (!st) return;
      clearInterval(st.watch);
      clearInterval(st.launchT); clearTimeout(st.launchFb); clearTimeout(st.launchSafe); clearTimeout(st.idleT);
      clearInterval(st.outroT); clearTimeout(st.outroEnd);
      if (st.endH && typeof vid !== 'undefined' && vid.el) { vid.el.removeEventListener('ended', st.endH); vid.el.removeEventListener('timeupdate', st.endH); }
      sfx.stop();
      document.documentElement.classList.remove('ukm-playing', 'ukm-idle');
      st.win.innerHTML = '';
      cancelAnimationFrame(st.raf);
      cancelAnimationFrame(st.noiseRaf);
      clearTimeout(st.typeTimer);
      st.timers.forEach(clearTimeout);
      st.off.forEach(function (f) { f(); });
      st.root.remove();
      st.stage.classList.remove('scene-ultrakill');
      document.documentElement.classList.remove('ukm-on');
      st = null;
    }
  };
})();
