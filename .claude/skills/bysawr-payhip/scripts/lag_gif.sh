#!/bin/bash
# Lager forhåndsvisnings-GIF-er fra preview-videoer.
# Bruk: lag_gif.sh <inn-mappe> <ut-mappe> [crop]
#   crop=1 beskjærer til midten (1440x810), brukt for enkeltknapper.
# Filnavnet blir videonavnet uten " (preview)". Krever ffmpeg.
set -euo pipefail
IN="$1"; OUT="$2"; CROP="${3:-0}"; mkdir -p "$OUT"
c=""; [ "$CROP" = "1" ] && c="crop=1440:810,"
shopt -s nullglob
for f in "$IN"/*.mp4 "$IN"/*.mov; do
  n=$(basename "$f"); n="${n%.*}"; n="${n% (preview)}"
  ffmpeg -v error -y -i "$f" -vf "${c}fps=15,scale=1000:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" -loop 0 "$OUT/$n.gif"
  echo "$(du -h "$OUT/$n.gif" | cut -f1)  $n.gif"
done
