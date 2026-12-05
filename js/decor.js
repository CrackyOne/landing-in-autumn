/* Landing in Autumn — decoration pack. Shared by index.html (the page) and edit.html (the editor).
   Everything here is drawn in code (SVG), except the "Real leaves", which are photo cut-outs in assets/decor/.
   A decoration on the board is one entry in `decor` in data/cards.js:
     { type: "acorn", x: 640, y: 520, size: 90, rot: -12, flip: false, layer: "under", text: "...", color: "#23304f" }
     type   = an id from the list below          x, y = centre on the 1920x1080 stage
     size   = width in px                         rot  = tilt in degrees     flip = mirror it
     layer  = "under" (on the cork, below cards and yarn) or "over" (on top: if it sits on a card it sticks to that card)
     text   = only for notes / handwriting        color = only for pen doodles (ink colour)
   To add your own picture: put a transparent PNG in assets/decor/ and add a line with kind "photo" (see the real leaves). */
window.LIA_DECOR = (function () {
  'use strict';
  var HAND = 'Segoe Print, Bradley Hand, Ink Free, Comic Sans MS, Noto Sans CJK SC, cursive';
  var SERIF = 'Georgia, Times New Roman, Songti SC, serif';
  var SANS = 'Arial Rounded MT Bold, Segoe UI, Helvetica, Arial, Microsoft YaHei, sans-serif';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function p(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function vol(d, fill, stroke, sw, ov) { // a shape with a soft 3-D shading on top
    return p(d, fill, stroke ? 'stroke="' + stroke + '" stroke-width="' + (sw || 1.6) + '" stroke-linejoin="round"' : '') + p(d, 'url(#' + (ov || 'ld-vol') + ')');
  }
  function circ(cx, cy, r, fill, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function ell(cx, cy, rx, ry, fill, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function line(d, col, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra ? ' ' + extra : '') + '/>'; }
  // multi-line text; o.text may contain line breaks
  function text(str, x, y, size, o) {
    o = o || {}; var lines = String(str == null ? '' : str).split(/\r?\n/), lh = o.lh || size * 1.2, y0 = y - (lines.length - 1) * lh / 2 * (o.top ? 0 : 1);
    var s = '<text x="' + x + '" y="' + y0 + '" font-size="' + size + '" font-family="' + (o.font || HAND) + '" fill="' + (o.fill || '#2a2a3a') + '" text-anchor="' + (o.anchor || 'middle') + '"' +
      (o.weight ? ' font-weight="' + o.weight + '"' : '') + (o.style ? ' font-style="' + o.style + '"' : '') + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + (o.extra ? ' ' + o.extra : '') + '>';
    lines.forEach(function (l, i) { s += '<tspan x="' + x + '" dy="' + (i ? lh : 0) + '">' + esc(l) + '</tspan>'; });
    return s + '</text>';
  }
  function star(cx, cy, R, r, n, rot) { var s = '', i, a; for (i = 0; i < n * 2; i++) { a = (rot || -90) * Math.PI / 180 + i * Math.PI / n; s += (i ? 'L' : 'M') + (cx + Math.cos(a) * (i % 2 ? r : R)).toFixed(2) + ' ' + (cy + Math.sin(a) * (i % 2 ? r : R)).toFixed(2); } return s + 'Z'; }
  // deterministic little random for jagged edges
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  // a strip with torn, zig-zag ends (washi / masking tape)
  function tapePath(w, h, seed) {
    var r = rnd(seed || 7), s = 'M3 1', y, n = 9;
    s += 'L' + (w - 3) + ' 1';
    for (y = 1; y <= n; y++) s += 'L' + (w - 3 + (y % 2 ? 2.2 : -0.6) + r() * 1.2).toFixed(2) + ' ' + (1 + (h - 2) * y / n).toFixed(2);
    s += 'L3 ' + (h - 1);
    for (y = n - 1; y >= 0; y--) s += 'L' + (3 + (y % 2 ? -2.2 : 0.6) - r() * 1.2).toFixed(2) + ' ' + (1 + (h - 2) * y / n).toFixed(2);
    return s + 'Z';
  }
  // rectangle with a perforated (stamp) edge
  function perfPath(x0, y0, x1, y1, r) {
    function edge(ax, ay, bx, by) {
      var L = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.round(L / (r * 3.2))), s = '', i, ux = (bx - ax) / n, uy = (by - ay) / n;
      for (i = 0; i < n; i++) {
        var sx = ax + ux * i, sy = ay + uy * i, m1x = sx + ux * .5 - ux / Math.hypot(ux, uy) * r, m1y = sy + uy * .5 - uy / Math.hypot(ux, uy) * r;
        s += 'L' + m1x.toFixed(2) + ' ' + m1y.toFixed(2) + 'A' + r + ' ' + r + ' 0 0 0 ' + (m1x + ux / Math.hypot(ux, uy) * 2 * r).toFixed(2) + ' ' + (m1y + uy / Math.hypot(ux, uy) * 2 * r).toFixed(2);
      }
      return s + 'L' + bx + ' ' + by;
    }
    return 'M' + x0 + ' ' + y0 + edge(x0, y0, x1, y0) + edge(x1, y0, x1, y1) + edge(x1, y1, x0, y1) + edge(x0, y1, x0, y0) + 'Z';
  }
  var MAPLE = 'M50 4 L58 22 L68 15 L66 34 L85 28 L78 45 L96 47 L84 59 L89 71 L70 66 L62 81 L54 76 L54 94 L46 94 L46 76 L38 81 L30 66 L11 71 L16 59 L4 47 L22 45 L15 28 L34 34 L32 15 L42 22 Z';

  /* ---------- shared gradients, patterns and filters (put once in the page) ---------- */
  var DEFS = [
    '<radialGradient id="ld-vol" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>',
    '<radialGradient id="ld-vol2" cx=".36" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>',
    '<radialGradient id="ld-gloss" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".16" stop-color="#fff" stop-opacity=".35"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>',
    '<linearGradient id="ld-lin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>',
    '<linearGradient id="ld-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f9fb"/><stop offset=".3" stop-color="#a7aeb6"/><stop offset=".55" stop-color="#e6eaee"/><stop offset=".8" stop-color="#6e757d"/><stop offset="1" stop-color="#c9cfd5"/></linearGradient>',
    '<linearGradient id="ld-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".3" stop-color="#d6a443"/><stop offset=".6" stop-color="#f2d27c"/><stop offset="1" stop-color="#7d5514"/></linearGradient>',
    '<radialGradient id="ld-brassR" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff6cf"/><stop offset=".3" stop-color="#e2b04c"/><stop offset=".72" stop-color="#9a6a1c"/><stop offset="1" stop-color="#4f3208"/></radialGradient>',
    '<linearGradient id="ld-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c99a63"/><stop offset=".5" stop-color="#e2bd88"/><stop offset="1" stop-color="#b3824b"/></linearGradient>',
    '<linearGradient id="ld-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e2541c"/><stop offset=".45" stop-color="#f6a531"/><stop offset="1" stop-color="#fff2b0"/></linearGradient>',
    // washi / tape patterns
    '<pattern id="ld-wp-pink" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#f7d9dc"/><rect width="3.5" height="7" fill="#e58f9c"/></pattern>',
    '<pattern id="ld-wp-mint" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#cfe9df"/><path d="M0 .4H5M.4 0V5" stroke="#6fb59b" stroke-width=".7"/></pattern>',
    '<pattern id="ld-wp-dots" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#e7b443"/><circle cx="1.5" cy="1.5" r="1" fill="#fff6dc"/><circle cx="4.5" cy="4.5" r="1" fill="#fff6dc"/></pattern>',
    '<pattern id="ld-wp-plaid" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#b8402f"/><rect y="3" width="10" height="2.6" fill="#7e2418" opacity=".7"/><rect x="3" width="2.6" height="10" fill="#7e2418" opacity=".55"/><path d="M0 8H10M8 0V10" stroke="#f2c76a" stroke-width=".5"/></pattern>',
    '<pattern id="ld-wp-leaf" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f4ead2"/><path d="M3 4.5c1.6-2 3.6-1.6 4.2-.6-1 1.8-3 2.4-4.2.6z" fill="#d36d2a"/><path d="M8.5 10c1.6-2 3.4-1.4 3.8-.5-.9 1.6-2.8 2.2-3.8.5z" fill="#9c7a2b"/><path d="M-.5 10c1-1.3 2.2-1 2.5-.4-.6 1.1-1.8 1.4-2.5.4z" fill="#b8402f"/></pattern>',
    '<pattern id="ld-wp-navy" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#2f4766"/><path d="M4 1.6l.7 1.6 1.7.1-1.3 1.1.4 1.7L4 5.2 2.5 6.1l.4-1.7-1.3-1.1 1.7-.1z" fill="#f2d27a"/></pattern>',
    '<pattern id="ld-knit" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0l3 4 3-4M0 3l3 4 3-4" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1"/></pattern>',
    '<pattern id="ld-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 2H4" stroke="rgba(40,20,5,.45)" stroke-width="1"/></pattern>',
    '<radialGradient id="ld-plastic" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1f1ed"/><stop offset=".85" stop-color="#d6d6d0"/><stop offset="1" stop-color="#b9b9b3"/></radialGradient>',
    '<linearGradient id="ld-plasticL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9d9d4"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".7" stop-color="#ecece8"/><stop offset="1" stop-color="#bdbdb7"/></linearGradient>',
    '<radialGradient id="ld-bulb" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fffbe8"/><stop offset=".45" stop-color="#ffe7a6"/><stop offset="1" stop-color="#f0b452"/></radialGradient>',
    '<radialGradient id="ld-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".95"/><stop offset=".3" stop-color="#ffc56e" stop-opacity=".42"/><stop offset="1" stop-color="#ffb24a" stop-opacity="0"/></radialGradient>',
    '<linearGradient id="ld-sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b25a"/><stop offset=".6" stop-color="#f08a5d"/><stop offset="1" stop-color="#c4586a"/></linearGradient>',
    '<filter id="ld-f-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>',
    // vinyl sticker: white die-cut border, a little gloss on the raised edge, fine grain
    '<filter id="ld-f-sticker" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">' +
      '<feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feGaussianBlur in="d" stdDeviation=".45" result="db"/>' +
      '<feComponentTransfer in="db" result="dm"><feFuncA type="linear" slope="2.2" intercept="-.5"/></feComponentTransfer>' +
      '<feFlood flood-color="#fbf8f0"/><feComposite in2="dm" operator="in" result="w"/>' +
      '<feMerge result="m"><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values=".16 0 0 0 .86  .16 0 0 0 .86  .16 0 0 0 .86  0 0 0 0 1" result="g"/>' +
      '<feBlend in="m" in2="g" mode="multiply" result="mg"/><feComposite in="mg" in2="dm" operator="in" result="o"/>' +
      '<feGaussianBlur in="dm" stdDeviation="1.3" result="bl"/>' +
      '<feSpecularLighting in="bl" surfaceScale="2.4" specularConstant=".75" specularExponent="22" lighting-color="#fff" result="sp"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>' +
      '<feComposite in="sp" in2="dm" operator="in" result="spi"/>' +
      '<feComposite in="o" in2="spi" operator="arithmetic" k1="0" k2="1" k3=".32" k4="0"/></filter>',
    // paper: fibre grain multiplied in
    '<filter id="ld-f-paper" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".9 .55" numOctaves="3" seed="11" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values=".22 0 0 0 .82  .22 0 0 0 .8  .22 0 0 0 .78  0 0 0 0 1" result="g"/>' +
      '<feBlend in="SourceGraphic" in2="g" mode="multiply" result="b"/><feComposite in="b" in2="SourceAlpha" operator="in"/></filter>',
    // ink / pen: slightly wobbly line with uneven pressure
    '<filter id="ld-f-ink" x="-10%" y="-10%" width="120%" height="120%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="5" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="9" result="n2"/>' +
      '<feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 0 0 0 .05" result="a"/>' +
      '<feComposite in="d" in2="a" operator="in"/></filter>',
    // rubber stamp: blotchy, uneven ink
    '<filter id="ld-f-stamp" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="3" seed="21" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -.75" result="a"/>' +
      '<feComposite in="SourceGraphic" in2="a" operator="in"/></filter>'
  ].join('');

  /* ---------- the items ---------- */
  var CATS = [
    { id: 'leaves',   en: 'Real leaves (photos)',    zh: '真实落叶（照片）' },
    { id: 'stickers', en: 'Autumn stickers',          zh: '秋天贴纸' },
    { id: 'cozy',     en: 'Cozy & studio stickers',   zh: '温馨 / 工作室贴纸' },
    { id: 'paper',    en: 'Tape, tickets & stamps',   zh: '胶带、票根、邮票' },
    { id: 'notes',    en: 'Notes (write your own)',   zh: '便签（可写字）' },
    { id: 'doodles',  en: 'Pen doodles & ink',        zh: '手绘涂鸦和印章' },
    { id: 'hardware', en: 'Pins, clips & buttons',    zh: '图钉、夹子、徽章' },
    { id: 'strings',  en: 'Strings to hang things on', zh: '挂东西的绳子' },
    { id: 'hanging',  en: 'Hanging things',          zh: '挂着的东西' }
  ];
  var ITEMS = [], BY = {};
  // add(id, cat, kind, en, zh, size(px wide), aspect(w/h), svg string | function(o), extra)
  function add(id, cat, kind, en, zh, size, ar, svg, extra) {
    var it = { id: id, cat: cat, kind: kind, en: en, zh: zh, size: size, ar: ar || 1, svg: svg };
    if (extra) for (var k in extra) it[k] = extra[k];
    ITEMS.push(it); BY[id] = it;
  }

  /* ===== Real leaves: photo cut-outs ===== */
  [['leaf-orange', 'leaf-maple-orange.png', 'Maple leaf, orange', '橙色枫叶', 375 / 440],
   ['leaf-red', 'leaf-maple-red.png', 'Maple leaf, red', '红色枫叶', 377 / 440],
   ['leaf-yellow', 'leaf-maple-yellow.png', 'Maple leaf, yellow', '黄色枫叶', 380 / 440],
   ['leaf-brown', 'leaf-maple-brown.png', 'Dry brown leaf', '干枯的叶子', 375 / 440],
   ['leaf-wet', 'leaf-wet.png', 'Wet leaf after rain', '雨后的湿叶子', 440 / 366],
   ['leaf-rust', 'leaf-wet-rust.png', 'Crumpled rusty leaf', '皱皱的锈色叶子', 440 / 366]
  ].forEach(function (d) { add(d[0], 'leaves', 'photo', d[2], d[3], 120, d[4], null, { src: 'assets/decor/' + d[1] }); });

  /* ===== Autumn stickers ===== */
  add('st-maple', 'stickers', 'sticker', 'Maple leaf', '枫叶', 90, 1,
    '<g transform="translate(8 7) scale(.84)">' + vol(MAPLE, '#e0782a', '#9b3d12', 1.8) +
    line('M50 90 V12 M50 74 L14 57 M50 74 L86 57 M50 60 L24 32 M50 60 L76 32', '#a2401a', 1.4, 'opacity=".7"') + '</g>');
  add('st-oak', 'stickers', 'sticker', 'Oak leaf', '橡树叶', 80, .8,
    '<g transform="scale(.8 1) translate(0 -2)">' + vol('M50 8C56 8 58 14 56 19C63 16 68 20 64 27C72 25 76 32 69 38C78 38 80 47 71 51C79 54 78 63 69 63C74 70 69 77 61 73C60 79 56 83 52 84L52 96L48 96L48 84C44 83 40 79 39 73C31 77 26 70 31 63C22 63 21 54 29 51C20 47 22 38 31 38C24 32 28 25 36 27C32 20 37 16 44 19C42 14 44 8 50 8Z', '#b5562a', '#6d2a10', 1.8) +
    line('M50 92V14M50 30L38 24M50 30L62 24M50 44L33 40M50 44L67 40M50 58L35 56M50 58L65 56M50 70L42 72M50 70L58 72', '#6d2a10', 1.2, 'opacity=".55"') + '</g>', { vb: '0 0 80 100' });
  add('st-ginkgo', 'stickers', 'sticker', 'Ginkgo leaf', '银杏叶', 85, 1,
    vol('M50 64C38 62 18 54 10 36C8 28 12 22 18 22C28 13 42 16 47 24L50 31L53 24C58 16 72 13 82 22C88 22 92 28 90 36C82 54 62 62 50 64Z', '#eab532', '#9b7410', 1.8) +
    line('M50 63L50 34M50 63L30 26M50 63L20 34M50 63L40 22M50 63L70 26M50 63L80 34M50 63L60 22M50 63L14 40M50 63L86 40', '#b98a1a', .8, 'opacity=".55"') + line('M50 63 C50 76 48 86 44 94', '#7a5a14', 3));
  add('st-birch', 'stickers', 'sticker', 'Yellow leaf', '黄叶子', 70, .72,
    '<g transform="scale(.72 1)">' + vol('M50 6C70 20 82 40 74 62C68 76 56 82 50 84C44 82 32 76 26 62C18 40 30 20 50 6Z', '#d9a62b', '#8c6514', 1.8) + p('M50 6C30 20 18 40 26 62C32 76 44 82 50 84Z', 'rgba(255,255,255,.14)') +
    line('M50 96V10M50 30L36 22M50 30L64 22M50 44L30 34M50 44L70 34M50 58L32 50M50 58L68 50M50 70L38 66M50 70L62 66', '#8c6514', 1.2, 'opacity=".6"') + '</g>', { vb: '0 0 72 100' });
  add('st-acorn', 'stickers', 'sticker', 'Acorn', '橡果', 70, .8,
    '<g transform="translate(-10 0)">' + vol('M30 48C30 70 40 86 50 92C60 86 70 70 70 48Z', '#c0812f', '#6e4316', 1.8) + p('M37 52C37 66 42 76 47 80C42 70 41 60 42 52Z', 'rgba(255,255,255,.35)') +
    vol('M20 46C20 30 33 20 50 20C67 20 80 30 80 46C80 50 76 52 72 52L28 52C24 52 20 50 20 46Z', '#7a4a26', '#3e220e', 1.8) + p('M20 46C20 30 33 20 50 20C67 20 80 30 80 46C80 50 76 52 72 52L28 52C24 52 20 50 20 46Z', 'url(#ld-hatch)') +
    line('M50 21C50 15 52 10 57 7', '#4a2a12', 4) + '</g>', { vb: '0 0 80 100' });
  add('st-pumpkin', 'stickers', 'sticker', 'Pumpkin', '南瓜', 95, 1.15,
    '<g transform="translate(5 -4)">' + vol('M30 40C10 40 4 58 6 70C8 84 20 92 34 90C40 89 44 86 46 82Z', '#d36a1f', '#7d3608', 1.6) + vol('M70 40C90 40 96 58 94 70C92 84 80 92 66 90C60 89 56 86 54 82Z', '#d36a1f', '#7d3608', 1.6) +
    vol('M34 38C20 40 16 58 18 72C20 86 30 92 40 92C46 92 50 88 50 82L50 44C48 40 42 37 34 38Z', '#e57e28', '#7d3608', 1.6) + vol('M66 38C80 40 84 58 82 72C80 86 70 92 60 92C54 92 50 88 50 82L50 44C52 40 58 37 66 38Z', '#e57e28', '#7d3608', 1.6) +
    vol('M50 38C40 38 36 56 37 68C38 82 43 92 50 92C57 92 62 82 63 68C64 56 60 38 50 38Z', '#f08d32', '#7d3608', 1.6) +
    vol('M46 40C45 30 47 22 54 16L59 20C55 25 54 31 55 40Z', '#5e6b2e', '#2f3713', 1.4) + line('M55 22C64 14 74 16 76 24C70 22 64 24 60 28', '#5e6b2e', 2) + '</g>', { vb: '0 0 115 100' });
  add('st-amanita', 'stickers', 'sticker', 'Red mushroom', '红蘑菇', 80, .9,
    '<g transform="translate(-5 0)">' + vol('M40 58C40 72 38 82 35 90C44 94 56 94 65 90C62 82 60 72 60 58Z', '#f4ead6', '#8a7458', 1.5) + ell(50, 70, 14, 3.5, '#e6d6b8', 'stroke="#8a7458" stroke-width="1"') +
    ell(50, 58, 31, 5, '#e9dcc0', 'stroke="#8a7458" stroke-width="1.2"') +
    vol('M14 54C14 31 32 16 50 16C68 16 86 31 86 54C86 57 83 59 79 59L21 59C17 59 14 57 14 54Z', '#c8352b', '#6e1610', 1.8) +
    ell(34, 34, 5, 3.5, '#fbf3e2') + ell(55, 25, 4, 3, '#fbf3e2') + ell(70, 40, 5, 3.6, '#fbf3e2') + ell(45, 46, 3.4, 2.5, '#fbf3e2') + ell(24, 48, 3, 2.2, '#fbf3e2') + ell(78, 52, 2.6, 2, '#fbf3e2') + '</g>', { vb: '0 0 90 100' });
  add('st-porcini', 'stickers', 'sticker', 'Brown mushroom', '棕蘑菇', 80, 1,
    vol('M36 56C30 70 32 84 38 90C46 94 58 94 64 90C70 84 70 70 64 56Z', '#eadabb', '#8a7458', 1.5) + line('M44 64C42 72 42 80 45 86', '#b9a27c', 1.2) +
    vol('M10 54C8 36 26 22 50 22C74 22 92 36 90 54C90 58 86 60 80 60L20 60C14 60 10 58 10 54Z', '#8a5530', '#46260f', 1.8) + p('M20 40C28 30 40 26 52 26C40 30 30 36 24 46Z', 'rgba(255,255,255,.3)'));
  add('st-apple', 'stickers', 'sticker', 'Red apple', '红苹果', 75, 1,
    vol('M50 30C40 22 20 24 18 46C16 68 32 90 44 88C47 87 49 86 50 86C51 86 53 87 56 88C68 90 84 68 82 46C80 24 60 22 50 30Z', '#c33a2a', '#6a140c', 1.8, 'ld-gloss') +
    line('M50 30C50 22 52 16 55 12', '#5a3a1c', 3) + vol('M54 22C58 12 70 10 76 14C72 22 62 24 54 22Z', '#6f8f2e', '#2f4210', 1.3));
  add('st-pinecone', 'stickers', 'sticker', 'Pine cone', '松果', 70, .72, function () {
    var s = vol('M36 12C50 12 66 28 64 54C62 78 46 92 36 94C26 92 10 78 8 54C6 28 22 12 36 12Z', '#7a4c27', '#3a1f0c', 1.8), row, i, y, w, n, x;
    for (row = 0; row < 8; row++) {
      y = 18 + row * 9.5; w = 56 * Math.sin(Math.PI * (row + 1) / 9.4); n = row % 2 ? 4 : 3;
      for (i = 0; i < n; i++) { x = 36 - w / 2 + w * (i + .5) / n; s += vol('M' + (x - w / n / 2 + 1).toFixed(1) + ' ' + y + 'Q' + x.toFixed(1) + ' ' + (y + 12) + ' ' + (x + w / n / 2 - 1).toFixed(1) + ' ' + y + 'Z', '#a56a35', '#3a1f0c', 1.2, 'ld-vol2'); }
    }
    return s + line('M36 12V4', '#4a2a12', 3);
  }, { vb: '0 0 72 100' });
  add('st-chestnut', 'stickers', 'sticker', 'Chestnut', '栗子', 65, 1,
    vol('M50 20C70 24 84 44 82 62C80 80 64 88 50 88C36 88 20 80 18 62C16 44 30 24 50 20Z', '#6e3a1e', '#2e1408', 1.8, 'ld-gloss') + p('M20 68C30 84 70 84 80 68C70 76 30 76 20 68Z', '#c9a27a') + line('M50 20L52 12', '#c9a27a', 3));
  add('st-berries', 'stickers', 'sticker', 'Rowan berries', '花楸浆果', 85, 1,
    line('M20 90C34 70 44 54 52 36M44 52C54 50 62 44 66 36M50 42C42 34 40 26 42 18', '#6b3d1a', 2.2) +
    vol('M52 40C64 30 80 26 92 30C82 40 66 44 52 40Z', '#8a9a3a', '#3e4a10', 1.2) + vol('M24 76C20 62 22 50 30 42C34 54 32 66 24 76Z', '#8a9a3a', '#3e4a10', 1.2) +
    [[48, 22, 7], [60, 28, 7], [42, 32, 7], [55, 40, 6.5], [68, 38, 6], [38, 18, 6]].map(function (b) { return vol('M' + (b[0] - b[2]) + ' ' + b[1] + 'a' + b[2] + ' ' + b[2] + ' 0 1 0 ' + (2 * b[2]) + ' 0a' + b[2] + ' ' + b[2] + ' 0 1 0 ' + (-2 * b[2]) + ' 0Z', '#cc3324', '#6a0f08', 1.2, 'ld-gloss') + line(star(b[0] + 1, b[1] + 1, 1.6, .5, 5), '#3a0a04', .6); }).join(''));
  add('st-hedgehog', 'stickers', 'sticker', 'Hedgehog', '小刺猬', 95, 1.3, function () {
    var s = 'M10 78', i, a, r;
    for (i = 0; i <= 26; i++) { a = Math.PI + Math.PI * i / 26; r = i % 2 ? 1 : .8; s += 'L' + (48 + Math.cos(a) * 38 * r).toFixed(1) + ' ' + (78 + Math.sin(a) * 40 * r).toFixed(1); }
    s += 'L86 78Z';
    return '<g transform="translate(4 0)">' + vol(s, '#6b4a2e', '#2e1d0e', 1.6) + line('M24 60L30 54M34 50L40 44M48 46L54 40M38 64L44 58M56 56L62 50', '#a07a52', 1.3) +
      vol('M66 50C82 54 94 64 98 72C92 78 80 82 64 80Z', '#ecd2a8', '#7a5a34', 1.6) + circ(98, 72, 3.4, '#2a1a10') + circ(80, 62, 2.4, '#2a1a10') + circ(80.8, 61.2, .8, '#fff') +
      ell(76, 72, 3.5, 2, '#e98a6a', 'opacity=".55"') + vol('M30 78C30 86 40 86 40 78Z', '#5a3c22') + vol('M60 78C60 86 70 86 70 78Z', '#5a3c22') + '</g>';
  }, { vb: '0 0 106 90' });
  add('st-fox', 'stickers', 'sticker', 'Fox', '小狐狸', 85, 1,
    vol('M50 86L18 52L12 14L36 32C44 28 56 28 64 32L88 14L82 52Z', '#d9692a', '#6d2a0c', 1.8) + p('M18 20L32 32L22 40Z', '#5a2a14') + p('M82 20L68 32L78 40Z', '#5a2a14') +
    p('M50 86L20 56C34 58 44 64 50 70C56 64 66 58 80 56Z', '#f7efe3', 'stroke="#c9b394" stroke-width="1"') + line('M33 50Q38 46 43 50M57 50Q62 46 67 50', '#2a1a10', 2.4) + p('M45 80L55 80L50 86Z', '#2a1a10'));
  add('st-owl', 'stickers', 'sticker', 'Owl', '猫头鹰', 80, .85,
    '<g transform="translate(-7 0)">' + line('M8 90H92', '#6b4a2a', 5) + vol('M50 14C70 14 80 30 80 52C80 74 68 88 50 88C32 88 20 74 20 52C20 30 30 14 50 14Z', '#8a5a3a', '#3a2010', 1.8) +
    p('M22 22L34 30L24 36Z', '#6a4028') + p('M78 22L66 30L76 36Z', '#6a4028') + vol('M50 50C62 50 70 60 70 72C70 82 62 86 50 86C38 86 30 82 30 72C30 60 38 50 50 50Z', '#d9b88a') +
    line('M40 62l3 3 3-3M54 62l3 3 3-3M46 72l3 3 3-3M40 78l3 3 3-3M54 78l3 3 3-3', '#8a5a3a', 1.2) +
    circ(38, 40, 11, '#fbf5e6', 'stroke="#e08a2a" stroke-width="3"') + circ(62, 40, 11, '#fbf5e6', 'stroke="#e08a2a" stroke-width="3"') + circ(39, 41, 5, '#1a1208') + circ(61, 41, 5, '#1a1208') + circ(37, 39, 1.6, '#fff') + circ(59, 39, 1.6, '#fff') +
    p('M46 48L54 48L50 56Z', '#e0a02a', 'stroke="#7a4a10" stroke-width="1"') + '</g>', { vb: '0 0 85 100' });
  add('st-cloud', 'stickers', 'sticker', 'Rain cloud', '下雨的云', 85, 1,
    vol('M28 56C14 56 12 38 26 36C26 22 44 18 52 28C58 18 78 20 78 36C92 36 92 56 78 56Z', '#c8d3dc', '#5a6a78', 1.8) +
    [[30, 66], [48, 72], [66, 66], [38, 84], [58, 86]].map(function (d) { return vol('M' + d[0] + ' ' + d[1] + 'c-3 5-4 7-4 9a4 4 0 0 0 8 0c0-2-1-4-4-9z', '#5a8db8', '#28507a', 1); }).join(''));
  add('st-umbrella', 'stickers', 'sticker', 'Umbrella', '雨伞', 85, 1,
    line('M50 30V82C50 90 40 90 40 82', '#4a3424', 3.5) + vol('M8 50C10 26 30 12 50 12C70 12 90 26 92 50C86 46 78 46 71 50C66 46 57 46 50 50C43 46 34 46 29 50C22 46 14 46 8 50Z', '#d24a30', '#6e1a0c', 1.8) +
    p('M29 50C30 30 40 14 50 12C42 22 37 36 39 48C36 47 32 48 29 50Z', '#f2c14a') + p('M71 50C70 30 60 14 50 12C58 22 63 36 61 48C64 47 68 48 71 50Z', '#f2c14a') + line('M50 12V8', '#4a3424', 3));
  add('st-moon', 'stickers', 'sticker', 'Moon & stars', '月亮和星星', 80, 1,
    vol('M58 12A38 38 0 1 0 90 68A30 30 0 1 1 58 12Z', '#f2d27a', '#9a7a20', 1.8) + p('M52 30a4 4 0 1 0 .1 0Z', 'rgba(160,120,30,.35)') + circ(46, 62, 3, 'rgba(160,120,30,.3)') +
    vol(star(76, 26, 9, 3.6, 4, -90), '#f7e3a0', '#9a7a20', 1.2) + vol(star(86, 46, 5, 2, 4, -90), '#f7e3a0', '#9a7a20', 1));
  add('st-heart', 'stickers', 'sticker', 'Puffy heart', '爱心', 60, 1,
    vol('M50 86C30 70 10 56 10 36C10 22 20 14 32 14C40 14 46 18 50 26C54 18 60 14 68 14C80 14 90 22 90 36C90 56 70 70 50 86Z', '#d23a3a', '#7a1010', 1.8, 'ld-gloss'));
  add('st-star', 'stickers', 'sticker', 'Star', '星星', 60, 1, vol(star(50, 54, 42, 18, 5), '#e8b532', '#8a6410', 1.8, 'ld-gloss'));
  add('st-smiley', 'stickers', 'sticker', 'Smiley', '笑脸', 60, 1,
    vol('M50 8A42 42 0 1 1 49.9 8Z', '#f4c534', '#9a7410', 1.8, 'ld-gloss') + ell(36, 40, 4.5, 7, '#3a2a10') + ell(64, 40, 4.5, 7, '#3a2a10') + line('M28 58Q50 82 72 58', '#3a2a10', 4.5));
  add('st-hello', 'stickers', 'sticker', '"hello autumn" banner', 'hello autumn 横幅', 150, 2.6,
    vol('M10 8L190 8L180 39L190 70L10 70L20 39Z', '#f3e3c3', '#8a6034', 1.8, 'ld-vol2') + text('hello autumn', 100, 50, 26, { fill: '#b5451c', font: HAND }) +
    '<g transform="translate(160 10) scale(.22)">' + p(MAPLE, '#d9692a') + '</g>' + '<g transform="translate(22 46) scale(.16) rotate(-20)">' + p(MAPLE, '#c89a2a') + '</g>', { vb: '0 0 200 77' });
  add('st-cozy', 'stickers', 'sticker', '"cozy season" lettering', 'cozy season 字', 140, 2.2,
    text('cozy', 100, 52, 50, { font: SERIF, style: 'italic', weight: 700, fill: '#b5451c', extra: 'stroke="#6d2108" stroke-width="1.2"' }) + text('· season ·', 100, 78, 17, { font: SANS, weight: 700, ls: 3, fill: '#5e6b2e' }), { vb: '0 0 200 91' });
  add('st-autumn-zh', 'stickers', 'sticker', '"秋天" round badge', '秋天圆贴', 70, 1,
    vol('M50 6A44 44 0 1 1 49.9 6Z', '#2f4858', '#14222c', 1.8, 'ld-vol2') + circ(50, 50, 36, 'none', 'stroke="#f2d27a" stroke-width="1.5" stroke-dasharray="3 3"') +
    text('秋天', 50, 60, 28, { font: SERIF, weight: 700, fill: '#f2d27a' }) + '<g transform="translate(41 14) scale(.18)">' + p(MAPLE, '#e0782a') + '</g>');
  add('st-trail', 'stickers', 'sticker', 'Mountain badge', '山景徽章', 80, 1,
    '<clipPath id="ld-cp-trail"><circle cx="50" cy="50" r="40"/></clipPath>' + circ(50, 50, 44, '#5a3a24') +
    '<g clip-path="url(#ld-cp-trail)">' + p('M0 0H100V100H0Z', '#f3c46a') + circ(66, 38, 10, '#fbe7a8') + p('M0 72L28 38L44 56L60 30L100 74V100H0Z', '#8a4a2a') + p('M28 38L34 46L30 48L26 44Z', '#f3e3c3') + p('M60 30L68 42L62 44L56 38Z', '#f3e3c3') +
    p('M0 80L20 66L40 78L60 64L100 82V100H0Z', '#5e6b2e') + [[16, 82], [26, 86], [76, 84], [86, 80]].map(function (t) { return p('M' + t[0] + ' ' + (t[1] - 12) + 'L' + (t[0] + 5) + ' ' + t[1] + 'L' + (t[0] - 5) + ' ' + t[1] + 'Z', '#2f3e1e'); }).join('') + '</g>' +
    circ(50, 50, 40, 'none', 'stroke="#f3e3c3" stroke-width="2"') + p('M50 8A42 42 0 1 1 49.9 8Z', 'url(#ld-vol2)'));
  add('st-hat', 'stickers', 'sticker', 'Knit beanie', '毛线帽', 80, 1,
    vol('M18 70C16 40 30 24 50 24C70 24 84 40 82 70Z', '#d99a2b', '#7a5208', 1.8) + p('M18 70C16 40 30 24 50 24C70 24 84 40 82 70Z', 'url(#ld-knit)') +
    vol('M14 66H86C88 66 89 68 89 70V82C89 84 88 86 86 86H14C12 86 11 84 11 82V70C11 68 12 66 14 66Z', '#b5451c', '#5e1a06', 1.6) + line('M20 68V84M28 68V84M36 68V84M44 68V84M52 68V84M60 68V84M68 68V84M76 68V84', 'rgba(0,0,0,.2)', 2) +
    vol('M50 6A10 10 0 1 1 49.9 6Z', '#f3e3c3', '#9a8a6a', 1.4));

  /* ===== Cozy & studio stickers ===== */
  add('st-tea', 'cozy', 'sticker', 'Cup of tea', '一杯茶', 90, 1.1,
    '<g transform="translate(5 0)">' + vol('M10 82C10 76 30 72 50 72C70 72 90 76 90 82C90 88 70 92 50 92C30 92 10 88 10 82Z', '#f3ede2', '#8a7a64', 1.5, 'ld-vol2') +
    line('M76 52C90 50 92 68 74 70', '#e9e1d2', 5) + line('M76 52C90 50 92 68 74 70', '#8a7a64', 1, 'opacity=".6"') +
    vol('M22 46L78 46C78 66 68 80 50 80C32 80 22 66 22 46Z', '#f6f1e6', '#8a7a64', 1.6) + p('M23.5 56L76.5 56C76 60 75 62 74.5 63L25.5 63C25 62 24 60 23.5 56Z', '#c86a3a') +
    ell(50, 46, 28, 5, '#9a5a22', 'stroke="#8a7a64" stroke-width="1.4"') + line('M64 46C66 54 68 60 70 64', '#e9e1d2', 1) + p('M66 63h9v9h-9z', '#d9692a') +
    line('M40 36C36 30 44 26 40 18M54 36C50 28 58 24 54 14', '#b9a991', 2.4) + '</g>', { vb: '0 0 110 100' });
  add('st-coffee', 'cozy', 'sticker', 'Coffee to go', '外带咖啡', 65, .7,
    '<g transform="translate(-15 0)">' + vol('M30 26L70 26L64 92L36 92Z', '#f7f3ea', '#7a6a58', 1.6) + vol('M26 18L74 18L76 27L24 27Z', '#4a3a30', '#221a14', 1.4) + vol('M32 12L68 12L70 18L30 18Z', '#5a4a40', '#221a14', 1.2) +
    vol('M31.5 46L68.5 46L66.8 66L33.2 66Z', '#b98a55', '#6a4a24', 1.2) + '<g transform="translate(43 49) scale(.14)">' + p(MAPLE, '#f3e3c3') + '</g>' + '</g>', { vb: '0 0 70 100' });
  add('st-candle', 'cozy', 'sticker', 'Candle', '蜡烛', 55, .6,
    '<g transform="translate(-20 0)">' + vol('M26 84C26 80 74 80 74 84V90C74 94 26 94 26 90Z', '#b9894a', '#5e3e14', 1.4) + vol('M38 40H62V84H38Z', '#f1e4c8', '#9a8a6a', 1.5) + p('M38 40C42 44 46 42 48 46C49 50 47 54 48 58C50 52 52 46 56 44C58 43 60 42 62 40Z', '#fbf3e0') +
    line('M50 40V33', '#2a1a10', 1.6) + vol('M50 10C44 20 42 26 44 30C46 34 54 34 56 30C58 26 56 20 50 10Z', 'url(#ld-flame)', '#c2541c', .8) + '</g>', { vb: '0 0 60 100' });
  add('st-books', 'cozy', 'sticker', 'Stack of books', '一摞书', 90, 1.15,
    '<g transform="translate(6 0)">' + vol('M12 70H88V88H12Z', '#2f4858', '#14222c', 1.6) + p('M80 72H90V86H80Z', '#f3ead6') + line('M24 79H60', '#f2d27a', 2) +
    vol('M18 52H84V70H18Z', '#b5451c', '#5e1a06', 1.6) + p('M76 54H86V68H76Z', '#f3ead6') + line('M28 61H56', '#f3e3c3', 2) +
    vol('M14 34H78V52H14Z', '#5e6b2e', '#2f3713', 1.6) + p('M70 36H80V50H70Z', '#f3ead6') + line('M22 43H50', '#f3e3c3', 2) + line('M62 34V20L66 24L70 20V34', '#c8352b', 2) + '</g>', { vb: '0 0 115 100' });
  add('st-pencil', 'cozy', 'sticker', 'Pencil', '铅笔', 110, 1,
    '<g transform="rotate(-38 50 50)">' + vol('M18 44H78V56H18Z', '#e9b532', '#7a5a10', 1.4) + line('M18 48H78', 'rgba(255,255,255,.35)', 1.5) + vol('M78 44L94 50L78 56Z', '#e6c99a', '#7a5a34', 1.2) + p('M90 48.5L94 50L90 51.5Z', '#2a2a2a') +
    vol('M10 44H18V56H10Z', 'url(#ld-steel)', '#5a5a5a', 1) + vol('M2 44C2 44 10 44 10 44V56H2C0 56 0 44 2 44Z', '#e88a8a', '#8a3a3a', 1.2) + '</g>');
  add('st-palette', 'cozy', 'sticker', 'Paint palette', '调色盘', 100, 1.2,
    vol('M58 10C90 12 112 34 108 58C106 70 96 72 88 68C80 64 72 70 74 80C76 90 66 96 54 94C24 92 6 72 8 48C10 26 30 8 58 10Z', '#d9b47e', '#7a5a2a', 1.8) + ell(30, 64, 8, 6, '#f3e3c3', 'stroke="#7a5a2a" stroke-width="1.4"') +
    [[34, 32, '#c8352b'], [54, 24, '#e9b532'], [76, 28, '#2f6f9a'], [92, 44, '#5e8b3a'], [24, 46, '#fbf8f0']].map(function (b) { return vol('M' + (b[0] - 7) + ' ' + b[1] + 'c0-6 14-6 14 0c0 5-3 8-7 8s-7-3-7-8z', b[2], 'rgba(0,0,0,.35)', .8, 'ld-gloss'); }).join('') +
    '<g transform="rotate(30 70 70)">' + vol('M40 66H94V71H40Z', '#7a4a26', '#3a1f0c', 1) + vol('M94 64H102V73H94Z', 'url(#ld-steel)', '#5a5a5a', .8) + vol('M102 64C110 64 116 67 118 68.5C116 70 110 73 102 73Z', '#c8352b', '#5e1a06', .8) + '</g>', { vb: '0 0 120 100' });
  add('st-camera', 'cozy', 'sticker', 'Film camera', '胶片相机', 95, 1.35,
    '<g transform="translate(17 0) scale(1 1)">' + vol('M8 32H92C95 32 96 34 96 36V80C96 83 95 84 92 84H8C5 84 4 83 4 80V36C4 34 5 32 8 32Z', '#2f2c2a', '#0e0d0c', 1.6) + p('M4 46H96V72H4Z', 'url(#ld-hatch)', 'opacity=".5"') +
    vol('M8 24H40V34H8Z', '#c9cdd2', '#5a5e64', 1.2) + vol('M62 22H82V34H62Z', '#c9cdd2', '#5a5e64', 1.2) + vol('M4 32H96V44H4Z', '#c9cdd2', '#5a5e64', 1.2) +
    circ(50, 60, 21, '#c9cdd2', 'stroke="#5a5e64" stroke-width="1.4"') + circ(50, 60, 16, '#1b1b1e') + circ(50, 60, 10, '#2c3e55') + circ(45, 55, 4, 'rgba(255,255,255,.75)') + circ(50, 60, 16, 'url(#ld-gloss)') +
    vol('M84 26H90V32H84Z', '#c8352b') + '</g>', { vb: '-5 0 135 100' });
  add('st-vinyl', 'cozy', 'sticker', 'Vinyl record', '黑胶唱片', 85, 1,
    circ(50, 50, 44, '#161616', 'stroke="#000" stroke-width="1.5"') + [40, 36, 32, 28, 24].map(function (r) { return circ(50, 50, r, 'none', 'stroke="#2c2c2c" stroke-width=".8"'); }).join('') +
    p('M50 6A44 44 0 0 1 94 50L50 50Z', 'rgba(255,255,255,.08)') + circ(50, 50, 15, '#e0782a') + '<g transform="translate(43.5 42) scale(.13)">' + p(MAPLE, '#f3e3c3') + '</g>' + circ(50, 50, 2, '#161616') + circ(50, 50, 44, 'url(#ld-gloss)', 'opacity=".5"'));
  add('st-plane', 'cozy', 'sticker', 'Paper plane', '纸飞机', 95, 1.3,
    line('M6 80C20 76 26 84 36 76', '#2f6f9a', 2.4, 'stroke-dasharray="5 4"') +
    vol('M38 66L120 16L72 84L62 66Z', '#f6f6f2', '#6a7a8a', 1.5, 'ld-vol2') + p('M62 66L120 16L66 80Z', '#d6dde4', 'stroke="#6a7a8a" stroke-width="1.2" stroke-linejoin="round"') + p('M62 66L66 80L60 74Z', '#aab6c2'), { vb: '0 0 130 100' });
  add('st-house', 'cozy', 'sticker', 'Little house', '小房子', 85, 1,
    line('M70 22C66 14 74 10 70 2', '#b9a991', 2.5) + vol('M64 16H74V36H64Z', '#8a4a2a', '#3a1a0a', 1.4) + vol('M18 50L50 22L82 50V88H18Z', '#f3e3c3', '#7a5a34', 1.6) +
    vol('M10 52L50 16L90 52L84 56L50 26L16 56Z', '#b5451c', '#5e1a06', 1.6) + vol('M42 62H58V88H42Z', '#5e6b2e', '#2f3713', 1.4) + circ(54, 76, 1.4, '#f2d27a') +
    vol('M24 60H36V72H24Z', '#f6c75a', '#7a5a34', 1.4) + line('M30 60V72M24 66H36', '#7a5a34', 1.2) + vol('M64 60H76V72H64Z', '#f6c75a', '#7a5a34', 1.4) + line('M70 60V72M64 66H76', '#7a5a34', 1.2));
  add('st-plant', 'cozy', 'sticker', 'Potted plant', '盆栽', 75, .8,
    '<g transform="translate(-10 0)">' + [['M50 60C40 44 22 40 14 44C20 54 36 60 50 60Z', '#5e8b3a'], ['M50 60C60 42 78 36 88 40C82 52 64 60 50 60Z', '#6f9a44'], ['M50 60C44 40 46 20 54 10C62 24 60 44 50 60Z', '#4f7a30'], ['M50 60C34 50 26 30 30 22C42 28 50 44 50 60Z', '#7aa64e']].map(function (l) { return vol(l[0], l[1], '#24401a', 1.4); }).join('') +
    vol('M28 58H72L66 92H34Z', '#c2653a', '#6a2a10', 1.6) + vol('M24 56H76V66H24Z', '#d27448', '#6a2a10', 1.4) + '</g>', { vb: '0 0 80 100' });
  add('st-bulb', 'cozy', 'sticker', 'Idea light bulb', '灵感灯泡', 65, .8,
    '<g transform="translate(-10 0)">' + line('M24 30L16 24M76 30L84 24M50 8V2M20 50H12M80 50H88', '#e9b532', 3) +
    vol('M50 14C68 14 78 28 78 42C78 54 70 60 66 68V74H34V68C30 60 22 54 22 42C22 28 32 14 50 14Z', '#fbe08a', '#9a7a20', 1.8, 'ld-gloss') + line('M42 68C42 56 44 48 50 44C56 48 58 56 58 68', '#c99a2a', 1.6) +
    vol('M34 74H66V90C66 94 34 94 34 90Z', 'url(#ld-steel)', '#5a5e64', 1.4) + line('M34 80H66M34 86H66', '#5a5e64', 1) + '</g>', { vb: '0 0 80 100' });

  /* ===== Tape, tickets & stamps (paper) ===== */
  [['tape-pink', 'Washi tape, pink stripes', '粉色条纹和纸胶带', 'ld-wp-pink', 3], ['tape-mint', 'Washi tape, mint grid', '薄荷格子胶带', 'ld-wp-mint', 5], ['tape-dots', 'Washi tape, mustard dots', '芥末黄圆点胶带', 'ld-wp-dots', 9],
   ['tape-plaid', 'Washi tape, red plaid', '红格子胶带', 'ld-wp-plaid', 13], ['tape-leaves', 'Washi tape, little leaves', '小叶子胶带', 'ld-wp-leaf', 17], ['tape-navy', 'Washi tape, navy stars', '藏青星星胶带', 'ld-wp-navy', 19]
  ].forEach(function (d) {
    add(d[0], 'paper', 'tape', d[1], d[2], 140, 100 / 24, p(tapePath(100, 24, d[4]), 'url(#' + d[3] + ')', 'opacity=".86"') + p(tapePath(100, 24, d[4]), 'url(#ld-lin)', 'opacity=".5"'), { vb: '0 0 100 24' });
  });
  add('tape-masking', 'paper', 'tape', 'Masking tape', '美纹纸胶带', 110, 100 / 26, p(tapePath(100, 26, 23), '#e9dcb4', 'opacity=".9"') + p(tapePath(100, 26, 23), 'url(#ld-lin)', 'opacity=".45"'), { vb: '0 0 100 26' });
  add('tape-kraft', 'paper', 'tape', 'Brown paper tape', '牛皮纸胶带', 120, 100 / 22, p(tapePath(100, 22, 29), '#b98a55', 'opacity=".92"') + p(tapePath(100, 22, 29), 'url(#ld-lin)', 'opacity=".4"'), { vb: '0 0 100 22' });
  add('ticket-admit', 'paper', 'paper', 'Ticket "ADMIT ONE"', '红色入场券', 130, 2.1,
    p('M8 2H192A8 8 0 0 0 200 10V35A6 6 0 0 0 200 47V85A8 8 0 0 0 192 93H8A8 8 0 0 0 0 85V47A6 6 0 0 0 0 35V10A8 8 0 0 0 8 2Z', '#c8433a') +
    '<rect x="10" y="12" width="180" height="71" rx="3" fill="none" stroke="#f6e3c0" stroke-width="1.6" stroke-dasharray="4 3"/>' + text('ADMIT ONE', 100, 56, 30, { font: SANS, weight: 700, fill: '#f6e3c0', ls: 2 }) +
    text('No 041027', 100, 76, 12, { font: SANS, fill: '#f6e3c0', ls: 2 }) + text('★', 26, 54, 16, { fill: '#f6e3c0', font: SANS }) + text('★', 174, 54, 16, { fill: '#f6e3c0', font: SANS }), { vb: '0 0 200 95' });
  add('ticket-cinema', 'paper', 'paper', 'Cinema ticket stub', '电影票根', 125, 1.8,
    p('M0 0H180V100H0Z', '#efe3c6') + line('M132 4V96', '#a08a68', 1.4, 'stroke-dasharray="3 3"') + p('M0 0H180V18H0Z', '#2f4858') + text('CINEMA 2F', 66, 13, 11, { font: SANS, weight: 700, fill: '#efe3c6', ls: 3 }) +
    text('AUTUMN SONATA', 66, 44, 15, { font: SERIF, weight: 700, fill: '#2a2a2a' }) + text('HALL 3 · ROW F · SEAT 12', 66, 64, 9.5, { font: SANS, fill: '#4a4a4a', ls: 1 }) + text('19:30   10.27', 66, 84, 11, { font: SANS, weight: 700, fill: '#b5451c', ls: 1 }) +
    text('No.', 156, 44, 10, { font: SANS, fill: '#4a4a4a' }) + text('0427', 156, 62, 15, { font: SANS, weight: 700, fill: '#2a2a2a' }), { vb: '0 0 180 100' });
  function stamp(inner, bg) { return p(perfPath(2, 2, 78, 98, 2.2), '#fbf6ea') + '<rect x="9" y="9" width="62" height="82" fill="' + bg + '"/>' + inner; }
  add('stamp-leaf', 'paper', 'paper', 'Postage stamp, maple', '枫叶邮票', 60, .8,
    stamp('<g transform="translate(18 18) scale(.44)">' + p(MAPLE, '#c8352b') + '</g>' + text('80', 60, 84, 12, { font: SANS, weight: 700, fill: '#5a2a10' }) + text('AUTUMN', 30, 84, 8, { font: SANS, weight: 700, fill: '#5a2a10', ls: 1 }), '#f2c46a'), { vb: '0 0 80 100' });
  add('stamp-mountain', 'paper', 'paper', 'Postage stamp, lake', '湖景邮票', 60, .8,
    stamp(p('M9 60L30 34L42 48L54 30L71 54V91H9Z', '#6a8a9a') + p('M9 70L71 64V91H9Z', '#2f5d78') + circ(56, 22, 6, '#f6e3b0') + p('M9 9H71V30C60 22 40 24 9 40Z', 'rgba(255,240,210,.35)') + text('1.20', 58, 85, 11, { font: SANS, weight: 700, fill: '#fbf6ea' }), '#dfb98a'), { vb: '0 0 80 100' });
  add('stamp-cup', 'paper', 'paper', 'Postage stamp, tea', '茶杯邮票', 60, .8,
    stamp('<g transform="translate(12 22) scale(.55)">' + p('M22 46L78 46C78 66 68 80 50 80C32 80 22 66 22 46Z', '#fbf6ea') + line('M76 52C90 50 92 68 74 70', '#fbf6ea', 5) + line('M40 36C36 30 44 26 40 18M54 36C50 28 58 24 54 14', '#fbf6ea', 3) + '</g>' +
      text('秋 · 茶', 40, 84, 11, { font: SERIF, weight: 700, fill: '#fbf6ea' }), '#5e6b2e'), { vb: '0 0 80 100' });
  add('tag-kraft', 'paper', 'paper', 'Kraft tag with string', '牛皮纸吊牌', 80, .55,
    line('M28 14C20 4 8 2 4 8C0 16 14 20 22 18', '#d9ccaa', 1.6) + p('M14 10H42L52 22V96H4V22Z', '#c99d68') + circ(28, 22, 4.5, '#6a4a2a', 'stroke="#efe0bc" stroke-width="2"') + p('M14 10H42L52 22V96H4V22Z', 'url(#ld-lin)', 'opacity=".5"') +
    line('M12 50H44M12 62H44M12 74H36', 'rgba(90,60,30,.35)', 1), { vb: '0 0 56 100' });
  add('receipt', 'paper', 'paper', 'Café receipt', '咖啡店小票', 70, .5, function (o) {
    var z = 'M0 0H100', i; for (i = 0; i < 10; i++) z += 'L' + (100 - i * 10 - 5) + ' ' + (i % 2 ? 196 : 200) + 'L' + (100 - i * 10 - 10) + ' 196';
    return p(z + 'L0 0Z', '#fbfaf5') + text('CAFÉ · 2F', 50, 22, 11, { font: SANS, weight: 700, fill: '#333', ls: 2 }) + line('M8 32H92', '#999', .8, 'stroke-dasharray="2 2"') +
      text('latte', 10, 50, 9, { font: SANS, anchor: 'start', fill: '#444' }) + text('18.00', 90, 50, 9, { font: SANS, anchor: 'end', fill: '#444' }) +
      text('cinnamon bun', 10, 66, 9, { font: SANS, anchor: 'start', fill: '#444' }) + text('12.00', 90, 66, 9, { font: SANS, anchor: 'end', fill: '#444' }) +
      text('osmanthus tea', 10, 82, 9, { font: SANS, anchor: 'start', fill: '#444' }) + text('15.00', 90, 82, 9, { font: SANS, anchor: 'end', fill: '#444' }) +
      line('M8 94H92', '#999', .8, 'stroke-dasharray="2 2"') + text('TOTAL', 10, 110, 10, { font: SANS, weight: 700, anchor: 'start', fill: '#222' }) + text('45.00', 90, 110, 10, { font: SANS, weight: 700, anchor: 'end', fill: '#222' }) +
      text('thank you ♥', 50, 140, 10, { font: HAND, fill: '#555' }) + '<rect x="18" y="156" width="64" height="12" fill="url(#ld-hatch)"/>';
  }, { vb: '0 0 100 200' });
  add('label-tape', 'notes', 'paper', 'Label-maker tape (your text)', '标签机胶带（可写字）', 150, 100 / 18, function (o) {
    return '<rect x="0" y="0" width="100" height="18" rx="1" fill="#1d1d1f"/>' + '<rect x="0" y="0" width="100" height="5" fill="rgba(255,255,255,.12)"/>' +
      text(o.text, 50, 12.8, 9.5, { font: SANS, weight: 700, fill: '#f4f4f0', ls: 1.4, extra: 'stroke="#bdbdbd" stroke-width=".25"' });
  }, { vb: '0 0 100 18', text: 'DESIGN STUDIO 2F' });

  /* ===== Notes you can write on ===== */
  function sticky(col, col2) {
    return function (o) {
      return p('M2 3H98V84L84 98H2Z', col) + p('M2 3H98V84L84 98H2Z', 'url(#ld-lin)', 'opacity=".55"') + p('M2 3H98V14H2Z', 'rgba(0,0,0,.05)') +
        p('M98 84L84 98L86 86Z', col2, 'opacity=".95"') + text(o.text, 50, 54, 13, { fill: '#2a2a3a', lh: 16 });
    };
  }
  add('note-yellow', 'notes', 'paper', 'Sticky note, yellow', '黄色便利贴', 95, 1, sticky('#f8e27a', '#d9bf4a'), { text: 'back in\n5 min ☕' });
  add('note-pink', 'notes', 'paper', 'Sticky note, pink', '粉色便利贴', 95, 1, sticky('#f6b9c4', '#d98a98'), { text: 'crit on\nTue 3pm!' });
  add('note-blue', 'notes', 'paper', 'Sticky note, blue', '蓝色便利贴', 95, 1, sticky('#a9d3e8', '#7aaac4'), { text: 'water\nthe plant' });
  add('note-green', 'notes', 'paper', 'Sticky note, green', '绿色便利贴', 95, 1, sticky('#c7e3a0', '#9cc06a'), { text: 'you got\nthis ✿' });
  add('note-strip', 'notes', 'paper', 'Torn notebook strip', '撕下的笔记本纸条', 170, 4, function (o) {
    var r = rnd(41), s = 'M0 2', i; for (i = 0; i <= 20; i++) s += 'L' + (i * 10) + ' ' + (2 + r() * 2.5).toFixed(1);
    s += 'L200 48'; for (i = 20; i >= 0; i--) s += 'L' + (i * 10) + ' ' + (46 + r() * 3).toFixed(1);
    return p(s + 'Z', '#fbf8ee') + line('M0 14H200M0 36H200', 'rgba(70,120,190,.35)', .8) + line('M18 0V50', 'rgba(200,60,60,.5)', .8) + text(o.text, 108, 31, 15, { fill: '#26346a' });
  }, { vb: '0 0 200 50', text: 'see you next autumn' });
  add('note-fortune', 'notes', 'paper', 'Fortune-cookie slip', '幸运签', 130, 5.5, function (o) {
    return p('M0 0H200V36H0Z', '#fbf8f0') + text(o.text, 100, 23, 12, { font: SERIF, fill: '#b5251c', style: 'italic' }) + text('★', 10, 22, 8, { fill: '#b5251c', font: SANS }) + text('★', 190, 22, 8, { fill: '#b5251c', font: SANS });
  }, { vb: '0 0 200 36', text: 'good things are coming your way' });
  add('note-card', 'notes', 'paper', 'Small index card', '小卡片', 120, 1.5, function (o) {
    return p('M0 0H150V100H0Z', '#fdfbf2') + line('M0 22H150', 'rgba(210,70,70,.6)', 1.4) + line('M0 38H150M0 54H150M0 70H150M0 86H150', 'rgba(80,130,200,.35)', .8) + text(o.text, 75, 58, 15, { fill: '#26346a', lh: 16 });
  }, { vb: '0 0 150 100', text: 'thank you for\nthe tea ♥' });
  add('tag-text', 'notes', 'paper', 'Kraft tag (your text)', '牛皮纸吊牌（可写字）', 80, .55, function (o) {
    return line('M28 14C20 4 8 2 4 8C0 16 14 20 22 18', '#d9ccaa', 1.6) + p('M14 10H42L52 22V96H4V22Z', '#c99d68') + circ(28, 22, 4.5, '#6a4a2a', 'stroke="#efe0bc" stroke-width="2"') + p('M14 10H42L52 22V96H4V22Z', 'url(#ld-lin)', 'opacity=".5"') +
      '<g transform="rotate(-90 28 62)">' + text(o.text, 28, 66, 12, { fill: '#3b2615' }) + '</g>';
  }, { vb: '0 0 56 100', text: 'made with love' });

  /* ===== Pen doodles & ink (colour can be changed) ===== */
  function ink(d, w) { return function (o) { return line(d, o.color, w || 2.6); }; }
  var INK = '#23304f';
  add('ink-arrow', 'doodles', 'ink', 'Curly arrow', '弯弯的箭头', 110, 1.6, ink('M8 50C30 20 60 70 84 40C96 26 120 22 140 34M130 22L142 35L126 40', 2.8), { vb: '0 0 150 94', color: INK });
  add('ink-heart', 'doodles', 'ink', 'Doodle heart', '手绘爱心', 60, 1, ink('M50 84C26 66 10 52 12 34C14 20 30 14 42 22C46 25 49 30 50 34C52 26 58 18 68 16C82 14 92 26 88 40C84 58 66 70 50 84M47 80C30 66 18 52 18 38', 2.4), { color: '#b5251c' });
  add('ink-star', 'doodles', 'ink', 'Doodle star', '手绘星星', 60, 1, ink('M50 8L60 38L92 38L66 56L76 88L50 68L24 88L34 56L8 38L40 38Z', 2.4), { color: INK });
  add('ink-sparkle', 'doodles', 'ink', 'Sparkles', '闪光', 60, 1, function (o) { return line(star(36, 50, 26, 5, 4, -90), o.color, 2.2) + line(star(76, 24, 14, 3, 4, -90), o.color, 2) + line(star(78, 76, 10, 2.4, 4, -90), o.color, 1.8); }, { color: INK });
  add('ink-swirl', 'doodles', 'ink', 'Swirl', '螺旋', 60, 1, ink('M50 50C54 46 58 52 54 56C48 62 40 54 44 46C50 36 64 40 66 52C68 66 52 74 40 68C26 60 28 38 42 30C58 22 78 30 80 50C82 72 62 88 42 84', 2.4), { color: INK });
  add('ink-smile', 'doodles', 'ink', 'Doodle smiley', '手绘笑脸', 60, 1, function (o) { return line('M50 8C76 8 92 28 90 52C88 76 70 92 48 90C24 88 8 70 10 46C12 24 30 10 54 10', o.color, 2.4) + line('M36 38V46M64 38V46', o.color, 3.2) + line('M30 60C40 74 60 74 70 60', o.color, 2.6); }, { color: INK });
  add('ink-circle', 'doodles', 'ink', 'Circled scribble', '圈起来', 150, 1.6, ink('M30 20C70 4 140 8 150 40C158 70 110 92 66 90C24 88 2 70 8 46C14 24 50 12 96 12', 2.4), { vb: '0 0 160 100', color: '#b5251c' });
  add('ink-underline', 'doodles', 'ink', 'Wavy underline', '波浪下划线', 140, 7, ink('M4 10C14 2 22 18 32 10C42 2 50 18 60 10C70 2 78 18 88 10C98 2 106 18 116 10C126 2 134 18 144 10', 2.4), { vb: '0 0 150 21', color: '#b5251c' });
  add('ink-leaf', 'doodles', 'ink', 'Leaf doodle', '叶子涂鸦', 70, 1, ink('M14 86C30 60 50 40 86 14M86 14C88 50 70 82 30 74C18 52 40 22 86 14M40 58L52 60M52 46L64 48M30 70L42 72M60 34L72 36', 2.2), { color: '#5e6b2e' });
  add('ink-cloud', 'doodles', 'ink', 'Cloud doodle', '云朵涂鸦', 90, 1.5, ink('M30 70C14 70 10 52 24 48C20 30 42 22 52 34C58 16 86 16 90 36C108 32 116 54 102 62C108 74 92 80 84 72C76 82 56 80 52 72C44 80 32 78 30 70Z', 2.2), { vb: '0 0 130 87', color: INK });
  add('ink-hand', 'doodles', 'ink', 'Handwriting (your text)', '手写字（可写字）', 160, 3.4, function (o) { return text(o.text, 85, 34, 22, { fill: o.color, lh: 24 }); }, { vb: '0 0 170 50', color: INK, text: 'Lin was here :)', noInkFilter: true });
  add('ink-seal', 'doodles', 'ink', 'Red "秋" seal stamp', '红色“秋”印章', 60, 1, function (o) {
    return '<g filter="url(#ld-f-stamp)"><rect x="10" y="10" width="80" height="80" rx="6" fill="none" stroke="' + o.color + '" stroke-width="6"/>' + text('秋', 50, 72, 56, { font: SERIF, weight: 700, fill: o.color }) + '</g>';
  }, { color: '#b5251c', noInkFilter: true });
  add('ink-postmark', 'doodles', 'ink', 'Postmark', '邮戳', 120, 2, function (o) {
    return '<g filter="url(#ld-f-stamp)">' + circ(50, 50, 40, 'none', 'stroke="' + o.color + '" stroke-width="3"') + circ(50, 50, 30, 'none', 'stroke="' + o.color + '" stroke-width="1.5"') +
      text('AUTUMN', 50, 46, 12, { font: SANS, weight: 700, fill: o.color, ls: 1.5 }) + text('10.27', 50, 62, 12, { font: SANS, weight: 700, fill: o.color }) +
      line('M96 30C110 22 122 38 136 30C150 22 162 38 176 30C186 24 192 28 198 30M96 50C110 42 122 58 136 50C150 42 162 58 176 50C186 44 192 48 198 50M96 70C110 62 122 78 136 70C150 62 162 78 176 70C186 64 192 68 198 70', o.color, 2.6) + '</g>';
  }, { vb: '0 0 200 100', color: '#3a3a5a', noInkFilter: true });
  add('ink-coffee', 'doodles', 'ink', 'Coffee ring stain', '咖啡杯印', 110, 1, function (o) {
    return '<g filter="url(#ld-f-stamp)" opacity=".85">' + circ(50, 50, 38, 'none', 'stroke="' + o.color + '" stroke-width="4.2"') + circ(51, 49, 35, 'none', 'stroke="' + o.color + '" stroke-width="1" opacity=".6"') + circ(50, 50, 36, o.color, 'opacity=".12"') + ell(88, 72, 4, 3, o.color, 'opacity=".5"') + '</g>';
  }, { color: '#7a4a1e', noInkFilter: true });

  /* ===== Pins, clips & buttons (real objects) ===== */
  function pushpin(col, dark) {
    return circ(50, 54, 30, dark) + circ(50, 50, 30, col) + circ(50, 50, 30, 'url(#ld-gloss)') + circ(50, 50, 18, col, 'opacity=".55"') + circ(50, 50, 18, 'url(#ld-vol)') + ell(40, 38, 9, 5, 'rgba(255,255,255,.75)', 'transform="rotate(-35 40 38)"');
  }
  add('pin-red', 'hardware', 'object', 'Push pin, red', '红色图钉', 30, 1, pushpin('#c0392b', '#5e1410'));
  add('pin-yellow', 'hardware', 'object', 'Push pin, yellow', '黄色图钉', 30, 1, pushpin('#e0a526', '#6a4a08'));
  add('pin-blue', 'hardware', 'object', 'Push pin, blue', '蓝色图钉', 30, 1, pushpin('#2e86ab', '#0e3a50'));
  add('pin-green', 'hardware', 'object', 'Push pin, green', '绿色图钉', 30, 1, pushpin('#3d8b5a', '#123a20'));
  add('pin-white', 'hardware', 'object', 'Push pin, white', '白色图钉', 30, 1, pushpin('#efece4', '#8a8478'));
  add('tack-brass', 'hardware', 'object', 'Brass thumbtack', '铜按钉', 28, 1, circ(50, 50, 40, 'url(#ld-brassR)', 'stroke="#5a3a08" stroke-width="2"') + circ(50, 50, 30, 'none', 'stroke="rgba(90,60,10,.4)" stroke-width="1.4"') + circ(50, 50, 4, 'rgba(60,40,5,.6)') + ell(36, 34, 12, 6, 'rgba(255,255,255,.55)', 'transform="rotate(-35 36 34)"'));
  add('pin-map', 'hardware', 'object', 'Map pin (seen from the side)', '地图针（侧面）', 40, 1, line('M50 50L78 86', 'url(#ld-steel)', 3) + line('M50 50L78 86', 'rgba(0,0,0,.35)', .8) + circ(44, 42, 20, '#c0392b') + circ(44, 42, 20, 'url(#ld-gloss)'));
  add('clip-silver', 'hardware', 'object', 'Paper clip', '回形针', 26, .36,
    line('M18 92V20C18 10 26 4 36 4C46 4 52 10 52 20V82C52 90 46 96 38 96C30 96 26 90 26 82V30C26 24 30 22 36 22C42 22 44 24 44 30V76', '#9aa3ad', 5.5) + line('M18 92V20C18 10 26 4 36 4C46 4 52 10 52 20V82C52 90 46 96 38 96C30 96 26 90 26 82V30C26 24 30 22 36 22C42 22 44 24 44 30V76', '#e9edf1', 2.2, 'transform="translate(-.8 -.6)"'), { vb: '0 0 70 100' });
  add('clip-red', 'hardware', 'object', 'Paper clip, red', '红色回形针', 26, .36,
    line('M18 92V20C18 10 26 4 36 4C46 4 52 10 52 20V82C52 90 46 96 38 96C30 96 26 90 26 82V30C26 24 30 22 36 22C42 22 44 24 44 30V76', '#a8291c', 6) + line('M18 92V20C18 10 26 4 36 4C46 4 52 10 52 20V82C52 90 46 96 38 96C30 96 26 90 26 82V30C26 24 30 22 36 22C42 22 44 24 44 30V76', '#e8705e', 2, 'transform="translate(-.8 -.6)"'), { vb: '0 0 70 100' });
  add('clip-binder', 'hardware', 'object', 'Binder clip', '长尾夹', 55, 1,
    line('M30 46C28 20 34 8 44 8M70 46C72 20 66 8 56 8M44 8H56', 'url(#ld-steel)', 3.5) + vol('M14 44H86L80 92H20Z', '#1f1f22', '#000', 1.4) + p('M14 44H86L84 56H16Z', 'rgba(255,255,255,.18)') + p('M24 88H76', 'none', 'stroke="rgba(255,255,255,.15)" stroke-width="2"'));
  add('clothespin', 'hardware', 'object', 'Wooden clothespin', '木夹子', 70, .3,
    vol('M14 4H36V58L32 98H18L14 58Z', 'url(#ld-wood)', '#7a5a2a', 1.2) + line('M25 6V96', 'rgba(90,60,20,.5)', 1) + vol('M10 40H40V52H10Z', 'url(#ld-steel)', '#5a5e64', 1.2), { vb: '0 0 50 100' });
  add('safety-pin', 'hardware', 'object', 'Safety pin', '别针', 80, 3.2,
    line('M18 10H128M18 22H128C138 22 140 10 128 10', 'url(#ld-steel)', 2.6) + line('M24 16C14 16 8 12 8 16C8 20 14 16 24 16', 'url(#ld-steel)', 2.6) + vol('M126 6H146C150 6 150 26 146 26H126Z', 'url(#ld-steel)', '#5a5e64', 1), { vb: '0 0 152 32' });
  function badge(inner, ring) { return circ(50, 52, 44, 'rgba(0,0,0,.35)') + circ(50, 50, 44, ring) + inner + circ(50, 50, 44, 'url(#ld-gloss)', 'opacity=".75"') + circ(50, 50, 43, 'none', 'stroke="rgba(255,255,255,.5)" stroke-width="1"'); }
  add('badge-love', 'hardware', 'object', 'Button badge "I ♥ AUTUMN"', '徽章 I ♥ AUTUMN', 60, 1, badge(text('I', 50, 38, 18, { font: SANS, weight: 700, fill: '#2a2a2a' }) + p('M50 62C40 54 32 48 32 40C32 34 37 31 42 31C46 31 48 33 50 36C52 33 54 31 58 31C63 31 68 34 68 40C68 48 60 54 50 62Z', '#c8352b') + text('AUTUMN', 50, 78, 12, { font: SANS, weight: 700, fill: '#2a2a2a', ls: 1 }), '#f6ead2'));
  add('badge-smile', 'hardware', 'object', 'Button badge, orange smiley', '橙色笑脸徽章', 55, 1, badge(ell(37, 40, 4, 6.5, '#3a1a08') + ell(63, 40, 4, 6.5, '#3a1a08') + line('M30 58Q50 80 70 58', '#3a1a08', 4.5), '#e8812f'));
  add('badge-design', 'hardware', 'object', 'Button badge "DESIGN"', '徽章 DESIGN', 60, 1, badge(circ(50, 50, 30, 'none', 'stroke="#f2d27a" stroke-width="1.4"') + text('DESIGN', 50, 47, 14, { font: SANS, weight: 700, fill: '#f2d27a', ls: 1.5 }) + text('2F · 设计楼', 50, 63, 9, { font: SANS, fill: '#f6ead2' }), '#2f4858'));
  add('key-brass', 'hardware', 'object', 'Old brass key', '旧铜钥匙', 80, 2.4,
    circ(26, 24, 16, 'none', 'stroke="url(#ld-brass)" stroke-width="7"') + circ(26, 24, 16, 'none', 'stroke="rgba(90,60,10,.5)" stroke-width="1"') + vol('M40 21H104V27H40Z', 'url(#ld-brass)', '#6a4a10', 1) + vol('M88 27H94V38H88ZM98 27H104V34H98Z', 'url(#ld-brass)', '#6a4a10', 1), { vb: '0 0 110 46' });
  add('twine-bow', 'hardware', 'object', 'Twine bow', '麻绳蝴蝶结', 80, 1.5,
    line('M60 40C40 18 14 20 14 34C14 48 40 50 60 40C80 50 106 48 106 34C106 20 80 18 60 40M60 40C52 54 44 66 34 76M60 40C68 54 76 66 88 74', '#c9a874', 4.4) + line('M60 40C40 18 14 20 14 34C14 48 40 50 60 40C80 50 106 48 106 34C106 20 80 18 60 40M60 40C52 54 44 66 34 76M60 40C68 54 76 66 88 74', '#8a6a3a', 1.2, 'stroke-dasharray="1.5 2.5"') + circ(60, 40, 5, '#b9945e'), { vb: '0 0 120 80' });


  /* ===== Wired earbuds (the ambient-sound prop uses this drawing too) ===== */
  // Draped over a string at the top: on the left the two earbuds (the right one has the little remote), on the right the long cable and the plug.
  function cable(d, w) { w = w || 2.3; return line(d, '#a9a9a3', w + .9) + line(d, '#f5f5f2', w) + line(d, '#ffffff', w * .32, 'transform="translate(-.5 -.4)" opacity=".9"'); }
  function earbud(x, y, rot, flip) { // stem top at (x, y); hangs head-down
    var t = 'translate(' + x + ' ' + y + ') rotate(' + rot + ')' + (flip ? ' scale(-1 1)' : '');
    return '<g transform="' + t + '">' +
      '<rect x="-3.3" y="0" width="6.6" height="25" rx="3.3" fill="url(#ld-plasticL)" stroke="#b2b2ac" stroke-width=".6"/>' +
      '<path d="M-1.2 26C-11 27-13.5 36-11 42C-8.5 48.5 1 50 7 45.5C12.5 41 11.5 31 4 27.5Z" fill="url(#ld-plastic)" stroke="#a9a9a3" stroke-width=".7"/>' +
      '<ellipse cx="-4.6" cy="38.5" rx="4.2" ry="3.1" fill="#7d7f82" transform="rotate(-30 -4.6 38.5)"/>' +
      '<ellipse cx="-4.6" cy="38.5" rx="3.2" ry="2.2" fill="url(#ld-hatch)" transform="rotate(-30 -4.6 38.5)" opacity=".8"/>' +
      '<ellipse cx="4.5" cy="33" rx="1.3" ry="2.4" fill="#5f6164" opacity=".7"/>' +
      '<path d="M-7 31C-4 28.5 0 28 2.5 29" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/></g>';
  }
  function earbudsSvg(o) {
    o = o || {};
    var s = '<g class="eb-art">' +
      cable('M44 16C44 3 56 3 56 16') +                                              // over the string
      cable('M56 16C58 52 53 86 60 122C66 152 71 170 66 190') +                       // long cable to the plug
      '<rect x="62.8" y="188" width="6.4" height="17" rx="2.6" fill="url(#ld-plasticL)" stroke="#a9a9a3" stroke-width=".6" transform="rotate(-4 66 196)"/>' +
      '<g transform="rotate(-4 66 196)"><rect x="64.3" y="204.5" width="3.4" height="13" rx="1.3" fill="url(#ld-steel)" stroke="#8a9096" stroke-width=".4"/><rect x="64.3" y="208.5" width="3.4" height=".9" fill="#2a2c2e"/><rect x="64.3" y="212.5" width="3.4" height=".9" fill="#2a2c2e"/></g>' +
      cable('M44 16C42 30 43 46 41.5 57') +                                           // down to the Y split
      cable('M40.4 62C36 78 30 92 28 104', 1.9) + cable('M42.8 62C46 72 50 78 50.2 86', 1.9) + cable('M50.2 107C52 114 54 119 54 124', 1.9) +
      '<rect x="38.2" y="54.5" width="6.6" height="9.5" rx="3" fill="url(#ld-plasticL)" stroke="#a9a9a3" stroke-width=".6"/>' +
      earbud(28, 104, 8, false) + earbud(54, 124, -10, true) +
      // inline remote: + / play-pause / -
      '<g class="eb-remote"><rect x="46.9" y="85" width="6.6" height="23" rx="3.3" fill="url(#ld-plasticL)" stroke="#a3a39d" stroke-width=".6"/>' +
      line('M48.9 90.2H51.5M50.2 88.9V91.5', '#9a9a96', .7) + line('M48.9 102.6H51.5', '#9a9a96', .7) + '<circle cx="50.2" cy="96.4" r=".7" fill="#b0b0ab"/></g>' +
      '</g>';
    if (o.controls) s += '<g class="eb-waves">' + line('M8 128C4 134 4 142 8 148M3 124C-3 133-3 143 3 152', '#fff6dc', 1.2) + line('M92 146C96 152 96 160 92 166M97 142C103 151 103 161 97 170', '#fff6dc', 1.2) + '</g>' +
      '<rect class="eb-hit eb-up" x="40" y="80" width="21" height="12" fill="transparent"/><rect class="eb-hit eb-mid" x="40" y="92" width="21" height="9" fill="transparent"/><rect class="eb-hit eb-down" x="40" y="101" width="21" height="12" fill="transparent"/>' +
      '<rect class="eb-hit eb-bud" x="10" y="125" width="30" height="30" fill="transparent"/><rect class="eb-hit eb-bud" x="40" y="146" width="30" height="34" fill="transparent"/>';
    return s;
  }

  /* ===== Strings across the board (a line from one pin to another; things can hang on it) ===== */
  // A string entry has two ends: { type: "line-twine", x, y, x2, y2, sag }. sag = how far the middle hangs down.
  function curve(o, n) {
    var x1 = +o.x, y1 = +o.y, x2 = +(o.x2 == null ? o.x + 300 : o.x2), y2 = +(o.y2 == null ? o.y : o.y2), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + 2 * (+o.sag || 0), P = [], i, u;
    n = n || Math.max(12, Math.round(Math.hypot(x2 - x1, y2 - y1) / 6));
    for (i = 0; i <= n; i++) {
      u = i / n; var a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u, tx = 2 * (1 - u) * (cx - x1) + 2 * u * (x2 - cx), ty = 2 * (1 - u) * (cy - y1) + 2 * u * (y2 - cy), tl = Math.hypot(tx, ty) || 1;
      P.push({ x: a * x1 + b * cx + c * x2, y: a * y1 + b * cy + c * y2, a: Math.atan2(ty, tx) * 180 / Math.PI, tx: tx / tl, ty: ty / tl });
    }
    P.d = 'M' + x1 + ' ' + y1 + 'Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2; return P;
  }
  // points every `step` px along the string
  function along(P, step, off) {
    var out = [], acc = -(off || step / 2), i;
    for (i = 1; i < P.length; i++) { acc += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); if (acc >= step) { acc -= step; out.push(P[i]); } }
    return out;
  }
  function tack(x, y) { return '<circle cx="' + (x + 1.6) + '" cy="' + (y + 2.6) + '" r="6.4" fill="rgba(0,0,0,.35)" filter="url(#ld-f-soft)"/><circle cx="' + x + '" cy="' + y + '" r="5.6" fill="url(#ld-brassR)" stroke="#5a3a08" stroke-width=".7"/><ellipse cx="' + (x - 1.8) + '" cy="' + (y - 2) + '" rx="2" ry="1.1" fill="rgba(255,255,255,.7)" transform="rotate(-35 ' + (x - 1.8) + ' ' + (y - 2) + ')"/>'; }
  function strShadow(d, w) { return '<path d="' + d + '" fill="none" stroke="rgba(0,0,0,.32)" stroke-width="' + (w + 1) + '" stroke-linecap="round" transform="translate(3 6)" filter="url(#ld-f-soft)"/>'; }
  var LINES = {
    'line-twine': { pad: 14, drop: 0, draw: function (P) { return strShadow(P.d, 2.6) + line(P.d, '#9c7a4c', 2.8) + line(P.d, '#d6bd92', 1.3, 'stroke-dasharray="1.6 2.6"'); } },
    'line-red':   { pad: 12, drop: 0, draw: function (P) { return strShadow(P.d, 1.6) + line(P.d, '#8e1d16', 1.9) + line(P.d, '#d4574b', .8, 'stroke-dasharray="1.2 2.2"'); } },
    'line-lights': { pad: 40, drop: 18, draw: function (P, o) {
      var s = strShadow(P.d, 1.8) + line(P.d, '#2d3826', 1.7) + line(P.d, '#4a5a3e', .6, 'stroke-dasharray="3 3"'), pts = along(P, 38), glow = '', bulbs = '', r = rnd(Math.round(+o.x + +o.y) + 7);
      pts.forEach(function (q, i) {
        var hang = 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + ((r() - .5) * 30).toFixed(0) + ')';
        glow += '<circle class="tw" style="animation-delay:-' + (r() * 4).toFixed(2) + 's" cx="' + q.x.toFixed(1) + '" cy="' + (q.y + 10).toFixed(1) + '" r="30" fill="url(#ld-glow)"/>';
        bulbs += '<g transform="' + hang + ' scale(1.35)"><rect x="-1.9" y="0" width="3.8" height="4.6" rx=".8" fill="#2d3826"/><ellipse cx="0" cy="9.2" rx="3.3" ry="5.2" fill="url(#ld-bulb)"/><ellipse cx="-1" cy="7.6" rx=".9" ry="1.8" fill="#fff" opacity=".85"/></g>';
      });
      return s + '<g class="glow">' + glow + '</g>' + bulbs;
    } },
    'line-bunting': { pad: 14, drop: 40, draw: function (P, o) {
      var cols = ['#c8433a', '#e9b532', '#5e6b2e', '#efe3c6', '#d9692a', '#2f4858', '#b98a55'], pts = along(P, 40, 6), s = strShadow(P.d, 1.6) + line(P.d, '#9c7a4c', 1.8), f = '';
      pts.forEach(function (q, i) {
        var t = 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + q.a.toFixed(1) + ')', c = cols[i % cols.length];
        f += '<g transform="' + t + '"><path d="M-16 1L16 1L1 36Z" fill="rgba(0,0,0,.28)" transform="translate(2.5 4)" filter="url(#ld-f-soft)"/><path d="M-16 0L16 0L0 35Z" fill="' + c + '"/>' + (i % 3 === 1 ? '<path d="M-16 0L16 0L0 35Z" fill="url(#ld-wp-dots)" opacity=".35"/>' : '') + '<path d="M-16 0L16 0L0 35Z" fill="url(#ld-lin)" opacity=".5"/><path d="M-16 1.4H16" stroke="rgba(0,0,0,.25)" stroke-width=".8"/></g>';
      });
      return s + '<g filter="url(#ld-f-paper)">' + f + '</g>';
    } },
    'line-leaves': { pad: 30, drop: 36, draw: function (P, o) {
      var cols = ['#d9692a', '#c8433a', '#e9b532', '#9c5a2a', '#b5562a'], pts = along(P, 40), s = strShadow(P.d, 1.6) + line(P.d, '#9c7a4c', 1.8), f = '', r = rnd(Math.round(+o.x) + 3);
      pts.forEach(function (q, i) {
        var t = 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + (180 + (r() - .5) * 50).toFixed(0) + ') scale(.36)';
        f += '<g transform="' + t + '"><g transform="translate(-50 -96)"><path d="' + MAPLE + '" fill="rgba(0,0,0,.3)" transform="translate(-8 -14)" filter="url(#ld-f-soft)"/>' + p(MAPLE, cols[i % cols.length]) + p(MAPLE, 'url(#ld-vol2)') + line('M50 92V14M50 74L16 57M50 74L84 57M50 60L26 34M50 60L74 34', 'rgba(80,30,10,.45)', 2.4) + '</g></g>';
      });
      return s + '<g filter="url(#ld-f-paper)">' + f + '</g>';
    } }
  };
  [['line-twine', 'Twine string', '麻绳'], ['line-red', 'Red thread', '红线'], ['line-lights', 'Fairy lights', '串灯'], ['line-bunting', 'Paper bunting flags', '纸质三角旗'], ['line-leaves', 'Garland of paper leaves', '纸叶子花环']].forEach(function (d) {
    add(d[0], 'strings', 'line', d[1], d[2], 300, 300 / 70, null, { line: LINES[d[0]] });
  });
  function lineMarkup(it, o) {
    var P = curve(o), L = it.line, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    P.forEach(function (q) { minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x); minY = Math.min(minY, q.y); maxY = Math.max(maxY, q.y); });
    var pad = L.pad + 8, box = { left: minX - pad, top: minY - pad, width: maxX - minX + 2 * pad, height: maxY - minY + 2 * pad + L.drop + 8 };
    var svg = '<svg viewBox="' + [box.left, box.top, box.width, box.height].map(function (v) { return v.toFixed(1); }).join(' ') + '" overflow="visible">' + L.draw(P, o) +
      (o.pins === false ? '' : tack(+o.x, +o.y) + tack(+(o.x2 == null ? o.x + 300 : o.x2), +(o.y2 == null ? o.y : o.y2))) + '</svg>';
    box.svg = svg; return box;
  }
  // The point on any string closest to (x, y), if it is within `max` px (used to hang things on strings)
  function nearestOnLines(list, x, y, max) {
    var best = null, bd = max || 14;
    (list || []).forEach(function (o) {
      if (!BY[o.type] || BY[o.type].kind !== 'line') return;
      curve(o, 80).forEach(function (q) { var dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; best = { x: q.x, y: q.y, d: dd }; } });
    });
    return best;
  }

  /* ===== Hanging things (they hang from the top point: on a string, or from a pin if they are not on one) ===== */
  // anchor = the hanging point inside the drawing (fractions of width and height)
  function hang(id, en, zh, size, vb, ax, ay, svg, extra) {
    var wv = vb[0], hv = vb[1], e = { vb: '0 0 ' + wv + ' ' + hv, anchor: [ax / wv, ay / hv] };
    if (extra) for (var k in extra) e[k] = extra[k];
    add(id, 'hanging', 'hang', en, zh, size, wv / hv, svg, e);
  }
  function twine(d) { return line(d, '#9c7a4c', 1.7) + line(d, '#d6bd92', .7, 'stroke-dasharray="1.2 2"'); }
  hang('hang-earbuds', 'Wired earbuds (just for looks)', '有线耳机（装饰）', 100, [100, 230], 50, 6, function () { return earbudsSvg(); });
  hang('hang-keys', 'Keys on a ring', '一串钥匙', 60, [60, 120], 30, 6, function () {
    var brassKey = '<path fill-rule="evenodd" d="M22 36a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM27 34a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill="url(#ld-brass)" stroke="#6a4a10" stroke-width=".6"/>' +
      '<path d="M28 43H32V66L36 68L32 71L36 74L32 77L35 80L32 84V92H28Z" fill="url(#ld-brass)" stroke="#6a4a10" stroke-width=".6"/>' + line('M30 48V88', 'rgba(90,60,10,.45)', .8);
    var silverKey = '<path fill-rule="evenodd" d="M22 34Q22 30 26 30H34Q38 30 38 34V42Q38 46 34 46H26Q22 46 22 42ZM28 35a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill="url(#ld-steel)" stroke="#5a5e64" stroke-width=".6"/>' +
      '<path d="M28.5 46H32V88L30 90L28.5 88V82L25 80L28.5 77L25 74L28.5 71Z" fill="url(#ld-steel)" stroke="#5a5e64" stroke-width=".6"/>' + line('M30.4 50V84', 'rgba(60,60,60,.4)', .7);
    return '<g transform="rotate(18 30 26)">' + '<rect x="24" y="26" width="13" height="34" rx="3" fill="#8a5a32" stroke="#4e2e14" stroke-width=".7"/><rect x="26" y="28.5" width="9" height="29" rx="2" fill="none" stroke="#d6bd92" stroke-width=".6" stroke-dasharray="1.4 1.4"/><circle cx="30.5" cy="31" r="1.6" fill="#3a2010"/></g>' +
      '<g transform="rotate(-14 30 26)">' + silverKey + '</g>' + '<g transform="rotate(4 30 26)">' + brassKey + '</g>' +
      '<circle cx="30" cy="17" r="9.5" fill="none" stroke="url(#ld-steel)" stroke-width="2.6"/><circle cx="30" cy="17" r="8.4" fill="none" stroke="rgba(70,75,80,.55)" stroke-width=".6"/>';
  });
  hang('hang-lanyard', 'ID badge on a lanyard', '挂绳工作证', 70, [80, 210], 40, 4, function (o) {
    return line('M40 4C35 30 32 70 35 114M40 4C45 30 48 70 45 114', '#24384a', 6) + line('M40 4C35 30 32 70 35 114M40 4C45 30 48 70 45 114', '#e9b532', .8, 'stroke-dasharray="4 5"') +
      '<rect x="35.5" y="112" width="9" height="9" rx="1.5" fill="url(#ld-steel)" stroke="#5a5e64" stroke-width=".6"/>' + circ(40, 125, 3.6, 'none', 'stroke="url(#ld-steel)" stroke-width="1.6"') + line('M40 128.5V134', '#8a9096', 1.6) +
      '<g transform="rotate(3 40 134)"><rect x="10" y="132" width="60" height="76" rx="4" fill="#fbfaf6" stroke="#c9c4b8" stroke-width=".8"/><rect x="34" y="135.5" width="12" height="3" rx="1.5" fill="#6a6a6a"/>' +
      '<rect x="10" y="141" width="60" height="14" fill="#b5451c"/>' + text('DESIGN · 设计楼', 40, 151, 7, { font: SANS, weight: 700, fill: '#fbf3e2', ls: .5 }) +
      '<rect x="15" y="160" width="20" height="25" fill="#cbb79a"/><circle cx="25" cy="169" r="5" fill="#7a6650"/><path d="M16 185C16 177 34 177 34 185Z" fill="#7a6650"/>' +
      line('M40 164H64M40 170H58', '#9a958a', 1.6) + text(o.text || 'STUDIO 2F', 52, 181, 5.4, { font: SANS, weight: 700, fill: '#333' }) +
      '<rect x="15" y="191" width="50" height="9" fill="url(#ld-hatch)" opacity=".9"/><rect x="10" y="132" width="60" height="76" rx="4" fill="url(#ld-lin)" opacity=".6"/></g>';
  }, { text: 'STUDIO 2F' });
  hang('hang-lavender', 'Dried lavender bunch', '一束干薰衣草', 70, [70, 170], 35, 3, function () {
    var r = rnd(77), s = '', heads = '', i, j;
    for (i = 0; i < 15; i++) {
      var ex = 12 + r() * 46, ey = 104 + r() * 30, c1x = 35 + (ex - 35) * .3, c1y = 60;
      s += line('M35 32Q' + c1x.toFixed(1) + ' ' + c1y + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1), ['#6f7a4a', '#7f8a56', '#5c6a3a'][i % 3], 1.1);
      for (j = 0; j < 9; j++) {
        var t = .62 + j * .045, x = (1 - t) * (1 - t) * 35 + 2 * t * (1 - t) * c1x + t * t * ex, y = (1 - t) * (1 - t) * 32 + 2 * t * (1 - t) * c1y + t * t * ey;
        heads += ell((x + (j % 2 ? 1.6 : -1.6)).toFixed(1), y.toFixed(1), 1.9, 2.8, ['#7b5ea7', '#9a7cc4', '#5c4a8a', '#8a6db8'][(i + j) % 4], 'transform="rotate(' + (j % 2 ? 30 : -30) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"');
      }
    }
    return twine('M35 3C29 9 29 20 33 26M35 3C41 9 41 20 37 26') + s + heads + '<rect x="28" y="24" width="14" height="10" rx="3" fill="#b9945e"/>' + line('M29 27H41M29 30H41', '#8a6a3a', .8) + twine('M35 29C27 22 22 30 30 32M35 29C43 22 48 30 40 32');
  });
  hang('hang-crane', 'Paper crane on a thread', '线上的纸鹤', 75, [80, 120], 40, 2, function () {
    return '<g filter="url(#ld-f-paper)">' + p('M40 76L58 42L48 80Z', '#c8642a') + '</g>' + line('M40 2V77', '#8e1d16', .9) + '<g filter="url(#ld-f-paper)">' +
      p('M22 84L40 76L58 84L40 94Z', '#e9833a') + p('M22 84L40 94L40 86Z', '#c8642a') + p('M58 84L40 94L40 86Z', '#d9732f') +
      p('M26 84L12 52L32 80Z', '#f29a4c') + p('M12 52L5 60L13 57Z', '#c8642a') + p('M54 84L74 54L48 80Z', '#e07a30') +
      p('M34 80L26 34L50 80Z', '#f6a65a') + line('M34 80L26 34', 'rgba(120,50,10,.35)', .6) + line('M22 84L58 84', 'rgba(120,50,10,.3)', .6) + '</g>';
  });
  hang('hang-heart', 'Wooden heart on twine', '麻绳木头爱心', 60, [60, 110], 30, 2, function (o) {
    var H = 'M30 102C14 90 6 80 6 67C6 57 13 51 21 51C25 51 28 53 30 56C32 53 35 51 39 51C47 51 54 57 54 67C54 80 46 90 30 102Z';
    return twine('M30 2C23 18 25 42 30 57M30 2C37 18 35 42 30 57') + p(H, 'url(#ld-wood)', 'stroke="#7a5a2a" stroke-width=".8"') + line('M10 62C22 66 36 60 50 64M12 74C24 77 38 71 50 76M18 86C26 88 36 84 44 87', 'rgba(110,70,30,.35)', .8) + p(H, 'url(#ld-vol2)') +
      circ(30, 59, 2.2, '#3a2a14') + text(o.text || 'home', 30, 80, 10, { fill: '#6a3a14' });
  }, { text: 'home' });
  hang('hang-leaf', 'Real leaf on a red thread', '红线挂着的枫叶', 70, [70, 150], 35, 2, function () {
    return line('M35 2V42', '#8e1d16', 1.1) + '<image href="assets/decor/leaf-maple-red.png" x="5" y="40" width="60" height="70" transform="rotate(180 35 75)" preserveAspectRatio="xMidYMid meet"/>';
  });
  hang('hang-pinecone', 'Pine cone on a ribbon', '丝带挂着的松果', 55, [60, 130], 30, 2, function () {
    var s = vol('M30 44C42 44 52 56 51 76C50 96 38 108 30 110C22 108 10 96 9 76C8 56 18 44 30 44Z', '#7a4c27', '#3a1f0c', 1.4), row, i, y, w, n, x;
    for (row = 0; row < 7; row++) { y = 50 + row * 8.4; w = 40 * Math.sin(Math.PI * (row + 1) / 8.2); n = row % 2 ? 4 : 3;
      for (i = 0; i < n; i++) { x = 30 - w / 2 + w * (i + .5) / n; s += vol('M' + (x - w / n / 2 + .8).toFixed(1) + ' ' + y + 'Q' + x.toFixed(1) + ' ' + (y + 10) + ' ' + (x + w / n / 2 - .8).toFixed(1) + ' ' + y + 'Z', '#a56a35', '#3a1f0c', 1, 'ld-vol2'); } }
    return line('M30 2V44', '#a8251c', 2.4) + s + vol('M30 42C22 34 14 38 20 44C24 46 28 44 30 42C32 44 36 46 40 44C46 38 38 34 30 42Z', '#b8302a', '#6a0f08', .8);
  });
  hang('hang-tag', 'Kraft tag on a string (your text)', '绳子挂着的吊牌（可写字）', 60, [60, 140], 30, 2, function (o) {
    return twine('M30 2C26 20 27 36 30 46') + '<g transform="rotate(-6 30 46)">' + p('M18 40H42L50 50V134H10V50Z', '#c99d68') + p('M18 40H42L50 50V134H10V50Z', 'url(#ld-lin)', 'opacity=".5"') +
      circ(30, 48, 3.8, '#6a4a2a', 'stroke="#efe0bc" stroke-width="2"') + '<g transform="rotate(-90 30 92)">' + text(o.text, 30, 96, 10, { fill: '#3b2615' }) + '</g></g>';
  }, { text: 'hello autumn' });
  function clothespin(x, y) { return '<g transform="translate(' + x + ' ' + y + ')">' + vol('M-4.5 -8H4.5V22L3 30H-3L-4.5 22Z', 'url(#ld-wood)', '#7a5a2a', .8) + line('M0 -7V29', 'rgba(90,60,20,.5)', .7) + vol('M-6 4H6V9H-6Z', 'url(#ld-steel)', '#5a5e64', .6) + '</g>'; }
  hang('hang-photo', 'Mini photo on a clothespin', '木夹子夹着的小照片', 70, [70, 112], 35, 2, function (o) {
    return '<g transform="rotate(-4 35 20)">' + '<rect x="8" y="18" width="54" height="66" fill="#fbf9f3" stroke="rgba(0,0,0,.12)" stroke-width=".6"/>' +
      '<rect x="13" y="23" width="44" height="42" fill="url(#ld-sunset)"/>' + circ(44, 38, 6, '#fff1c8', 'opacity=".9"') + p('M13 54C22 46 30 50 38 47C46 44 52 50 57 48V65H13Z', '#5a3a4a') + p('M13 60C24 56 36 60 57 56V65H13Z', '#3a2434') +
      '<rect x="13" y="23" width="44" height="42" fill="url(#ld-lin)" opacity=".6"/>' + text(o.text, 35, 78, 8.5, { fill: '#2f2a4a' }) + '</g>' + clothespin(35, 8);
  }, { text: 'us ♥' });
  hang('hang-note', 'Note on a clothespin (your text)', '木夹子夹着的便签（可写字）', 70, [70, 104], 35, 2, function (o) {
    return '<g transform="rotate(5 35 20)">' + '<rect x="9" y="18" width="52" height="64" fill="#fdfbf2" stroke="rgba(0,0,0,.1)" stroke-width=".6"/>' + line('M9 32H61M9 44H61M9 56H61M9 68H61', 'rgba(80,130,200,.35)', .6) + line('M16 18V82', 'rgba(210,70,70,.45)', .6) +
      text(o.text, 36, 52, 9, { fill: '#26346a', lh: 12 }) + '</g>' + clothespin(35, 8);
  }, { text: 'tea at 4?\n— M' });
  hang('hang-pennant', 'Felt pennant "AUTUMN"', '毛毡三角旗', 110, [120, 100], 60, 2, function (o) {
    return twine('M60 2L14 31M60 2L106 31') + '<g filter="url(#ld-f-paper)">' + p('M14 34H106L60 96Z', '#c99a33') + p('M14 34H106L60 96Z', 'url(#ld-lin)', 'opacity=".45"') + text(o.text, 60, 54, 12, { font: SANS, weight: 700, fill: '#fbf3e2', ls: 1.5 }) +
      '<g transform="translate(53 60) scale(.14)">' + p(MAPLE, '#b5451c') + '</g></g>' + vol('M8 30H112V35H8Z', 'url(#ld-wood)', '#7a5a2a', .6);
  }, { text: 'AUTUMN' });
  hang('hang-mitten', 'Knitted mitten', '毛线手套', 55, [60, 125], 30, 2, function () {
    var M = 'M14 44C10 70 12 98 26 112C34 118 44 112 46 100C48 86 46 64 44 44Z';
    return twine('M30 2C24 12 22 22 24 30M30 2C36 12 38 22 36 30') + vol('M14 60C4 62 2 80 10 86C14 88 17 82 16 74Z', '#b5451c', '#5e1a06', 1) + vol(M, '#b5451c', '#5e1a06', 1.2) + p(M, 'url(#ld-knit)') +
      '<rect x="14" y="72" width="32" height="7" fill="#efe3c6" opacity=".9"/>' + vol('M12 28H48V46H12Z', '#8e2f14', '#4e1404', 1) + line('M16 30V44M21 30V44M26 30V44M31 30V44M36 30V44M41 30V44M45 30V44', 'rgba(0,0,0,.25)', 1.6);
  });

  /* ---------- rendering ---------- */
  var FILTER = { sticker: 'ld-f-sticker', paper: 'ld-f-paper', tape: 'ld-f-paper', ink: 'ld-f-ink' };
  function vbOf(it) { return it.vb || ('0 0 100 ' + +(100 / it.ar).toFixed(3)); }
  // The inner markup of one decoration (an <svg> or an <img>). o = the decor entry (text, color).
  function markup(it, o) {
    o = o || {};
    if (it.kind === 'photo') return '<img src="' + esc(o.src || it.src) + '" alt="" draggable="false">';
    if (it.kind === 'line') return lineMarkup(it, o.x == null ? { x: 14, y: 12, x2: 286, y2: 12, sag: 16 } : o).svg; // no position = a sample for the gallery
    var opt = { text: o.text != null && o.text !== '' ? o.text : (it.text || ''), color: o.color || it.color || INK };
    var body = typeof it.svg === 'function' ? it.svg(opt) : it.svg;
    var f = FILTER[it.kind]; if (it.kind === 'ink' && it.noInkFilter) f = null;
    return '<svg viewBox="' + vbOf(it) + '" preserveAspectRatio="xMidYMid meet" overflow="visible">' + (f ? '<g filter="url(#' + f + ')">' + body + '</g>' : body) + '</svg>';
  }
  var injected = {};
  function injectDefs(doc) {
    doc = doc || document; if (injected[doc.URL] && doc.getElementById('ld-defs')) return;
    var s = doc.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.id = 'ld-defs'; s.setAttribute('width', '0'); s.setAttribute('height', '0');
    s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    s.innerHTML = '<defs>' + DEFS + '</defs>'; doc.body.insertBefore(s, doc.body.firstChild); injected[doc.URL] = 1;
  }
  return { cats: CATS, items: ITEMS, byId: BY, markup: markup, injectDefs: injectDefs, defaultInk: INK,
    lineBox: lineMarkup, curve: curve, nearestOnLines: nearestOnLines, earbudsSvg: earbudsSvg };
})();
