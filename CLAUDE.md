# Project rules — Prof Zakaria Faykhi reels

Bac lessons (philosophy, Arabic, Islamic education) in Moroccan Darija, 1080×1920 reels.
Talk to the user **only in clear Arabic**. Before any edit work read, in order:
`kit/دليل-العمل.md` → `brand/frame.md` (user decisions, wins over defaults) → `kit/STYLE-GUIDE.md` → `kit/WORKFLOW.md`.
Use the `zf-reel-editor` + `video-editor-skill` skills for every reel edit.

## Tools that run automatically (do not wait to be asked)

| Situation | Use automatically |
|---|---|
| The user sends a reel, video, or social/YouTube link | **Agent Reach** (`agent-reach` skill/CLI) to read it first; other tools only as fallback |
| Writing or changing a cover, story image, brand-book, end card, any HTML/CSS screen or UI element | **Unslop** skill, constrained by `brand/frame.md` (black + yellow pen, no emoji, no extra colors) |
| A script, captions (`captions.js`), publish texts, or a spec/plan is ready, before showing it to the user | **`bac-script-reviewer`** subagent (fresh-eyes review); for long specs/plans also **EGM** (`egm-review`) |
| New tooling or workflow questions about Claude Code itself | **Claude Code Setup** (`claude-automation-recommender`) |

Apply the reviewer's real findings yourself, then tell the user briefly what changed.

## Edit pipeline automation

| Stage | Command / what runs by itself |
|---|---|
| Intake + transcription | `bash kit/tools/intake.sh <Drive link or file> <project>` — disk check, download, proxy, 48k/16k audio, full transcript **without VAD**, every speech island transcribed alone, retake groups → `takes/takes-review.mp4`. Run it as soon as the user sends footage. |
| `captions.js` edited | hook runs `kit/tools/check_captions.py` (one yellow word, timings, overlaps, Hindi digits, emoji, line length). Errors must be fixed before continuing. |
| comp `index.html` / `edit.js` / `kit.js` edited | hook runs `kit/tools/check_edit.py --lint` (S() ids that don't exist, containers without on/off, display:none on animated items, scale() without ltr, dark title on green, hyperframes lint). |
| A render / mux writes an mp4 | hook runs `kit/tools/verify.sh` (size, 30 fps, audio length = video length, −14 LUFS, peak ≤ −1.5, 15-frame contact sheet). Never send a video that fails it. |
| Final render passed | run the **`publish-pack`** skill (cover, description, WhatsApp, 3 stories). |
| Every user message | a reminder hook: new preferences go into the decisions log in `brand/frame.md`. |

## Agent Reach install (if missing in this session)

```bash
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
agent-reach setup
```

Never install the `agent-reach` package from PyPI (it is a different project).

## Media

Never commit media (footage, renders, mp4/mov/wav/webm). A hook blocks commits that stage media or files over 10 MB.
