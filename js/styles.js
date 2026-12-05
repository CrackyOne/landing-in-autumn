/* Card styles. Shared by index.html (the page) and edit.html (the editor).
   A card picks one with  style: "polaroid"  in data/cards.js (or in edit mode: Cards tab -> Card style).
   w, h  = size relative to the normal card (cardW x cardH in cards.js)
   py    = how far below the card's top edge the pin / tape sits (px)
   tape  = held by a strip of tape instead of a pin
   To add a style: add a line here, then its look in css/style.css (".card.st-<id>") and, if it needs
   extra decorations, a case in deco() in js/app.js. */
window.LIA_STYLES = [
  { id: 'classic',  en: 'Classic card',            zh: '经典卡片',     w: 1,    h: 1,    py: 11 },
  { id: 'polaroid', en: 'Polaroid',                zh: '拍立得',       w: 0.9,  h: 1.36, py: 11 },
  { id: 'airmail',  en: 'Airmail postcard',        zh: '航空明信片',   w: 1,    h: 1,    py: 11 },
  { id: 'scrap',    en: 'Torn paper scrap',        zh: '撕下的纸片',   w: 1,    h: 1,    py: 6,  tape: 1 },
  { id: 'notebook', en: 'Spiral notebook page',    zh: '活页笔记本纸', w: 1,    h: 1,    py: 11 },
  { id: 'index',    en: 'Index card',              zh: '索引卡',       w: 1,    h: 0.9,  py: 11 },
  { id: 'sticky',   en: 'Sticky note',             zh: '便利贴',       w: 0.9,  h: 1.2,  py: 6,  tape: 1 },
  { id: 'tag',      en: 'Kraft luggage tag',       zh: '牛皮纸行李牌', w: 0.72, h: 1.28, py: 27 },
  { id: 'ticket',   en: 'Ticket stub',             zh: '票根',         w: 1,    h: 1,    py: 11 },
  { id: 'boarding', en: 'Boarding pass',           zh: '登机牌',       w: 1.1,  h: 0.95, py: 11 },
  { id: 'envelope', en: 'Envelope (photo tucked in)', zh: '信封',      w: 1,    h: 1,    py: 11 },
  { id: 'film',     en: 'Film strip',              zh: '胶片',         w: 1,    h: 0.86, py: 11 },
  { id: 'washi',    en: 'Photo with washi tape',   zh: '和纸胶带照片', w: 1,    h: 1.02, py: 6,  tape: 1 },
  { id: 'corners',  en: 'Black photo corners',     zh: '黑色相角贴',   w: 1,    h: 1,    py: 11 },
  { id: 'news',     en: 'Newspaper clipping',      zh: '报纸剪报',     w: 1,    h: 1,    py: 6,  tape: 1 },
  { id: 'graph',    en: 'Graph-paper scrap',       zh: '方格纸',       w: 1,    h: 1,    py: 11 }
];

/* Board frame looks (config.frame.style in data/cards.js; Settings tab in edit mode).
   wood  = the wood photo used for the grain (assets/board/...)
   stain = a colour soaked into the wood (grain stays clear);  paint = a coat of paint (grain shows a little, edges wear through)
   amt   = how strong the stain / paint is.   "custom" uses config.frame.color with config.frame.finish ("paint" or "stain").
   "none" = no frame at all: a bare cork sheet screwed to the wall. */
window.LIA_FRAMES = [
  { id: 'oak',      en: 'Light oak',          zh: '浅橡木',       wood: 'assets/board/wood2.jpg', swatch: '#d6a46a' },
  { id: 'walnut',   en: 'Dark walnut',        zh: '深胡桃木',     wood: 'assets/board/wood.jpg',  swatch: '#5b3a22' },
  { id: 'honey',    en: 'Honey pine',         zh: '蜂蜜色松木',   wood: 'assets/board/wood2.jpg', stain: '#f0a948', amt: 0.55, swatch: '#d9963a' },
  { id: 'ash',      en: 'Whitewashed',        zh: '做旧白',       wood: 'assets/board/wood2.jpg', paint: '#efe9dc', amt: 0.72, swatch: '#ebe3d3' },
  { id: 'black',    en: 'Black paint',        zh: '黑色漆',       wood: 'assets/board/wood.jpg',  paint: '#262321', amt: 0.9,  swatch: '#2a2725' },
  { id: 'sage',     en: 'Sage green',         zh: '鼠尾草绿',     wood: 'assets/board/wood2.jpg', paint: '#86967a', amt: 0.86, swatch: '#86967a' },
  { id: 'blue',     en: 'Dusty blue',         zh: '灰蓝色',       wood: 'assets/board/wood2.jpg', paint: '#6c8597', amt: 0.86, swatch: '#6c8597' },
  { id: 'red',      en: 'Barn red',           zh: '谷仓红',       wood: 'assets/board/wood2.jpg', paint: '#94392b', amt: 0.86, swatch: '#94392b' },
  { id: 'mustard',  en: 'Mustard',            zh: '芥末黄',       wood: 'assets/board/wood2.jpg', paint: '#c99a33', amt: 0.84, swatch: '#c99a33' },
  { id: 'custom',   en: 'Custom colour',      zh: '自选颜色',     wood: 'assets/board/wood2.jpg', swatch: null },
  { id: 'none',     en: 'No frame (bare cork)', zh: '无边框（只有软木）', swatch: null }
];
