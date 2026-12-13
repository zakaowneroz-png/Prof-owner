#!/usr/bin/env python3
"""PostToolUse: runs the project checks automatically.
- captions.js edited        -> kit/tools/check_captions.py
- comp index.html / *.js    -> kit/tools/check_edit.py --lint
- a render/mux wrote an mp4 -> kit/tools/verify.sh
Errors go back to Claude as a block (must fix); warnings as context."""
import json, os, re, subprocess, sys, time

ev = json.load(sys.stdin)
root = os.environ.get("CLAUDE_PROJECT_DIR") or ev.get("cwd", ".")
tool, ti = ev.get("tool_name", ""), ev.get("tool_input", {}) or {}
cwd = ev.get("cwd", root)


def run(args, timeout):
    try:
        r = subprocess.run(args, cwd=root, capture_output=True, text=True, timeout=timeout)
        return r.returncode, (r.stdout + r.stderr).strip()
    except subprocess.TimeoutExpired:
        return 0, f"⏱ {os.path.basename(args[1])}: تجاوز الوقت، تخطى"


reports, failed = [], False

if tool in ("Edit", "Write", "MultiEdit"):
    f = os.path.abspath(ti.get("file_path", ""))
    if f.endswith("captions.js"):
        rc, out = run(["python3", "kit/tools/check_captions.py", f], 30)
        reports.append(out); failed |= rc != 0
    elif re.search(r"/(comp|templates/[^/]+)/(index\.html|assets/(edit|kit)\.js)$", f):
        comp = f.split("/assets/")[0] if "/assets/" in f else os.path.dirname(f)
        rc, out = run(["python3", "kit/tools/check_edit.py", comp, "--lint"], 120)
        reports.append(out); failed |= rc != 0

elif tool == "Bash":
    cmd = ti.get("command", "")
    if re.search(r"render|ffmpeg|build-4k|rebuild", cmd) and "verify.sh" not in cmd:
        skip = re.compile(r"/(work|takes|raw|previews|boards|islands)/|proxy|source|-sheet|takes-review", re.I)
        seen = set()
        for tok in re.findall(r"""[^\s"'=]+\.mp4""", cmd):
            p = os.path.normpath(os.path.join(cwd, tok))
            if p in seen or skip.search(p) or not os.path.isfile(p) or time.time() - os.path.getmtime(p) > 900:
                continue
            seen.add(p)
            rc, out = run(["bash", "kit/tools/verify.sh", p], 300)
            reports.append(out); failed |= rc != 0

reports = [r for r in reports if r]
if not reports:
    sys.exit(0)
text = "\n\n".join(reports)
if failed:
    print(json.dumps({"decision": "block", "reason": "فحص تلقائي لقى أخطاء، صلحهم قبل ما تكمل:\n" + text}))
elif "⚠️" in text:
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse",
                                             "additionalContext": "فحص تلقائي (تنبيهات، شوف واش خاصها إصلاح):\n" + text}}))
