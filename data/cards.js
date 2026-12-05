/* ==========================================================================
   LANDING IN AUTUMN — DATA TABLE
   This file was written by edit.html (edit mode). You can still edit it by hand.
   Everything the page shows lives here.
   Coordinates are in a fixed 1920x1080 "stage". A card's (x, y) is its CENTRE.
   Card fields: id, who, lang, prompt, x, y, rot (tilt), pin (colour), style (card look: classic,
   polaroid, airmail, scrap, notebook, index, sticky, tag, ticket, boarding, envelope, film, washi,
   corners, news, graph), scene,
   photo, caption, audio, duration, subs [{t: seconds, zh: "..."}], original, zh,
   links (ids of cards joined by yarn), size (1 = normal). `order` is the Left/Right route.
   config.frame = board frame look; cardScale = size of all cards; wear = how used the board looks;
   light = "lamp", "window" or "even".  `decor` = stickers, leaves, tape, notes, doodles, pins
   (type, x, y, size, rot, flip, layer "under"/"over", text, color). The whole pack is in js/decor.js.
   Strings (line-...): x, y and x2, y2 = the two pinned ends, sag = how far the middle hangs.
   Hanging things (hang-...): x, y = the point they hang from (on a string, or a pin of their own).
   config.props.earbuds = wired earbuds hanging on a string: the ambient sound switch (+ / - on their remote).
   Missing audio/video/image files never break the page.
   ========================================================================== */

