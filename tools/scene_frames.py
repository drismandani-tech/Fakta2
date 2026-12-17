#!/usr/bin/env python3
"""Print scene start frames (same rule as timing.ts) so stills can be rendered per scene.
    python3 tools/scene_frames.py src/videos/<slug> [offset_frames]
"""
import json, re, sys
root = sys.argv[1]; off = int(sys.argv[2]) if len(sys.argv) > 2 else 0
words = json.load(open(f"{root}/captions.json"))["words"]
ts = open(f"{root}/timing.ts").read()
anchors = re.findall(r'\["(\w+)", "([^"]+)"\]', ts.split("const ANCHORS")[1].split("];")[0])
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
f = lambda ms: round(ms / 1000 * 30)
cur, out = 0, []
for sid, ph in anchors:
    seq = [norm(x) for x in ph.split()]
    i = next(i for i in range(cur, len(words)) if all(norm(words[i + j]["text"]) == s for j, s in enumerate(seq)))
    cur = i + 1
    out.append((sid, 0 if not out else f(words[i]["startMs"]) - 4))
total = f(words[-1]["endMs"] + 450)
for k, (sid, fr) in enumerate(out):
    nxt = out[k + 1][1] if k + 1 < len(out) else total
    print(sid, fr, nxt - fr, min(nxt - 1, fr + off))
print("total", total)
