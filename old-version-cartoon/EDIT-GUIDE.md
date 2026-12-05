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
- **Move a card:** on the right, click **Arrange 摆放**, then drag the card with the mouse.

**Backgrounds 背景场景 tab** – add or remove scenes, set the video and the fallback colours.

**Settings 设置 tab** – opening text, zoom level, card size, board picture, ambient sounds, the two easter eggs (headphones and leaf, drag them in Arrange), and the question tags.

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
