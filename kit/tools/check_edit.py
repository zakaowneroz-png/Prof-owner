#!/usr/bin/env python3
"""فحص قواعد البناء (دليل العمل §6) على مجلد comp. الاستعمال: python3 kit/tools/check_edit.py <comp-dir> [--lint]
أخطاء: S("id") لعنصر ما كاينش فـ index.html (العنصر عمرو ما غيتحرك).
تنبيهات: display:none على عنصر متحرك (استعمل visibility / data-keep)، حاوية فيها عناصر متحركة وهي بلا on/off،
scale() بلا direction:ltr، عنوان على الأخضر بلا .light. مع --lint: hyperframes lint إلا كان مثبت."""
import os, re, subprocess, sys
from html.parser import HTMLParser

STRUCT = {"root", "main", "captions", "caps", "stage", "foot", "cam"}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.parent, self.attrs = [], {}, {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        i = a.get("id")
        owner = next((x for x in reversed(self.stack) if x), None)
        if i:
            self.parent[i], self.attrs[i] = owner, a
        if tag not in ("img", "br", "hr", "input", "meta", "link", "source", "path", "rect", "circle", "line", "use"):
            self.stack.append(i)

    def handle_endtag(self, tag):
        if self.stack and tag not in ("img", "br", "hr", "input", "meta", "link", "source"):
            self.stack.pop()


def main(comp, lint):
    html_p = os.path.join(comp, "index.html")
    js_dir = os.path.join(comp, "assets")
    if not os.path.isfile(html_p):
        print(f"ما كاينش {html_p}")
        return 0
    html = open(html_p, encoding="utf-8").read()
    js = "".join(open(os.path.join(js_dir, f), encoding="utf-8").read()
                 for f in os.listdir(js_dir) if f.endswith(".js") and f != "captions.js") if os.path.isdir(js_dir) else ""
    t = Tree(); t.feed(html)
    ids = set(t.parent)
    animated = set(re.findall(r"""\bS\(\s*["'](\w+)["']""", js))
    errs, warns = [], []

    for a in sorted(animated - ids):
        if re.search(rf"""["']{a}["']""", html):   # virtual id handled in index.html paint()
            continue
        errs.append(f'S("{a}") فـ edit.js ولكن ما كاينش id="{a}" فـ index.html')

    # containers whose children animate but the container itself has no on/off state
    for c in sorted({t.parent[a] for a in animated if a in t.parent and t.parent[a]}):
        if c not in animated and c not in STRUCT and c not in js.replace(f'S("{c}"', ""):
            kids = sorted(a for a in animated if t.parent.get(a) == c)
            warns.append(f"الحاوية #{c} فيها عناصر متحركة ({', '.join(kids[:4])}) وهي بلا حالة on/off: غتبقى ظاهرة فمشاهد أخرى؟")

    for a in sorted(animated & ids):
        st = t.attrs[a].get("style", "") + " " + t.attrs[a].get("class", "")
        if re.search(r"display\s*:\s*none", st) or re.search(rf"#{a}\s*{{[^}}]*display\s*:\s*none", html):
            warns.append(f"#{a} متحرك وعليه display:none: استعمل visibility (data-keep=\"1\") باش الصف ما يتحركش")
    if re.search(r"\.style\.display\s*=\s*['\"]none", js):
        warns.append("edit/kit.js كيدير style.display='none': فالصفوف/الشبكات استعمل visibility")

    for m in re.finditer(r"([#.][\w-]+)\s*{([^}]*transform\s*:[^}]*scale\([^}]*)}", html):
        if "direction" not in m.group(2) and not re.search(rf"{re.escape(m.group(1))}[^{{]*{{[^}}]*direction\s*:\s*ltr", html):
            warns.append(f"{m.group(1)} فيه scale() بلا direction:ltr: فـ RTL يقدر يطير خارج الكادر")

    for m in re.finditer(r'<[^>]*class="[^"]*\bttl\b(?![^"]*\blight\b)[^"]*"[^>]*>', html):
        ctx = html[max(0, m.start() - 600):m.start()]
        if re.search(r"green|bgGreen", ctx[-300:]):
            warns.append("عنوان .ttl قريب من خلفية خضراء بلا .light: النص خاصو يكون فاتح")

    print(f"فحص البناء {comp}: {len(animated)} عنصر متحرك")
    for e in errs:
        print("❌", e)
    for w in warns:
        print("⚠️", w)
    if lint:
        try:
            r = subprocess.run(["npx", "--no-install", "hyperframes", "lint", "."], cwd=comp,
                               capture_output=True, text=True, timeout=90)
            if r.returncode == 0:
                print("✅ hyperframes lint")
            elif re.search(r"not found|could not determine|missing packages", (r.stderr + r.stdout).lower()):
                print("ℹ️ hyperframes ما مثبتش محلياً: lint تخطى")
            else:
                errs.append("hyperframes lint")
                print("❌ hyperframes lint:\n" + (r.stdout + r.stderr)[-1500:])
        except (OSError, subprocess.TimeoutExpired):
            print("ℹ️ hyperframes lint تخطى")
    if not errs and not warns:
        print("✅ كلشي مزيان")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], "--lint" in sys.argv))
