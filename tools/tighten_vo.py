#!/usr/bin/env python3
"""Shorten pauses in a voiceover and optionally drop whole lines, using the word timestamps in captions.json.
Cuts only inside silences (between words), with 8 ms fades, and writes shifted word times so captions and
scene timing stay exact (no new transcription needed).

    python3 tools/tighten_vo.py <video_dir> [--drop "first words|last word"] [--gap 0.2] [--dry]

Reads <video_dir>/voiceover.mp3 + captions.original.json, writes voiceover.edit.mp3 + captions.json.
Per-gap overrides: KEEP below (dramatic beats keep a longer pause).
"""
import argparse, json, os, re, subprocess

KEEP = {"sun.|not": 0.45, "circling…|nothing.": 0.35, "honest.|have": 0.3, "past?|because": 0.35, "nothing.|because": 0.3}
norm = lambda s: re.sub(r"[^a-z0-9'…?.]", "", s.lower())

ap = argparse.ArgumentParser()
ap.add_argument("dir")
ap.add_argument("--drop", action="append", default=[], help='"first words|last word" of a line to remove')
ap.add_argument("--gap", type=float, default=0.2)
ap.add_argument("--dry", action="store_true")
a = ap.parse_args()
src_caps = os.path.join(a.dir, "captions.original.json")
if not os.path.exists(src_caps):
    os.rename(os.path.join(a.dir, "captions.json"), src_caps)
d = json.load(open(src_caps))
W = d["words"]
T = lambda ms: ms / 1000

def find(phrase, start=0):
    seq = [re.sub(r"[^a-z0-9']", "", x.lower()) for x in phrase.split()]
    for i in range(start, len(W)):
        if all(re.sub(r"[^a-z0-9']", "", W[i + j]["text"].lower()) == s for j, s in enumerate(seq)):
            return i
    raise SystemExit(f"not found: {phrase}")

dropped = set()
for spec in a.drop:
    first, last = spec.split("|")
    i = find(first)
    j = find(last, i)
    dropped |= set(range(i, j + len(last.split())))

kept = [i for i in range(len(W)) if i not in dropped]
cuts = []  # (start_s, end_s) removed from the audio
for k in range(len(kept) - 1):
    i, n = kept[k], kept[k + 1]
    e, s = T(W[i]["endMs"]), T(W[n]["startMs"])
    key = f"{norm(W[i]['text'])}|{norm(W[n]['text'])}"
    target = next((v for kk, v in KEEP.items() if kk == key), a.gap)
    if s - e > target + 0.02:
        cuts.append((e + target / 2, s - target / 2))
end_audio = T(W[kept[-1]]["endMs"]) + 0.4
shift = lambda t: t - sum(min(c1, t) - c0 for c0, c1 in cuts if c0 < t)
new_words = [dict(W[i], startMs=round(shift(T(W[i]["startMs"])) * 1000), endMs=round(shift(T(W[i]["endMs"])) * 1000)) for i in kept]
new_len = shift(end_audio)
print(f"cuts: {len(cuts)}, removed {sum(c1 - c0 for c0, c1 in cuts):.2f} s, dropped {len(dropped)} words -> speech ends {new_words[-1]['endMs'] / 1000:.2f} s, audio {new_len:.2f} s")
if a.dry:
    os.rename(src_caps, os.path.join(a.dir, "captions.json")) if not os.path.exists(os.path.join(a.dir, "captions.json")) else None
    raise SystemExit
keep_segs, t = [], 0.0
for c0, c1 in cuts:
    keep_segs.append((t, c0)); t = c1
keep_segs.append((t, end_audio))
parts = "".join(
    f"[0:a]atrim={s0:.3f}:{s1:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0, s1 - s0 - 0.008):.3f}:d=0.008[s{i}];"
    for i, (s0, s1) in enumerate(keep_segs))
fc = parts + "".join(f"[s{i}]" for i in range(len(keep_segs))) + f"concat=n={len(keep_segs)}:v=0:a=1[out]"
out = os.path.join(a.dir, "voiceover.edit.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(a.dir, "voiceover.mp3"), "-filter_complex", fc, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", out], check=True)
d2 = dict(d, words=new_words, durationMs=round(new_len * 1000), audio=out,
          edit=f"pauses tightened to {a.gap}s (dramatic beats longer); dropped lines: {a.drop or 'none'}; times shifted from whisper timestamps")
json.dump(d2, open(os.path.join(a.dir, "captions.json"), "w"), indent=1)
print("wrote", out)
