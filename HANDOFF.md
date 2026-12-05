# Landing in Autumn — Handoff for Claude Code

Online copies: [English brief](https://claude.ai/artifact/5pCejDom8JTGEZinkHeZSs) · [Handoff doc](https://claude.ai/artifact/JmNL117YU6hobmrYqdxvY6)

---


## 1. Mission

Build an offline interactive web page, run by one presenter on 2026-12-25 (max 20 min): a realistic wood-and-cork board of cards, each linked to a friend's native-language recording, over looping real autumn video.

- Deliverable: one local folder; double-click `index.html` in Chrome, fullscreen 1920x1080. Plus a full screen-recording backup and an organized asset folder.
- Theme: autumn leaf = landing (Latour, *Down to Earth* / Terrestre). What the nearest everyday space looks and sounds like to international students on a Chinese campus.
- Status (2026-12-05): concept and spec fixed; no real assets yet. Build against placeholders first.
- Checkpoints: 12/15 v1 with placeholders; 12/18 real assets integrated; 12/21 rehearsal and offline package; 12/24 buffer; 12/25 presentation.

## 2. Read first

- The user makes all board art in Canva and exports PNG/JPG. Code handles camera, yarn, sound, background switching, packaging. Do not draw the board.
- Hard constraints: offline, no login, no lag on the presentation PC, content driven by data tables (adding a card never changes code).
- Decided: no church/organ imagery; no campfire-circle concept; cards are rectangular paper cards (not leaf-shaped); yarn colour has no meaning; song and BTS references are inspiration only, no song audio.
- Scope guard: one presenter, keyboard and mouse, big screen only. No mobile layout, no accounts, no backend.

---

# Landing in Autumn — Project Brief (working title)

2026-12-05 · Luesedem

## Overview

On 2026-12-25, I will operate an interactive web page live at a course presentation, together with audio and video material, for no more than 20 minutes.

- **What it is**: A realistic wooden board with cards from several international student friends pinned to it. Each card is linked to a recording in the friend's native language, or to a photo or another recording. Click a card and the camera moves in, the sound plays, and the background changes to the matching autumn scene.
- **Theme**: Autumn leaves = landing. Far from home, what is autumn like in the everyday space nearest to you?
- **Deliverables**: A web page folder that needs no internet and no login and opens with a double click; a screen-recording backup; an organised folder of assets.
- **Who operates it**: Me, with keyboard and mouse, projected on a large screen.

Three things for the technical teammate to read first:

1. I make the board's artwork in Canva, so the technical side does not need to draw anything. The technical side is responsible for the camera, the yarn, sound, background switching and packaging.
2. It must run offline and must not depend on any account.
3. Content is still being collected and the number of cards will change. The page must be driven by a data table, so adding a card does not require changing code.

## Concept and theme

- **Core metaphor**: Autumn leaves = landing. The idea comes from Bruno Latour's *Down to Earth* (*Terrestre*): between globalisation and closed-off nationalism, people need to return to "the nearest space we live in every day" and describe what they depend on. I put this question to international students on a Chinese campus: here, in the everyday space nearest to you, what is autumn like?
- **Three things it cares about**: language (told in the speaker's native language); encounters between people (wind = people meeting); and position in time (where you were last autumn, and where you will be next autumn).

## Content on the board

Each card is one friend's answer to one of the three prompts below; a friend can answer more than one. Where cards belong to different people, they are connected with a line.

| Prompt | Question (sent to friends as written) |
| --- | --- |
| 1. Autumn here | What's your feeling and thoughts about the autumn here, in your nearest everyday living space? |
| 2. Last and next autumn | Where were you last autumn, and where will you be next autumn? |
| 3. Recording | Something you recorded in this autumn, or something you didn't but wanted to. |

What each friend gives me:

- A 30–40 second recording in their native language, made on their own phone.
- A short piece of visual material that does not show their face: hands, feet, leaves, or their own autumn photos or drawings.

Sound design:

- Ambient sound: a white-noise video recorded on campus.

Language and subtitles:

- Recordings keep the original native-language voice. There is no dubbing.
- Each recording shows a Chinese subtitle at the bottom of the screen.
- The back of each card holds the friend's handwritten original text (if there is one) and a Chinese translation.

## Visual style

The screen is a realistic wooden-framed board, set in front of the real autumn.

- **Board**: A wooden frame with a cork surface, carrying pins in different colours, paper-textured cards, yarn, real leaves, a doodle by one of the friends, and small objects casually placed on it.
- **Yarn**: Connects related cards. Colour carries no meaning; it should look casual.
- **Background**: Real autumn video behind the board, looping, calm and slow-moving. The board is like an object floating over the background, with the background showing around it.
- **Suggested palette**: Warm tones, with an autumn feel.
- **Lighting rules**: All assets assume light from the upper left, with soft shadows in a consistent direction. No gradients or glass effects.

---

## 4. Experience spec

| Level | Feature | Behaviour |
| --- | --- | --- |
| Must | Overview and zoom | Whole board by default. Click a card: pan and zoom to it, others dim. Click empty space or Esc: back to overview. |
| Must | Play sound | Card click plays its recording and shows the Chinese subtitle. |
| Must | Background switch | Selected card swaps the video behind the board to its scene; overview returns to default. |
| Must | Card flip | Click again or Space: flip to handwritten original and Chinese translation. |
| Must | Yarn | Drawn in code between pins, slight sway; yarn on the selected card highlighted. |
| Must | Presenter keyboard route | Left/Right walk all cards in preset order; Esc returns to overview. |
| Must | Offline | No network, no login, double-click to open. |
| Should | Hover feedback | Card lifts slightly or swings on its pin. |
| Should | Opening sequence | Black screen, footsteps on leaves, line "to start with a fallen leaf", picture fades up. |
| Could | Easter eggs | Headphones: ambient sound. Leaf click: switch dry/wet sound; dry = sunny happy leaf face, wet = rainy melancholy face. |
