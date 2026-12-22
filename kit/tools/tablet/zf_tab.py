#!/usr/bin/env python3
"""zf_tab: drive the tablet's apps from the tablet itself (Termux + adb over wireless debugging).

Works on every app except sensitive ones (banks, wallets, passwords). This version refuses
buttons that publish, send, delete or pay: the owner presses those. Instagram: publishing only.
Commands: pair | connect | test [APP] | apps [WORD] | open APP | shot | ui
          tap X Y | swipe X1 Y1 X2 Y2 | type TEXT | back | home
APP is a package name, as "apps" lists it (default for test: com.instagram.android).
"""
import re
import shlex
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

INSTAGRAM = "com.instagram.android"
STATE = Path.home() / ".zf_tab"
DOWNLOADS = Path.home() / "storage" / "downloads"
OUT = DOWNLOADS / "zf-tab"
REMOTE_XML = "/sdcard/Download/zf_tab_ui.xml"
SENSITIVE = re.compile(
    r"bank|wallet|paypal|samsung\.android\.spay|samsungpass|authenticator|password|bitwarden|"
    r"keepass|binance|coinbase", re.I)
RISKY = re.compile(
    r"^\s*(share|publish|post|send|delete|remove|uninstall|buy|pay|purchase|subscribe|"
    r"مشاركة|شارك|نشر|انشر|إرسال|ارسال|أرسل|حذف|احذف|إزالة|شراء|اشتر|دفع|ادفع|اشتراك|إلغاء التثبيت|"
    r"partager|publier|envoyer|supprimer|acheter|payer|désinstaller|s'abonner)\b", re.I)
INSTAGRAM_BLOCKED = re.compile(
    r"^\s*(like|unlike|follow|unfollow|comment|message|direct|reply|"
    r"إعجاب|أعجبني|متابعة|إلغاء المتابعة|تعليق|رسالة|مراسلة|رد|"
    r"j'aime|suivre|commenter|message|répondre)\b", re.I)


class Stop(Exception):
    pass


def adb(*args, serial=True, binary=False, timeout=40):
    cmd = ["adb"]
    if serial:
        if not STATE.exists():
            raise Stop("الجهاز غير متصل. شغّل أولا: connect")
        cmd += ["-s", STATE.read_text().strip()]
    try:
        p = subprocess.run(cmd + list(args), capture_output=True, timeout=timeout)
    except FileNotFoundError:
        raise Stop("adb غير مثبت. شغّل: pkg install -y android-tools")
    except subprocess.TimeoutExpired:
        raise Stop("الجهاز لم يجب في الوقت المحدد.")
    if p.returncode:
        raise Stop("خطأ adb: " + (p.stderr or p.stdout).decode(errors="replace").strip())
    return p.stdout if binary else p.stdout.decode(errors="replace").strip()


def ask(label, pattern):
    value = input(label + ": ").strip()
    if not re.fullmatch(pattern, value):
        raise Stop("قيمة غير صحيحة: " + value)
    return value


def pair():
    port = ask("Pairing port", r"\d{4,5}")
    code = ask("Pairing code", r"\d{6}")
    out = adb("pair", "127.0.0.1:" + port, code, serial=False)
    if "Successfully paired" not in out:
        raise Stop("لم ينجح الاقتران: " + out)
    print("OK: تم الاقتران")


def connect():
    serial = "127.0.0.1:" + ask("Connection port", r"\d{4,5}")
    out = adb("connect", serial, serial=False)
    if "connected to" not in out:  # adb exits 0 even when the connection fails
        raise Stop("لم ينجح الاتصال: " + out)
    STATE.write_text(serial)
    print("OK: متصل بـ", adb("shell", "getprop", "ro.product.model"))


def focused():
    out = adb("shell", "dumpsys", "window")
    m = re.search(r"mCurrentFocus=Window\{\S+ \S+ ([^\s/}]+)", out)
    return m.group(1) if m else ""


def check_app(app):
    if SENSITIVE.search(app):
        raise Stop("توقفت: تطبيق حساس لا ألمسه (%s)" % app)


def current_app(expected=None):
    now = focused()
    if "." not in now:  # lock screen, notification shade, or no window at all
        raise Stop("توقفت: لا يوجد تطبيق مفتوح أمامي (الشاشة مقفلة؟)")
    check_app(now)
    if expected and now != expected:
        raise Stop("توقفت: تغيرت الشاشة من %s إلى %s" % (expected, now))
    return now


def tree():
    out = adb("shell", "uiautomator", "dump", REMOTE_XML)
    if "dumped to" not in out:
        raise Stop("تعذرت قراءة الشاشة (غالبا فيديو يتحرك): " + out)
    xml = adb("exec-out", "cat", REMOTE_XML, binary=True)
    adb("shell", "rm", "-f", REMOTE_XML)
    return ET.fromstring(xml)


