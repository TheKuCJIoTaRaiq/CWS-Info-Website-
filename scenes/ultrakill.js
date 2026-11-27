/* ============================================================
   СЦЕНА «ГЛАВНОЕ МЕНЮ» — страница TheKuCJloTa (Кислота).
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
  var TITLE = 'TheKuCJloTa'; // запасной вариант, обычно берётся ник
  var FONTS = 'https://fonts.googleapis.com/css2?family=Tiny5&family=Geist+Mono:wght@400;500;700&display=swap'; // Tiny5 — логотип и схема, Geist Mono — кнопки и текст

  // act: video | profile | creatures | exit | stub
  var BUTTONS = [
    { label: 'Воспроизвести',     act: 'video' },
    { label: 'Перейти в профиль', act: 'profile' },
    { label: 'О себе',            act: 'stub' },
    { label: 'Любимые существа',  act: 'creatures' },
    { label: 'Скины',             act: 'stub' },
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
      if (document.fonts && document.fonts.load) document.fonts.load(spec, 'TheKuCJloTa').then(go, go);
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
        out.push('<text x="' + b.cx.toFixed(1) + '" y="' + (b.cy + 5).toFixed(1) + '">' + esc(text) + '</text>');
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
    h += '<g class="ukm-wires">' + wires.map(function (d) { return '<path d="' + d + '" marker-end="url(#ukmArrow)"/>'; }).join('') + '</g>';
    h += '<g class="ukm-boxes">' + out.join('') + '</g>';
    // по проводам бегают импульсы
    h += '<g class="ukm-pulses">';
    for (var p = 0; p < Math.min(9, wires.length); p++) {
      var d = wires[Math.floor(rnd() * wires.length)];
      h += '<rect x="-3" y="-3" width="6" height="6"><animateMotion dur="' + (2.6 + rnd() * 3).toFixed(1) + 's" begin="' + (rnd() * 4).toFixed(1) +
        's" repeatCount="indefinite" path="' + d + '"/></rect>';
    }
    h += '</g></svg>';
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
        return '<figure class="ukm-cr" tabindex="0">' +
          '<div class="ukm-cr-pic">' + (c.icon ? '<canvas data-src="' + esc(c.icon) + '" aria-hidden="true"></canvas><img src="' + esc(c.icon) + '" alt="' + esc(c.name) + '">' : '<span class="ukm-cr-none">?</span>') + '</div>' +
          '<figcaption><b>' + esc(c.name || '???') + '</b>' +
          '<span>Мейн существо #' + (i + 1) + '</span>' +
          '<span>Статус: <em>в строю</em></span>' +
          '<span>Владелец: ' + esc(st.m.nick || TITLE) + '</span></figcaption></figure>';
      }).join('') + '</div>';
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
    Array.prototype.forEach.call(win.querySelectorAll('canvas[data-src]'), function (cv) {
      withImage(cv.getAttribute('data-src'), function (img) {
        if (!ditherTo(cv, img, 128, { gain: 1.25, keepRed: true })) cv.remove();
      });
    });
    var nc = win.querySelector('.ukm-nosignal canvas');
    if (nc) noise(nc);
    win.querySelector('.ukm-close').focus({ preventScroll: true });
  }

  function closeWindow(silent) {
    if (!st || st.win.hidden) return;
    cancelAnimationFrame(st.noiseRaf);
    st.win.innerHTML = ''; // заодно останавливает видео
    st.win.hidden = true;
    st.root.classList.remove('win-open');
    if (!silent && st.winFrom) st.winFrom.focus({ preventScroll: true });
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

  function playVideo(btn) {
    var m = st.m;
    if (!m.video || typeof vidPlay !== 'function') { openWindow('nosignal', btn); say('НЕТ СИГНАЛА', true); return; }
    closeWindow(true);
    st.playFrom = btn;
    vidPlay(m);
    st.root.classList.add('playing');
    document.documentElement.classList.add('ukm-playing');
    st.root.querySelector('.ukm-stop').focus({ preventScroll: true });
    clearInterval(st.watch);
    st.watch = setInterval(function () { // видео кончилось само — возвращаем меню
      if (st && typeof vidPlaying === 'function' && !vidPlaying()) stopVideo();
    }, 500);
  }

  function stopVideo() {
    if (!st || !st.root.classList.contains('playing')) return;
    clearInterval(st.watch);
    if (typeof vidStop === 'function' && typeof vidPlaying === 'function' && vidPlaying()) vidStop();
    st.root.classList.remove('playing');
    document.documentElement.classList.remove('ukm-playing');
    say('ВОСПРОИЗВЕДЕНИЕ ОСТАНОВЛЕНО');
    if (st.playFrom) st.playFrom.focus({ preventScroll: true });
  }

  /* ---------- меню ---------- */

  function act(btn) {
    var a = btn.getAttribute('data-act');
    if (a === 'video') playVideo(btn);
    else if (a === 'creatures') { openWindow('creatures', btn); say('ЗАГРУЖЕНО СУЩЕСТВ: ' + st.m.mains.length); }
    else if (a === 'exit') { say('ВЫХОД В ГЛАВНОЕ МЕНЮ...'); later(function () { location.hash = '#hub'; }, st.reduce ? 0 : 260); }
    else if (a === 'stub') {
      say(up(btn.textContent) + ': ' + STUB, true);
      btn.classList.remove('deny'); void btn.offsetWidth; btn.classList.add('deny');
    }
  }

  function menuHtml(m) {
    var rank = (typeof RANKS !== 'undefined' && RANKS[m.rank]) ? RANKS[m.rank].one : '';
    var h = '<div class="ukm-menu">';
    h += '<h1 class="ukm-logo"><canvas aria-hidden="true"></canvas><span class="ukm-sr">' + esc(m.nick || TITLE) + '</span></h1>';
    h += '<div class="ukm-sub">' + esc(up(rank || 'профиль').replace(/\s+/g, '_')) + ' ГОТОВ</div>';
    h += '<div class="ukm-status"><span>ПРОФИЛЬ ' + esc(up(m.nick)) + ' ЗАГРУЖЕН</span><span>ДИАГНОСТИКА...ОК</span><span>ОЖИДАНИЕ КОМАНДЫ<i class="ukm-caret">_</i></span></div>';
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
      ['n3', 'Модуль существ', m.mains.slice(0, 3).map(function (c) { return up(c.name) + ': ОК'; })],
      ['n4', 'Модуль связи', [m.profile ? 'Roblox: подключён' : 'Roblox: нет данных', 'Канал: открыт']]
    ];
    var h = '<div class="ukm-figure" aria-hidden="true"><div class="ukm-pic"><canvas></canvas><i></i><i></i><i></i><i></i></div>';
    notes.forEach(function (n) {
      h += '<div class="ukm-note ' + n[0] + '"><b>' + esc(up(n[1])) + '</b>' + n[2].map(function (s) { return '<span>' + esc(up(s)) + '</span>'; }).join('') + '</div>';
    });
    return h + '</div>';
  }

  /* ---------- загрузка ---------- */

  function bootLines(m) {
    var rank = (typeof RANKS !== 'undefined' && RANKS[m.rank]) ? up(RANKS[m.rank].one) : '—';
    var n = m.mains.filter(function (c) { return c.icon; }).length;
    return [
      ['CWS//ТЕРМИНАЛ', 'ВЕРСИЯ 2.7'],
      [''],
      ['ПРОВЕРКА ПАМЯТИ:', 'ОК'],
      ['ПОИСК ПРОФИЛЯ:', m.nick || TITLE],
      ['РАНГ:', rank],
      ['МЕЙН СУЩЕСТВА:', 'НАЙДЕНО ' + n],
      ['СВЯЗЬ С НЕБОМ:', 'УСТАНОВЛЕНА'],
      [''],
      ['НЕБО ПОД ОХРАНОЙ.', '', 'red'],
      ['КРЫЛЬЯ НАГОТОВЕ.', '', 'red'],
      ['ОСНОВАТЕЛЬ НА МЕСТЕ.', '', 'red']
    ];
  }

  function runBoot(m) {
    var boot = st.boot, lines = bootLines(m), seen = false;
    try { seen = sessionStorage.getItem('ukm-boot') === '1'; } catch (e) {}
    boot.innerHTML = '<div class="ukm-boot-text">' + lines.map(function (l) {
      return '<div class="ukm-line' + (l[2] ? ' ' + l[2] : '') + '"><span>' + esc(l[0]) + '</span><span>' + esc(l[1] || '') + '</span></div>';
    }).join('') + '<div class="ukm-press">[ НАЖМИТЕ ЛЮБУЮ КЛАВИШУ ]</div></div>';
    st.root.setAttribute('data-state', 'boot');
    var rows = boot.querySelectorAll('.ukm-line'), i = 0, finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      Array.prototype.forEach.call(rows, function (r) { r.classList.add('on'); });
      boot.classList.add('ready');
      try { sessionStorage.setItem('ukm-boot', '1'); } catch (e) {}
      st.autoGo = later(enterMenu, 7000);
    }
    function step() {
      if (finished) return;
      if (i >= rows.length) { finish(); return; }
      rows[i].classList.add('on');
      var red = rows[i].classList.contains('red');
      i++;
      later(step, red ? 420 : (rows[i - 1].textContent ? 190 : 90));
    }
    st.bootSkip = function () { if (!finished) finish(); else enterMenu(); };
    if (seen || st.reduce) finish(); else later(step, 350);
  }

  function enterMenu() {
    if (!st || st.root.getAttribute('data-state') !== 'boot') return;
    clearTimeout(st.autoGo);
    st.root.setAttribute('data-state', st.reduce ? 'menu' : 'leaving');
    later(function () {
      st.root.setAttribute('data-state', 'menu');
      var first = st.root.querySelector('.ukm-btn');
      if (first && !(window.matchMedia && window.matchMedia('(hover: none)').matches)) first.focus({ preventScroll: true });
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
    if (e.key === 'Escape' && st.root.classList.contains('playing')) { e.preventDefault(); stopVideo(); return; }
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
    mount: function (stage) {
      loadFonts();
      var root = document.createElement('div');
      root.className = 'ukm';
      root.setAttribute('data-state', 'boot');
      root.innerHTML = diagram() + '<div class="ukm-fig-slot"></div><div class="ukm-menu-slot"></div>' +
        '<section class="ukm-win" role="dialog" aria-modal="false" hidden></section>' +
        '<button type="button" class="ukm-stop">[ ESC ] Остановить</button>' +
        '<div class="ukm-boot" role="status"></div><div class="ukm-crt" aria-hidden="true"></div>';
      stage.insertBefore(root, stage.firstChild);
      document.documentElement.classList.add('ukm-on');
      st = {
        stage: stage, root: root, timers: [], off: [],
        grid: root.querySelector('.ukm-grid'), win: root.querySelector('.ukm-win'), boot: root.querySelector('.ukm-boot'),
        reduce: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
        mx: 0, my: 0, tx: 0, ty: 0, raf: 0, noiseRaf: 0, watch: 0
      };
      if (st.reduce) root.classList.add('ukm-still');
      on(document, 'keydown', onKey);
      on(window, 'pointermove', onMove, { passive: true });
      on(root, 'click', function (e) {
        if (root.getAttribute('data-state') === 'boot') { st.bootSkip(); return; }
        if (e.target.closest('.ukm-stop')) { stopVideo(); return; }
        var b = e.target.closest('button.ukm-btn');
        if (b) act(b);
      });
      on(root, 'focusin', function (e) {
        var b = e.target.closest && e.target.closest('.ukm-btn');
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
      fontsReady('40px "Tiny5"', function () { if (st && logo.isConnected) drawLogo(logo, m.nick || TITLE); });
      if (m.avatar) {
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
      document.documentElement.classList.remove('ukm-playing');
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
