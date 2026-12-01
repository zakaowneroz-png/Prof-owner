# ZF Reel Style Kit v2 — ابدأ من هنا / Start here

**للأستاذ:** فمحادثة جديدة، ارفع `zf-reel-style-v2.zip` مع رابط الفيديو، وانسخ البرومت اللي فـ `PROMPT.md`.

**For Claude (new session) — do this, in order:**
1. Unzip. Install the skills: `mkdir -p .claude/skills && cp -r skills/* .claude/skills/`, copy `brand/` to the project root, then run `bash .claude/skills/video-editor-skill/scripts/doctor.sh` and `install.sh hyperframes skills transcribe vendor`.
2. Read **`دليل-العمل.md` first** (the v2 method, gates, today's lessons and fixes), then `STYLE-GUIDE.md`, `brand/frame.md` (every decision of the user, dated — it wins over defaults), and `WORKFLOW.md` (v1 details).
3. Watch `reference/reel-falsafa-reference-540p.mp4` (latest approved reel) and `reference/trailer-falsafa-reference-540p.mp4` (approved story trailer), plus the still sheets.
4. Talk to the user **only in clear Arabic**. Every visual choice = 4 numbered options in one image. A skipped question is not a yes.
5. Templates: `templates/grade-counter/` (latest reel: exam-sheet hook, red-pen grade counter, paper/green/band scenes, CTA, end card), `templates/trailer-cinema/` (16 s cinematic story trailer), `templates/stories/` (3 story images), `covers/cover3-three-fingers.html`, plus older `jihawi-tips` and `istifham`.
6. Tools: `tools/takes.sh` (retakes review video), `tools/cutlist.py` + `tools/rough.sh` (silence cut, frame/sample-exact), `tools/music.py` (exam-clock bed), `tools/trailer_music.py` (epic trailer score), `tools/build-4k.sh`, `tools/boards/` (option boards).

## Contents
| Path | What |
|---|---|
| `دليل-العمل.md` | **Method v2** (Arabic): intake → takes → cut → big idea → stills → sound → finals → publish pack → story trailer; lessons table |
| `PROMPT.md` | The prompt the user pastes |
| `STYLE-GUIDE.md`, `WORKFLOW.md` | Look and v1 method |
| `brand/` | `frame.md` (brand + decisions log), fonts, tokens |
| `skills/` | `video-editor-skill`, `zf-reel-editor` |
| `templates/`, `covers/`, `tools/`, `audio/` | Compositions, cover HTML, scripts, SFX (incl. `pen-soft.wav`) + CC0 bed |
| `reference/` | Reference reels/trailer (540p), still sheets, publish texts |
