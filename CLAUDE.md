# CLAUDE.md — Fakta2 (Hidden Mechanics)

English-language YouTube channel for a **US audience** (repo: Fakta2, formerly Hidden-Mechanics-; English repo rules).
Animated explainer Shorts built with Remotion (`src/index.tsx` 2D, `src/index3d.tsx` 3D).

## At the start of every session

Selalu baca dan ikuti OUTLIERGRID_STYLE.md untuk setiap video.

1. Copy the voice profile so the YouTube skills can read it:
   ```bash
   mkdir -p ~/.claude/youtube && cp .claude/youtube/voice.md ~/.claude/youtube/voice.md
   ```
2. Read `.claude/youtube/voice.md` before writing any script, title, description or on-screen text.

## Skills

- **Remotion**: `.claude/skills/remotion-*` (installed with `npx skills add remotion-dev/skills`).
  Use `/remotion-best-practices` every time a composition is created or changed.
- **YouTube** (from Jakeschincariol/youtube-agent-skill, MIT, license in each folder):
  `yt-script`, `yt-package`, `yt-viral`, `yt-retention`, `yt-plan`.
  `yt-edit` and `yt-shorts` are intentionally NOT installed — do not add them.
  (`yt-retention`'s optional transcript mode imports from `yt-edit` and will not work; use it without a transcript.)
- **Earshot** (sound effects): `.claude/skills/earshot`, `.claude/skills/real-sound`
  (installed with `npx skills add Leonxlnx/earshot`). The workflow installs the tool with
  `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"`.

## Secrets

- Use only `${{ secrets.PIXABAY_API_KEY }}` and `${{ secrets.COVERR_API_KEY }}`, passed via `env` in workflows.
- NEVER write or print a key in code, logs, commits or chat. No `.env` files in the repo (ignored in `.gitignore`).
- If a secret is missing, report it. Do not work around it.
- This repo is public: check every commit for keys, tokens and `.env` files before pushing.

## General rules

### Footage (in this order)
1. Pixabay
2. Coverr — max 50 requests/hour, cache responses, ONLY real footage, reject anything labelled AI.
3. NASA Images — no NASA logo/insignia in frame.
4. Wikimedia Commons — only CC0 / Public Domain / CC-BY.
5. Internet Archive — only CC0 / Public Domain / CC-BY.

### Sound (in this order)
1. Pixabay
2. `audio/sfx-kit/` (wyzowl/sfx-kit, CC0)
3. Earshot
4. Openverse — commercial-use licenses only.
- Background music: Deri's YouTube Audio Library set (see `audio/MUSIC.md`; files live in the project's
  shared files, never in this public repo).

### Assets
- Allowed: Kenney, Quaternius, KayKit, Poly Haven, ambientCG, Open Peeps, Poly Pizza (CC0 / CC-BY only).
- FORBIDDEN: NC licenses, CC-BY-SA, Humaaans, copyrighted material, characters owned by others.
- Every CC-BY asset goes in `CREDITS.md` AND the video description.
- Stock files are NOT committed (`.gitignore`). Commit only the manifest (`assets/manifest.json`:
  source, ID, license, URL).

### Layout — Shorts safe zone
- Text: x between 8% and 82% of width, y ≤ 76% of height.
- Characters/subjects: above the 65% line.

### Render & release
- Render through GitHub Actions (`.github/workflows/render.yml`) with `--gl=swangle`.
- A full render goes to a GitHub Release containing the video + `UPLOAD.txt`
  (title, description, tags, credits, and an "Altered or synthetic content" note when needed).

### Originality
- No mass-produced template content: every video needs its own script, visuals and story angle.

### `karakter/` folder
- If it exists it is a DRAFT: do not use it in videos, do not change it, do not delete it, unless Deri asks.

## Language (English repo)

- All on-screen text, narration, titles, descriptions and tags: **US English**.
- Topics and examples must be relevant to a US audience (dollars, US brands/places, imperial units first
  with metric in brackets).
