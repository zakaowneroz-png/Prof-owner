---
name: zf-reel-editor
description: "Prof Zakaria Faykhi's reel workflow, learned on video 1 (الشخص بين الضرورة والحرية). Use with video-editor-skill whenever editing a reel for @zakaria.faykhi: jump cuts without clipping words, words rising from behind the teacher, glass-card scenes, synthesized SFX, tap-to-sync timing when Whisper is unavailable, and the reel cover. Read brand/frame.md first; it holds the approved rules."
---

# ZF reel editor

Companion to `video-editor-skill`. That skill holds the general method; this one holds what worked for
**this** creator, with the scripts. The rules themselves live in `brand/frame.md` (approved, with a decisions log).
Reference project: `edits/video1b/` (final: `renders/video1-v6-1080p.mp4`, cover: `thumb/cover-reel-1080x1920.png`).

## v2 (2026-12-01, «أخطاء الفلسفة») — read first
The current method is `kit/دليل-العمل.md` (Arabic); the prompt is `kit/PROMPT.md`. Highlights: talk only in Arabic; every visual
choice = 4 numbered options in one image; transcribe without VAD (VAD dropped the start/end); look for false starts per speech island;
`apad` the voice to the full duration before mixing; cut audio snippets with `-ss` BEFORE `-i`; the 4K source needs an audio track;
soft pen SFX only; synthesised music beds (`tools/music.py`, `tools/trailer_music.py`); finals 1080 + true 4K; publish pack =
cover (4 shot options) + caption + WhatsApp + 3 story images; the day before: a cinematic story trailer (`kit/templates/trailer-cinema`).

## The look (v6, approved direction)
- Footage untouched (office, yellow wall). Jump cuts with alternating zoom per segment (1.0 / 1.13 / 1.05 / 1.2).
- **Words behind the teacher**: big Alexandria 900 words rise from behind the shoulders; the person cut-out sits on top.
  A word shown behind is **never repeated** in the chest caption.
- **Glass-card scenes** on a radial green→black field (#144a35 → #0b0b0c): definitions, poll, examples, VS, timeline.
- Captions: ≤ 3 words, chest height (top 1150), white 80px; the key word big and yellow. **Yellow ≈ 25 %** only.
- SFX (synthesized, no licences): whoosh in/out on scenes, thud on behind words, pop on cards, bell on the end card.
- End card: ZF logo + «احفظ وتابع» + @zakaria.faykhi.

## Pipeline
1. **Transcript.** Whisper needs `huggingface.co` (blocked in the default environment). Ask the user for the spoken text.
2. **Timing without ASR** (in this order, the last wins):
   - `dtw_align.py`: eSpeak NG (pip `espeakng-loader`) synthesis per word + DTW on MFCCs (pip `librosa`), in a scratch venv.
   - `refine.py`: snap phrase edges to detected pauses.
   - **Tap sync (most reliable):** fill `scripts/tap-sync-template.html` (`__AUDIO_DATA_URI__` = voice mp3 as base64,
     `__PHRASES_JSON__` = the phrase list), publish it as an artifact, and the user taps each sentence start.
     **Tap k = start of sentence k+2** (sentence 1 starts at 0, users miss it); the last tap = end of speech.
     Then `from_taps.py` (tap − 0.2 s, snapped to pauses, words follow syllable peaks).
   - A user's own "section times" from an AI transcript were wrong by up to 6 s: do not trust them over taps.
   - Check every tap against a pause; a tap that lands mid-speech (e.g. «فكيبان» on video 1) is late: use the pause.
3. **Jump cuts:** `cuts.py <pauses> <words.json> <end>` with pauses from
   `silencedetect=noise=-38dB:d=0.25` (after `highpass=f=100`). **−32 dB cut a softly spoken «تهرب».**
   Pad 0.08 s each side; snap cuts to frames (1/30 s) or video and audio drift apart.
   Build the tight video with `trim=start_frame/end_frame` + `atrim=start_sample/end_sample` + 10 ms fades.
4. **Cut-out:** `rembg p -m u2net_human_seg -om frames masks` (~3.5 fps on CPU), then
   `video-editor-skill/scripts/roto.sh tight.mp4 subject.webm --masks masks --erode 2`.
   When the cut list changes, reuse masks by source frame and segment only the new frames.
5. **Composition:** start from `template/index.html` + `template/edit.js`. Every time is `Wd(i)` (word start);
   scene windows, behind words and parts are lists at the top of `edit.js`. Captions: `make_captions.py`
   (`BEHIND_WORDS` keeps behind words off the chest).
6. **Audio:** `make_sfx.py` → `make_cues.py` (cues from the same word times) →
   `mix.py --voice tight-voice.wav --sfx audio/cues.json --duration <video+end card>` (−14 LUFS).
7. **Render** 1080p (`npx hyperframes render … --quality looks`), mux, check loudness and a frame strip, send.
   Footage is 540×960: no 4K unless the user sends the original.
8. **Cover:** `template/cover.html` (1080×1920). For the still, segment a 2× upscaled frame with
   `rembg i -m isnet-general-use` (much finer than the video model), erase chair fragments, erode 1 px.
   Keep all text inside the 4:5 grid crop (y 285–1635). Headline ≤ 6 words, one yellow word.

## Gates and habits
Plan → script breakdown → stills → 1080p. Show stills before rendering. Never claim sync is right: the agent
cannot hear; ask the user to check by ear and give seconds. Keep every delivered version (`-v2`, `-v3` …).
