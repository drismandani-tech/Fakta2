#!/usr/bin/env python3
"""Copy every SFX a video uses (<Sfx name="..."> in its scenes) from the CC0 sfx-kit into public/sfx/.
    python3 tools/copy_sfx.py src/videos/never-seen-the-sun
"""
import os, re, shutil, sys

root = sys.argv[1]
names = set()
for d, _, fs in os.walk(root):
    for f in fs:
        if f.endswith(".tsx"):
            names |= set(re.findall(r'<Sfx name="([\w-]+)"', open(os.path.join(d, f)).read()))
os.makedirs("public/sfx", exist_ok=True)
kit = {f[:-4]: os.path.join(d, f) for d, _, fs in os.walk("audio/sfx-kit/sounds") for f in fs if f.endswith(".wav")}
missing = sorted(n for n in names if n not in kit)
for n in sorted(names - set(missing)):
    shutil.copy(kit[n], f"public/sfx/{n}.wav")
print(f"copied {len(names) - len(missing)} sfx; missing: {missing or 'none'}")
vo = os.path.join(root, "voiceover.edit.mp3")
if not os.path.exists(vo):
    vo = os.path.join(root, "voiceover.mp3")
if os.path.exists(vo):
    os.makedirs("public/vo", exist_ok=True)
    shutil.copy(vo, f"public/vo/{os.path.basename(root.rstrip('/'))}-v2.mp3")
    print("voiceover copied to public/vo/")
sys.exit(1 if missing else 0)
