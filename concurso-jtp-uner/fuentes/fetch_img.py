import json, os, re, sys, time, urllib.parse, urllib.request

UA = {"User-Agent": "ClasePublicaDeck/1.0 (educational slides; python urllib)"}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
os.makedirs(OUT, exist_ok=True)

FILES = {
    "comte": "Auguste_Comte.jpg",
    "durkheim": None,  # resolved from en.wikipedia
    "dilthey": "Portrait_Dilthey.jpg",
    "weber": "Max_Weber,_1918.jpg",
    "kuhn": "Thomas_Kuhn_(1977)_(cropped).jpg",
    "denzin": "Denzin_photo.png",
    "bunge": "MarioBungesmall.jpg",
    "sautu": "Ruth_Sautu_(mincyt).jpg",
}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()


def api(base, **params):
    params["format"] = "json"
    return json.loads(get(base + "?" + urllib.parse.urlencode(params)))


d = api("https://en.wikipedia.org/w/api.php", action="query", titles="Émile Durkheim", prop="pageimages", piprop="name", redirects=1)
FILES["durkheim"] = next(iter(d["query"]["pages"].values()))["pageimage"]

credits = {}
for key, fname in FILES.items():
    d = api("https://commons.wikimedia.org/w/api.php", action="query", titles="File:" + fname,
            prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=500)
    p = next(iter(d["query"]["pages"].values()))
    ii = p.get("imageinfo")
    if not ii:
        print(key, "MISSING", fname)
        continue
    m = ii[0]["extmetadata"]
    lic = m.get("LicenseShortName", {}).get("value", "?")
    artist = re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()
    url = ii[0].get("thumburl") or ii[0]["url"]
    ext = os.path.splitext(url.split("?")[0])[1].lower() or ".jpg"
    path = os.path.join(OUT, key + ext)
    with open(path, "wb") as f:
        f.write(get(url))
    credits[key] = {"file": fname, "license": lic, "artist": artist[:120], "path": path}
    print(key, "|", lic, "|", artist[:60], "|", os.path.getsize(path))
    time.sleep(1)

with open(os.path.join(OUT, "credits.json"), "w", encoding="utf-8") as f:
    json.dump(credits, f, ensure_ascii=False, indent=1)
