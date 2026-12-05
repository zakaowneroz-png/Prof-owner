# بحث وتحميل صور حرة من Wikimedia Commons (مع الرخصة والمصدر) — usage: python3 commons.py search "q" | get "File:..." name
import json, sys, time, urllib.parse, urllib.request, os
UA = {"User-Agent": "ReelEditor/1.0 (educational video tool)"}
API = "https://commons.wikimedia.org/w/api.php?"
def call(params, tries=6):
    url = API + urllib.parse.urlencode(params)
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r: return json.load(r)
        except Exception as e: time.sleep(3 * (k + 1))
    raise SystemExit("failed " + url)
def search(q, n=8):
    d = call(dict(action="query", generator="search", gsrsearch=q + " filetype:bitmap", gsrnamespace=6, gsrlimit=n, prop="imageinfo",
                  iiprop="extmetadata|size", iiextmetadatafilter="LicenseShortName|Artist", format="json"))
    for p in d.get("query", {}).get("pages", {}).values():
        ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
        print(p["title"], "|", m.get("LicenseShortName", {}).get("value"), "|", ii["width"], "x", ii["height"])
def get(title, name, w=1600):
    d = call(dict(action="query", titles=title, prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=w,
                  iiextmetadatafilter="LicenseShortName|Artist", format="json"))
    ii = list(d["query"]["pages"].values())[0]["imageinfo"][0]; url = ii.get("thumburl") or ii["url"]
    for k in range(6):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read(); break
        except Exception: time.sleep(5 * (k + 1))
    else: raise SystemExit("download failed " + title)
    out = os.path.join(os.path.dirname(__file__), "..", "img", name); open(out, "wb").write(data)
    m = ii.get("extmetadata", {})
    with open(os.path.join(os.path.dirname(__file__), "..", "img", "CREDITS.md"), "a") as f:
        f.write(f"- {name}: {title} — {m.get('LicenseShortName',{}).get('value')} — {ii['descriptionurl']}\n")
    print("ok", name, len(data))
if __name__ == "__main__":
    if sys.argv[1] == "search": search(sys.argv[2])
    else: get(sys.argv[2], sys.argv[3])
