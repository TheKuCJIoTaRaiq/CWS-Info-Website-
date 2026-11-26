/* ============================================================
   ЗВУКИ ЗАЧАРОВАННОГО ЛЕСА
   Почти все звуки синтезируются прямо в браузере (Web Audio API), без звуковых файлов,
   поэтому ничего не весит и нет вопросов с авторскими правами. Исключение — карканье (запись, см. ниже).
   Включаются кнопкой «Звук» внизу слева — браузер не даёт играть звук, пока человек ничего не нажал.

   Фон: ветер, низкий гул, шорох листвы, сверчки, сова вдали, далёкое карканье.
   Карканье — настоящая запись ворона (NPS, общественное достояние), см. scenes/sounds/raven.js.
   По событиям: карканье и хлопанье крыльев, сердцебиение и гул, шёпот, свист тени,
   перезвон за найденную тайну, тоны рун, гул кровавой луны.
   ============================================================ */

var ForestSound = (function () {
  var ctx = null, master = null, bed = null, verbIn = null, noise = null, brown = null;
  var on = false, vol = 0.45, timers = [], ambient = [];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function now() { return ctx.currentTime; }
  function ready() { return on && ctx && ctx.state === 'running'; }

  function init() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.0001;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    bed = ctx.createGain(); bed.connect(master); // фон: его можно приглушать во время событий
    var verb = ctx.createConvolver(); verb.buffer = impulse(3.4, 2.6);
    var wet = ctx.createGain(); wet.gain.value = 0.55;
    verb.connect(wet); wet.connect(master);
    verbIn = verb;
    noise = makeNoise(3, false); brown = makeNoise(6, true);
    return true;
  }
  function makeNoise(sec, isBrown) {
    var len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      if (isBrown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  }
  // «Эхо леса»: искусственная реверберация
  function impulse(sec, decay) {
    var len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }
  // Подключить звук: панорама (лево/право) + немного эха
  function out(node, pan, wet, dest) {
    var last = node;
    if (ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      node.connect(p); last = p;
    }
    last.connect(dest || master);
    if (wet) { var s = ctx.createGain(); s.gain.value = wet; last.connect(s); s.connect(verbIn); }
  }
  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }
  function noiseSrc(buf, t, len) {
    var s = ctx.createBufferSource();
    s.buffer = buf || noise;
    s.start(t, rnd(0, Math.max(0, s.buffer.duration - len - 0.1)));
    s.stop(t + len + 0.05);
    return s;
  }

  /* ---------- фон ---------- */

  function startWind() {
    var t = now();
    var s = ctx.createBufferSource(); s.buffer = brown; s.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = 0.7;
    var l1 = ctx.createOscillator(), l1g = ctx.createGain(); l1.frequency.value = 0.05; l1g.gain.value = 220;
    l1.connect(l1g); l1g.connect(bp.frequency);
    var wg = ctx.createGain(); wg.gain.value = 0.5;
    var l2 = ctx.createOscillator(), l2g = ctx.createGain(); l2.frequency.value = 0.09; l2g.gain.value = 0.3;
    l2.connect(l2g); l2g.connect(wg.gain);
    s.connect(bp); bp.connect(wg); out(wg, 0, 0.2, bed);
    var s2 = ctx.createBufferSource(); s2.buffer = brown; s2.loop = true;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 140;
    var g2 = ctx.createGain(); g2.gain.value = 0.3;
    s2.connect(lp); lp.connect(g2); out(g2, 0, 0, bed);
    s.start(t, rnd(0, 5)); s2.start(t, rnd(0, 5)); l1.start(t); l2.start(t);
    ambient.push(s, s2, l1, l2);
  }
  function rustle() {
    if (!ready()) return;
    var t = now(), len = rnd(0.4, 1.1), s = noiseSrc(noise, t, len);
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = rnd(2500, 5000);
    var g = ctx.createGain(); env(g, t, len * 0.3, rnd(0.03, 0.07), 0.05, len * 0.6);
    s.connect(hp); hp.connect(g); out(g, rnd(-1, 1), 0.3, bed);
  }
  function cricket() {
    if (!ready()) return;
    var t = now(), f = rnd(4200, 5200), pan = rnd(-1, 1), n = 2 + (Math.random() * 3 | 0);
    for (var i = 0; i < n; i++) {
      var o = ctx.createOscillator(), g = ctx.createGain(), tt = t + i * 0.09;
      o.frequency.value = f;
      env(g, tt, 0.004, 0.018, 0.02, 0.03);
      o.connect(g); out(g, pan, 0.5, bed);
      o.start(tt); o.stop(tt + 0.08);
    }
  }
  function owl() {
    if (!ready()) return;
    var t = now() + 0.05, pan = rnd(-0.8, 0.8), f = rnd(330, 400);
    [[0, 0.32, 1], [0.5, 0.22, 0.86], [0.78, 0.55, 1]].forEach(function (h) {
      var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 900;
      o.frequency.setValueAtTime(f * h[2] * 1.04, t + h[0]);
      o.frequency.linearRampToValueAtTime(f * h[2] * 0.94, t + h[0] + h[1]);
      env(g, t + h[0], 0.05, 0.11, h[1] * 0.4, h[1] * 0.6);
      o.connect(lp); lp.connect(g); out(g, pan, 0.8);
      o.start(t + h[0]); o.stop(t + h[0] + h[1] + 0.25);
    });
  }

  /* ---------- вороны ---------- */

  var rasp = (function () { var n = 512, c = new Float32Array(n); for (var i = 0; i < n; i++) c[i] = Math.tanh((i / n * 2 - 1) * 4); return c; })();
  // Одно «кррраа»: низкий голос с хрипом (дребезжание горла), шумом дыхания и дрожащей высотой,
  // пропущенный через «форманты» — резонансы клюва и горла
  function caw1(t, pan, size) {
    var f = rnd(300, 420) / (size || 1), len = rnd(0.22, 0.34), end = t + len + 0.1;
    var mk = function (type) { var o = ctx.createOscillator(); o.type = type; return o; };
    var flt = function (type, freq, q, gain) {
      var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = freq;
      if (q != null) b.Q.value = q; if (gain != null) b.gain.value = gain; return b;
    };
    // голос: пила + квадрат, высота идёт чуть вверх и потом вниз
    var o1 = mk('sawtooth'), o2 = mk('square'), o2g = ctx.createGain(); o2g.gain.value = 0.45;
    [[o1, 1], [o2, 1.006]].forEach(function (p) {
      p[0].frequency.setValueAtTime(f * 0.92 * p[1], t);
      p[0].frequency.linearRampToValueAtTime(f * 1.1 * p[1], t + len * 0.3);
      p[0].frequency.exponentialRampToValueAtTime(f * 0.8 * p[1], t + len);
    });
    // дрожание высоты
    var jit = mk('triangle'), jg = ctx.createGain(); jit.frequency.value = rnd(22, 32); jg.gain.value = f * 0.05;
    jit.connect(jg); jg.connect(o1.frequency); jg.connect(o2.frequency);
    // хрип: быстрые «толчки» громкости ~80 раз в секунду
    var am = ctx.createGain(); am.gain.value = 0.55;
    var fry = mk('square'), fg = ctx.createGain(); fry.frequency.value = rnd(68, 92); fg.gain.value = 0.45;
    fry.connect(fg); fg.connect(am.gain);
    o1.connect(am); o2.connect(o2g); o2g.connect(am);
    // шум дыхания идёт через тот же хрип
    var ns = noiseSrc(noise, t, len + 0.1), nbp = flt('bandpass', 2100, 0.7), ng = ctx.createGain(); ng.gain.value = 0.55;
    ns.connect(nbp); nbp.connect(ng); ng.connect(am);
    // горло и клюв
    var ws = ctx.createWaveShaper(); ws.curve = rasp;
    var hp = flt('highpass', 380, 0.7), p1 = flt('peaking', 1150, 2, 12), p2 = flt('peaking', 2700, 3, 9), lp = flt('lowpass', 4800, 0.7);
    var g = ctx.createGain(); env(g, t, 0.012, 0.16, Math.max(0.05, len - 0.09), 0.07);
    am.connect(ws); ws.connect(hp); hp.connect(p1); p1.connect(p2); p2.connect(lp); lp.connect(g);
    out(g, pan, 0.4);
    [o1, o2, jit, fry].forEach(function (o) { o.start(t); o.stop(end); });
  }
  // Настоящий ворон: запись NPS (scenes/sounds/raven.js), из неё вырезаны 4 отдельных карка (начало и конец, в секундах)
  var RAVEN_CAWS = [[0.40, 0.98], [1.68, 2.28], [3.38, 3.98], [4.45, 5.08]];
  var ravenBuf = null, ravenLoading = false, lastCaw = -1;
  function loadRaven() {
    if (ravenBuf || ravenLoading) return;
    ravenLoading = true;
    var decode = function () {
      fetch(window.FOREST_RAVEN_MP3).then(function (r) { return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (ok, bad) { ctx.decodeAudioData(ab, ok, bad); }); })
        .then(function (b) { ravenBuf = b; }, function () { ravenLoading = false; });
    };
    if (window.FOREST_RAVEN_MP3) { decode(); return; }
    var s = document.createElement('script');
    s.src = 'scenes/sounds/raven.js';
    s.onload = decode;
    s.onerror = function () { ravenLoading = false; };
    document.head.appendChild(s);
  }
  function cawSample(t, pan, size) {
    var k = Math.floor(Math.random() * RAVEN_CAWS.length);
    if (k === lastCaw) k = (k + 1) % RAVEN_CAWS.length;
    lastCaw = k;
    var seg = RAVEN_CAWS[k], len = seg[1] - seg[0], rate = rnd(0.88, 1.08) / (size || 1), real = len / rate;
    var s = ctx.createBufferSource(); s.buffer = ravenBuf; s.playbackRate.value = rate;
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 330; // убираем гул ветра из записи
    var g = ctx.createGain(); env(g, t, 0.015, rnd(1.1, 1.5), Math.max(0.05, real - 0.09), 0.07);
    s.connect(hp); hp.connect(g); out(g, pan, 0.35);
    s.start(t, seg[0], len);
  }
  function caw(count, pan) {
    if (!ready()) return;
    var t = now() + 0.03, p = pan == null ? rnd(-0.7, 0.7) : pan, size = rnd(0.95, 1.1);
    for (var i = 0; i < (count || 2); i++) {
      var tt = t + i * rnd(0.45, 0.7);
      if (ravenBuf) cawSample(tt, p, size); else caw1(tt, p, size); // пока запись не загрузилась — синтез
    }
  }
  function flap(times, pan) {
    if (!ready()) return;
    var t = now();
    for (var i = 0; i < (times || 3); i++) {
      var tt = t + i * rnd(0.09, 0.13), s = noiseSrc(brown, tt, 0.15);
      var bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 700;
      var g = ctx.createGain(); env(g, tt, 0.01, 0.35, 0.02, 0.09);
      s.connect(bp); bp.connect(g); out(g, pan || 0, 0.15);
    }
  }

  /* ---------- события ---------- */

  function beat(t, amp) {
    [0, 0.26].forEach(function (d, k) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(90, t + d); o.frequency.exponentialRampToValueAtTime(42, t + d + 0.12);
      env(g, t + d, 0.005, amp * (k ? 0.7 : 1), 0.02, 0.18);
      o.connect(g); out(g, 0, 0.1);
      o.start(t + d); o.stop(t + d + 0.3);
    });
  }
  function duck(level, sec) {
    var t = now();
    bed.gain.cancelScheduledValues(t);
    bed.gain.setTargetAtTime(level, t, 0.4);
    bed.gain.setTargetAtTime(1, t + sec, 1.2);
  }
  function drone(t, sec, amp, freqs) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
    var g = ctx.createGain(), fade = Math.min(3, sec / 3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + fade);
    g.gain.setValueAtTime(amp, t + sec - fade);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    (freqs || [55, 55.6, 82.4]).forEach(function (f) {
      var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      o.connect(lp); o.start(t); o.stop(t + sec + 0.1);
    });
    lp.connect(g); out(g, 0, 0.4);
  }
  // Лес затихает: фон уходит, бьётся сердце, нарастает гул
  function hush(sec) {
    if (!ready()) return;
    var t = now();
    duck(0.2, sec);
    for (var i = 0; i < Math.floor(sec / 1.1); i++) beat(t + 0.6 + i * 1.1, 0.45);
    drone(t, sec, 0.1);
  }
  // Мимо проходит что-то огромное: гулкий свист слева направо
  function shadow() {
    if (!ready()) return;
    var t = now(), d = 4.5, s = noiseSrc(brown, t, d + 0.2);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(120, t); lp.frequency.exponentialRampToValueAtTime(700, t + d * 0.5); lp.frequency.exponentialRampToValueAtTime(120, t + d);
    var g = ctx.createGain(); env(g, t, d * 0.45, 0.8, 0.2, d * 0.5);
    s.connect(lp); lp.connect(g);
    if (ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      p.pan.setValueAtTime(-0.9, t); p.pan.linearRampToValueAtTime(0.9, t + d);
      g.connect(p); p.connect(master);
      var sg = ctx.createGain(); sg.gain.value = 0.4; p.connect(sg); sg.connect(verbIn);
    } else out(g, 0, 0.4);
    drone(t, d, 0.08, [41, 41.5]);
    duck(0.4, d);
  }
  // Шёпот со всех сторон
  function whispers(sec) {
    if (!ready()) return;
    var t0 = now();
    for (var i = 0; i < 14; i++) {
      var t = t0 + rnd(0, sec || 3.5), s = noiseSrc(noise, t, 0.7);
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(900, 3200); bp.Q.value = rnd(4, 10);
      var g = ctx.createGain(); env(g, t, rnd(0.03, 0.1), rnd(0.05, 0.12), rnd(0.05, 0.2), rnd(0.1, 0.3));
      s.connect(bp); bp.connect(g); out(g, rnd(-1, 1), 0.6);
    }
  }
  function swish(pan) {
    if (!ready()) return;
    var t = now(), s = noiseSrc(noise, t, 0.3);
    var hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.Q.value = 2;
    hp.frequency.setValueAtTime(3000, t); hp.frequency.exponentialRampToValueAtTime(600, t + 0.25);
    var g = ctx.createGain(); env(g, t, 0.02, 0.06, 0.02, 0.2);
    s.connect(hp); hp.connect(g); out(g, pan || 0, 0.4);
  }

  /* ---------- магия ---------- */

  function bell(t, f, amp, len, pan) {
    var c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    c.frequency.value = f; m.frequency.value = f * 3.5;
    mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + len);
    m.connect(mg); mg.connect(c.frequency);
    env(g, t, 0.005, amp, 0.02, len);
    c.connect(g); out(g, pan || 0, 0.8);
    c.start(t); m.start(t); c.stop(t + len + 0.1); m.stop(t + len + 0.1);
  }
  // Перезвон за найденную тайну
  function chime() {
    if (!ready()) return;
    var t = now() + 0.02;
    [659.3, 784, 987.8, 1318.5].forEach(function (f, i) { bell(t + i * 0.12, f, 0.11, 2.2, (i - 1.5) * 0.3); });
  }
  function sparkle(n, base) {
    if (!ready()) return;
    var t = now();
    for (var i = 0; i < (n || 12); i++) bell(t + rnd(0, 1.4), rnd(1200, 3600) * (base || 1), 0.035, rnd(0.5, 1.2), rnd(-0.8, 0.8));
  }
  // Руна на камне: каждая следующая правильная звучит выше
  function runeTone(step) {
    if (!ready()) return;
    bell(now() + 0.01, [392, 440, 523.3, 587.3, 659.3][Math.min(step, 4)], 0.13, 1.6, 0);
  }
  function wrong() {
    if (!ready()) return;
    var t = now();
    [110, 116.5].forEach(function (f) {
      var o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 500;
      env(g, t, 0.01, 0.1, 0.2, 0.3);
      o.connect(lp); lp.connect(g); out(g, 0, 0.3);
      o.start(t); o.stop(t + 0.6);
    });
  }
  function lumos() {
    if (!ready()) return;
    var t = now();
    [523.3, 659.3, 784, 1046.5].forEach(function (f, i) { bell(t + i * 0.05, f, 0.08, 2.5, (i - 1.5) * 0.4); });
    sparkle(16, 1.2);
  }
  // Кровавая луна: глубокий гул, тихий «хор», медленное сердце и карканье
  function bloodmoon(sec) {
    if (!ready()) return;
    var t = now();
    drone(t, sec, 0.12, [55, 55.4, 65.4, 77.8]);
    [220, 261.6, 311.1].forEach(function (f, i) {
      var o = ctx.createOscillator(), tr = ctx.createOscillator(), trg = ctx.createGain(), g = ctx.createGain();
      o.frequency.value = f; tr.frequency.value = 4 + i; trg.gain.value = 3;
      tr.connect(trg); trg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.028, t + 4);
      g.gain.setValueAtTime(0.028, t + sec - 5); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
      o.connect(g); out(g, (i - 1) * 0.5, 0.9);
      o.start(t); tr.start(t); o.stop(t + sec + 0.1); tr.stop(t + sec + 0.1);
    });
    for (var i = 0; i < 36 && i * 1.6 < sec - 2; i++) beat(t + 1 + i * 1.6, 0.3);
    caw(3);
  }

  /* ---------- включение ---------- */

  function every(fn, a, b) {
    var h = { id: 0 };
    var tick = function () { if (!on) return; fn(); h.id = setTimeout(tick, rnd(a, b) * 1000); };
    h.id = setTimeout(tick, rnd(a, b) * 1000);
    timers.push(h);
  }
  function start() {
    if (!init()) return;
    if (ctx.state !== 'running') ctx.resume();
    loadRaven();
    if (on) return;
    on = true;
    master.gain.cancelScheduledValues(now());
    master.gain.setTargetAtTime(vol, now(), 0.8);
    startWind();
    every(owl, 30, 70);
    every(rustle, 5, 12);
    every(cricket, 2, 7);
    every(function () { caw(1 + (Math.random() * 2 | 0), rnd(-0.9, 0.9)); }, 40, 90);
  }
  function stop() {
    if (!ctx || !on) return;
    on = false;
    timers.forEach(function (h) { clearTimeout(h.id); }); timers = [];
    master.gain.cancelScheduledValues(now());
    master.gain.setTargetAtTime(0.0001, now(), 0.25);
    var amb = ambient; ambient = [];
    setTimeout(function () {
      amb.forEach(function (n) { try { n.stop(); } catch (e) {} });
      if (!on && ctx.state === 'running') ctx.suspend();
    }, 1200);
  }
  function setVolume(v) {
    vol = Math.max(0.0001, v);
    if (ctx && on) master.gain.setTargetAtTime(vol, now(), 0.1);
  }

  return {
    start: start, stop: stop, setVolume: setVolume, isOn: function () { return on; }, hasRaven: function () { return !!ravenBuf; },
    caw: caw, flap: flap, owl: owl, hush: hush, shadow: shadow, whispers: whispers, swish: swish,
    chime: chime, sparkle: sparkle, runeTone: runeTone, wrong: wrong, lumos: lumos, bloodmoon: bloodmoon
  };
})();