def bounds(node):
    b = [int(v) for v in re.findall(r"-?\d+", node.get("bounds", ""))]
    return b if len(b) == 4 else None


def labels_at(root, x, y):
    """Labels under the point, plus every label inside the smallest clickable box around it."""
    hit = []
    for n in root.iter("node"):
        b = bounds(n)
        if b and b[0] <= x <= b[2] and b[1] <= y <= b[3]:
            hit.append(((b[2] - b[0]) * (b[3] - b[1]), n))
    under = [n for _, n in hit]
    buttons = [h for h in hit if h[1].get("clickable") == "true"]
    if buttons:
        under += list(min(buttons, key=lambda h: h[0])[1].iter("node"))
    return [t for n in under for t in (n.get("text", ""), n.get("content-desc", "")) if t]


def shot():
    current_app()
    if not DOWNLOADS.exists():
        raise Stop("شغّل أولا: termux-setup-storage ثم اقبل الإذن")
    png = adb("exec-out", "screencap", "-p", binary=True)
    if not png.startswith(b"\x89PNG"):
        raise Stop("تعذر تصوير الشاشة")
    OUT.mkdir(exist_ok=True)
    path = OUT / time.strftime("shot-%Y%m%d-%H%M%S.png")
    path.write_bytes(png)
    print("OK: الصورة في Download/zf-tab/" + path.name)


def ui():
    current_app()
    count = 0
    for n in tree().iter("node"):
        label, b = n.get("text") or n.get("content-desc"), bounds(n)
        if label and b:
            count += 1
            print("%5d %5d  %s" % ((b[0] + b[2]) // 2, (b[1] + b[3]) // 2,
                                   label.replace("\n", " ")[:70]))
    print("OK: قرأت %d عنصرا من الشاشة" % count)


def tap(x, y):
    x, y = int(x), int(y)
    app = current_app()
    for label in labels_at(tree(), x, y):
        if RISKY.match(label) or (app == INSTAGRAM and INSTAGRAM_BLOCKED.match(label)):
            raise Stop("ممنوع النقر على «%s»: هذا الزر تضغطه أنت" % label[:40])
    current_app(app)  # the screen may have changed while it was being read
    adb("shell", "input", "tap", str(x), str(y))
    print("OK: نقرة", x, y)


def swipe(*points):
    points = [str(int(p)) for p in points]
    current_app()
    adb("shell", "input", "swipe", *points, "400")
    print("OK: تمرير")


def type_text(text):
    if not text.isascii() or not text.isprintable():
        raise Stop("الكتابة بالعربية غير مدعومة بعد في هذه النسخة")
    current_app()
    adb("shell", "input", "text", shlex.quote(text.replace(" ", "%s")))
    print("OK: كتابة")


def apps(word=""):
    for line in sorted(adb("shell", "pm", "list", "packages").splitlines()):
        name = line.replace("package:", "").strip()
        if word.lower() in name.lower() and not SENSITIVE.search(name):
            print(name)


def open_app(app):
    if not re.fullmatch(r"[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+", app):
        raise Stop("اسم التطبيق غير صحيح. ابحث عنه بالأمر: apps")
    check_app(app)
    adb("shell", "monkey", "-p", app, "-c", "android.intent.category.LAUNCHER", "1")
    time.sleep(6)
    current_app(app)
    print("OK: مفتوح", app)


def back():
    current_app()
    adb("shell", "input", "keyevent", "4")


def home():
    adb("shell", "input", "keyevent", "3")


def test(app=INSTAGRAM):
    open_app(app)
    shot()
    try:
        ui()
    except Stop as e:
        print("ملاحظة:", e)
    print("انتهى الاختبار، ولم أنقر شيئا.")


# name: (function, allowed argument counts)
COMMANDS = {"pair": (pair, {0}), "connect": (connect, {0}), "test": (test, {0, 1}),
            "apps": (apps, {0, 1}), "open": (open_app, {1}), "shot": (shot, {0}), "ui": (ui, {0}),
            "tap": (tap, {2}), "swipe": (swipe, {4}), "type": (type_text, {1}),
            "back": (back, {0}), "home": (home, {0})}


def main(argv):
    if not argv or argv[0] not in COMMANDS or len(argv) - 1 not in COMMANDS[argv[0]][1]:
        print(__doc__)
        return 2
    try:
        COMMANDS[argv[0]][0](*argv[1:])
        return 0
    except (Stop, ValueError, ET.ParseError) as e:
        print("X", e)
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
