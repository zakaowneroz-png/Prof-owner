#!/usr/bin/env python3
"""فحص captions.js حسب brand/frame.md. الاستعمال: python3 kit/tools/check_captions.py <captions.js>
أخطاء (exit 1): كلمة صفراء ≠ 1 فالجملة، أوقات ناقصة/مقلوبة، تداخل الجمل، أرقام هندية، إيموجي.
تنبيهات: سطر > 4 كلمات أو طويل على الشاشة، جملة قصيرة بزاف فالوقت."""
import json, re, sys

MAX_WORDS, MAX_CHARS, MIN_DUR = 4, 22, 0.35
EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-➿️]")
HINDI = re.compile("[٠-٩۰-۹]")


def load(path):
    src = open(path, encoding="utf-8").read()
    m = re.search(r"CAPTIONS\s*=\s*(\[.*\])\s*;?", src, re.S)
    if not m:
        raise ValueError("ما لقيتش window.CAPTIONS = [...]")
    body = re.sub(r"//[^\n]*", "", m.group(1))
    body = re.sub(r",\s*([\]}])", r"\1", body)                       # trailing commas
    body = re.sub(r"([{,]\s*)([A-Za-z_]\w*)\s*:", r'\1"\2":', body)  # unquoted keys
    return json.loads(body)


def check(caps):
    errs, warns, prev_out = [], [], None
    for i, c in enumerate(caps, 1):
        tag = f"الجملة {i}"
        if "w" in c:   # older single-line format {w, t, end}
            lines, c = [("l1", c["w"], c.get("t", []))], {**c, "out": c.get("end")}
        else:
            lines = [(k, c.get(k, []), c.get("t" + k[1], [])) for k in ("l1", "l2")]
        words = [w for _, ws, _ in lines for w in ws]
        text = " ".join(words)
        stars = sum(w.startswith("*") for w in words)
        if stars > 1:
            errs.append(f"{tag} «{text}»: {stars} كلمات صفراء (خاصها وحدة)")
        elif stars == 0:
            warns.append(f"{tag} «{text}»: بلا كلمة صفراء")
        if EMOJI.search(text):
            errs.append(f"{tag} «{text}»: فيها إيموجي")
        if HINDI.search(text):
            errs.append(f"{tag} «{text}»: أرقام هندية (خاصها غربية 0-9)")
        times = []
        for k, ws, ts in lines:
            if len(ws) != len(ts):
                errs.append(f"{tag} {k}: {len(ws)} كلمات و {len(ts)} أوقات")
            if len(ws) > MAX_WORDS:
                warns.append(f"{tag} {k} «{' '.join(ws)}»: {len(ws)} كلمات (القاعدة 2–4)")
            if len(" ".join(ws).replace("*", "")) > MAX_CHARS:
                warns.append(f"{tag} {k} «{' '.join(ws)}»: طويل على الشاشة")
            times += ts
        if any(b < a for a, b in zip(times, times[1:])):
            errs.append(f"{tag} «{text}»: الأوقات ماشي مرتبة")
        out = c.get("out")
        if out is None or (times and out <= times[-1]):
            errs.append(f"{tag} «{text}»: out ({out}) خاصو يكون بعد آخر كلمة")
        if times and prev_out is not None and times[0] < prev_out - 0.001:
            (errs if prev_out - times[0] > 0.1 else warns).append(
                f"{tag} «{text}»: كتبدا ({times[0]}) قبل ما تسالي اللي قبلها ({prev_out})")
        if times and out and out - times[0] < MIN_DUR:
            warns.append(f"{tag} «{text}»: {out - times[0]:.2f}s قصيرة بزاف")
        prev_out = out
    return errs, warns


def main(path):
    sys.stdout.reconfigure(errors="replace")
    try:
        caps = load(path)
    except Exception as e:
        print(f"❌ {path}: ما قدرتش نقرا الكابشن: {e}")
        return 1
    errs, warns = check(caps)
    print(f"فحص الكابشن {path}: {len(caps)} جملة")
    for e in errs:
        print("❌", e)
    for w in warns:
        print("⚠️", w)
    if not errs and not warns:
        print("✅ كلشي مزيان")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
