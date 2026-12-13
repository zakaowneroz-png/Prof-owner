---
name: publish-pack
description: Build the full publish pack for a finished Prof Zakaria reel in one go — cover, reel description + hashtags, WhatsApp message, 3 stories (texts + images). Use when the user says /publish-pack, «حزمة النشر», «جهّز النشر», or when a reel's final render has passed verify.sh.
---

# Publish pack

Input: the project name (`projects/<name>`). Talk to the user in Arabic only.

## 1. Gather
- Final script/captions: `projects/<name>/script.md` or `comp/assets/captions.js` (the spoken Darija text).
- Final video: `projects/<name>/renders/*final*1080*.mp4`. If `kit/tools/verify.sh` has not passed on it, run it first; do not build the pack on a failing render.
- Format to copy exactly: `kit/reference/publish-texts-falsafa.md` (sections, tone, CTA keyword, hashtags, signature @zakaria.faykhi).

## 2. Texts → `projects/<name>/publish.md`
Same 4 sections as the falsafa example:
1. **Reel description**: hook line from the first sentence of the reel, the points as ▪︎ bullets, a one-line takeaway, the CTA keyword the teacher says in the video (e.g. «منهجية»), «سجّل الفيديو وصيفطو لصاحبك», `تابع @zakaria.faykhi`, 8–10 hashtags (subject, #الامتحان_الوطني, #الباكالوريا, #2باك, level, #bac2027 …).
2. **WhatsApp message**: greeting, title in `*bold*`, one question hook, `[رابط الريل]`, CTA.
3. **3 stories**: announcement / Quiz (4 answers, ✅ on the right one) / open question.
4. **Files**: paths of the final video, 4K, cover, music credit.

Then run the **`bac-script-reviewer`** subagent on `publish.md` and apply its real findings.

## 3. Cover → `projects/<name>/renders/<name>-cover-1080.jpg`
- Start from `kit/covers/cover3-three-fingers.html` (copy into the project). One-line title with one yellow word, second line, 3 tags.
- Pick the frame: extract 4 candidate frames from the graded 4K/1080 final (expressive face, eyes to camera, clear gesture) and show them as **4 numbered options in one image**; the user chooses.
- Apply the **Unslop** skill within `brand/frame.md` (black + yellow pen, no emoji, no extra colors, text never on the face).
- Render with Playwright (`kit/covers/shot.cjs` pattern, 1080×1920, deviceScaleFactor 2).

## 4. Story images → `projects/<name>/renders/story-1|2|3.png`
- From `kit/templates/stories/story.html#s1|s2|s3` + `shot.cjs`; fill the texts from section 2. Unslop pass as above.
- Remind the user: real stickers (Quiz, Questions, Countdown) are added in Instagram itself.

## 5. Deliver
Send one contact image (cover + 3 stories) and the `publish.md` text. Ask with AskUserQuestion if anything should change. Any new preference the user states → add it to the decisions log in `brand/frame.md`.
