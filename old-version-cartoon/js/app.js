/* Landing in Autumn — engine. Reads window.LIA from data/cards.js. Nothing card-specific lives here. */
(function () {
  'use strict';
  var D = window.LIA, C = D.config, SCENES = D.scenes;
  var W = 1920, H = 1080, CW = C.cardW || 280, CH = C.cardH || 210;
  var YARN_COLORS = ['#b8442f', '#d9a441', '#6b8e4e', '#a85a8a', '#3f6e8c', '#e8d9b5'];
  var NS = 'http://www.w3.org/2000/svg';

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function sv(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  var stage = $('#stage'), camera = $('#camera'), boardEl = $('#board'), cardsEl = $('#cards'),
      yarnSvg = $('#yarn'), pinSvg = $('#pins'), propsEl = $('#props'), subEl = $('#subtitle'),
      hudEl = $('#hud'), introEl = $('#intro'), bgEl = $('#bg'), leavesCv = $('#leaves');

  /* ---------- fit 1920x1080 stage to window ---------- */
  function fit() { var s = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')'; }
  addEventListener('resize', fit); fit();

  /* ---------- board ---------- */
  if (C.boardImage) {
    var im = el('img', 'art', boardEl); im.src = C.boardImage;
    im.onerror = function () { im.remove(); placeholderBoard(); };
  } else placeholderBoard();
  function placeholderBoard() { el('div', 'frame', boardEl); el('div', 'cork', boardEl); }

  /* ---------- cards ---------- */
  var cards = D.cards.map(function (c, i) { c._i = i; return c; });
  var byId = {}; cards.forEach(function (c) { byId[c.id] = c; });
  var order = (D.order || cards.map(function (c) { return c.id; })).filter(function (id) { return byId[id]; });
  // any card missing from `order` is still on the board, just not in the keyboard route

  cards.forEach(function (c, i) {
    var d = el('div', 'card', cardsEl);
    d.style.left = (c.x - CW / 2) + 'px'; d.style.top = (c.y - CH / 2) + 'px';
    d.style.width = CW + 'px'; d.style.height = CH + 'px';
    d.style.setProperty('--rot', (c.rot || 0) + 'deg');
    d.style.setProperty('--dur', (5 + (i * 0.7) % 3) + 's');
    d.style.setProperty('--delay', (-i * 0.9) + 's');
    d.dataset.id = c.id; c.node = d;
    var sway = el('div', 'sway', d), inner = el('div', 'inner', sway);
    var f = el('div', 'face front', inner);
    el('div', 'tag', f).textContent = c.prompt + ' · ' + (D.prompts[c.prompt] || '');
    var ph = el('div', 'photo', f);
    ph.textContent = c.caption || 'photo';
    if (c.photo) { var img = new Image(); img.onload = function () { ph.textContent = ''; ph.appendChild(img); img.className = ''; };
      img.src = c.photo; }
    var m = el('div', 'meta', f); m.textContent = c.who; var sp = el('span', '', m); sp.textContent = c.lang || '';
    var b = el('div', 'face back', inner);
    el('div', 'tag', b).textContent = c.who + ' · ' + (c.lang || '');
    el('div', 'orig', b).textContent = c.original || '';
    el('div', 'zh', b).textContent = c.zh || '';
  });

  /* ---------- yarn + pins ---------- */
  var pinPos = {};
  cards.forEach(function (c) { pinPos[c.id] = { x: c.x, y: c.y - CH / 2 + 11 }; });
  var yarns = [], seen = {};
  cards.forEach(function (c) {
    (c.links || []).forEach(function (oid) {
      if (!byId[oid]) { console.warn('Unknown link', c.id, '->', oid); return; }
      var key = [c.id, oid].sort().join('|'); if (seen[key]) return; seen[key] = 1;
      var col = YARN_COLORS[yarns.length % YARN_COLORS.length];
      var g = sv('g', {}, yarnSvg);
      var y = { a: c.id, b: oid, phase: yarns.length * 1.7, g: g,
        shadow: sv('path', { 'class': 'shadow', 'stroke-width': 5 }, g),
        base: sv('path', { stroke: col, 'stroke-width': 4 }, g),
        twist: sv('path', { 'class': 'twist' }, g) };
      yarns.push(y);
    });
  });
  var pinEls = {};
  var PIN_COLORS = ['#c0392b', '#2e86ab', '#e0a526', '#3d8b5a', '#8e44ad', '#d35400'];
  cards.forEach(function (c, i) {
    var p = pinPos[c.id], col = c.pin || PIN_COLORS[i % PIN_COLORS.length];
    var g = sv('g', {}, pinSvg);
    sv('ellipse', { cx: p.x + 4, cy: p.y + 7, rx: 11, ry: 7, fill: 'rgba(0,0,0,.3)' }, g);
    sv('circle', { cx: p.x, cy: p.y, r: 11, fill: col }, g);
    sv('circle', { cx: p.x - 4, cy: p.y - 4, r: 4, fill: 'rgba(255,255,255,.55)' }, g);
    pinEls[c.id] = g;
  });
  var selId = null;
  // C.yarnSlack: 0 = pulled tight between the pins (straight, no swaying); 1 = the original loose, swaying drape.
  var SLACK = typeof C.yarnSlack === 'number' && C.yarnSlack >= 0 ? C.yarnSlack : 0;
  function drawYarn(t) {
    yarns.forEach(function (y) {
      var p1 = pinPos[y.a], p2 = pinPos[y.b];
      var dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      var sag = SLACK * (30 + dist * 0.1 + Math.sin(t * 0.0009 + y.phase) * 7);
      var cx = (p1.x + p2.x) / 2 + SLACK * Math.sin(t * 0.0007 + y.phase) * 5, cy = (p1.y + p2.y) / 2 + 2 * sag;
      var d = 'M' + p1.x + ' ' + p1.y + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + p2.x + ' ' + p2.y;
      y.base.setAttribute('d', d); y.twist.setAttribute('d', d);
      y.shadow.setAttribute('d', 'M' + (p1.x + 3) + ' ' + (p1.y + 5) + ' Q' + (cx + 3).toFixed(1) + ' ' + (cy + 5).toFixed(1) + ' ' + (p2.x + 3) + ' ' + (p2.y + 5));
    });
  }
  function styleYarn() {
    yarns.forEach(function (y) {
      var hot = selId && (y.a === selId || y.b === selId);
      y.base.setAttribute('stroke-width', hot ? 8 : 4);
      y.g.style.opacity = (selId && !hot) ? 0.2 : 1;
    });
    cards.forEach(function (c) { pinEls[c.id].classList.toggle('dim', !!selId && c.id !== selId); });
  }

  /* ---------- falling-leaf fallback (only while a scene has no working video) ---------- */
  var lctx = leavesCv.getContext('2d'), fall = [], fallActive = false;
  var LEAF_COLS = ['#d9892b', '#b8442f', '#e3b52f', '#8a4b1c', '#c9692a'];
  for (var i = 0; i < 38; i++) fall.push({ x: Math.random() * W, y: Math.random() * H, s: 14 + Math.random() * 22, r: Math.random() * 6,
    vr: (Math.random() - .5) * .02, vy: .4 + Math.random() * .9, vx: -.3 + Math.random() * .8, c: LEAF_COLS[i % 5], ph: Math.random() * 6 });
  function drawFall(t) {
    lctx.clearRect(0, 0, W, H);
    fall.forEach(function (l) {
      l.y += l.vy; l.x += l.vx + Math.sin(t * .001 + l.ph) * .5; l.r += l.vr;
      if (l.y > H + 40) { l.y = -40; l.x = Math.random() * W; } if (l.x > W + 40) l.x = -40; if (l.x < -40) l.x = W + 40;
      lctx.save(); lctx.translate(l.x, l.y); lctx.rotate(l.r); lctx.fillStyle = l.c; lctx.globalAlpha = .8;
      lctx.beginPath(); lctx.moveTo(0, -l.s); lctx.bezierCurveTo(l.s * .9, -l.s * .4, l.s * .7, l.s * .6, 0, l.s);
      lctx.bezierCurveTo(-l.s * .7, l.s * .6, -l.s * .9, -l.s * .4, 0, -l.s); lctx.fill(); lctx.restore();
    });
  }

  /* ---------- background scenes ---------- */
  var curLayer = null, curScene = null;
  function updateLeaves() {
    fallActive = C.fallbackLeaves !== false && !!curLayer && curLayer.dataset.fb === '1';
    leavesCv.classList.toggle('off', !fallActive);
  }
  function setScene(key) {
    if (!SCENES[key]) key = 'default';
    if (key === curScene) return; curScene = key;
    var s = SCENES[key] || { colors: ['#a0602a', '#40201a'] };
    var layer = el('div', 'bglayer', bgEl); layer.dataset.fb = '1';
    layer.style.background = 'linear-gradient(160deg,' + s.colors[0] + ',' + s.colors[1] + ')';
    var shown = false, show = function () { if (shown) return; shown = true; layer.classList.add('in'); };
    if (s.video) {
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', '');
      v.addEventListener('playing', function () { layer.dataset.fb = '0'; updateLeaves(); show(); });
      v.addEventListener('error', function () { v.remove(); show(); });
      v.src = s.video; layer.appendChild(v);
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      setTimeout(show, 900); // never wait long for a video
    } else show();
    var prev = curLayer; curLayer = layer; updateLeaves();
    if (prev) setTimeout(function () { prev.remove(); }, 1500);
  }

  /* ---------- audio ---------- */
  var AC = null, master = null, noiseBuf = null, muted = false;
  function ensureAudio() {
    if (!AC) {
      var AX = window.AudioContext || window.webkitAudioContext; if (!AX) return;
      AC = new AX(); master = AC.createGain(); master.gain.value = muted ? 0 : 1; master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AC.state === 'suspended') AC.resume();
  }
  function setMuted(m) {
    muted = m; if (master) master.gain.value = m ? 0 : 1;
    if (voice.el) voice.el.muted = m; if (amb.el) amb.el.muted = m;
    toast(m ? 'Sound muted (M)' : 'Sound on');
  }

  // --- ambient (campus white noise). File if configured, else a synthesized placeholder.
  var amb = { on: false, mode: 'dry', el: null, nodes: null, gain: null };
  var ducked = false;
  function ambLevel() { return ducked ? 0.25 : 1; }
  function applyAmb() {
    if (amb.gain) amb.gain.gain.setTargetAtTime((amb.mode === 'wet' ? 0.16 : 0.12) * ambLevel(), AC.currentTime, 0.3);
    if (amb.el) amb.el.volume = 0.6 * ambLevel();
  }
  function ambStop() {
    if (amb.el) { amb.el.pause(); amb.el = null; }
    if (amb.nodes) { amb.nodes.forEach(function (n) { try { n.stop ? n.stop() : n.disconnect(); } catch (e) {} }); amb.nodes = null; }
    amb.gain = null;
  }
  function ambSynth() {
    ensureAudio(); if (!AC) return;
    var src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var f1 = AC.createBiquadFilter(), f2 = AC.createBiquadFilter(), g = AC.createGain();
    if (amb.mode === 'wet') { f1.type = 'highpass'; f1.frequency.value = 1100; f2.type = 'lowpass'; f2.frequency.value = 8000; }
    else { f1.type = 'lowpass'; f1.frequency.value = 650; f2.type = 'highpass'; f2.frequency.value = 80; }
    g.gain.value = 0; src.connect(f1); f1.connect(f2); f2.connect(g); g.connect(master);
    var lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = amb.mode === 'wet' ? 0.35 : 0.12; lg.gain.value = 0.03;
    lfo.connect(lg); lg.connect(g.gain); lfo.start(); src.start();
    amb.nodes = [src, lfo]; amb.gain = g; applyAmb();
  }
  function ambStart() {
    ensureAudio(); ambStop(); amb.on = true;
    var file = C.ambient && C.ambient[amb.mode];
    if (file) {
      var a = new Audio(file); a.loop = true; a.muted = muted; amb.el = a; applyAmb();
      a.addEventListener('error', function () { if (amb.el === a) { amb.el = null; ambSynth(); } });
      var p = a.play(); if (p && p.catch) p.catch(function () { if (amb.el === a) { amb.el = null; ambSynth(); } });
    } else ambSynth();
  }
  function ambToggle() { if (amb.on) { amb.on = false; ambStop(); toast('Ambient sound off (A)'); } else { ambStart(); toast('Ambient sound on (A)'); } }

  // --- card voice
  var voice = { el: null, tok: 0, active: false, card: null, synth: false, t0: 0, dur: 0, hideT: null };
  function voiceTime() { return voice.el ? voice.el.currentTime : (voice.synth && AC ? AC.currentTime - voice.t0 : 0); }
  function stopVoice() {
    voice.tok++; voice.active = false; voice.synth = false;
    if (voice.el) { voice.el.pause(); voice.el = null; }
    if (voice.nodes) { voice.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); voice.nodes = null; }
    ducked = false; applyAmb(); subEl.classList.remove('show'); clearTimeout(voice.hideT);
  }
  function endVoice(tok) {
    if (tok !== voice.tok) return; voice.active = false; ducked = false; applyAmb();
    voice.hideT = setTimeout(function () { subEl.classList.remove('show'); }, 2200);
  }
  function startSynth(card, tok) {
    if (tok !== voice.tok || voice.synth) return; ensureAudio(); if (!AC) return;
    voice.synth = true; voice.el = null;
    var dur = card.duration || 12, t0 = AC.currentTime; voice.t0 = t0; voice.dur = dur;
    var g = AC.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.9, t0 + 0.5);
    g.gain.setValueAtTime(0.9, t0 + dur - 1); g.gain.linearRampToValueAtTime(0, t0 + dur); g.connect(master);
    var scale = [0, 2, 4, 7, 9], base = 174 * Math.pow(2, ((card._i * 2) % 7) / 12), nodes = [];
    for (var k = 0; k * 1.1 < dur - 0.5; k++) {
      var o = AC.createOscillator(), ng = AC.createGain(), st = t0 + k * 1.1;
      o.type = 'triangle'; o.frequency.value = base * Math.pow(2, (scale[(k * 3 + card._i) % 5] + (k % 2 ? 12 : 0)) / 12);
      ng.gain.setValueAtTime(0, st); ng.gain.linearRampToValueAtTime(0.07, st + 0.1); ng.gain.exponentialRampToValueAtTime(0.001, st + 1.3);
      o.connect(ng); ng.connect(g); o.start(st); o.stop(st + 1.4); nodes.push(o);
    }
    voice.nodes = nodes;
  }
  function playVoice(card) {
    stopVoice(); ensureAudio(); var tok = voice.tok; voice.active = true; voice.card = card; ducked = true; applyAmb();
    if (card.audio) {
      var a = new Audio(); a.preload = 'auto'; a.muted = muted; voice.el = a;
      a.addEventListener('error', function () { if (voice.el === a) startSynth(card, tok); });
      a.addEventListener('ended', function () { endVoice(tok); });
      a.src = card.audio;
      var p = a.play(); if (p && p.catch) p.catch(function () { if (voice.el === a && a.error) startSynth(card, tok); });
      setTimeout(function () { if (tok === voice.tok && voice.el === a && a.readyState === 0 && a.networkState === 3) startSynth(card, tok); }, 400);
    } else startSynth(card, tok);
  }
  setInterval(function () {
    if (!voice.active || !voice.card) return;
    var t = voiceTime(), subs = voice.card.subs || [], cur = null;
    for (var i = 0; i < subs.length; i++) if (subs[i].t <= t) cur = subs[i];
    if (cur) { subEl.textContent = cur.zh; subEl.classList.add('show'); } else subEl.classList.remove('show');
    if (voice.synth && t >= voice.dur) endVoice(voice.tok);
  }, 100);

  function crunch(t) { // one footstep on leaves
    for (var i = 0; i < 7; i++) {
      var s = AC.createBufferSource(); s.buffer = noiseBuf; var f = AC.createBiquadFilter(), g = AC.createGain(), st = t + i * 0.045 + Math.random() * 0.03;
      f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 3500; f.Q.value = 0.8;
      g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.18 * (1 - i / 9), st + 0.005); g.gain.exponentialRampToValueAtTime(0.001, st + 0.07);
      s.connect(f); f.connect(g); g.connect(master); s.start(st, Math.random()); s.stop(st + 0.1);
    }
  }

  /* ---------- selection / camera ---------- */
  var ready = false;
  function cam(scale, cx, cy, ty) { camera.style.transform = 'translate(' + (W / 2 - cx * scale) + 'px,' + (ty - cy * scale) + 'px) scale(' + scale + ')'; }
  function select(id) {
    var c = byId[id]; if (!c) return;
    if (selId === id) { flipToggle(); return; }
    selId = id; cards.forEach(function (k) { k.node.classList.remove('flip'); k.node.classList.toggle('sel', k.id === id); });
    camera.classList.add('focus'); cam(C.zoom || 2.5, c.x, c.y, 470);
    setScene(c.scene); styleYarn(); playVoice(c);
  }
  function flipToggle() { var c = byId[selId]; if (c) c.node.classList.toggle('flip'); }
  function overview() {
    selId = null; stopVoice(); cards.forEach(function (k) { k.node.classList.remove('sel', 'flip'); });
    camera.classList.remove('focus');
    cam(1, W / 2, H / 2, H / 2); setScene('default'); styleYarn();
  }
  function step(dir) {
    var idx = selId ? order.indexOf(selId) : -1;
    if (selId === null) { select(order[dir > 0 ? 0 : order.length - 1]); return; }
    var n = idx + dir;
    if (n < 0 || n >= order.length) { if (C.wrap) select(order[(n + order.length) % order.length]); else overview(); return; }
    select(order[n]);
  }

  /* ---------- props / easter eggs ---------- */
  var leafProp = null;
  if (C.props && C.props.headphones) {
    var hp = el('div', 'prop headphones', propsEl); hp.style.left = C.props.headphones.x + 'px'; hp.style.top = C.props.headphones.y + 'px'; hp.dataset.act = 'amb'; hp.title = 'Ambient sound (A)';
    hp.innerHTML = '<svg viewBox="0 0 100 100"><path d="M20 62 V50 a30 30 0 0 1 60 0 V62" fill="none" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><rect x="12" y="58" width="20" height="30" rx="9" fill="#3a3a3a"/><rect x="68" y="58" width="20" height="30" rx="9" fill="#3a3a3a"/><rect x="16" y="62" width="8" height="20" rx="4" fill="#c0392b"/><rect x="76" y="62" width="8" height="20" rx="4" fill="#c0392b"/></svg>';
  }
  if (C.props && C.props.leaf) {
    leafProp = el('div', 'prop leaf', propsEl); leafProp.style.left = C.props.leaf.x + 'px'; leafProp.style.top = C.props.leaf.y + 'px'; leafProp.dataset.act = 'leaf'; leafProp.title = 'Dry / wet (D)';
    leafProp.innerHTML = '<svg viewBox="0 0 100 100"><path class="body" d="M50 6 C86 24 90 62 50 94 C10 62 14 24 50 6Z" fill="#e0a526"/><path d="M50 94 V60" stroke="#8a5a12" stroke-width="3" fill="none"/>' +
      '<g class="dryface"><circle cx="38" cy="44" r="4" fill="#4a2c0c"/><circle cx="62" cy="44" r="4" fill="#4a2c0c"/><path d="M36 56 Q50 70 64 56" stroke="#4a2c0c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="30" cy="54" r="5" fill="#f08a5d" opacity=".6"/><circle cx="70" cy="54" r="5" fill="#f08a5d" opacity=".6"/></g>' +
      '<g class="wetface"><circle cx="38" cy="44" r="4" fill="#2a3340"/><circle cx="62" cy="44" r="4" fill="#2a3340"/><path d="M38 64 Q50 54 62 64" stroke="#2a3340" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 22 q5 8 0 12 q-5 -4 0 -12z" fill="#5b8fb5"/><path d="M28 70 q4 6 0 9 q-4 -3 0 -9z" fill="#5b8fb5"/></g></svg>';
  }
  function setWet(w) {
    amb.mode = w ? 'wet' : 'dry'; if (leafProp) { leafProp.classList.toggle('wet', w); leafProp.querySelector('.body').setAttribute('fill', w ? '#8a9a8e' : '#e0a526'); }
    ambStart(); toast(w ? 'Wet: rainy, melancholy leaf' : 'Dry: sunny, happy leaf');
  }

  /* ---------- tiny toast / HUD ---------- */
  var hudT = null;
  function toast(msg) { hudEl.textContent = msg; hudEl.classList.add('show'); clearTimeout(hudT); hudT = setTimeout(function () { hudEl.classList.remove('show'); }, 1600); }
  var HELP = 'Left / Right   previous / next card\nEsc            back to overview\nSpace / click  flip the card (Space in overview starts the route)\nEnter          replay recording\nA ambient on/off    D dry / wet    M mute\nF fullscreen        H this help';
  function showHelp(ms) { hudEl.textContent = HELP; hudEl.classList.add('show'); clearTimeout(hudT); hudT = setTimeout(function () { hudEl.classList.remove('show'); }, ms); }

  /* ---------- input ---------- */
  stage.addEventListener('click', function (e) {
    if (!ready) return; ensureAudio();
    var card = e.target.closest('.card'), prop = e.target.closest('.prop');
    if (prop) { if (prop.dataset.act === 'amb') ambToggle(); else setWet(amb.mode !== 'wet'); return; }
    if (card) { select(card.dataset.id); return; }
    if (selId) overview();
  });
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!ready) { startIntro(); e.preventDefault(); return; }
    ensureAudio();
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': step(1); break;
      case 'ArrowLeft': case 'PageUp': step(-1); break;
      case 'Escape': if (selId) overview(); break;
      case ' ': if (selId) flipToggle(); else step(1); break;
      case 'Enter': if (selId) playVoice(byId[selId]); break;
      case 'a': case 'A': ambToggle(); break;
      case 'd': case 'D': setWet(amb.mode !== 'wet'); break;
      case 'm': case 'M': setMuted(!muted); break;
      case 'f': case 'F': if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); break;
      case 'h': case 'H': case '?': if (hudEl.classList.contains('show')) hudEl.classList.remove('show'); else showHelp(15000); break;
      default: return;
    }
    e.preventDefault();
  });

  /* ---------- opening sequence ---------- */
  var introStarted = false, introTimers = [];
  var OP = C.opening || { enabled: false };
  function finish() {
    introTimers.forEach(clearTimeout); introEl.classList.add('done'); ready = true;
    cam(1, W / 2, H / 2, H / 2); styleYarn(); setScene('default');
    if (C.ambientOnStart !== false && !amb.on) ambStart();
    showHelp(7000);
  }
  function startIntro() {
    if (introStarted) { finish(); return; }
    introStarted = true; ensureAudio();
    if (!OP.enabled) { finish(); return; }
    introEl.classList.add('go');
    var t = $('#introText'); t.innerHTML = ''; t.appendChild(document.createTextNode(OP.text || ''));
    if (OP.textZh) { var s = el('small', '', t); s.textContent = OP.textZh; }
    if (AC) for (var i = 0; i < 6; i++) crunch(AC.currentTime + 0.4 + i * 0.62);
    introTimers.push(setTimeout(function () { t.classList.add('show'); }, 2200));
    introTimers.push(setTimeout(function () { t.classList.remove('show'); }, 6200));
    introTimers.push(setTimeout(finish, 7800));
  }
  if (OP.hint) $('#introHint').textContent = OP.hint;
  introEl.addEventListener('click', function () { startIntro(); });
  setScene('default'); // behind the black intro, so the first reveal is instant
  cam(1, W / 2, H / 2, H / 2);

  /* ---------- main loop ---------- */
  function frame(t) { drawYarn(t); if (fallActive) drawFall(t); requestAnimationFrame(frame); }
  requestAnimationFrame(frame); styleYarn();

  // handy for debugging in DevTools: LIA_API.select('c3'), LIA_API.overview()
  window.LIA_API = { select: select, overview: overview, step: step, flip: flipToggle, state: function () { return { sel: selId, ready: ready }; }, skipIntro: function () { introStarted = true; finish(); } };
})();
