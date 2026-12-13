#!/usr/bin/env python3
"""PreToolUse hook: block `git commit` when staged files include media or anything over 10 MB."""
import json, os, re, subprocess, sys

cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
if not re.search(r"\bgit\b.*\bcommit\b", cmd):
    sys.exit(0)

root = os.environ.get("CLAUDE_PROJECT_DIR", ".")
out = subprocess.run(["git", "-C", root, "diff", "--cached", "--name-only", "--diff-filter=AM"],
                     capture_output=True, text=True).stdout.split("\n")
media = re.compile(r"\.(mp4|mov|wav|webm|m4a|mkv|avi)$", re.I)
bad = []
for f in filter(None, out):
    p = os.path.join(root, f)
    big = os.path.isfile(p) and os.path.getsize(p) > 10 * 1024 * 1024
    if media.search(f) or big:
        bad.append(f)
if bad:
    print("Blocked: media or >10 MB files are staged (never commit media):\n  " + "\n  ".join(bad)
          + "\nUnstage them with `git restore --staged <file>`.", file=sys.stderr)
    sys.exit(2)