window.LIA = {
  "config": {
    "opening": {
      "enabled": true,
      "text": "to start with a fallen leaf",
      "textZh": "从一片落叶开始",
      "hint": "Click or press any key to begin"
    },
    "zoom": 2.5,
    "wrap": false,
    "yarnSlack": 0,
    "cardW": 280,
    "cardH": 210,
    "boardImage": null,
    "textures": {
      "cork": "assets/board/cork.jpg",
      "corkScale": 0,
      "wood": "assets/board/wood2.jpg",
      "paper": "assets/board/paper.jpg"
    },
    "frame": {
      "style": "oak",
      "color": "#8a5a3a",
      "finish": "paint",
      "width": 46
    },
    "cardScale": 1,
    "wear": 1,
    "light": "lamp",
    "fallbackLeaves": true,
    "ambientOnStart": false,
    "ambientVolume": 1,
    "props": {
      "earbuds": {
        "x": 245,
        "y": 695,
        "size": 125
      },
      "headphones": null,
      "leafHappy": {
        "x": 1500,
        "y": 885,
        "size": 170,
        "sound": null,
        "image": "assets/board/leaf-happy.png"
      },
      "leafSad": {
        "x": 1635,
        "y": 893,
        "size": 170,
        "sound": null,
        "image": "assets/board/leaf-sad.png"
      }
    }
  },
  "scenes": {
    "default": {
      "video": "assets/video/default.mp4",
      "colors": [ "#c98a35", "#6e3414" ]
    },
    "ginkgo": {
      "video": "assets/video/ginkgo.mp4",
      "colors": [ "#e3b52f", "#8a5a12" ]
    },
    "maple": {
      "video": "assets/video/maple.mp4",
      "colors": [ "#c24a26", "#5e1c10" ]
    },
    "rain": {
      "video": "assets/video/rain.mp4",
      "colors": [ "#6f7f78", "#2c3a38" ]
    },
    "lake": {
      "video": "assets/video/lake.mp4",
      "colors": [ "#b8894a", "#3f4a3a" ]
    },
    "street": {
      "video": "assets/video/street.mp4",
      "colors": [ "#a76a3a", "#40261a" ]
    }
  },
  "prompts": {
    "1": "Autumn here",
    "2": "Last & next autumn",
    "3": "Recording"
  },
  "order": [ "c1", "c2", "c3", "c4", "c5", "c6", "c7" ],
  "cards": [
    {
      "id": "c1",
      "who": "Friend 1",
      "lang": "Korean",
      "prompt": 1,
      "x": 400,
      "y": 300,
      "rot": -3,
      "pin": "#c0392b",
      "style": "polaroid",
      "scene": "maple",
      "photo": "assets/board/c1.jpg",
      "caption": "PLACEHOLDER photo: ginkgo leaves",
      "audio": "assets/audio/c1.mp3",
      "duration": 14,
      "subs": [
        { "t": 0, "zh": "（占位字幕）这里是校园里的秋天。" },
        { "t": 5, "zh": "（占位字幕）银杏叶落在宿舍门口。" },
        { "t": 10, "zh": "（占位字幕）我想起家乡的秋天。" }
      ],
      "original": "PLACEHOLDER: handwritten original text goes here.",
      "zh": "占位翻译：这里放朋友手写原文的中文翻译。",
      "links": [ "c2", "c5" ]
    },
    {
      "id": "c2",
      "who": "Friend 2",
      "lang": "Hindi",
      "prompt": 2,
      "x": 780,
      "y": 260,
      "rot": 2,
      "pin": "#2e86ab",
      "style": "airmail",
      "scene": "maple",
      "photo": "assets/board/c2.jpg",
      "caption": "PLACEHOLDER photo: hands and leaves",
      "audio": "assets/audio/c2.mp3",
      "duration": 12,
      "subs": [
        { "t": 0, "zh": "（占位字幕）去年的秋天我在家乡。" },
        { "t": 6, "zh": "（占位字幕）明年的秋天，我还不知道在哪里。" }
      ],
      "original": "PLACEHOLDER: handwritten original text goes here.",
      "zh": "占位翻译：去年秋天在哪里，明年秋天在哪里。",
      "links": [ "c3" ]
    },
    {
      "id": "c3",
      "who": "Friend 3",
      "lang": "Spanish",
      "prompt": 3,
      "x": 1170,
      "y": 320,
      "rot": -2,
      "pin": "#e0a526",
      "style": "scrap",
      "scene": "rain",
      "photo": "assets/board/c3.jpg",
      "caption": "PLACEHOLDER photo: wet pavement",
      "audio": "assets/audio/c3.mp3",
      "duration": 13,
      "subs": [
        { "t": 0, "zh": "（占位字幕）下雨的时候，落叶贴在地上。" },
        { "t": 6, "zh": "（占位字幕）我录下了脚步的声音。" }
      ],
      "original": "PLACEHOLDER: handwritten original text goes here.",
      "zh": "占位翻译：雨天里落叶贴在地上。",
      "links": [ "c4", "c6" ]
    },
    {
      "id": "c4",
      "who": "Friend 4",
      "lang": "Arabic",
      "prompt": 1,
      "x": 1520,
      "y": 280,
      "rot": 3,
      "pin": "#3d8b5a",
      "style": "notebook",
      "scene": "lake",
      "photo": "assets/board/c4.jpg",
      "caption": "PLACEHOLDER photo: lake",
      "audio": "assets/audio/c4.mp3",
      "duration": 12,
      "subs": [
        { "t": 0, "zh": "（占位字幕）湖边的秋天很安静。" },
        { "t": 6, "zh": "（占位字幕）风吹过的时候，像有人在说话。" }
      ],
      "original": "PLACEHOLDER: handwritten original text goes here.",
      "zh": "占位翻译：湖边的秋天很安静。",
      "links": [ "c7" ]
    },
    {
      "id": "c5",
      "who": "Friend 5",
      "lang": "Portuguese",
      "prompt": 2,
      "x": 560,
      "y": 700,
      "rot": 2,
      "pin": "#8e44ad",
      "style": "boarding",
      "scene": "street",
      "photo": "assets/board/c5.jpg",
      "caption": "PLACEHOLDER photo: campus road",
      "audio": "assets/audio/c5.mp3",
      "duration": 12,
      "subs": [
        { "t": 0, "zh": "（占位字幕）去年的秋天，我刚刚到这里。" },
        { "t": 6, "zh": "（占位字幕）明年，也许回到另一个地方。" }
      ],
      "original": "PLACEHOLDER: handwritten original text goes here.",
      "zh": "占位翻译：去年刚到这里，明年也许回家。",
      "links": [ "c6" ]
    },
    {
      "id": "c6",
      "who": "Friend 6",
      "lang": "German",
      "prompt": 3,
      "x": 960,
      "y": 720,
      "rot": -3,
      "pin": "#d35400",
      "style": "washi",
      "scene": "maple",
      "photo": "assets/board/c6.jpg",
      "caption": "PLACEHOLDER photo: drawing of a leaf",
      "audio": "assets/audio/c6.mp3",
      "duration": 13,
      "subs": [
        { "t": 0, "zh": "（占位字幕）我没有录音，但我画了一片叶子。" },
        { "t": 6, "zh": "（占位字幕）它落在我的笔记本上。" }
      ],
      "original": "PLACEHOLDER: handwritten original text goes here.",
      "zh": "占位翻译：我没有录音，但画了一片叶子。",
      "links": [ "c7" ]
    },
    {
      "id": "c7",
      "who": "Friend 7",
      "lang": "Japanese",
      "prompt": 1,
      "x": 1360,
      "y": 700,
      "rot": 2,
      "pin": "#16a085",
      "style": "tag",
      "scene": "ginkgo",
      "photo": "assets/board/c7.jpg",
      "caption": "PLACEHOLDER photo: shoes on leaves",
      "audio": "assets/audio/c7.mp3",
      "duration": 12,
      "subs": [
        { "t": 0, "zh": "（占位字幕）走在落叶上，声音很轻。" },
        { "t": 6, "zh": "（占位字幕）这是我最近的日常。" }
      ],
      "original": "PLACEHOLDER: handwritten original text goes here.",
      "zh": "占位翻译：走在落叶上，声音很轻。",
      "links": []
    }
  ],
  "decor": [
    { "type": "leaf-red", "x": 245, "y": 205, "size": 112, "rot": -28, "layer": "under" },
    { "type": "st-autumn-zh", "x": 985, "y": 178, "size": 62, "rot": -8, "layer": "under" },
    { "type": "tape-pink", "x": 1652, "y": 186, "size": 112, "rot": 38, "layer": "over" },
    { "type": "ink-heart", "x": 492, "y": 410, "size": 34, "rot": 8, "layer": "over" },
    { "type": "line-lights", "x": 200, "y": 122, "x2": 1720, "y2": 122, "sag": 20, "layer": "over" },
    { "type": "line-twine", "x": 208, "y": 486, "x2": 440, "y2": 515, "sag": 16, "layer": "under" },
    { "type": "hang-photo", "x": 391, "y": 520, "size": 62, "rot": 0, "layer": "over" },
    { "type": "hang-keys", "x": 1545, "y": 440, "size": 58, "rot": 0, "layer": "over" },
    { "type": "badge-design", "x": 355, "y": 865, "size": 58, "rot": 12, "layer": "under" },
    { "type": "st-tea", "x": 705, "y": 470, "size": 86, "rot": -6, "layer": "under" },
    { "type": "note-yellow", "x": 1290, "y": 505, "size": 96, "rot": 4, "layer": "under", "text": "crit on\nTue 3pm!" },
    { "type": "pin-red", "x": 1290, "y": 468, "size": 26, "rot": 0, "layer": "over" },
    { "type": "leaf-yellow", "x": 1660, "y": 575, "size": 96, "rot": 32, "layer": "under" },
    { "type": "st-acorn", "x": 1585, "y": 690, "size": 56, "rot": 14, "layer": "under" },
    { "type": "clip-silver", "x": 690, "y": 606, "size": 22, "rot": 4, "layer": "over" },
    { "type": "ticket-admit", "x": 770, "y": 912, "size": 118, "rot": -7, "layer": "under" },
    { "type": "tack-brass", "x": 722, "y": 902, "size": 22, "rot": 0, "layer": "over" },
    { "type": "label-tape", "x": 1012, "y": 905, "size": 150, "rot": -2, "layer": "under" },
    { "type": "st-pumpkin", "x": 1190, "y": 905, "size": 78, "rot": 6, "layer": "under" },
    { "type": "hang-leaf", "x": 330, "y": 517, "size": 70, "rot": 0, "layer": "over" }
  ]
};
