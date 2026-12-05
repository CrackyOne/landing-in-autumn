# Landing in Autumn

An offline, interactive cork-board web page for a Western art course presentation (2026-12-25).
Click a card: the camera moves in, the friend's native-language recording plays with a Chinese subtitle, and the autumn video behind the board changes.

- Product brief: [BRIEF.md](BRIEF.md)
- Technical handoff: [HANDOFF.md](HANDOFF.md)

## How to run

Double-click `index.html` and open it in Chrome, fullscreen at 1920x1080. No internet or login needed.

## Keys (presenter)

Left / Right = previous / next card (in the order set in `data/cards.js`) · Esc = back to overview · Space or click the card again = flip · Enter = replay recording · A = ambient on/off · D = dry/wet · M = mute · F = fullscreen (or F11) · H = help.
Click empty space = back to overview. The first key press or click starts the opening sequence (Chrome needs one gesture before it allows sound).

## Changing things (all in `data/cards.js`)

- Add a card: copy one block in `cards`, change `id`, `x`, `y`, text, `audio`, `scene`, `links`. Add its id to `order`.
- Real art: export the board from Canva as 1920x1080 and set `config.boardImage`. Card photos go in `assets/board/` (set `photo`).
- Real audio/video: drop files in `assets/audio/` and `assets/video/` using the names in the data file. Until a file exists, a quiet placeholder tone and a falling-leaf colour wash stand in.
- Turn off the opening: `config.opening.enabled = false`.
- Layout and look: `css/style.css`. Behaviour: `js/app.js`. Open the page and use F12 > Console: `LIA_API.select('c3')`.

## Folder plan

```
index.html        the page
css/style.css     look
js/app.js         behaviour (camera, yarn, sound, background)
data/cards.js     the data table: one row per card (adding a card never changes code)
assets/board/     board art exported from Canva (PNG/JPG)
assets/audio/     friends' recordings
assets/video/     autumn background videos
assets/subs/      Chinese subtitles
```

Large audio and video files are kept out of Git (see `.gitignore`) because GitHub rejects files over 100 MB.
Keep the originals in a separate backup folder or cloud drive.
