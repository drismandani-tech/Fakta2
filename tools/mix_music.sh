#!/usr/bin/env bash
# Mix a background track under a rendered video (voice + SFX already in it), duck it under the voice,
# and normalise to about -14 LUFS for Shorts.
#   tools/mix_music.sh in.mp4 music.mp3 out.mp4 [music_start_s] [music_gain_db]
set -euo pipefail
IN="$1"; MUSIC="$2"; OUT="$3"; START="${4:-0}"; GAIN="${5:--16}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
ffmpeg -hide_banner -loglevel error -y -i "$IN" -ss "$START" -i "$MUSIC" -filter_complex "
  [0:a]asplit=2[voice][key];
  [1:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,volume=${GAIN}dB,afade=t=out:st=$(echo "$DUR - 0.3" | bc):d=0.3[m];
  [m][key]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[duck];
  [voice][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.0:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a pcm_s16le -ar 48000 "$OUT.tmp.mov"
# second pass: exact gain to -14 LUFS, then a peak limiter at about -1 dBTP
I=$(ffmpeg -hide_banner -i "$OUT.tmp.mov" -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print $2}')
G=$(echo "-14 - ($I)" | bc -l)
ffmpeg -hide_banner -loglevel error -y -i "$OUT.tmp.mov" -af "volume=${G}dB,alimiter=limit=0.89:level=false" \
  -c:v copy -c:a aac -b:a 192k -ar 48000 "$OUT"
rm -f "$OUT.tmp.mov"
echo "mixed -> $OUT (was ${I} LUFS, gain ${G} dB)"
