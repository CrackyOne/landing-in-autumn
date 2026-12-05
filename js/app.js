/* Landing in Autumn — engine. Reads window.LIA from data/cards.js. Nothing card-specific lives here. */
(function () {
  'use strict';
  var D = window.LIA, C = D.config, SCENES = D.scenes;
  var W = 1920, H = 1080, CW = C.cardW || 280, CH = C.cardH || 210;
  var YARN_COLORS = ['#a8392b', '#cf9a3a', '#5f7f45', '#8d4a78', '#35607c', '#d9ccaa'];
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

  /* ---------- procedural textures (all generated here, nothing downloaded) ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // value noise on a 256x256 random lattice; `mask` (2^n-1) makes it wrap, so tiles repeat seamlessly
  function makeNoise(seed, mx, my) {
    var r = rng(seed), T = new Float32Array(65536), m = mx === undefined ? 255 : mx, mY = my === undefined ? m : my;
    for (var i = 0; i < 65536; i++) T[i] = r();
    return function (x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
      var x0 = xi & m, x1 = (xi + 1) & m, y0 = (yi & mY) << 8, y1 = ((yi + 1) & mY) << 8;
      var a = T[y0 | x0], b = T[y0 | x1], c = T[y1 | x0], d = T[y1 | x1];
      return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h || '#888').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function shade(hex, f) { // f>0 lightens toward white, f<0 darkens toward black
    var c = hexRgb(hex), t = f < 0 ? 0 : 255, a = Math.abs(f);
    return 'rgb(' + c.map(function (v) { return Math.round(v + (t - v) * a); }).join(',') + ')';
  }

  // Paper: a seamless fibre texture used (multiplied) on every card, via the --paper CSS variable.
  (function () {
    var S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; var cx = cv.getContext('2d'), im = cx.createImageData(S, S);
    var n1 = makeNoise(11, 127, 127), n2 = makeNoise(23, 15, 127), n3 = makeNoise(37, 127, 15), n4 = makeNoise(51, 7, 7), D = im.data;
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var grain = n1(x * 0.5, y * 0.5);        // fine tooth (128 cells per tile, wraps)
      var fibre = n2(x * 0.0625, y * 0.5);     // long thin fibres
      var fibre2 = n3(x * 0.5, y * 0.0625);
      var cloud = n4(x * 0.03125, y * 0.03125); // soft mottling
      var val = 0.935 + (grain - 0.5) * 0.09 + (fibre - 0.5) * 0.07 + (fibre2 - 0.5) * 0.05 + (cloud - 0.5) * 0.05;
      var o = (y * S + x) * 4; D[o] = D[o + 1] = D[o + 2] = clamp(val, 0, 1) * 255; D[o + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    document.documentElement.style.setProperty('--paper', 'url(' + cv.toDataURL('image/png') + ')');
  })();

  // Film grain: a faint photographic noise over the whole scene, so drawn things and photos sit in the same "camera"
  (function () {
    var S2 = 192, cv = document.createElement('canvas'); cv.width = cv.height = S2; var g = cv.getContext('2d'), im = g.createImageData(S2, S2), r = rng(99);
    for (var i = 0; i < S2 * S2; i++) { var v = 128 + (r() + r() + r() - 1.5) * 70; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); document.documentElement.style.setProperty('--grain', 'url(' + cv.toDataURL('image/png') + ')');
  })();

  /* ---------- board: real-looking wood frame + cork, drawn once on a canvas ---------- */
  // Frame outer 150,70 -> 1770,1010 (46px wide by default); cork 196,116 -> 1724,964.
  // config.frame = { style: "oak" | "walnut" | ... | "custom" | "none", color, finish, width }  (list in js/styles.js)
  var FRAMES = {}; (window.LIA_FRAMES || []).forEach(function (f) { FRAMES[f.id] = f; });
  var FCFG = C.frame || null;                                   // older files have no `frame`: the wood photo from config.textures is used as it is
  var FSTY = FCFG ? (FRAMES[FCFG.style] || FRAMES.oak || { id: 'oak' }) : null;
  var NOFRAME = !!(FSTY && FSTY.id === 'none');
  var WEAR = typeof C.wear === 'number' ? clamp(C.wear, 0, 1) : 0.5;   // 0 = brand new board, 1 = years of use
  var FR = { x0: 150, y0: 70, x1: 1770, y1: 1010, t: NOFRAME ? 0 : clamp(+(FCFG && FCFG.width) || 46, 20, 90) };
  function frameFinish() {
    if (!FSTY || NOFRAME) return null;
    if (FSTY.id === 'custom') { var col = (FCFG && FCFG.color) || '#8a5a3a'; return (FCFG && FCFG.finish) === 'stain' ? { stain: col, amt: 0.65 } : { paint: col, amt: 0.86 }; }
    if (FSTY.stain) return { stain: FSTY.stain, amt: FSTY.amt || 0.5 };
    if (FSTY.paint) return { paint: FSTY.paint, amt: FSTY.amt || 0.85 };
    return null;
  }
  function hashStr(t) { var h = 2166136261; t = String(t); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function framePath(c, s) { var F = FR, T = F.t; c.beginPath(); c.rect(F.x0 * s, F.y0 * s, (F.x1 - F.x0) * s, (F.y1 - F.y0) * s); c.rect((F.x0 + T) * s, (F.y0 + T) * s, (F.x1 - F.x0 - 2 * T) * s, (F.y1 - F.y0 - 2 * T) * s); }
  // a random point near one of the frame's edges (outer or inner), for knocks and chips
  function edgePoint(r) {
    var F = FR, T = F.t, side = Math.floor(r() * 4), inner = r() < .4, u = r();
    var off = inner ? T - r() * 4 : r() * 4;
    if (side === 0) return [F.x0 + u * (F.x1 - F.x0), F.y0 + off];
    if (side === 1) return [F.x0 + u * (F.x1 - F.x0), F.y1 - off];
    if (side === 2) return [F.x0 + off, F.y0 + u * (F.y1 - F.y0)];
    return [F.x1 - off, F.y0 + u * (F.y1 - F.y0)];
  }
  function blob(c, x, y, rad, r, s) { // irregular little patch
    var n = 7 + Math.floor(r() * 5), a0 = r() * 6.3; c.beginPath();
    for (var i = 0; i < n; i++) { var a = a0 + i / n * 6.283, q = rad * (.45 + r() * .75); c[i ? 'lineTo' : 'moveTo']((x + Math.cos(a) * q) * s, (y + Math.sin(a) * q * (.6 + r() * .6)) * s); }
    c.closePath(); c.fill();
  }
  // stain or paint on the wooden frame, then everyday wear: knocks, scratches, chipped paint
  function frameFinishAndWear(ox, s, CWp, CHp) {
    var fin = frameFinish(), r = rng(31337), i, q;
    if (fin && fin.stain) { ox.save(); framePath(ox, s); ox.clip('evenodd'); ox.globalCompositeOperation = 'multiply'; ox.globalAlpha = fin.amt; ox.fillStyle = fin.stain; ox.fillRect(0, 0, CWp, CHp); ox.restore(); }
    if (fin && fin.paint) {
      var pc = document.createElement('canvas'); pc.width = CWp; pc.height = CHp; var g = pc.getContext('2d');
      framePath(g, s); g.fillStyle = fin.paint; g.fill('evenodd');
      // brush strokes running along each piece
      g.save(); framePath(g, s); g.clip('evenodd');
      for (i = 0; i < 260; i++) {
        var lightOrDark = r() < .5, F = FR, horiz = r() < .5, a = r(), len = 80 + r() * 300;
        g.strokeStyle = lightOrDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; g.lineWidth = (0.6 + r() * 1.6) * s; g.beginPath();
        if (horiz) { var yy = r() < .5 ? F.y0 + r() * F.t : F.y1 - r() * F.t, xx = F.x0 + a * (F.x1 - F.x0); g.moveTo(xx * s, yy * s); g.lineTo((xx + len) * s, (yy + (r() - .5)) * s); }
        else { var xx2 = r() < .5 ? F.x0 + r() * F.t : F.x1 - r() * F.t, yy2 = F.y0 + a * (F.y1 - F.y0); g.moveTo(xx2 * s, yy2 * s); g.lineTo((xx2 + (r() - .5)) * s, (yy2 + len) * s); }
        g.stroke();
      }
      g.restore();
      // worn through on the edges and corners, where hands and bags rub
      g.globalCompositeOperation = 'destination-out';
      g.lineWidth = 2.2 * s; g.strokeStyle = 'rgba(0,0,0,' + (.25 + .45 * WEAR) + ')';
      g.strokeRect(FR.x0 * s, FR.y0 * s, (FR.x1 - FR.x0) * s, (FR.y1 - FR.y0) * s);
      g.fillStyle = '#000';
      for (i = 0; i < Math.round(30 + 160 * WEAR); i++) { q = edgePoint(r); blob(g, q[0], q[1], 0.8 + r() * (r() < .15 ? 6 : 2.6), r, s); }
      [[FR.x0, FR.y0], [FR.x1, FR.y0], [FR.x0, FR.y1], [FR.x1, FR.y1]].forEach(function (cn) { for (var j = 0; j < 10 + 25 * WEAR; j++) blob(g, cn[0] + (r() - .5) * 22, cn[1] + (r() - .5) * 22, 1 + r() * 3.4, r, s); });
      ox.save(); ox.globalAlpha = fin.amt; ox.drawImage(pc, 0, 0); ox.restore();
    }
    // knocks and fine scratches on any frame
    ox.save(); framePath(ox, s); ox.clip('evenodd');
    for (i = 0; i < Math.round(10 + 70 * WEAR); i++) {
      q = edgePoint(r); var big = r() < .3;
      ox.fillStyle = 'rgba(40,20,5,' + (.18 + r() * .25) + ')'; blob(ox, q[0], q[1], big ? 1.6 + r() * 2 : .7 + r(), r, s);
    }
    for (i = 0; i < Math.round(8 + 50 * WEAR); i++) {
      var sx = FR.x0 + r() * (FR.x1 - FR.x0), sy = FR.y0 + r() * (FR.y1 - FR.y0), ang = r() * 6.28, L = 6 + r() * 22;
      ox.strokeStyle = r() < .6 ? 'rgba(255,245,225,.22)' : 'rgba(30,15,5,.22)'; ox.lineWidth = (.5 + r() * .6) * s;
      ox.beginPath(); ox.moveTo(sx * s, sy * s); ox.quadraticCurveTo((sx + Math.cos(ang) * L * .5 + (r() - .5) * 3) * s, (sy + Math.sin(ang) * L * .5) * s, (sx + Math.cos(ang) * L) * s, (sy + Math.sin(ang) * L) * s); ox.stroke();
    }
    ox.restore();
  }
  // life on the cork: faded patches where papers hung for months, staples, torn paper corners, old tape, a bit of grime
  function boardWear(ox, s, ix0, iy0, ix1, iy1) {
    if (WEAR <= 0) return;
    var r = rng(4242), i, w, h, x, y;
    function rx() { return ix0 + 30 + r() * (ix1 - ix0 - 60); } function ry() { return iy0 + 30 + r() * (iy1 - iy0 - 60); }
    ox.save(); ox.beginPath(); ox.rect(ix0 * s, iy0 * s, (ix1 - ix0) * s, (iy1 - iy0) * s); ox.clip();
    // 1) "ghosts" of papers that hung here: the cork under them kept its colour while the rest faded
    ox.filter = 'blur(' + (9 * s).toFixed(1) + 'px)';
    for (i = 0; i < Math.round(2 + 6 * WEAR); i++) {
      w = 150 + r() * 170; h = 110 + r() * 170; x = rx(); y = ry();
      ox.save(); ox.translate(x * s, y * s); ox.rotate((r() - .5) * .14);
      ox.fillStyle = 'rgba(95,40,8,' + (.05 + .09 * WEAR) + ')'; ox.fillRect(-w / 2 * s, -h / 2 * s, w * s, h * s); ox.restore();
    }
    // 2) grime: darker where hands reach, near the lower middle, and a dusty top edge
    ox.filter = 'none';
    var gr = ox.createLinearGradient(0, (iy1 - 260) * s, 0, iy1 * s); gr.addColorStop(0, 'rgba(40,18,4,0)'); gr.addColorStop(1, 'rgba(40,18,4,' + (.16 * WEAR) + ')');
    ox.fillStyle = gr; ox.fillRect(ix0 * s, (iy1 - 260) * s, (ix1 - ix0) * s, 260 * s);
    // 3) old tape: yellowed, a little dirty at the edges
    for (i = 0; i < Math.round(1 + 6 * WEAR); i++) {
      x = rx(); y = ry(); w = 26 + r() * 40; h = 11 + r() * 7;
      ox.save(); ox.translate(x * s, y * s); ox.rotate((r() - .5) * 1.6);
      ox.fillStyle = 'rgba(238,214,150,' + (.22 + r() * .2) + ')'; ox.fillRect(-w / 2 * s, -h / 2 * s, w * s, h * s);
      ox.strokeStyle = 'rgba(70,40,10,.22)'; ox.lineWidth = .8 * s; ox.strokeRect(-w / 2 * s, -h / 2 * s, w * s, h * s); ox.restore();
    }
    // 4) torn-off paper corners left behind under a staple or pin
    for (i = 0; i < Math.round(2 + 7 * WEAR); i++) {
      x = rx(); y = ry(); var sz = 9 + r() * 16, a = r() * 6.28;
      ox.save(); ox.translate(x * s, y * s); ox.rotate(a);
      ox.shadowColor = 'rgba(0,0,0,.35)'; ox.shadowBlur = 2 * s; ox.shadowOffsetX = 1 * s; ox.shadowOffsetY = 1.5 * s;
      ox.fillStyle = ['#efe6d2', '#f6f1e4', '#e9d9a8', '#f3d9d9'][Math.floor(r() * 4)];
      ox.beginPath(); ox.moveTo(0, 0); var n = 5 + Math.floor(r() * 4);
      for (var j = 0; j <= n; j++) { var t = j / n, rr2 = sz * (.55 + r() * .5); ox.lineTo(Math.cos(t * 1.57) * rr2 * s, Math.sin(t * 1.57) * rr2 * s); }
      ox.closePath(); ox.fill(); ox.restore();
      staple(ox, x + Math.cos(a + .78) * 4, y + Math.sin(a + .78) * 4, r() * 3.14, s);
    }
    // 5) stray staples on their own
    for (i = 0; i < Math.round(3 + 10 * WEAR); i++) staple(ox, rx(), ry(), r() * 3.14, s, r() < .3);
    ox.restore();
  }
  function staple(ox, x, y, a, s, bent) {
    ox.save(); ox.translate(x * s, y * s); ox.rotate(a);
    ox.fillStyle = 'rgba(0,0,0,.35)'; ox.fillRect(-4.2 * s, .2 * s, 9 * s, 1.6 * s);
    var g = ox.createLinearGradient(0, -1 * s, 0, 1 * s); g.addColorStop(0, '#f2f4f6'); g.addColorStop(.5, '#a3abb3'); g.addColorStop(1, '#6b737b');
    ox.fillStyle = g; ox.fillRect(-4.5 * s, -.7 * s, 9 * s, 1.4 * s);
    if (bent) { ox.fillRect(3.8 * s, -.7 * s, 1.4 * s, 3.2 * s); }
    ox.restore();
  }
  // No frame: the cork sheet's own cut edge, slightly rough, with four screws holding it to the wall
  function bareCorkEdge(ox, s) {
    var F = FR, r = rng(808), pts = [], i, n;
    function side(x0, y0, x1, y1) { n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 7); for (i = 0; i < n; i++) { var t = i / n; pts.push([x0 + (x1 - x0) * t + (r() - .5) * 1.4, y0 + (y1 - y0) * t + (r() - .5) * 1.4]); } }
    var R = 5; side(F.x0 + R, F.y0, F.x1 - R, F.y0); side(F.x1, F.y0 + R, F.x1, F.y1 - R); side(F.x1 - R, F.y1, F.x0 + R, F.y1); side(F.x0, F.y1 - R, F.x0, F.y0 + R);
    function path(c) { c.beginPath(); pts.forEach(function (p, k) { c[k ? 'lineTo' : 'moveTo'](p[0] * s, p[1] * s); }); c.closePath(); }
    ox.save(); ox.globalCompositeOperation = 'destination-in'; ox.fillStyle = '#000'; path(ox); ox.fill(); ox.restore();
    // darker, crumbly cut edge
    ox.save(); path(ox); ox.clip();
    ox.filter = 'blur(' + (2.5 * s).toFixed(1) + 'px)'; ox.lineWidth = 9 * s; ox.strokeStyle = 'rgba(55,25,5,.5)'; path(ox); ox.stroke(); ox.filter = 'none';
    ox.lineWidth = 1.4 * s; ox.strokeStyle = 'rgba(255,225,180,.35)'; ox.beginPath(); ox.moveTo((F.x0 + 2) * s, (F.y1 - 4) * s); ox.lineTo((F.x0 + 2) * s, (F.y0 + 2) * s); ox.lineTo((F.x1 - 4) * s, (F.y0 + 2) * s); ox.stroke();
    ox.restore();
    // screws
    [[F.x0 + 20, F.y0 + 20], [F.x1 - 20, F.y0 + 20], [F.x0 + 20, F.y1 - 20], [F.x1 - 20, F.y1 - 20]].forEach(function (p, k) {
      var x = p[0] * s, y = p[1] * s, rr = 7 * s;
      ox.fillStyle = 'rgba(0,0,0,.4)'; ox.beginPath(); ox.arc(x + 1.6 * s, y + 2.4 * s, rr * 1.05, 0, 6.3); ox.fill();
      var g = ox.createRadialGradient(x - rr * .4, y - rr * .45, rr * .1, x, y, rr); g.addColorStop(0, '#fbfcfd'); g.addColorStop(.45, '#b9c0c7'); g.addColorStop(1, '#5f666e');
      ox.fillStyle = g; ox.beginPath(); ox.arc(x, y, rr, 0, 6.3); ox.fill();
      ox.save(); ox.translate(x, y); ox.rotate(.4 + k * 1.1); ox.fillStyle = 'rgba(40,45,50,.75)'; ox.fillRect(-rr * .8, -rr * .13, rr * 1.6, rr * .26); ox.rotate(1.5708); ox.fillRect(-rr * .8, -rr * .13, rr * 1.6, rr * .26); ox.restore();
    });
  }
  function renderBoard(cv, s, tex) {
    tex = tex || {};
    var CWp = Math.round(W * s), CHp = Math.round(H * s), cx = cv.getContext('2d');
    cv.width = CWp; cv.height = CHp;
    var off = document.createElement('canvas'); off.width = CWp; off.height = CHp;
    var ox = off.getContext('2d'), im = ox.createImageData(CWp, CHp), D = im.data;
    var nA = makeNoise(5), nB = makeNoise(77), nC = makeNoise(131), nW = makeNoise(9), nW2 = makeNoise(41);
    var ix0 = FR.x0 + FR.t, iy0 = FR.y0 + FR.t, ix1 = FR.x1 - FR.t, iy1 = FR.y1 - FR.t;
    // 1) cork height map (so granules can be lit)
    var cw = Math.round((ix1 - ix0 + 8) * s), chh = Math.round((iy1 - iy0 + 8) * s), cox = Math.round((ix0 - 4) * s), coy = Math.round((iy0 - 4) * s);
    var Hh = new Float32Array(cw * chh), i, j;
    for (j = 0; j < chh; j++) for (i = 0; i < cw; i++) {
      var x = (i + cox) / s, y = (j + coy) / s;
      var g = 0.4 * nA(x * 0.2, y * 0.2) + 0.33 * nB(x * 0.5, y * 0.5) + 0.27 * nC(x * 1.1, y * 1.1);
      // pits: where a low-frequency blob is high the surface drops into a dark hole
      var pit = nB(x * 0.09 + 30, y * 0.09 + 17); g -= pit > 0.7 ? (pit - 0.7) * 2.2 : 0;
      Hh[j * cw + i] = g;
    }
    var P, L, v, tone, fleck, r, gg, b, px, py, o, y2, x2;
    for (py = 0; py < CHp; py++) for (px = 0; px < CWp; px++) {
      x2 = px / s; y2 = py / s;
      if (x2 < FR.x0 || x2 >= FR.x1 || y2 < FR.y0 || y2 >= FR.y1) continue;
      o = (py * CWp + px) * 4;
      var dt = y2 - FR.y0, db = FR.y1 - y2, dl = x2 - FR.x0, dr = FR.x1 - x2, dm = Math.min(dt, db, dl, dr);
      if (dm >= FR.t) { // ----- cork
        i = px - cox; j = py - coy;
        var hc = Hh[j * cw + i], hx0 = Hh[j * cw + Math.max(i - 1, 0)], hx1 = Hh[j * cw + Math.min(i + 1, cw - 1)], hy0 = Hh[Math.max(j - 1, 0) * cw + i], hy1 = Hh[Math.min(j + 1, chh - 1) * cw + i];
        L = ((hx0 - hx1) + (hy0 - hy1)) * 0.95 * s;              // light from top-left
        tone = nA(x2 * 0.006 + 9, y2 * 0.006 + 4);                // slow colour drift
        fleck = nC(x2 * 0.3 + 70, y2 * 0.3 + 11);
        v = 0.55 + hc * 0.75;
        r = 104 + 90 * v; gg = 68 + 70 * v; b = 40 + 46 * v;
        r *= 0.88 + tone * 0.24; gg *= 0.88 + tone * 0.22; b *= 0.9 + tone * 0.2;
        if (fleck > 0.76) { var fk = 1 - (fleck - 0.76) * 3.2; r *= fk; gg *= fk; b *= fk; }          // dark flecks
        else if (fleck < 0.2) { var fl = 1 + (0.2 - fleck) * 1.4; r *= fl; gg *= fl; b *= fl * 0.95; } // pale chips
        var light = 1 + L;
        // ambient occlusion + frame shadow: stronger along top and left (light comes from top-left)
        var ex = x2 - ix0, ey = y2 - iy0, fx = ix1 - x2, fy = iy1 - y2;
        var ao = 1;
        // soft room lighting: warm pool top-left, falling off to the corners
        var dx = (x2 - 640) / 1500, dy = (y2 - 260) / 900, lp = 1.12 - 0.42 * Math.sqrt(dx * dx + dy * dy);
        light *= ao * lp;
        D[o] = clamp(r * light, 0, 255); D[o + 1] = clamp(gg * light, 0, 255); D[o + 2] = clamp(b * light * 0.97, 0, 255); D[o + 3] = 255;
      } else { // ----- wood frame, four mitred pieces
        var along, across, off0, nearV = dt, piece = 0;
        if (dt <= dl && dt <= dr && dt <= db) { piece = 0; along = x2; across = dt; }
        else if (db <= dl && db <= dr) { piece = 1; along = x2; across = db; }
        else if (dl <= dr) { piece = 2; along = y2; across = dl; }
        else { piece = 3; along = y2; across = dr; }
        off0 = piece * 37.3;
        var warp = nW(along * 0.0035 + off0, across * 0.04 + off0) * 5 + nW2(along * 0.012, across * 0.09 + off0) * 1.6;
        var ring = 0.5 + 0.5 * Math.sin(across * 0.62 + warp * 3.1 + off0);
        ring = Math.pow(ring, 1.7);
        var streak = nW2(along * 0.016 + off0, across * 1.5);
        var fine = nW(along * 0.05 + off0, across * 2.4 + off0);
        var base = 0.32 + 0.34 * ring + 0.22 * streak + 0.12 * fine + 0.18 * (nW(along * 0.002, across * 0.015 + off0) - 0.5);
        r = 66 + 120 * base; gg = 36 + 78 * base; b = 16 + 46 * base;
        // bevel: outer edge catches light on the top/left pieces, inner edge on the bottom/right
        var bev = 1, di = FR.t - dm;
        if (dm < 3.2) bev += (piece === 0 || piece === 2) ? 0.5 * (1 - dm / 3.2) : -0.45 * (1 - dm / 3.2);
        if (di < 3.2) bev += (piece === 1 || piece === 3) ? 0.42 * (1 - di / 3.2) : -0.5 * (1 - di / 3.2);
        // gentle rounding of the moulding profile
        bev *= 0.9 + 0.1 * Math.sin(Math.min(dm / FR.t, 1) * Math.PI);
        // mitre seam between neighbouring pieces
        var sorted = [dt, db, dl, dr].sort(function (a, c) { return a - c; });
        if (sorted[1] - sorted[0] < 1.3) bev *= 0.55 + 0.45 * (sorted[1] - sorted[0]) / 1.3;
        var lp2 = 1.08 - 0.3 * Math.sqrt(((x2 - 700) / 1700) * ((x2 - 700) / 1700) + ((y2 - 200) / 1000) * ((y2 - 200) / 1000));
        bev *= lp2;
        D[o] = clamp(r * bev, 0, 255); D[o + 1] = clamp(gg * bev, 0, 255); D[o + 2] = clamp(b * bev, 0, 255); D[o + 3] = 255;
      }
    }
    ox.putImageData(im, 0, 0);
    // optional real photo textures (config.textures) replace the procedural cork / wood, keeping the lighting
    function cover(img, x, y, w, h, rot) {
      var sc = Math.max(w / img.width, h / img.height); ox.save(); ox.translate((x + w / 2) * s, (y + h / 2) * s); if (rot) ox.rotate(rot);
      var dw = img.width * sc * s, dh = img.height * sc * s; ox.drawImage(img, -dw / 2, -dh / 2, dw, dh); ox.restore();
    }
    if (tex.cork) {
      ox.save(); ox.beginPath(); ox.rect(ix0 * s, iy0 * s, (ix1 - ix0) * s, (iy1 - iy0) * s); ox.clip();
      var cs = C.textures && C.textures.corkScale;
      if (!cs) { // one big image stretched over the whole cork: nothing repeats (the photo's soft outer edge is left out)
        var cw0 = tex.cork.width, ch0 = tex.cork.height, cut = NOFRAME ? .05 : .02;
        ox.drawImage(tex.cork, cw0 * cut, ch0 * cut, cw0 * (1 - 2 * cut), ch0 * (1 - 2 * cut), ix0 * s, iy0 * s, (ix1 - ix0) * s, (iy1 - iy0) * s);
      } else { // small photo: tiled (mirrored) at the chosen size; may show repetition
        var tw = tex.cork.width * cs, th = tex.cork.height * cs;
        for (var ty = 0; iy0 + ty * th < iy1; ty++) for (var tx = 0; ix0 + tx * tw < ix1; tx++) {
          ox.save(); ox.translate((ix0 + (tx + (tx % 2)) * tw) * s, (iy0 + (ty + (ty % 2)) * th) * s); ox.scale(tx % 2 ? -1 : 1, ty % 2 ? -1 : 1);
          ox.drawImage(tex.cork, 0, 0, tw * s, th * s); ox.restore();
        }
      }
      // calm the very orange photo a little and warm it toward the board lighting
      ox.globalCompositeOperation = 'multiply'; ox.fillStyle = 'rgb(222,200,178)'; ox.fillRect(ix0 * s, iy0 * s, (ix1 - ix0) * s, (iy1 - iy0) * s); ox.globalCompositeOperation = 'source-over';
      var vg = ox.createRadialGradient(W * s * .4, H * s * .3, 100 * s, W * s * .5, H * s * .5, 1100 * s); vg.addColorStop(0, 'rgba(255,235,200,.08)'); vg.addColorStop(1, 'rgba(0,0,0,.28)'); ox.fillStyle = vg; ox.fillRect(ix0 * s, iy0 * s, (ix1 - ix0) * s, (iy1 - iy0) * s);
      ox.restore();
    }
    boardWear(ox, s, ix0, iy0, ix1, iy1);
    // the raised frame throws a soft shadow onto the cork (light comes from the top left)
    if (!NOFRAME) {
      ox.save(); ox.beginPath(); ox.rect(ix0 * s, iy0 * s, (ix1 - ix0) * s, (iy1 - iy0) * s); ox.clip();
      ox.shadowColor = 'rgba(25,10,0,.55)'; ox.shadowBlur = 16 * s; ox.shadowOffsetX = 6 * s; ox.shadowOffsetY = 8 * s;
      ox.strokeStyle = '#000'; ox.lineWidth = 40 * s; ox.strokeRect((ix0 - 20) * s, (iy0 - 20) * s, (ix1 - ix0 + 40) * s, (iy1 - iy0 + 40) * s);
      ox.restore();
    }
    if (tex.wood && !NOFRAME) {
      var F = FR, T = F.t, pieces = [
        [[F.x0, F.y0], [F.x1, F.y0], [F.x1 - T, F.y0 + T], [F.x0 + T, F.y0 + T], F.x0, F.y0, F.x1 - F.x0, T, 0],
        [[F.x0 + T, F.y1 - T], [F.x1 - T, F.y1 - T], [F.x1, F.y1], [F.x0, F.y1], F.x0, F.y1 - T, F.x1 - F.x0, T, 0],
        [[F.x0, F.y0], [F.x0 + T, F.y0 + T], [F.x0 + T, F.y1 - T], [F.x0, F.y1], F.x0, F.y0, T, F.y1 - F.y0, Math.PI / 2],
        [[F.x1 - T, F.y0 + T], [F.x1, F.y0], [F.x1, F.y1], [F.x1 - T, F.y1 - T], F.x1 - T, F.y0, T, F.y1 - F.y0, Math.PI / 2]];
      var wk = 1.2 * (F.x1 - F.x0) / tex.wood.width;               // one grain scale for all four pieces
      pieces.forEach(function (pc, n) {
        ox.save(); ox.beginPath(); ox.moveTo(pc[0][0] * s, pc[0][1] * s); for (var q = 1; q < 4; q++) ox.lineTo(pc[q][0] * s, pc[q][1] * s); ox.closePath(); ox.clip();
        var vert = pc[8] !== 0, bx = pc[4], by = pc[5], bw = pc[6], bh = pc[7];
        ox.translate((bx + bw / 2) * s, (by + bh / 2) * s); if (vert) ox.rotate(Math.PI / 2);
        var dw = tex.wood.width * wk * s, dh = tex.wood.height * wk * s, slack = Math.max(dh - T * s, 0);
        var offX = vert ? (n === 2 ? -300 : 300) * s : (n === 1 ? -120 : 0), offY = ((n * 37) % 100 / 100 - .5) * slack * .9;
        ox.drawImage(tex.wood, -dw / 2 + offX, -dh / 2 + offY, dw, dh); ox.restore();
      });
      frameFinishAndWear(ox, s, CWp, CHp);
      // bevel light / shade on top of the photo
      ox.save(); ox.lineWidth = 2 * s;
      ox.strokeStyle = 'rgba(255,235,200,.45)'; ox.beginPath(); ox.moveTo(F.x0 * s, F.y1 * s); ox.lineTo(F.x0 * s, F.y0 * s); ox.lineTo(F.x1 * s, F.y0 * s); ox.stroke();
      ox.strokeStyle = 'rgba(0,0,0,.45)'; ox.beginPath(); ox.moveTo(F.x1 * s, F.y0 * s); ox.lineTo(F.x1 * s, F.y1 * s); ox.lineTo(F.x0 * s, F.y1 * s); ox.stroke();
      ox.strokeStyle = 'rgba(0,0,0,.18)'; ox.lineWidth = 1 * s; ox.strokeRect(ix0 * s, iy0 * s, (ix1 - ix0) * s, (iy1 - iy0) * s);
      ox.restore();
    }
    // old pin holes in the cork
    var rr = rng(2024), k;
    for (k = 0; k < Math.round(50 + 110 * WEAR); k++) {
      var hx = (ix0 + 20 + rr() * (ix1 - ix0 - 40)) * s, hy = (iy0 + 20 + rr() * (iy1 - iy0 - 40)) * s, hr = (0.7 + rr() * 0.9) * s;
      ox.fillStyle = 'rgba(40,22,8,.55)'; ox.beginPath(); ox.arc(hx, hy, hr, 0, 6.3); ox.fill();
      ox.fillStyle = 'rgba(255,230,190,.25)'; ox.beginPath(); ox.arc(hx + hr * .5, hy + hr * .7, hr * .6, 0, 6.3); ox.fill();
    }
    if (NOFRAME) bareCorkEdge(ox, s);
    // the board casts a soft shadow onto the wall behind it
    cx.clearRect(0, 0, CWp, CHp);
    cx.save(); cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = 55 * s; cx.shadowOffsetX = 16 * s; cx.shadowOffsetY = 26 * s;
    cx.drawImage(off, 0, 0); cx.restore();
    cx.shadowColor = 'transparent'; cx.drawImage(off, 0, 0);
  }
  /* ---------- board ---------- */
  var inPreview = false; try { inPreview = window.parent !== window; } catch (e) { inPreview = true; }
  if (C.boardImage) {
    var im = el('img', 'art', boardEl); im.src = C.boardImage;
    im.onerror = function () { im.remove(); placeholderBoard(); };
  } else placeholderBoard();
  function placeholderBoard() {
    var cv = el('canvas', 'wood', boardEl); cv.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px';
    // quick flat wash first, real texture a moment later so the page never waits on it
    cv.width = 4; cv.height = 3; var q = cv.getContext('2d'); q.fillStyle = '#7a4d2b'; q.fillRect(0, 0, 4, 3);
    var T = Object.assign({}, C.textures || {}), imgs = {}, pending = 0, started = false;
    if (FSTY) T.wood = NOFRAME ? null : (FSTY.wood || T.wood);
    function go() { if (started) return; started = true; renderBoard(cv, inPreview ? 0.7 : 1.5, imgs); }
    ['cork', 'wood'].forEach(function (k) {
      if (!T[k]) return; pending++;
      var im = new Image(); im.onload = function () { imgs[k] = im; if (!--pending) go(); }; im.onerror = function () { if (!--pending) go(); }; im.src = T[k];
    });
    // pi.src is absolute: a url() inside a CSS variable would otherwise resolve against css/style.css
    if (T.paper) { var pi = new Image(); pi.onload = function () { document.documentElement.style.setProperty('--paper', 'url("' + pi.src + '")'); }; pi.src = T.paper; }
    if (!pending) setTimeout(go, 30);
  }

  /* ---------- cards ---------- */
  var cards = D.cards.map(function (c, i) { c._i = i; return c; });
  var byId = {}; cards.forEach(function (c) { byId[c.id] = c; });
  var order = (D.order || cards.map(function (c) { return c.id; })).filter(function (id) { return byId[id]; });
  // any card missing from `order` is still on the board, just not in the keyboard route

  // Card styles (js/styles.js): size, pin position and look of each card; falls back to the classic card.
  var STYLE = {}; (window.LIA_STYLES || [{ id: 'classic', w: 1, h: 1, py: 11 }]).forEach(function (s) { STYLE[s.id] = s; });
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  // jagged "torn paper" outline as a CSS polygon; `sides` says which edges are ripped
  function ripPoly(w, h, sides, amp, seed, step) {
    var r = rng(seed), P = [], a = amp;
    function edge(x0, y0, x1, y1, ripped, nx, ny) {
      var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
      for (var i = 0; i < n; i++) { var t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        if (ripped) { var d = (r() - .35) * amp; x += nx * d; y += ny * d; } P.push(x.toFixed(1) + 'px ' + y.toFixed(1) + 'px'); }
    }
    edge(a, a, w - a, a, sides.t, 0, 1); edge(w - a, a, w - a, h - a, sides.r, -1, 0); edge(w - a, h - a, a, h - a, sides.b, 0, -1); edge(a, h - a, a, a, sides.l, 1, 0);
    return 'polygon(' + P.join(',') + ')';
  }
  var RIPS = { scrap: [{ t: 1, r: 1, b: 1, l: 1 }, 9, 7], news: [{ t: 1, r: 1, b: 1, l: 1 }, 6, 6], notebook: [{ l: 1 }, 8, 8], graph: [{ b: 1 }, 9, 8] };
  // Extra decorations a style needs (the rest of the look is in css/style.css)
  function deco(st, f, side, c, i) {
    function n(cls, txt) { var e = el('div', cls, f); if (txt != null) e.textContent = txt; return e; }
    var front = side === 'front';
    if (st === 'airmail' && front) { n('d-lines'); n('d-pm'); n('d-stamp', '秋'); }
    if (st === 'notebook') n('d-holes');
    if (st === 'sticky') n('d-curl');
    if (st === 'tag') n('d-hole');
    if (st === 'ticket' && front) { n('d-tear'); n('d-num', pad2(i + 1)); }
    if (st === 'boarding') {
      n('d-hdr', 'BOARDING PASS');
      if (front) {
        var inf = n('d-info');
        [['PASSENGER', c.who], ['FLIGHT', (D.prompts[c.prompt] || '').toUpperCase()], ['LANGUAGE', (c.lang || '').toUpperCase()]].forEach(function (r) {
          el('div', 'lb', inf).textContent = r[0]; el('div', 'vl', inf).textContent = r[1];
        });
        n('d-bar');
      }
    }
    if (st === 'envelope' && front) { n('d-pocket'); n('d-stamp', '秋'); }
    if (st === 'film' && front) { n('d-spr t'); n('d-spr b'); }
    if (st === 'washi' && front) { n('d-tape l'); n('d-tape r'); }
    if (st === 'corners' && front) { n('d-c tl'); n('d-c tr'); n('d-c bl'); n('d-c br'); }
    if (st === 'news' && front) { n('d-cols'); n('d-note', (c.lang || '') + (c.lang ? ' edition · ' : '') + 'Autumn Times'); }
  }

  cards.forEach(function (c, i) {
    var st = STYLE[c.style] ? c.style : 'classic', SD = STYLE[st];
    c.st = st; c.cw = Math.round(CW * SD.w); c.ch = Math.round(CH * SD.h); c.py = SD.py;
    // size: config.cardScale (all cards) x card.size (this card); the card is drawn at its normal size and scaled, so text keeps its proportions
    c.k = (+C.cardScale > 0 ? +C.cardScale : 1) * (+c.size > 0 ? +c.size : 1);
    // casual: a pin is rarely pushed in dead centre, and old paper yellows a little (both grow with config.wear)
    var jr = rng(hashStr(c.id) + 5);
    c.pdx = (SD.tape || st === 'tag') ? 0 : Math.round((jr() - .5) * 16 * Math.min(1, .3 + WEAR));
    var d = el('div', 'card st-' + st + (st === 'classic' ? '' : ' styled'), cardsEl);
    d.style.left = (c.x - c.cw / 2) + 'px'; d.style.top = (c.y - c.ch / 2) + 'px';
    d.style.width = c.cw + 'px'; d.style.height = c.ch + 'px';
    if (c.k !== 1) d.style.scale = c.k;
    d.style.setProperty('--rot', (c.rot || 0) + 'deg');
    d.style.setProperty('--py', SD.py + 'px');
    d.style.setProperty('--px', (c.cw / 2 + c.pdx) + 'px');
    d.style.setProperty('--age', (jr() * .26 * WEAR).toFixed(3));
    d.style.setProperty('--dur', (5 + (i * 0.7) % 3) + 's');
    d.style.setProperty('--delay', (-i * 0.9) + 's');
    d.dataset.id = c.id; c.node = d;
    var sway = el('div', 'sway', d), inner = el('div', 'inner', sway);
    function shape(bg) { var r = RIPS[st]; if (r) bg.style.clipPath = ripPoly(c.cw, c.ch, r[0], r[1], 31 + i * 17, r[2]); }
    var f = el('div', 'face front', inner);
    if (st !== 'classic') shape(el('div', 'bg', f));
    // casual: some cards were folded once (in a pocket, a book...) and still show the crease
    var crease = jr() < .25 + .4 * WEAR && st !== 'film' && st !== 'corners' ? Math.round(jr() * 360) : null;
    function addCrease(face) { if (crease === null) return; var cr = el('div', 'crease', face); cr.style.setProperty('--ca', crease + 'deg'); cr.style.setProperty('--cp', (42 + Math.round(jr() * 16)) + '%'); }
    addCrease(f);
    deco(st, f, 'front', c, i);
    el('div', 'tag', f).textContent = c.prompt + ' · ' + (D.prompts[c.prompt] || '');
    var ph = el('div', 'photo', f);
    ph.textContent = c.caption || 'photo';
    if (c.photo) { var img = new Image(); img.onload = function () { ph.textContent = ''; ph.appendChild(img); img.className = ''; };
      img.src = c.photo; }
    var m = el('div', 'meta', f); m.textContent = c.who; var sp = el('span', '', m); sp.textContent = c.lang || '';
    var b = el('div', 'face back', inner);
    if (st !== 'classic') shape(el('div', 'bg', b));
    addCrease(b);
    deco(st, b, 'back', c, i);
    el('div', 'tag', b).textContent = c.who + ' · ' + (c.lang || '');
    el('div', 'orig', b).textContent = c.original || '';
    el('div', 'zh', b).textContent = c.zh || '';
  });

  /* ---------- yarn + pins ---------- */
  var pinPos = {};
  cards.forEach(function (c) { pinPos[c.id] = { x: c.x + c.pdx * c.k, y: c.y - (c.ch / 2 - c.py) * c.k }; });
  var yarns = [], seen = {};
  var defs = sv('defs', {}, pinSvg);
  var sh = sv('radialGradient', { id: 'pinShadow' }, defs);
  sv('stop', { offset: '0', 'stop-color': '#000', 'stop-opacity': '.55' }, sh); sv('stop', { offset: '.6', 'stop-color': '#000', 'stop-opacity': '.25' }, sh); sv('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '0' }, sh);
  var steel = sv('linearGradient', { id: 'steel', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
  [['0', '#f4f6f8'], ['.35', '#a9b0b8'], ['.6', '#6e757d'], ['1', '#c9cfd5']].forEach(function (a) { sv('stop', { offset: a[0], 'stop-color': a[1] }, steel); });
  cards.forEach(function (c) {
    (c.links || []).forEach(function (oid) {
      if (!byId[oid]) { console.warn('Unknown link', c.id, '->', oid); return; }
      var key = [c.id, oid].sort().join('|'); if (seen[key]) return; seen[key] = 1;
      var col = YARN_COLORS[yarns.length % YARN_COLORS.length];
      var g = sv('g', {}, yarnSvg);
      var y = { a: c.id, b: oid, phase: yarns.length * 1.7, g: g, col: col, k: 1, hairSeed: 100 + yarns.length * 17, sig: '' };
      y.sh1 = sv('path', { fill: 'none', stroke: 'rgba(0,0,0,.13)', 'stroke-linecap': 'round' }, g);
      y.sh2 = sv('path', { fill: 'none', stroke: 'rgba(0,0,0,.30)', 'stroke-linecap': 'round' }, g);
      y.back = sv('path', { fill: 'none', stroke: shade(col, -.45), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);   // darker edge
      y.front = sv('path', { fill: 'none', stroke: col, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);                  // body
      y.marks = sv('path', { fill: 'none', stroke: shade(col, -.5), 'stroke-opacity': '.45', 'stroke-width': 1, 'stroke-linecap': 'round' }, g);   // twist grooves
      y.marks2 = sv('path', { fill: 'none', stroke: shade(col, .45), 'stroke-opacity': '.32', 'stroke-width': .8, 'stroke-linecap': 'round' }, g); // lit side of each twist
      y.lit = sv('path', { fill: 'none', stroke: shade(col, .6), 'stroke-opacity': '.35', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(-.6,-.8)' }, g);
      y.hair = sv('path', { fill: 'none', stroke: shade(col, .35), 'stroke-opacity': '.55', 'stroke-width': .6, 'stroke-linecap': 'round' }, g);
      y.hair2 = sv('path', { fill: 'none', stroke: shade(col, -.35), 'stroke-opacity': '.4', 'stroke-width': .6, 'stroke-linecap': 'round' }, g);
      yarns.push(y);
    });
  });
  // A strip of translucent tape over the end of the yarn (styles that are taped, not pinned).
  function drawTape(g, p, i, washi) {
    var r = rng(900 + i * 13), w = 72, h = 24, ang = (r() - .5) * 14, tx = p.x, ty = p.y + 2;
    var tp = 'translate(' + tx + ' ' + ty + ') rotate(' + ang.toFixed(1) + ')';
    var pts = function (dx, dy) { var a = []; a.push([-w / 2, -h / 2], [w / 2, -h / 2]); [[2, -h / 4], [0, 0], [2, h / 4]].forEach(function (q) { a.push([w / 2 + q[0] - 1, q[1]]); }); a.push([w / 2, h / 2], [-w / 2, h / 2]); [[-2, h / 4], [0, 0], [-2, -h / 4]].forEach(function (q) { a.push([-w / 2 + q[0] + 1, q[1]]); });
      return a.map(function (q) { return (q[0] + dx) + ',' + (q[1] + dy); }).join(' '); };
    sv('polygon', { points: pts(4, 6), fill: 'rgba(0,0,0,.20)', transform: tp }, g);
    sv('polygon', { points: pts(2, 3), fill: 'rgba(0,0,0,.18)', transform: tp }, g);
    sv('polygon', { points: pts(0, 0), fill: washi ? 'url(#washiPat)' : 'rgba(255,243,186,.66)', stroke: 'rgba(255,255,255,.4)', 'stroke-width': .8, transform: tp }, g);
    sv('rect', { x: -w / 2, y: -h / 2 + 2, width: w, height: 5, fill: 'rgba(255,255,255,.28)', transform: tp }, g);
  }
  var pinEls = {};
  var wp = sv('pattern', { id: 'washiPat', width: 14, height: 14, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  sv('rect', { width: 14, height: 14, fill: 'rgba(240,160,170,.82)' }, wp); sv('rect', { width: 7, height: 14, fill: 'rgba(255,238,240,.85)' }, wp);
  var PIN_COLORS = ['#c0392b', '#2e86ab', '#e0a526', '#3d8b5a', '#8e44ad', '#d35400'];
  cards.forEach(function (c, i) {
    var p = pinPos[c.id], col = c.pin || PIN_COLORS[i % PIN_COLORS.length], metal = (c.pinStyle || (i % 3 === 2 ? 'metal' : 'plastic')) === 'metal';
    var g = sv('g', {}, pinSvg), id = 'pg' + i;
    if (STYLE[c.st].tape) { drawTape(g, p, i, c.st === 'washi'); pinEls[c.id] = g; return; }   // held by tape: no pin
    var rg = sv('radialGradient', { id: id, cx: '.34', cy: '.3', r: '.8' }, defs);
    if (metal) [['0', '#ffffff'], ['.18', shade(col, .65)], ['.5', col], ['.78', shade(col, -.5)], ['1', shade(col, -.2)]].forEach(function (a) { sv('stop', { offset: a[0], 'stop-color': a[1] }, rg); });
    else [['0', shade(col, .6)], ['.35', col], ['1', shade(col, -.55)]].forEach(function (a) { sv('stop', { offset: a[0], 'stop-color': a[1] }, rg); });
    sv('ellipse', { cx: p.x + 9, cy: p.y + 11, rx: 17, ry: 9, fill: 'url(#pinShadow)', transform: 'rotate(28 ' + (p.x + 9) + ' ' + (p.y + 11) + ')' }, g);
    sv('ellipse', { cx: p.x + 3, cy: p.y + 4, rx: 11, ry: 7, fill: 'rgba(0,0,0,.25)' }, g);
    sv('circle', { cx: p.x, cy: p.y, r: 12.5, fill: shade(col, -.62) }, g);                       // flat base of the head
    sv('circle', { cx: p.x, cy: p.y, r: 12.5, fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1 }, g);
    sv('circle', { cx: p.x - .6, cy: p.y - .8, r: 10.4, fill: 'url(#' + id + ')' }, g);            // dome
    sv('path', { d: 'M' + (p.x - 8.5) + ' ' + (p.y + 4) + ' A10 10 0 0 0 ' + (p.x + 7.5) + ' ' + (p.y + 6.5), fill: 'none', stroke: 'rgba(255,255,255,' + (metal ? .45 : .22) + ')', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); // bounce light
    sv('ellipse', { cx: p.x - 4.2, cy: p.y - 4.6, rx: metal ? 3.4 : 3.8, ry: metal ? 2 : 2.3, fill: 'rgba(255,255,255,' + (metal ? .95 : .8) + ')', transform: 'rotate(-38 ' + (p.x - 4.2) + ' ' + (p.y - 4.6) + ')' }, g);
    sv('circle', { cx: p.x + 4.5, cy: p.y + 4.5, r: 1.1, fill: 'rgba(255,255,255,.55)' }, g);
    pinEls[c.id] = g;
  });
  var selId = null;
  // C.yarnSlack: 0 = pulled tight between the pins (straight, no swaying); 1 = a loose, swaying drape.
  var SLACK = typeof C.yarnSlack === 'number' && C.yarnSlack >= 0 ? C.yarnSlack : 0;
  // Each yarn is two plies twisting round each other: the strand on the near side is drawn lighter and on top.
  function buildYarn(y, t) {
    var p1 = pinPos[y.a], p2 = pinPos[y.b], dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    var sag = SLACK * (30 + dist * 0.1 + Math.sin(t * 0.0009 + y.phase) * 7);
    var cx = (p1.x + p2.x) / 2 + SLACK * Math.sin(t * 0.0007 + y.phase) * 5, cy = (p1.y + p2.y) / 2 + 2 * sag;
    var sig = [p1.x, p1.y, p2.x, p2.y, cx.toFixed(1), cy.toFixed(1), y.k].join(',');
    if (sig === y.sig) return; y.sig = sig;
    var n = Math.max(8, Math.ceil(dist / 1.7)), k = y.k, w = 5 * k, pts = [], i, u;
    for (i = 0; i <= n; i++) {
      u = i / n; var a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
      var x = a * p1.x + b * cx + c * p2.x, yy = a * p1.y + b * cy + c * p2.y;
      var tx = 2 * (1 - u) * (cx - p1.x) + 2 * u * (p2.x - cx), ty = 2 * (1 - u) * (cy - p1.y) + 2 * u * (p2.y - cy), tl = Math.hypot(tx, ty) || 1;
      pts.push({ x: x, y: yy, nx: -ty / tl, ny: tx / tl, tx: tx / tl, ty: ty / tl });
    }
    // twist grooves: short slanted strokes across the yarn, slightly irregular like spun wool
    var mk = '', mk2 = '', r0 = rng(y.hairSeed + 5), step = 3.1, idx = 0, acc = 0;
    for (i = 0; i < pts.length; i++) {
      if (i && Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)) acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      if (acc < step) continue; acc = 0; step = 2.8 + r0() * 0.8;
      var q = pts[i], hw = w * 0.5, sl = 2.4 * k;
      var ax = q.x - q.nx * hw - q.tx * sl * .5, ay = q.y - q.ny * hw - q.ty * sl * .5, bx2 = q.x + q.nx * hw + q.tx * sl * .5, by2 = q.y + q.ny * hw + q.ty * sl * .5;
      mk += 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + 'L' + bx2.toFixed(1) + ' ' + by2.toFixed(1);
      mk2 += 'M' + (ax + q.tx * 1.2).toFixed(1) + ' ' + (ay + q.ty * 1.2).toFixed(1) + 'L' + (bx2 + q.tx * 1.2).toFixed(1) + ' ' + (by2 + q.ty * 1.2).toFixed(1);
    }
    var d = 'M' + p1.x + ' ' + p1.y + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + p2.x + ' ' + p2.y;
    y.sh1.setAttribute('d', d); y.sh1.setAttribute('stroke-width', 11 * k); y.sh1.setAttribute('transform', 'translate(5,9)');
    y.sh2.setAttribute('d', d); y.sh2.setAttribute('stroke-width', 6.5 * k); y.sh2.setAttribute('transform', 'translate(3,5)');
    y.back.setAttribute('d', d); y.back.setAttribute('stroke-width', w + 1.2);
    y.front.setAttribute('d', d); y.front.setAttribute('stroke-width', w - .6);
    y.marks.setAttribute('d', mk); y.marks.setAttribute('stroke-width', 1 * k);
    y.marks2.setAttribute('d', mk2); y.marks2.setAttribute('stroke-width', .8 * k);
    y.lit.setAttribute('d', d); y.lit.setAttribute('stroke-width', w * 0.28);
    // loose fibres standing off the yarn
    var r = rng(y.hairSeed), h1 = '', h2 = '', m = Math.round(dist / 5);
    for (i = 0; i < m; i++) {
      var q2 = pts[Math.floor(r() * (pts.length - 1))], dir = r() < .5 ? -1 : 1, len = 3 + r() * 6, ang = (r() - .5) * 1.2, ex = q2.nx * dir * len * Math.cos(ang) + (q2.ny) * len * Math.sin(ang) * .6, ey = q2.ny * dir * len * Math.cos(ang) - (q2.nx) * len * Math.sin(ang) * .6;
      var bx = q2.x + q2.nx * dir * 2.5 * k, by = q2.y + q2.ny * dir * 2.5 * k;
      var seg2 = 'M' + bx.toFixed(1) + ' ' + by.toFixed(1) + 'q' + (ex * .4 + (r() - .5) * 2).toFixed(1) + ' ' + (ey * .4 + (r() - .5) * 2).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
      if (r() < .6) h1 += seg2; else h2 += seg2;
    }
    y.hair.setAttribute('d', h1); y.hair2.setAttribute('d', h2);
  }
  function drawYarn(t) { yarns.forEach(function (y) { buildYarn(y, SLACK > 0 ? t : 0); }); }
  function styleYarn() {
    yarns.forEach(function (y) {
      var hot = selId && (y.a === selId || y.b === selId);
      y.k = hot ? 1.5 : 1; y.sig = '';
      y.g.style.opacity = (selId && !hot) ? 0.25 : 1;
    });
    drawYarn(0);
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
      var flip = Math.cos(t * .0013 + l.ph * 2);               // tumbling in the air
      lctx.save(); lctx.translate(l.x, l.y); lctx.rotate(l.r); lctx.scale(.35 + .65 * Math.abs(flip), 1);
      lctx.shadowColor = 'rgba(0,0,0,.35)'; lctx.shadowBlur = 6; lctx.shadowOffsetY = 3;
      var gr = lctx.createLinearGradient(-l.s * .6, -l.s, l.s * .6, l.s); gr.addColorStop(0, l.c); gr.addColorStop(1, 'rgba(70,30,10,.95)');
      lctx.fillStyle = gr; lctx.globalAlpha = .88;
      lctx.beginPath(); lctx.moveTo(0, -l.s); lctx.bezierCurveTo(l.s * .9, -l.s * .4, l.s * .7, l.s * .6, 0, l.s);
      lctx.bezierCurveTo(-l.s * .7, l.s * .6, -l.s * .9, -l.s * .4, 0, -l.s); lctx.fill();
      lctx.shadowColor = 'transparent'; lctx.strokeStyle = 'rgba(60,25,8,.55)'; lctx.lineWidth = 1;
      lctx.beginPath(); lctx.moveTo(0, -l.s * .9); lctx.lineTo(0, l.s * 1.1);
      for (var v = -2; v <= 2; v++) { if (!v) continue; lctx.moveTo(0, v * l.s * .25); lctx.lineTo(l.s * .5, v * l.s * .25 - l.s * .28); lctx.moveTo(0, v * l.s * .25); lctx.lineTo(-l.s * .5, v * l.s * .25 - l.s * .28); }
      lctx.stroke(); lctx.restore();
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
    layer.style.background = 'radial-gradient(circle at 18% 22%,rgba(255,236,180,.5),rgba(255,236,180,0) 34%),radial-gradient(circle at 78% 14%,rgba(255,214,140,.32),rgba(255,214,140,0) 26%),radial-gradient(circle at 60% 90%,rgba(0,0,0,.35),rgba(0,0,0,0) 55%),linear-gradient(160deg,' + s.colors[0] + ',' + s.colors[1] + ')';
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
  var amb = { on: false, mode: 'dry', el: null, nodes: null, gain: null, vol: Math.max(.2, Math.min(1.6, +C.ambientVolume || 1)) };
  var ducked = false;
  function ambLevel() { return ducked ? 0.25 : 1; }
  function applyAmb() {
    if (amb.gain) amb.gain.gain.setTargetAtTime((amb.mode === 'wet' ? 0.16 : 0.12) * ambLevel() * amb.vol, AC.currentTime, 0.3);
    if (amb.el) amb.el.volume = Math.min(1, 0.6 * ambLevel() * amb.vol);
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
  // The sound files belong to the two corner leaves: happy leaf = dry ambient, sad leaf = wet ambient.
  function leafFile(mode) {
    var lp = C.props && C.props[mode === 'wet' ? 'leafSad' : 'leafHappy'];
    return (lp && lp.sound) || (C.ambient && C.ambient[mode]) || null;
  }
  function ambStart() {
    ensureAudio(); ambStop(); amb.on = true;
    var file = leafFile(amb.mode);
    if (file) {
      var a = new Audio(file); a.loop = true; a.muted = muted; amb.el = a; applyAmb();
      a.addEventListener('error', function () { if (amb.el === a) { amb.el = null; ambSynth(); } });
      var p = a.play(); if (p && p.catch) p.catch(function () { if (amb.el === a) { amb.el = null; ambSynth(); } });
    } else ambSynth();
  }
  // Volume buttons on the earbuds' remote (and the + / - keys): 20% .. 160%, starts the sound if it was off
  function ambVol(dir) {
    amb.vol = Math.max(.2, Math.min(1.6, Math.round((amb.vol + dir * .2) * 10) / 10));
    if (!amb.on) { ambStart(); refreshLeaves(); } else applyAmb();
    toast('Ambient volume ' + Math.round(amb.vol * 100) + '%' + (amb.vol >= 1.6 ? ' (max)' : amb.vol <= .2 ? ' (min)' : ''));
  }
  function ambToggle() { if (amb.on) { amb.on = false; ambStop(); toast('Ambient sound off (A)'); } else { ambStart(); toast('Ambient sound on (A)  ·  volume ' + Math.round(amb.vol * 100) + '%'); } refreshLeaves(); }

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
    camera.classList.add('focus'); cam(clamp((C.zoom || 2.5) / c.k, 1, 5), c.x, c.y, 470);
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
  var leafEls = {};
  function propSvgHeadphones() {
    return '<svg viewBox="0 0 100 100"><defs><linearGradient id="hpb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5d63"/><stop offset=".5" stop-color="#26282c"/><stop offset="1" stop-color="#0d0e10"/></linearGradient>' +
      '<radialGradient id="hpc" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#6d3a2a"/><stop offset=".6" stop-color="#2f1912"/><stop offset="1" stop-color="#150a07"/></radialGradient>' +
      '<linearGradient id="hpm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eee"/><stop offset=".5" stop-color="#8d939a"/><stop offset="1" stop-color="#d4d8dc"/></linearGradient></defs>' +
      '<path d="M19 64 V48 a31 31 0 0 1 62 0 V64" fill="none" stroke="#0c0d0f" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M19 64 V48 a31 31 0 0 1 62 0 V64" fill="none" stroke="url(#hpb)" stroke-width="6.5" stroke-linecap="round"/>' +
      '<path d="M26 26 a31 31 0 0 1 30 -8" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.6" stroke-linecap="round"/>' +
      '<rect x="11" y="56" width="21" height="33" rx="10" fill="url(#hpb)"/><rect x="68" y="56" width="21" height="33" rx="10" fill="url(#hpb)"/>' +
      '<rect x="14" y="61" width="12" height="25" rx="6" fill="url(#hpc)"/><rect x="74" y="61" width="12" height="25" rx="6" fill="url(#hpc)"/>' +
      '<rect x="14" y="58" width="5" height="2.4" rx="1.2" fill="url(#hpm)" opacity=".9"/><path d="M15 66 q2 -3 5 -3" stroke="rgba(255,255,255,.35)" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>';
  }
  // A real-looking maple leaf: shaded body, mottled surface, veins, stem, and a faint pen-drawn face.
  function propSvgLeaf(kind) {
    var happy = kind === 'happy', id = happy ? 'lh' : 'ls', body = 'M50 4 L58 22 L68 15 L66 34 L85 28 L78 45 L96 47 L84 59 L89 71 L70 66 L62 81 L54 76 L54 94 L46 94 L46 76 L38 81 L30 66 L11 71 L16 59 L4 47 L22 45 L15 28 L34 34 L32 15 L42 22 Z';
    var c1 = happy ? '#f7c13c' : '#8d9a6c', c2 = happy ? '#d9701f' : '#5d6a45', c3 = happy ? '#a2381a' : '#3b4630', stroke = happy ? '#8a3212' : '#2f3826';
    var s = '<svg viewBox="0 0 100 100"><defs><radialGradient id="' + id + 'g" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".55" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></radialGradient>' +
      '<filter id="' + id + 'n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="' + (happy ? 4 : 9) + '" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 .25  0 0 0 0 .1  0 0 0 0 .02  0 0 0 1.5 -.55" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter></defs>' +
      (happy ? '' : '<g transform="translate(0,2) rotate(10 50 80)">') +
      '<path d="' + body + '" fill="url(#' + id + 'g)" stroke="' + stroke + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="' + body + '" fill="#000" filter="url(#' + id + 'n)" opacity=".5"/>' +
      '<g fill="none" stroke="' + stroke + '" stroke-opacity=".55" stroke-linecap="round"><path d="M50 92 V10" stroke-width="2"/><path d="M50 78 L12 58 M50 78 L88 58 M50 64 L22 32 M50 64 L78 32 M50 50 L34 24 M50 50 L66 24" stroke-width="1.3"/><path d="M50 70 L28 62 M50 70 L72 62 M50 56 L35 42 M50 56 L65 42" stroke-width=".7"/></g>' +
      '<path d="M50 92 L50 99" stroke="#5a3a1c" stroke-width="3.2" stroke-linecap="round"/><path d="M30 20 Q45 8 54 9" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none" stroke-linecap="round"/>';
    if (happy) s += '<g fill="none" stroke="#3b1a08" stroke-opacity=".8" stroke-linecap="round"><circle cx="40" cy="46" r="2.6" fill="#3b1a08" stroke="none"/><circle cx="60" cy="46" r="2.6" fill="#3b1a08" stroke="none"/><path d="M38 56 Q50 69 62 56" stroke-width="3"/></g><circle cx="33" cy="55" r="5" fill="#e0502a" opacity=".28"/><circle cx="67" cy="55" r="5" fill="#e0502a" opacity=".28"/>';
    else s += '<g fill="none" stroke="#1f2630" stroke-opacity=".8" stroke-linecap="round"><circle cx="40" cy="48" r="2.4" fill="#1f2630" stroke="none"/><circle cx="60" cy="48" r="2.4" fill="#1f2630" stroke="none"/><path d="M39 63 Q50 53 61 63" stroke-width="3"/><path d="M34 41 L45 44 M66 41 L55 44" stroke-width="2"/></g>' +
      '<defs><radialGradient id="dr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#bcd8ee" stop-opacity=".65"/><stop offset="1" stop-color="#4e7ea3" stop-opacity=".75"/></radialGradient></defs>' +
      '<path d="M37 54 q-3 7 0 10 q3 -3 0 -10z" fill="url(#dr)"/><ellipse cx="68" cy="28" rx="3.6" ry="4.4" fill="url(#dr)"/><ellipse cx="26" cy="64" rx="3" ry="3.6" fill="url(#dr)"/><ellipse cx="72" cy="72" rx="2.6" ry="3.2" fill="url(#dr)"/></g>';
    return s + (happy ? '' : '</g>') + '</svg>';
  }
  // A prop can use your own picture (transparent PNG, config.props.<name>.image); the drawn version is the fallback.
  function propSize(node, cfg) {   // optional config.props.<name>.size = box size in px (default 120)
    var z = cfg && +cfg.size; if (!z || z < 20) return;
    node.style.width = node.style.height = z + 'px'; node.style.margin = (-z / 2) + 'px 0 0 ' + (-z / 2) + 'px';
  }
  function setPropArt(node, imgPath, svgFn) {
    node.innerHTML = svgFn();
    if (!imgPath) return;
    var im = new Image(); im.draggable = false; im.alt = '';
    im.onload = function () { node.innerHTML = ''; node.appendChild(im); };
    im.src = imgPath;
  }
  if (C.props && C.props.headphones) {
    var hp = el('div', 'prop headphones', propsEl); hp.style.left = C.props.headphones.x + 'px'; hp.style.top = C.props.headphones.y + 'px'; hp.dataset.act = 'amb'; hp.title = 'Ambient sound on/off (A)'; propSize(hp, C.props.headphones);
    var hpArt = el('div', 'art', hp);
    setPropArt(hpArt, C.props.headphones.image, propSvgHeadphones);
    // A brass peg pushed into the board: the headband hangs from it (config.props.headphones.hook = false removes it).
    if (C.props.headphones.image && C.props.headphones.hook !== false) {
      var peg = el('div', 'peg', hp);
      peg.innerHTML = '<svg viewBox="0 0 40 40"><defs><radialGradient id="pegG" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff6cf"/><stop offset=".28" stop-color="#e2b04c"/><stop offset=".7" stop-color="#9a6a1c"/><stop offset="1" stop-color="#4f3208"/></radialGradient>' +
        '<radialGradient id="pegR" cx=".5" cy=".5" r=".5"><stop offset=".7" stop-color="#6b4a14"/><stop offset="1" stop-color="#2b1b05"/></radialGradient></defs>' +
        '<circle cx="21" cy="22.5" r="17.5" fill="rgba(0,0,0,.32)"/><circle cx="20" cy="20" r="18" fill="url(#pegR)"/><circle cx="20" cy="20" r="14.5" fill="url(#pegG)"/>' +
        '<ellipse cx="14.5" cy="13.5" rx="6.5" ry="3.6" fill="rgba(255,255,255,.7)" transform="rotate(-35 14.5 13.5)"/><circle cx="20" cy="20" r="14.5" fill="none" stroke="rgba(40,22,2,.55)" stroke-width="1"/></svg>';
      hp.addEventListener('click', function () { hp.classList.remove('swing'); void hp.offsetWidth; hp.classList.add('swing'); });
    }
  }
  // Wired earbuds hanging on a string (config.props.earbuds = { x, y, size }; x, y = the point where the cable goes over the string).
  // Click the earbuds = ambient sound on/off; the little remote on the right cable: top = louder, middle = on/off, bottom = quieter.
  var ebEl = null;
  if (C.props && C.props.earbuds && window.LIA_DECOR) {
    var EB = C.props.earbuds, ebW = Math.max(40, +EB.size || 110), ebH = ebW * 2.3;
    window.LIA_DECOR.injectDefs(document);
    ebEl = el('div', 'prop earbuds', propsEl); ebEl.dataset.act = 'eb';
    ebEl.style.cssText = 'left:' + (EB.x - ebW / 2) + 'px;top:' + (EB.y - ebH * 6 / 230) + 'px;width:' + ebW + 'px;height:' + ebH + 'px;margin:0';
    ebEl.title = 'Ambient sound: click the earbuds to play / stop. Remote: top = louder, bottom = quieter';
    var ebSw = el('div', 'sw', ebEl);
    ebSw.innerHTML = '<svg viewBox="0 0 100 230">' + window.LIA_DECOR.earbudsSvg({ controls: true }) + '</svg>';
    ebSw.querySelector('.eb-up').innerHTML = '<title>Louder (+)</title>'; ebSw.querySelector('.eb-down').innerHTML = '<title>Quieter (-)</title>'; ebSw.querySelector('.eb-mid').innerHTML = '<title>Play / stop (A)</title>';
    ebSw.style.animationDuration = '5.6s';
  }
  [['happy', 'leafHappy', 'Happy leaf: dry ambient sound'], ['sad', 'leafSad', 'Sad leaf: wet ambient sound']].forEach(function (d) {
    var cfg = C.props && C.props[d[1]]; if (!cfg) return;
    var n = el('div', 'prop leaf ' + d[0], propsEl); n.style.left = cfg.x + 'px'; n.style.top = cfg.y + 'px'; n.dataset.act = d[0]; n.title = d[2]; propSize(n, cfg);
    setPropArt(n, cfg.image, function () { return propSvgLeaf(d[0]); }); leafEls[d[0]] = n;
  });
  function refreshLeaves() {
    Object.keys(leafEls).forEach(function (k) { leafEls[k].classList.toggle('playing', amb.on && amb.mode === (k === 'sad' ? 'wet' : 'dry')); });
    if (ebEl) ebEl.classList.toggle('playing', amb.on);
  }
  // a hanging thing swings when clicked, and moves a little when the mouse brushes past it
  function swingIt(sw, small) {
    if (!sw) return; if (small && sw.classList.contains('swing')) return;
    sw.classList.remove('swing', 'nudge'); void sw.offsetWidth; sw.classList.add(small ? 'nudge' : 'swing');
  }
  document.addEventListener('animationend', function (e) { if (e.target.classList && e.target.classList.contains('sw')) e.target.classList.remove('swing', 'nudge'); });
  if (ebEl) ebEl.addEventListener('mouseenter', function () { swingIt(ebEl.firstChild, true); });
  // Click a leaf: it plays its own ambient sound. Click the one that is playing to stop it.
  function playLeaf(mode, force) {
    if (!force && amb.on && amb.mode === mode) { amb.on = false; ambStop(); toast('Ambient sound off'); refreshLeaves(); return; }
    amb.mode = mode; ambStart(); refreshLeaves();
    toast(mode === 'wet' ? 'Sad leaf: rainy, wet ambient sound' : 'Happy leaf: sunny, dry ambient sound');
  }

  /* ---------- decorations: stickers, leaves, tape, notes, doodles, pins (data: D.decor, pack: js/decor.js) ---------- */
  // stage point -> a card's own box (before its tilt and size), so a sticker can ride along on the card
  function toCard(c, x, y) {
    var a = -(c.rot || 0) * Math.PI / 180, ox = c.cw / 2 + c.pdx, oy = c.py;
    var dx = (x - c.x) / c.k + c.cw / 2 - ox, dy = (y - c.y) / c.k + c.ch / 2 - oy;
    return { x: ox + dx * Math.cos(a) - dy * Math.sin(a), y: oy + dx * Math.sin(a) + dy * Math.cos(a) };
  }
  function cardAt(x, y) { // the top-most card under a point (cards later in the list lie on top)
    for (var i = cards.length - 1; i >= 0; i--) { var c = cards[i], L = toCard(c, x, y); if (L.x >= 0 && L.x <= c.cw && L.y >= 0 && L.y <= c.ch) return c; }
    return null;
  }
  var DK = window.LIA_DECOR;
  if (DK && D.decor && D.decor.length) {
    DK.injectDefs(document);
    var decUnder = el('div', 'decor under'), decOver = el('div', 'decor over');
    camera.insertBefore(decUnder, yarnSvg); camera.insertBefore(decOver, pinSvg);
    D.decor.forEach(function (o) {
      var it = DK.byId[o.type]; if (!it) { console.warn('Unknown decoration', o.type); return; }
      if (it.kind === 'line') { // a string pinned at both ends
        var b = DK.lineBox(it, o), ln = el('div', 'deco k-line t-' + it.id, o.layer === 'over' ? decOver : decUnder);
        ln.style.cssText = 'left:' + b.left.toFixed(1) + 'px;top:' + b.top.toFixed(1) + 'px;width:' + b.width.toFixed(1) + 'px;height:' + b.height.toFixed(1) + 'px';
        ln.innerHTML = b.svg; return;
      }
      if (it.kind === 'hang') { // hangs from (x, y): on a string, or from its own pin
        var hw = +o.size || it.size, hh = hw / it.ar, ax = it.anchor[0], ay = it.anchor[1], hx = +o.x || 0, hy = +o.y || 0;
        var lay = o.layer === 'under' ? decUnder : decOver, hn = el('div', 'deco k-hang t-' + it.id, lay);
        hn.style.cssText = 'left:' + (hx - ax * hw).toFixed(1) + 'px;top:' + (hy - ay * hh).toFixed(1) + 'px;width:' + hw.toFixed(1) + 'px;height:' + hh.toFixed(1) + 'px;' +
          'transform-origin:' + (ax * 100).toFixed(1) + '% ' + (ay * 100).toFixed(1) + '%;transform:rotate(' + (+o.rot || 0) + 'deg)' + (o.flip ? ' scaleX(-1)' : '');
        var sw = el('div', 'sw', hn); sw.style.transformOrigin = hn.style.transformOrigin;
        sw.style.animationDuration = (4.6 + (hashStr(o.type + hx) % 30) / 10).toFixed(1) + 's'; sw.style.animationDelay = '-' + (hashStr(o.type + hy) % 40) / 10 + 's';
        sw.innerHTML = DK.markup(it, o);
        hn.addEventListener('mouseenter', function () { swingIt(sw, true); });
        if (!DK.nearestOnLines(D.decor, hx, hy, 14)) { // not on a string: give it a pin
          var pin = el('div', 'deco k-object hang-pin', lay), pz = 24;
          pin.style.cssText = 'left:' + (hx - pz / 2) + 'px;top:' + (hy - pz / 2) + 'px;width:' + pz + 'px;height:' + pz + 'px';
          pin.innerHTML = DK.markup(DK.byId['tack-brass'], {});
        }
        return;
      }
      var x = +o.x || 0, y = +o.y || 0, w = +o.size || it.size, h, rot = +o.rot || 0, host = o.layer === 'over' ? cardAt(x, y) : null;
      var node = el('div', 'deco k-' + it.kind + ' t-' + it.id);
      if (host) { // "on top" and sitting on a card: it becomes part of that card (sways, zooms and flips with it)
        var L = toCard(host, x, y); x = L.x; y = L.y; w /= host.k; rot -= host.rot || 0;
        var face = host.node.querySelector('.face.front'); face.classList.add('deco-host'); face.appendChild(node);
      } else (o.layer === 'over' ? decOver : decUnder).appendChild(node);
      h = w / it.ar;
      node.style.cssText = 'left:' + (x - w / 2).toFixed(1) + 'px;top:' + (y - h / 2).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;transform:rotate(' + rot + 'deg)' + (o.flip ? ' scaleX(-1)' : '');
      node.innerHTML = DK.markup(it, o);
    });
  }

  if (ebEl && !(DK && DK.nearestOnLines(D.decor, C.props.earbuds.x, C.props.earbuds.y, 14))) {
    var ebPin = el('div', 'eb-pin', ebEl); ebPin.innerHTML = DK.markup(DK.byId['tack-brass'], {});
  }

  /* ---------- light falling on the board (config.light: "lamp" = warm lamp, the default; "window" = afternoon sun through a window; "even" = flat) ---------- */
  (function () {
    var mode = C.light || 'lamp';
    if (mode === 'even') { stage.classList.add('light-even'); return; }
    var lt = el('div', 'light ' + mode, camera);
    if (mode === 'window') {
      el('div', 'shade', lt);
      // four panes of a window, thrown at a slant across the right half of the board; the gaps are the window bars
      var sun = el('div', 'sun', lt), P = [[0, 0], [1, 0], [0, 1], [1, 1]];
      P.forEach(function (q) { var pn = el('div', 'pane', sun); pn.style.cssText = 'left:' + (q[0] * 262) + 'px;top:' + (q[1] * 348) + 'px'; });
      el('div', 'glow', lt);
    } else { el('div', 'shade', lt); el('div', 'lamp', lt); }
  })();

  if (C.grain !== false) el('div', 'grain', stage);

  /* ---------- tiny toast / HUD ---------- */
  var hudT = null;
  function toast(msg) { hudEl.textContent = msg; hudEl.classList.add('show'); clearTimeout(hudT); hudT = setTimeout(function () { hudEl.classList.remove('show'); }, 1600); }
  var HELP = 'Left / Right   previous / next card\nEsc            back to overview\nSpace / click  flip the card (Space in overview starts the route)\nEnter          replay recording\nA ambient on/off    + / - ambient volume    D switch happy / sad leaf    M mute\nCorner leaves: click happy = dry sound, sad = wet sound\nF fullscreen        H this help';
  function showHelp(ms) { hudEl.textContent = HELP; hudEl.classList.add('show'); clearTimeout(hudT); hudT = setTimeout(function () { hudEl.classList.remove('show'); }, ms); }

  /* ---------- input ---------- */
  stage.addEventListener('click', function (e) {
    if (!ready) return; ensureAudio();
    var card = e.target.closest('.card'), prop = e.target.closest('.prop'), hg = e.target.closest('.k-hang');
    if (prop) {
      var act = prop.dataset.act;
      if (act === 'eb') { swingIt(prop.firstChild, true); if (e.target.closest('.eb-up')) ambVol(1); else if (e.target.closest('.eb-down')) ambVol(-1); else ambToggle(); }
      else if (act === 'amb') ambToggle(); else playLeaf(act === 'sad' ? 'wet' : 'dry');
      return;
    }
    if (hg) { swingIt(hg.firstChild); return; }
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
      case '+': case '=': ambVol(1); break;
      case '-': case '_': ambVol(-1); break;
      case 'd': case 'D': playLeaf(amb.on && amb.mode === 'dry' ? 'wet' : 'dry', true); break;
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
    if (C.ambientOnStart === true && !amb.on) ambStart(); // off by default: only a click on a leaf starts the ambient sound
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
