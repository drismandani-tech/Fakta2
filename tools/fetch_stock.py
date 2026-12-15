#!/usr/bin/env python3
"""Download the chosen clips (videos/<slug>/selection.json) into public/stock/<slug>/<shot>.mp4
and copy the needed SFX from audio/sfx-kit into public/sfx/. Keys come only from env and are never printed.

    python3 tools/fetch_stock.py never-seen-the-sun [portrait|landscape]
"""
import json, os, re, shutil, sys, urllib.parse, urllib.request

UA = {"User-Agent": "fakta2-fetch/1.0"}


def get_json(url, headers=None):
    with urllib.request.urlopen(urllib.request.Request(url, headers={**UA, **(headers or {})}), timeout=60) as r:
        return json.load(r)


def download(url, path):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r, open(path, "wb") as f:
        shutil.copyfileobj(r, f)


def pixabay_url(i):
    d = get_json("https://pixabay.com/api/videos/?" + urllib.parse.urlencode({"key": os.environ["PIXABAY_API_KEY"], "id": i}))
    v = d["hits"][0]["videos"]
    # Portrait cover-crop needs the biggest source (a 16:9 frame is cropped to 9:16).
    for k in ("large", "medium", "small"):
        if v.get(k, {}).get("url") and v[k].get("width", 0) >= 1280:
            return v[k]["url"]
    return v["large"]["url"]


def coverr_url(i):
    d = get_json(f"https://api.coverr.co/videos/{i}?urls=true", {"x-api-key": os.environ["COVERR_API_KEY"]})
    if d.get("is_ai_generated") or d.get("ai"):
        sys.exit(f"Coverr {i} is labelled AI-generated: rejected")
    u = d.get("urls") or {}
    return [x for x in (u.get("mp4_download"), u.get("mp4"), u.get("mp4_preview")) if x]


def main():
    slug = sys.argv[1]
    variant = sys.argv[2] if len(sys.argv) > 2 else "portrait"
    if variant == "landscape":
        sel = json.load(open(f"videos/{slug}/selection-landscape.json"))
        out = f"public/stock/{slug}-landscape"
    else:
        sel = json.load(open(f"videos/{slug}/selection.json"))
        out = f"public/stock/{slug}"
    os.makedirs(out, exist_ok=True)
    for shot, s in sel.items():
        path = f"{out}/{shot}.mp4"
        if os.path.exists(path):
            continue
        try:
            urls = [pixabay_url(s["id"])] if s["source"] == "Pixabay" else coverr_url(s["id"])
        except Exception as e:  # e.g. Coverr's 50 requests/hour limit; a test render may not need this shot
            print(f"::warning::{shot}: {s['source']} lookup failed ({type(e).__name__}); shot will be missing")
            continue
        for n, url in enumerate(urls):
            try:
                download(url, path)
                break
            except Exception as e:  # some Coverr download links refuse; try the next size
                print(f"{shot}: link {n + 1} failed ({type(e).__name__}), trying next")
        else:
            sys.exit(f"{shot}: no download link worked")
        print(f"{shot}: {s['source']} #{s['id']} ok")
    shots = json.load(open(f"videos/{slug}/shots.json"))["shots"]
    os.makedirs("public/sfx", exist_ok=True)
    for sh in shots:
        for cue in sh.get("sfx", []):
            name = cue.split("@")[0]
            hits = [os.path.join(r, f) for r, _, fs in os.walk("audio/sfx-kit/sounds") for f in fs if f == name + ".wav"]
            if hits:
                shutil.copy(hits[0], f"public/sfx/{name}.wav")
            else:
                print(f"::warning::SFX {name} not found")


if __name__ == "__main__":
    main()
