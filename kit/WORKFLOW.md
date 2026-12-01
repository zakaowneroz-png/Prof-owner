# Workflow — method, commands, lessons

Talk to the user in **Arabic / Moroccan Darija**. Every visual choice the user doubts → render **4 options in one image** and ask (they like choosing).

## 0. Intake
- Footage: iPhone 4K HEVC `.MOV` (3840×2160, rotation −90 → 2160×3840), usually 5–6 min, often on Google Drive. Public Drive files download with
  `curl -L -o x.MOV "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`.
- Check disk first (`df -h`); clear old intermediates; never commit media (see `.gitignore` patterns: footage/, work/, renders/, previews/, *.mp4, *.webm, *.wav).
- Proxy: `ffmpeg -i x.MOV -map 0:v:0 -map 0:a:0 -vf scale=1080:1920,fps=30 -c:v libx264 -preset veryfast -crf 20 -g 30 -c:a aac work/proxy.mp4`.
- Original audio for cutting: `ffmpeg -i x.MOV -map 0:a:0 -ac 2 -ar 48000 -c:a pcm_s16le work/orig48k.wav`.

## 1. Transcribe
- `whisper-ctranslate2 audio16k.wav --model large-v3 --language ar --word_timestamps True --output_format json --condition_on_previous_text False --vad_filter True`.
- **Do NOT pass a list-of-words `--initial_prompt`**: it made Whisper hallucinate the prompt for the first 2 minutes. If needed, a natural sentence only.
- Darija is transcribed roughly — rewrite captions by hand from context.

## 2. Takes review (gate)
- Find repeated sentences (same text twice+), cut each attempt into a labelled 540×960 review video (`G1 TAKE 1…` + timecode), send it, ask per group with AskUserQuestion (recommended option first).

## 3. Cut (gate: rough cut without graphics)
- KEEP ranges = chosen takes; `tools/cutlist.py` removes every pause > **0.16 s** by RMS energy (threshold −40 dB, 10 ms frames, 50 ms padding).
- Afterwards look for leftovers the user hates: breaths / «ها» / silent beats (RMS between −45 and −28 dB for > 0.3 s) — remove those segments too.
- **Frame-exact video**: each segment `n = round((e-s)*30)` frames: `-ss s -i proxy -t n/30+0.1 -an -vf fps=30,tpad=stop_mode=clone:stop=2 -frames:v n` then concat **video only**.
- **Sample-exact voice**: slice `orig48k.wav` at `[round(s*48000), + n*1600)` samples with 12/15 ms fades, concatenate as PCM (numpy) → `voice-true.wav`. See `tools/rebuild-cut-voice-cutouts.sh`.
- ⚠️ **Lesson (real bug):** never concatenate per-segment AAC audio with the concat demuxer — each segment adds ~20 ms (AAC priming/padding) and the voice drifts out of lip-sync (1.2 s over 50 cuts). Always verify: decoded audio length == video length (`ffmpeg -i x -f s16le - | wc -c`).
- Transcribe the rough cut again (from voice-true!) for caption timings; verify no word is clipped.

## 4. Build (gate: stills)
- Copy `templates/jihawi-tips` → `edits/<name>/comp`, link `assets/media/source.mp4` = graded rough cut (video) + voice-true (audio).
- Rewrite `captions.js` (proofread Darija, `*` = accent word) and `edit.js` (scene windows from word times, `JUMPS` = cut times, `BEHIND` words, `ui()` elements). Keep times as word starts minus 2 frames.
- Elements that wait in a row/grid: hide with `visibility` (`data-keep="1"`), not `display:none`, or the row jumps / a grid column collapses (the «الحقل 2» bug).
- `npx hyperframes lint`, then `npx hyperframes snapshot . --at t1,t2… --no-end -o ../previews/x` and read the contact sheet yourself: overflow at the frame edges (tall letters!), overlaps, text on the face, RTL order of numbers.
- Send stills (contact sheets) before rendering.

## 5. Sound
- `voice-true.wav` padded to the composition length → `skill/.../scripts/mix.py --voice … --music audio/bgm-real-chill-beat.mp3 --music-start 20 --bed-db -26 --sfx cues.json --lufs -14` (cue times = true timeline).

## 6. Draft → finals
- Draft: `hyperframes render . -o draft-raw.mp4 --resolution portrait --fps 30 --quality looks`, mux `mix.wav` (`-c:v copy -c:a aac -b:a 256k -shortest`).
- Verify each delivery: ffprobe, decoded audio length = video length, loudness (−14 ±0.5), a contact sheet **from frames picked by index** (`select='eq(n,N)'`, not `-ss`).
- 1080p upload master: render with `--video-bitrate 16M --video-frame-format png`.
- 4K: re-cut the ORIGINAL MOV with the same cut list (frame-exact, scale 2160×3840 lanczos, grade baked in), swap media, `--resolution portrait-4k --video-bitrate 45M`, then make the 1080 from the 4K (lanczos, 16 Mbps) and a 13.5 Mbps 4K "share" copy (< 150 MB to send). See `tools/build-4k.sh`.

## 7. Publish pack
- Cover (`covers/cover2.html`, Playwright 1080×1920 @2x), reel caption + hashtags, WhatsApp message, 3 stories (announce / quiz / question box) — example in `reference/publish-texts-example.md`.

## Lessons learned (do not repeat)
1. Audio drift from AAC segment concat → sample-exact PCM voice (above).
2. Subject cut-out (rembg u2net_human_seg): catches the shelf photo + calligraphy frame (static objects), jitters on fast hair. If used: keep the largest blob only (`tools/clean_masks.py`), erase static-object zones (`tools/gate_static.py`), extract frames **by index**, no `tmix`. Better: keep hero words above the head and skip the cut-out entirely (current choice).
3. Whisper `--initial_prompt` word lists → hallucinated repeats.
4. Tall Arabic letters (ا ل) get clipped at the top edge when words are lifted — check the top 40 px.
5. Fonts' unicode-range: guillemets «» must be covered by the Arabic face or they mirror oddly; wrap numbers in LTR isolates.
6. The user dislikes: silences, breaths/«ها», anything not perfectly synced, layout jumps, cut-off letters. Loves: options to choose from, yellow highlighter, organised numbered graphics, brand colours only.
