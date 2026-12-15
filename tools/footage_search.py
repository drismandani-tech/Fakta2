#!/usr/bin/env python3
"""Search stock footage for each shot in videos/<slug>/shots.json and build a labelled contact sheet.

Source order follows CLAUDE.md: Pixabay -> Coverr -> NASA Images.
Keys come only from env (PIXABAY_API_KEY, COVERR_API_KEY) and are never printed.
Coverr responses are cached in .cache/coverr/ (max 50 requests/hour; AI-labelled clips are rejected).

    python3 tools/footage_search.py videos/never-seen-the-sun/shots.json out/footage
"""
import hashlib, io, json, os, sys, textwrap, time, urllib.parse, urllib.request

from PIL import Image, ImageDraw, ImageFont

UA = {"User-Agent": "fakta2-footage-search/1.0"}
AI_WORDS = {"ai", "ai generated", "ai-generated", "generated", "midjourney", "stable diffusion", "sora", "runway"}


def get_json(url, headers=None):
    req = urllib.request.Request(url, headers={**UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def get_bytes(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def looks_ai(tags, extra=None):
    words = {t.strip().lower() for t in (tags or [])}
    return bool(words & AI_WORDS) or bool(extra)


PORTRAIT = os.environ.get("PORTRAIT", "1") == "1"  # only native vertical clips (height > width)


def pixabay(q, n):
    key = os.environ.get("PIXABAY_API_KEY")
    if not key:
        print("::warning::PIXABAY_API_KEY missing")
        return []
    url = "https://pixabay.com/api/videos/?" + urllib.parse.urlencode(
        {"key": key, "q": q, "per_page": 200, "safesearch": "true"})
    out = []
    for h in get_json(url).get("hits", []):
        tags = [t for t in h.get("tags", "").split(",")]
        if looks_ai(tags):
            continue
        v = h.get("videos", {})
        best = v.get("large") or v.get("medium") or {}
        if PORTRAIT:
            if not (best.get("height", 0) > best.get("width", 0) and best.get("height", 0) >= 1280):
                continue
        elif best.get("width", 0) < 1280:
            continue
        thumb = (v.get("medium") or {}).get("thumbnail") or (v.get("small") or {}).get("thumbnail") \
            or f"https://i.vimeocdn.com/video/{h.get('picture_id')}_640x360.jpg"
        out.append({"source": "Pixabay", "id": str(h["id"]), "license": "Pixabay Content License",
                    "page": h.get("pageURL"), "author": h.get("user"), "duration": h.get("duration"),
                    "size": f"{best.get('width')}x{best.get('height')}", "download": best.get("url"),
                    "thumb": thumb, "title": h.get("tags")})
        if len(out) >= n:
            break
    return out


COVERR_CALLS = 0


def coverr(q, n):
    global COVERR_CALLS
    key = os.environ.get("COVERR_API_KEY")
    if not key:
        print("::warning::COVERR_API_KEY missing")
        return []
    os.makedirs(".cache/coverr", exist_ok=True)
    cache = f".cache/coverr/{hashlib.sha1(q.encode()).hexdigest()}.json"
    if os.path.exists(cache) and time.time() - os.path.getmtime(cache) < 7 * 86400:
        data = json.load(open(cache))
    else:
        if COVERR_CALLS >= 45:
            print("Coverr: request budget for this run reached, skipping")
            return []
        COVERR_CALLS += 1
        url = "https://api.coverr.co/videos?" + urllib.parse.urlencode({"query": q, "page_size": 100, "urls": "true"})
        data = get_json(url, {"x-api-key": key})
        json.dump(data, open(cache, "w"))
    out = []
    for h in data.get("hits", []):
        if looks_ai(h.get("tags"), h.get("is_ai_generated") or h.get("ai")):
            continue
        if PORTRAIT and not (h.get("is_vertical") or (h.get("max_height") or 0) > (h.get("max_width") or 0)):
            continue
        urls = h.get("urls") or {}
        out.append({"source": "Coverr", "id": str(h.get("id")), "license": "Coverr License (free, commercial use)",
                    "page": f"https://coverr.co/videos/{h.get('slug', h.get('id'))}", "author": None,
                    "duration": h.get("duration"), "size": f"{h.get('max_width')}x{h.get('max_height')}",
                    "download": urls.get("mp4_download") or urls.get("mp4"), "thumb": h.get("thumbnail"),
                    "title": h.get("title")})
        if len(out) >= n:
            break
    return out


def nasa(q, n):
    if PORTRAIT:
        return []  # NASA's search API gives no frame size; its videos are landscape
    url = "https://images-api.nasa.gov/search?" + urllib.parse.urlencode({"q": q, "media_type": "video"})
    out = []
    for it in get_json(url).get("collection", {}).get("items", []):
        d = (it.get("data") or [{}])[0]
        links = it.get("links") or []
        if not links:
            continue
        out.append({"source": "NASA", "id": d.get("nasa_id"),
                    "license": "NASA media, generally not copyrighted (check: no NASA logo/insignia in frame)",
                    "page": f"https://images.nasa.gov/details/{d.get('nasa_id')}", "author": d.get("center"),
                    "duration": None, "size": None, "download": f"https://images-api.nasa.gov/asset/{d.get('nasa_id')}",
                    "thumb": links[0].get("href"), "title": d.get("title")})
        if len(out) >= n:
            break
    return out


USED = set()  # one clip is offered for one shot only


def search_shot(shot):
    """2 Pixabay options first, then 1 from Coverr (or NASA for space shots); fill gaps down the order."""
    picks, seen = [], USED

    def add(items, limit):
        for it in items:
            k = (it["source"], it["id"])
            if k in seen or not it.get("thumb"):
                continue
            seen.add(k)
            picks.append(it)
            if len(picks) >= limit:
                return

    qs = shot.get("queries") or []
    order = [pixabay, nasa, coverr] if shot.get("space") else [pixabay, coverr, nasa]
    for i, fn in enumerate(order):
        target = 2 if i == 0 else 3
        for q in qs:
            if len(picks) >= target:
                break
            try:
                add(fn(q, 4), target)
            except Exception as e:  # keep going; one source failing should not stop the sheet
                print(f"{fn.__name__} '{q}' failed: {type(e).__name__}")
    return picks[:3]


def font(size):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def sheet(rows, path):
    W, TH, LAB, HEAD = (200, 356, 64, 300) if PORTRAIT else (360, 203, 64, 300)
    img = Image.new("RGB", (HEAD + 3 * (W + 12) + 12, len(rows) * (TH + LAB + 16) + 16), "#111")
    d = ImageDraw.Draw(img)
    f_big, f_small = font(22), font(14)
    y = 16
    for shot, picks in rows:
        d.text((16, y), f"{shot['id']}  {shot['start']:.1f}-{shot['end']:.1f}s", fill="#ffd400", font=f_big)
        d.multiline_text((16, y + 34), "\n".join(textwrap.wrap(shot["text"], 26)), fill="white", font=f_small)
        d.multiline_text((16, y + 80), "\n".join(textwrap.wrap(shot["visual"], 34)), fill="#aaa", font=f_small)
        for i, p in enumerate(picks):
            x = HEAD + 12 + i * (W + 12)
            try:
                im = Image.open(io.BytesIO(get_bytes(p["thumb"]))).convert("RGB")
                im = im.resize((W, TH)) if PORTRAIT else im
                im.thumbnail((W, TH))
                img.paste(im, (x, y))
            except Exception:
                d.rectangle([x, y, x + W, y + TH], outline="#555")
            lab = f"{'ABC'[i]} · {p['source']} #{p['id']}"
            d.text((x, y + TH + 4), lab, fill="#ffd400", font=f_small)
            d.text((x, y + TH + 24), p["license"][:48], fill="#9f9", font=f_small)
            d.text((x, y + TH + 42), f"{p.get('size') or ''} {str(p.get('duration') or '')+'s' if p.get('duration') else ''}", fill="#aaa", font=f_small)
        if not picks:
            d.text((HEAD + 12, y + 80), "Remotion animation only (no footage needed)" if not shot.get("queries") else "No result: needs new search terms",
                   fill="#f88", font=f_big)
        y += TH + LAB + 16
    img.save(path)


def main():
    shots_path, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    shots = json.load(open(shots_path))["shots"]
    rows, result = [], {}
    for s in shots:
        picks = search_shot(s) if s.get("queries") else []
        for i, p in enumerate(picks):
            p["option"] = "ABC"[i]
        rows.append((s, picks))
        result[s["id"]] = picks
        print(f"{s['id']}: {len(picks)} options")
    json.dump(result, open(os.path.join(out_dir, "candidates.json"), "w"), indent=2)
    sheet(rows[: (len(rows) + 1) // 2], os.path.join(out_dir, "contact-sheet-1.png"))
    sheet(rows[(len(rows) + 1) // 2:], os.path.join(out_dir, "contact-sheet-2.png"))


if __name__ == "__main__":
    main()
