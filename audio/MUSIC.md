# Background music library

40 tracks from the **YouTube Audio Library**, supplied by Deri on 2026-12-15.

- The audio files are **not in this repo** (the repo is public and Audio Library tracks may only be used
  inside videos, not redistributed). They are kept in the project's shared files: `music-library/<slug>.mp3`.
- `music-library.json` lists every track: duration, estimated tempo, brightness (spectral centroid),
  dynamics, loudness and rough tags. Tags come from signal analysis, not from listening.
  `good_under_voice: true` = dark/steady enough to sit under narration.
- Before publishing, check each used track's license line in YouTube Studio > Audio Library. If it says
  attribution is required, put the credit in the description and `CREDITS.md`.
- Music is mixed after the Remotion render with `tools/mix_music.sh` (ducked under the voice, final
  loudness about -14 LUFS), because the render runs on GitHub Actions where the files are not available.
