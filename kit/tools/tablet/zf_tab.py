#!/usr/bin/env python3
"""zf_tab: drive Instagram on the tablet itself (Termux + adb over wireless debugging).

Dry-run version: Instagram only, and it refuses to press any Share/Publish button.
Commands: pair | connect | test | open | shot | ui | tap X Y | back
"""
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

APP = "com.instagram.android"
STATE = Path.home() / ".zf_tab"
DOWNLOADS = Path.home() / "storage" / "downloads"
OUT = DOWNLOADS / "zf-tab"
REMOTE_XML = "/sdcard/Download/zf_tab_ui.xml"
PUBLISH = re.compile(
    r"^\s*(share( now| reel)?|publish|post|مشاركة( الآن)?|شارك|نشر|انشر|"
    r"partager( maintenant)?|publier)\s*$", re.I)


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


def require_app():
    now = focused()
    if now != APP:
        raise Stop("توقفت: الشاشة الحالية ليست إنستغرام (%s)" % (now or "?"))


def nodes():
    out = adb("shell", "uiautomator", "dump", REMOTE_XML)
    if "dumped to" not in out:
        raise Stop("تعذرت قراءة الشاشة (غالبا فيديو يتحرك): " + out)
    xml = adb("exec-out", "cat", REMOTE_XML, binary=True)
    adb("shell", "rm", "-f", REMOTE_XML)
    found = []
    for n in ET.fromstring(xml).iter("node"):
        b = [int(v) for v in re.findall(r"-?\d+", n.get("bounds", ""))]
        if len(b) == 4:
            found.append((n.get("text", ""), n.get("content-desc", ""), b))
    return found


def shot():
    require_app()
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
    require_app()
    seen = [n for n in nodes() if n[0] or n[1]]
    for text, desc, (l, t, r, b) in seen:
        print("%5d %5d  %s" % ((l + r) // 2, (t + b) // 2, (text or desc).replace("\n", " ")[:70]))
    return seen


def tap(x, y):
    x, y = int(x), int(y)
    require_app()
    for text, desc, (l, t, r, b) in nodes():
        if l <= x <= r and t <= y <= b and (PUBLISH.match(text) or PUBLISH.match(desc)):
            raise Stop("ممنوع: هذا زر النشر «%s»" % (text or desc))
    require_app()  # the screen may have changed while it was being read
    adb("shell", "input", "tap", str(x), str(y))
    print("OK: نقرة", x, y)


def open_app():
    adb("shell", "monkey", "-p", APP, "-c", "android.intent.category.LAUNCHER", "1")
    time.sleep(6)
    require_app()
    print("OK: إنستغرام مفتوح")


def back():
    require_app()
    adb("shell", "input", "keyevent", "4")


def test():
    open_app()
    shot()
    try:
        print("OK: قرأت %d عنصرا من الشاشة" % len(ui()))
    except Stop as e:
        print("ملاحظة:", e)
    print("انتهى الاختبار، ولم أنقر شيئا.")


COMMANDS = {"pair": (pair, 0), "connect": (connect, 0), "test": (test, 0), "open": (open_app, 0),
            "shot": (shot, 0), "ui": (ui, 0), "tap": (tap, 2), "back": (back, 0)}


def main(argv):
    if not argv or argv[0] not in COMMANDS or len(argv) - 1 != COMMANDS[argv[0]][1]:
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
