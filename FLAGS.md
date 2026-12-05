# Things in the briefs that look questionable (easy to change)

I built to the brief and picked sensible defaults rather than blocking. Please check these with the idea owner.

1. **Brief says "no gradients or glass effects" for assets.** My placeholder wood/cork, backgrounds and stripes use gradients and noise. They are only stand-ins for the Canva art, which replaces them (`config.boardImage`).
2. **Click on the zoomed card flips it, click on empty space leaves.** Clicking another card while zoomed jumps straight to it. Easy to change in `js/app.js` (`click` handler).
3. **Right arrow after the last card returns to the overview** (not loop). `config.wrap` switches it.
4. **Sound needs one click or key first.** Chrome blocks audio before a user gesture, so the page starts on a black screen with "Click or press any key to begin". This doubles as the opening sequence trigger.
5. **`.gitignore` ignores `.mp4`, `.mov`, `.webm`, `.mkv` and `.wav`** under assets/video and anywhere for wav/mkv. That keeps GitHub small, but a fresh clone has no video or wav audio. Use mp3/m4a for recordings (they are tracked), and keep a separate copy of the videos for the presentation PC. If the repo must hold everything, remove those lines (GitHub rejects single files over 100 MB).
6. **"No lag" on the presentation PC:** export background videos as 1080p H.264 mp4, about 5-8 Mbps, 15-30 s loops, no audio track. Each switch loads one video; the page shows a colour wash until it is ready.
7. **Ambient "white-noise video recorded on campus":** the page expects separate dry and wet ambient audio files (`config.ambient`). If it is one video with sound, extract the audio, or tell me and I will play it from the video instead.
8. **Easter egg wording:** "Headphones: ambient sound" toggles ambient on/off; "leaf click" toggles dry/wet ambient and the leaf's face. Both are placeholder SVG; Canva art can replace them.
9. **"Wind = people meeting" and the time axis (last / next autumn)** are in the brief's concept but have no feature. Prompt 2 cards carry the idea; say if you want visible wind (e.g. leaves drifting between linked cards when a yarn is selected).
10. **Names, languages, texts and Chinese subtitles in `data/cards.js` are placeholders** I made up to test the layout. Subtitle timing (`t` seconds) must be re-timed to the real recordings.
11. **Checkpoint dates in HANDOFF.md** (v1 on 12/15 etc.) are fine; this is v1 with placeholders, ready early.
