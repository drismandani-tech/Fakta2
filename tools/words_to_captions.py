#!/usr/bin/env python3
"""Turn the word-timing workflow output ([[start_s, end_s, word], ...], faster-whisper) into captions.json.
    python3 tools/words_to_captions.py words.json src/videos/<slug>/captions.json [audio_path]
"""
import json, sys

words = json.load(open(sys.argv[1]))
out = {
    "source": "whisper",
    "audio": sys.argv[3] if len(sys.argv) > 3 else None,
    "durationMs": round(words[-1][1] * 1000),
    "words": [{"text": w, "startMs": round(s * 1000), "endMs": round(e * 1000)} for s, e, w in words],
}
json.dump(out, open(sys.argv[2], "w"), indent=1)
print(f"{len(words)} words, last ends at {words[-1][1]:.2f} s")
