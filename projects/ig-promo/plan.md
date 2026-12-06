# ريل التعريف بالحساب — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 15 s graphics-only 1080×1920 reel introducing @zakaria.faykhi and pushing the «2 باك» / «1 باك» highlights.

**Architecture:** One HyperFrames composition, same contract as `projects/video5/comp`: a paused GSAP timeline drives `render(f)`, a pure function of the frame (no clocks, no Math.random). Scenes are CSS-3D layers; the phone screen is the real screenshot, the two highlight badges are inline SVG. Music is synthesised by a Python script; SFX from `kit/audio/sfx`.

**Tech Stack:** HyperFrames 0.9.91, GSAP (vendored), CSS 3D transforms, numpy for music, ffmpeg.

**Spec:** `projects/ig-promo/design.md`

## Global Constraints
- 1080×1920, 30 fps, duration 15.0 s (450 frames).
- Colours only from `brand/tokens.css`: #0B0B0C, #FFC400/#FFD84D, #0F3B2C, #F5F3EE, #A9A6A0. All glows yellow. Blue allowed only inside the screenshot.
- Fonts: Alexandria 900/800, IBM Plex Sans Arabic 600/700 from `brand/fonts/`.
- No glitch, no emoji, no voiceover, no slow fades; transitions 0.3–0.5 s with whoosh.
- Arabic copy exactly: «الثانية باك», «الأولى باك», «أستاذ *الفلسفة* · 2 باك», «*العربية* والتربية الإسلامية · 1 باك», «دروس *مختصرة* للوطني والجهوي», «Prof ZAKARIA FAYKHI», «*تابع* الصفحة».
- Never commit media renders (*.mp4, *.wav); commit sources only.

## Review Focus
- Badges stay sharp at max zoom (SVG, not crop) — check at the frame of their largest scale.
- Arabic text never clipped at frame edges when tilted in 3D (Alexandria tall letters) — check contact sheet.
- RTL order of «2 باك» / «1 باك» numbers renders correctly — check stills.
- Fonts loaded before first frame (no fallback font in frame 0 of each text scene).
- Audio length == video length, loudness −14 ±0.5 LUFS.

---

### Task 1: Composition skeleton + scenes 1–3 (phone, dive, highlights)
**Files:** Create `projects/ig-promo/comp/{package.json,hyperframes.json,index.html,assets/kit.js,assets/tokens.css,assets/fonts/*,assets/vendor/gsap.min.js,assets/img/profile.png}` (copy package/hyperframes/kit/tokens/fonts/vendor from `projects/video5/comp`).
**Produces:** `index.html` with `#root[data-composition-id=main][data-duration=15]`, `window.__timelines.main`, `render(f)`.
- [ ] Copy skeleton files; profile screenshot → `assets/img/profile.png`.
- [ ] Scene 0–2 s: phone (rounded 46px, dark frame, screenshot as screen) emerges from black with yellow rim glow, rotates Y −35°→−10°.
- [ ] Scene 2–4 s: camera dives — phone scales 1→~3.2 with rotateX tilt, pans from header (name/stats) down to the highlights row; motion blur on the fast part.
- [ ] Scene 4–7 s: SVG badges «2 BAC» then «1 BAC» rise out of the screen onto yellow glowing rings; labels «الثانية باك» / «الأولى باك»; faint outlined repeated «باك» in background.
- [ ] Verify: `npx --yes hyperframes@0.9.91 lint` passes; snapshot at 0.5,1.5,2.5,3.5,4.6,5.5,6.6 and read the sheet.

### Task 2: Scenes 4–5 (kinetic type, name reveal)
**Consumes:** `render(f)` from Task 1.
- [ ] 7–12 s: three lines, word-by-word 3D tilted kinetic type with zoom-blur entries; line 1 on black, lines 2–3 on paper #F5F3EE with radial spotlight; accent word gets the yellow marker drawn right→left.
- [ ] 12–15 s: «Prof ZAKARIA FAYKHI» blur→sharp with yellow glow, «تابع الصفحة» under it.
- [ ] Verify: lint; snapshot at 7.3,8.5,9.8,11,12.5,13.5,14.8; check edges, RTL, fonts.
- [ ] Commit sources; send contact sheet to the user (stills gate).

### Task 3: Sound
**Files:** Create `projects/ig-promo/audio/music.py` (out.wav, 15 s, ~120 BPM punchy beat + riser into 2 s and 7 s, hit at 4.2/5.6/12.2), `projects/ig-promo/audio/cues.json` (whoosh at each transition, impact-bass on badges, sparkle on name).
- [ ] Generate music; mix music + SFX → `mix.wav`, normalise −14 LUFS.
- [ ] Verify: duration 15.0 s ±0.02, loudness −14 ±0.5.

### Task 4: Render + deliver
- [ ] `hyperframes render . -o draft-raw.mp4 --resolution portrait --fps 30 --quality looks`, mux `mix.wav` (`-c:v copy -c:a aac -b:a 256k -shortest`).
- [ ] Verify: ffprobe 1080×1920 30fps 450 frames; decoded audio length == video length; contact sheet from frames picked by index.
- [ ] Commit sources, push, send the reel to the user.
