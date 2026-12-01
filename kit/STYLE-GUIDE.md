# Style guide — ZF reels («دليل الجهوي» look)

Vertical 1080×1920, 30 fps, Moroccan Darija voice, educational (BAC Arabic). Calm-energetic, very organised, brand colours only.

## Brand
- Colours: studio black `#0B0B0C`, highlighter yellow `#FFC400`, dark green `#0F3B2C`, paper `#F5F3EE`, card grey `#1E1E21`, text-2 `#A9A6A0`.
- **One yellow word per sentence**, drawn as a highlighter bar (draws right→left, 0.25–0.3 s). No other saturated colours, **no emoji**.
- Fonts: Alexandria 600/800/900 (titles, chips, big words, numbers), IBM Plex Sans Arabic 400/600/700 (captions, small text), Amiri Quran only for ﴿ ﴾ (gold `#8A6A00`).
- Footage grade (always, on footage AND any cut-out): `colorchannelmixer=rr=0.952:gg=0.995:bb=1.066,lutrgb=r='val*0.78':g='val*0.78':b='val*0.78'` (22 % darker + half white-balance correction of the warm cast).

## Captions (footage scenes only)
- Darija in Arabic script, word by word: each word rises 60 px with blur, lands **2 frames before** it is spoken.
- 2 lines max, 2–5 words per line, Plex 700 66 px, white, tight edge shadow `0 0 1.5px rgba(0,0,0,.95), 0 1px 3px rgba(0,0,0,.75)`; accent word Alexandria 900 86 px, ink on full-height yellow highlighter.
- Top at y≈1190 (chest). Exit: up 120 px + blur, finished before the next caption.
- Hidden in graphic scenes (the graphic carries the words). Proofread every word; Quran verses exactly as in the mushaf.

## Big words "behind" the speaker (hero words)
- Alexandria 900, paper colour with a yellow highlighter bar under the lower third — or all-yellow for the punchline (e.g. «0.5 > 0», «توبيخ»).
- **Placed fully ABOVE the head** (user decision): `LIFT = 392` px with the template's `y` values, sizes ≈ 165–275 px (long words smaller, e.g. «الدليل» 185). Check the tallest letters (ا ل) stay inside the frame and the hair never crosses the word.
- **No subject cut-out** any more: the AI matte dragged background patches (shelf photo, wall frame) over the letters and jittered on head moves. Words above the head look the same and are clean.
- Entrance: rise 140 px + scale 1.18→1 + blur, spring; exit up + blur; whoosh-short on entry.
- Numbers/latin: wrap in an LTR isolate (`⁦…⁩`) so «0.5 > 0» never flips.

## Structure of a tips reel (template `jihawi-tips`)
1. **Hook (full footage)**: big word behind the head + chips «الامتحان الجهوي · اللغة العربية · 1ère BAC» (top, exit at 2 s).
2. **Tracker** (graphic scenes): 6 pills at y=150 `1 الفرضية … 6 الأجوبة`; current = yellow, done = filled grey, upcoming = outline.
3. Each tip = its own scene and graphic, rotating backgrounds:
   - **Paper** (notebook: ruled lines every 72 px + yellow margin at x=1036): exam-question card with **fill-in blanks** that fill when said; "المصحح كيقلب على" check pills; strike-through «أحكم» → yellow stamp «افترض».
   - **Full footage** with hero words (استخرج → حدد → «النص» → الدليل).
   - **Green** (`radial #165440→#0F3B2C→#092a1f`): two field cards (الحقل 1 ⇄ الحقل 2) with 3 slots each, relation badge, type chips, progress meter «جزء كبير من النقطة», «+ علّل: علاش؟». Grid children pinned to their columns (no layout jump).
   - **Paper**: «شبكة التصحيح» checklist, 5 rows ticked with yellow boxes as said.
   - **Dark band** (yellow top border, footage as wide rounded band): «ساعتين = 120 دقيقة» + stacked time bar 50/20/40/10 filling segment by segment + legend.
   - **Full footage**: «سؤال خاوي؟» → yellow «0.5 > 0» with bass impact.
4. **CTA**: «سجّل» (paper chip, bookmark icon) + «صيفط لصاحبك» (yellow chip, send icon) top corners.
5. **End card**: black sheet rises with 8 px yellow top edge; ZF square (180 px, radius 44), PROF ZAKARIA FAYKHI, @zakaria.faykhi, «احفظ الفيديو / وصيفطو لصاحبك» on highlighter. ~2.3 s.

Footage in graphic scenes = rounded card (top-left 300×380, r 32, 5 px yellow border, soft shadow) next to the tip title «01 الفرضية» (number chip ink/yellow + Alexandria 900 92 px with highlighter).

## Lesson-type reels (template `istifham`)
- Green "tools" scene with two cards (حروف / أسماء) whose chips pop as said.
- Notebook example: question built word by word, answer cards with highlighter, «= التصوّر» stamp.
- Dark band "real → rhetorical" row with drawn arrow.
- Verses scene: 4 numbered slots on top (fill with the purpose as said), verse card with ﴿ ﴾ in Amiri Quran, purpose pill «هذا تمنّي».
- Summary on notebook paper: condition → result rows.

## Motion
- Everything is a pure function of time (one paused GSAP timeline → `sceneAt(frame)`).
- Jump cuts hidden by alternating framing 1.0 / 1.075 on every cut + 2.5 % kick on hero words + slow 0.8 % drift.
- Transitions rotate, never the same twice in a row: zoom-blur match cut, sheet rise (footage clipped from bottom), diamond iris with yellow outline, card ⇄ full morph, card ⇄ band morph, dark sheet slide.
- Elements: rise (spring 1.9/0.7) or pop (spring 2.2/0.55); exits accelerate up + blur.

## Sound
- Voice −14 LUFS integrated, true peak −1.5.
- Music: «Real Chill Beat» (CC0, Seth_Makes_Sounds) bed −26 dB, sidechain-ducked, start 20 s into the track, fade in 0.8 / out 2.0.
- SFX (bundled, Pixabay licence): whoosh on transitions (peak on the cut), whoosh-short on hero words, pop on chips/slots, click on checklist ticks, ping on a purpose/answer, impact-bass-1 on the punchline, impact-bass-2 + sparkle on the end card, error (−16 dB) on a strike-through.

## Cover (see `covers/`)
- Preferred: full-bleed frame of the speaker (expressive gesture), dark gradient bottom, chip «1ère BAC · اللغة العربية» top-left, ZF top-right, one-line title Alexandria 900 (one word yellow, auto-fit ≤ 960 px), subtitle, 3 tag pills + «+N». No text behind the speaker.
