# Edit guide 编辑说明

You do not need to touch any code. Use the **edit page** to change the website.
不需要写代码。用“编辑页面”就可以修改网站。

## 1. Open it 打开

Double-click **`edit.html`** (in the `landing-in-autumn` folder). Open it in **Chrome**.
在 `landing-in-autumn` 文件夹里双击 **`edit.html`**，用 **Chrome** 打开。

Left side = things you can change. Right side = a live preview of the website.
左边是可以修改的内容，右边是网站的实时预览。

## 2. What you can change 可以改什么

**Cards 卡片 tab**
- **Add a card 新卡片**, delete, duplicate, and move up/down (the order is the Left/Right key order).
- Name, language, question, photo, audio, Chinese subtitles, back of the card (original text and translation), pin colour, tilt, background scene, and yarn connections.
- **Card style 卡片样式:** pick how each card looks on the board from 16 styles (classic card, polaroid, airmail postcard, torn paper scrap, spiral notebook page, index card, sticky note, kraft luggage tag, ticket stub, boarding pass, envelope, film strip, photo with washi tape, black photo corners, newspaper clipping, graph paper). The back of the card follows the same style. Different styles have different sizes; the card size in Settings is the base size.
- **Move a card:** on the right, click **Arrange 摆放**, then drag the card with the mouse.
- **Size of this card 这张卡的大小:** a slider under “Look & place”. 100% = normal. The text and pictures on the card grow and shrink with it, and when you open the card on the website it still fills the screen nicely.

**Decorations 装饰 tab** – a big pack of things to make the board feel lived-in: real photo leaves, autumn stickers (maple, ginkgo, acorn, pumpkin, mushrooms, berries, hedgehog, fox, owl, rain cloud, moon...), cozy and studio stickers (tea, coffee, candle, books, pencil, paint palette, camera, record, plant, light bulb...), washi and masking tape, tickets, postage stamps, a café receipt, sticky notes and paper slips **you can write on**, pen doodles and ink stamps (you can change the ink colour), and real objects (push pins, brass tacks, paper clips, binder clip, clothespin, safety pin, pin badges, a key, a twine bow).
- Click a thing in the pack: it appears on the board and is selected. Drag it in the preview on the right.
- On the preview: **mouse wheel** = bigger / smaller, **Shift + wheel** = turn it, **Delete** key = remove it. The same can be done with the sliders in the tab.
- **Where 放在哪一层:** “On the cork” = under the cards and the yarn. “On top” = above everything; if it sits on a card it **sticks to that card** (it moves and zooms with the card, and it is not on the back when the card flips). Use “On top” for tape over a card corner, a doodle on a card, a pin on a note.
- **Duplicate / Bring to front / Send to back / Remove** are under the selected decoration. The list “On the board” shows everything you placed.
- **Strings 绳子** (twine, red thread, fairy lights, paper bunting flags, a garland of paper leaves): each string is pinned at two ends. In the preview, drag the **round handle at each end** to move that end, drag **the string itself** to move all of it, and use the **mouse wheel on the string** (or the slider) to make the middle hang lower or tighter.
- **Hanging things 挂着的东西** (keys, ID badge on a lanyard, dried lavender, paper crane, wooden heart, a real leaf on a thread, pine cone, kraft tag and clothespin photo / note you can write on, felt pennant, mitten, and a pair of earbuds just for looks): they hang from their top point. **Drop the top onto a string and it hangs there** (it snaps on); anywhere else it gets its own brass pin. When you move a string, everything hanging on it comes along. They sway a little by themselves, swing when clicked on the website, and move when the mouse brushes past.
- Your own picture as a decoration: put a transparent PNG in `assets/decor/` and add one line for it in `js/decor.js` (copy one of the “Real leaves” lines).

**Backgrounds 背景场景 tab** – add or remove scenes, set the video and the fallback colours.

**Settings 设置 tab**
- **Board frame 画板边框:** light oak, dark walnut, honey pine, whitewashed, black paint, sage green, dusty blue, barn red, mustard, **your own colour** (painted, or stained so the wood grain shows), or **no frame** (a bare cork sheet screwed to the wall, freer look). The thickness of the frame is a slider.
- **Lived-in look 使用痕迹:** the *Wear* slider adds old pin holes, staples, torn paper corners, old tape, faded patches where papers used to hang, chipped paint and knocks on the frame, folded creases on some cards, and slightly yellowed paper. 0 = brand new.
- **Light 光线:** warm lamp from the top left, afternoon sun through a window (soft window shapes fall across the board and the cards), or even light.
- **Size of all cards 所有卡片的大小:** one slider for every card (each card can still have its own size in the Cards tab).
- **Ambient sound switch 环境音开关:** wired earbuds hanging on a string (on by default). On the website: **click the earbuds** = ambient sound on / off; the **little remote on the cable**: top = louder, middle = on / off, bottom = quieter (or the **+** and **−** keys). Faint sound waves show next to them while the sound plays. In Settings: earbuds on/off, their size, and the starting volume. To move them, drag them in **Arrange** and drop the top onto a string. The old big headphones on a brass peg are still there as an option.
- Also: opening text, zoom level, board picture, ambient sounds, the corner leaves (a happy leaf that plays the dry ambient sound and a sad leaf that plays the wet one: position, size, picture and sound file for each; nothing plays until a leaf is clicked) and the headphones (drag them in Arrange; size and picture can be changed), and the question tags. The leaf and headphone pictures are transparent PNG cut-outs of photos in `assets/board/` (leaf-happy.png, leaf-sad.png, headphones.png); drop a new PNG over the same name, or pick another one in Settings.

**Preview 预览:** **Arrange** = drag things around. **Play 试玩** = use the real page. **Show selected card** jumps to the card you are editing. **Opening** replays the black opening. Tick **Sound** to hear audio.

## 3. Pictures, audio and video 图片、音频、视频

Click **Choose… 选择** next to a file field and pick the file. The editor remembers its name, but **it cannot copy the file for you**. When you save, it lists the files and the folder each one must go in:

| Kind | Folder |
|---|---|
| Card photos, board picture | `assets/board` |
| Recordings, ambient sound | `assets/audio` |
| Background videos | `assets/video` |

Copy the files into those folders yourself. If a file is already in the folder, you can also just type its path, like `assets/board/c1.jpg`.

Tip: use mp3 / m4a / ogg for audio.

## 4. Save 保存 (important!)

The page cannot write files by itself, so saving is two small steps:

1. Click **💾 Save cards.js 保存**, then **Download cards.js**.
2. Drag the downloaded `cards.js` (from your Downloads folder) into the **`data`** folder, and choose **Replace 替换**.

Then open **`index.html`** to check the real website.
**One-line version:** download `cards.js` → drop it into `data` → replace the old one.

Optional: copy your old `data/cards.js` somewhere safe first, as a backup.

## 5. Good to know 小提示

- **Undo 撤销** (or Ctrl+Z) undoes your last changes.
- Your work is also kept automatically in the browser. If you close the page by accident, open `edit.html` again and click **Restore 恢复**. (Only on the same computer and browser.) It is still best to Save.
- **Open a cards.js… 打开文件** loads any `cards.js` you saved before.
- If you are editing and something looks broken, press Undo, or open the old `cards.js` copy.
