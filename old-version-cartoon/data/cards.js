/* ==========================================================================
   LANDING IN AUTUMN — DATA TABLE
   Everything the page shows lives here. Adding a card = copy one block in
   `cards` and edit it. No other code needs to change.

   Coordinates are in a fixed 1920x1080 "stage". The cork area is roughly
   x 200..1720, y 120..960. A card's (x, y) is its CENTRE; the pin sits near
   its top edge.

   All placeholder content below is marked "PLACEHOLDER" and is meant to be
   replaced. Missing audio/video/image files never break the page: a quiet
   synthesized tone, a warm colour wash with falling leaves, or a striped
   block stands in until the real file is dropped into assets/.
   ========================================================================== */

window.LIA = {

  config: {
    // Opening: black screen, footsteps on leaves, a line of text, then the board fades up.
    opening: {
      enabled: true,
      text: "to start with a fallen leaf",
      textZh: "从一片落叶开始",
      hint: "Click or press any key to begin"
    },
    zoom: 2.5,              // camera zoom on a selected card (1 = whole board)
    wrap: false,            // true: Right on the last card loops to the first; false: returns to overview
    yarnSlack: 0,           // 0 = yarn pulled tight between the pins; up to 1 = loose, gently swaying (the old look)
    cardW: 280,
    cardH: 210,
    boardImage: null,       // e.g. "assets/board/board.png" (1920x1080 Canva export). null = built-in wood+cork placeholder.
    fallbackLeaves: true,   // falling-leaf animation while a scene has no working video
    ambientOnStart: true,   // ambient sound starts after the opening
    ambient: {              // campus white-noise recordings; null = synthesized placeholder
      dry: null,            // e.g. "assets/audio/ambient-dry.mp3"
      wet: null             // e.g. "assets/audio/ambient-wet.mp3"
    },
    // Easter eggs (set to null to remove). Headphones: ambient on/off. Leaf: dry/wet ambient + face.
    props: {
      headphones: { x: 270, y: 905 },
      leaf:       { x: 1650, y: 900 }
    }
  },

  // Background scenes. `video` is looped and muted; `colors` is the fallback wash.
  // A card picks a scene with `scene: "key"`. The overview uses "default".
  scenes: {
    default: { video: "assets/video/default.mp4", colors: ["#c98a35", "#6e3414"] },
    ginkgo:  { video: "assets/video/ginkgo.mp4",  colors: ["#e3b52f", "#8a5a12"] },
    maple:   { video: "assets/video/maple.mp4",   colors: ["#c24a26", "#5e1c10"] },
    rain:    { video: "assets/video/rain.mp4",    colors: ["#6f7f78", "#2c3a38"] },
    lake:    { video: "assets/video/lake.mp4",    colors: ["#b8894a", "#3f4a3a"] },
    street:  { video: "assets/video/street.mp4",  colors: ["#a76a3a", "#40261a"] }
  },

  prompts: {
    1: "Autumn here",
    2: "Last & next autumn",
    3: "Recording"
  },

  // Keyboard route (Left/Right). Omit to use the order of `cards` below.
  order: ["c1", "c2", "c3", "c4", "c5", "c6", "c7"],

  /* One block per card.
     id        unique short id
     who       name shown on the card (PLACEHOLDER names)
     lang      the language of the recording
     prompt    1, 2 or 3 (see `prompts`)
     x, y      centre on the stage;  rot = tilt in degrees
     pin       pin colour
     scene     background scene key
     photo     front picture, e.g. "assets/board/c1.jpg" (optional; striped placeholder if missing)
     caption   short line under the picture (optional)
     audio     recording, e.g. "assets/audio/c1.mp3"  (mp3/m4a/ogg are safest; .wav is git-ignored)
     duration  seconds, only used for the placeholder tone when the audio file is missing
     subs      Chinese subtitles: [{ t: secondsFromStart, zh: "..." }, ...]
     original  handwritten original text, shown on the back (optional)
     zh        Chinese translation, shown on the back
     links     ids of cards this one is connected to by yarn */
  cards: [
    { id: "c1", who: "Friend 1", lang: "Korean", prompt: 1, x: 400, y: 300, rot: -3, pin: "#c0392b",
      scene: "ginkgo", photo: "assets/board/c1.jpg", caption: "PLACEHOLDER photo: ginkgo leaves", audio: "assets/audio/c1.mp3", duration: 14,
      subs: [ { t: 0, zh: "（占位字幕）这里是校园里的秋天。" }, { t: 5, zh: "（占位字幕）银杏叶落在宿舍门口。" }, { t: 10, zh: "（占位字幕）我想起家乡的秋天。" } ],
      original: "PLACEHOLDER: handwritten original text goes here.",
      zh: "占位翻译：这里放朋友手写原文的中文翻译。",
      links: ["c2", "c5"] },

    { id: "c2", who: "Friend 2", lang: "Hindi", prompt: 2, x: 780, y: 260, rot: 2, pin: "#2e86ab",
      scene: "maple", photo: "assets/board/c2.jpg", caption: "PLACEHOLDER photo: hands and leaves", audio: "assets/audio/c2.mp3", duration: 12,
      subs: [ { t: 0, zh: "（占位字幕）去年的秋天我在家乡。" }, { t: 6, zh: "（占位字幕）明年的秋天，我还不知道在哪里。" } ],
      original: "PLACEHOLDER: handwritten original text goes here.",
      zh: "占位翻译：去年秋天在哪里，明年秋天在哪里。",
      links: ["c3"] },

    { id: "c3", who: "Friend 3", lang: "Spanish", prompt: 3, x: 1170, y: 320, rot: -2, pin: "#e0a526",
      scene: "rain", photo: "assets/board/c3.jpg", caption: "PLACEHOLDER photo: wet pavement", audio: "assets/audio/c3.mp3", duration: 13,
      subs: [ { t: 0, zh: "（占位字幕）下雨的时候，落叶贴在地上。" }, { t: 6, zh: "（占位字幕）我录下了脚步的声音。" } ],
      original: "PLACEHOLDER: handwritten original text goes here.",
      zh: "占位翻译：雨天里落叶贴在地上。",
      links: ["c4", "c6"] },

    { id: "c4", who: "Friend 4", lang: "Arabic", prompt: 1, x: 1520, y: 280, rot: 3, pin: "#3d8b5a",
      scene: "lake", photo: "assets/board/c4.jpg", caption: "PLACEHOLDER photo: lake", audio: "assets/audio/c4.mp3", duration: 12,
      subs: [ { t: 0, zh: "（占位字幕）湖边的秋天很安静。" }, { t: 6, zh: "（占位字幕）风吹过的时候，像有人在说话。" } ],
      original: "PLACEHOLDER: handwritten original text goes here.",
      zh: "占位翻译：湖边的秋天很安静。",
      links: ["c7"] },

    { id: "c5", who: "Friend 5", lang: "Portuguese", prompt: 2, x: 560, y: 700, rot: 2, pin: "#8e44ad",
      scene: "street", photo: "assets/board/c5.jpg", caption: "PLACEHOLDER photo: campus road", audio: "assets/audio/c5.mp3", duration: 12,
      subs: [ { t: 0, zh: "（占位字幕）去年的秋天，我刚刚到这里。" }, { t: 6, zh: "（占位字幕）明年，也许回到另一个地方。" } ],
      original: "PLACEHOLDER: handwritten original text goes here.",
      zh: "占位翻译：去年刚到这里，明年也许回家。",
      links: ["c6"] },

    { id: "c6", who: "Friend 6", lang: "German", prompt: 3, x: 960, y: 720, rot: -3, pin: "#d35400",
      scene: "maple", photo: "assets/board/c6.jpg", caption: "PLACEHOLDER photo: drawing of a leaf", audio: "assets/audio/c6.mp3", duration: 13,
      subs: [ { t: 0, zh: "（占位字幕）我没有录音，但我画了一片叶子。" }, { t: 6, zh: "（占位字幕）它落在我的笔记本上。" } ],
      original: "PLACEHOLDER: handwritten original text goes here.",
      zh: "占位翻译：我没有录音，但画了一片叶子。",
      links: ["c7"] },

    { id: "c7", who: "Friend 7", lang: "Japanese", prompt: 1, x: 1360, y: 700, rot: 2, pin: "#16a085",
      scene: "ginkgo", photo: "assets/board/c7.jpg", caption: "PLACEHOLDER photo: shoes on leaves", audio: "assets/audio/c7.mp3", duration: 12,
      subs: [ { t: 0, zh: "（占位字幕）走在落叶上，声音很轻。" }, { t: 6, zh: "（占位字幕）这是我最近的日常。" } ],
      original: "PLACEHOLDER: handwritten original text goes here.",
      zh: "占位翻译：走在落叶上，声音很轻。",
      links: [] }
  ]
};
