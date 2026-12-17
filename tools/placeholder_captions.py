#!/usr/bin/env python3
"""DEV ONLY: estimated word times from a script.txt so scenes can be built before the voiceover exists.
Output is marked source=placeholder; the real file comes from tools/words_to_captions.py (whisper on the VO).
    python3 tools/placeholder_captions.py src/videos/<slug>/script.txt src/videos/<slug>/captions.json
"""
import json, re, sys

src, out = sys.argv[1], sys.argv[2]
text = " ".join(l for l in open(src).read().splitlines() if l.strip() and not l.startswith("#"))
pauses = {"beat": 0.35, "pause": 0.5}
t, words = 0.3, []
for tok in re.findall(r"\[[^\]]+\]|[^\s\[]+", text):
    if tok.startswith("["):
        t += pauses.get(tok.strip("[]"), 0)
        continue
    d = 0.09 + 0.052 * len(re.sub(r"[^\w]", "", tok))
    words.append({"text": tok, "startMs": round(t * 1000), "endMs": round((t + d) * 1000)})
    t += d + 0.02
    if tok.endswith("..."):
        t += 0.45
    elif tok[-1] in ".?!":
        t += 0.3
    elif tok[-1] == ",":
        t += 0.15
json.dump({"source": "placeholder", "audio": None, "durationMs": round(t * 1000), "words": words}, open(out, "w"), indent=1)
print(f"{len(words)} words, {t:.1f} s (placeholder)")
