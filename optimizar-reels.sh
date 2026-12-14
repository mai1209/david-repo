#!/bin/bash
# Comprime los reels para la web: 720x1280, H.264, arranque inmediato (faststart) y una portada JPG.
# Uso: ./optimizar-reels.sh carpeta-con-los-originales
#   Los originales se tienen que llamar reel-1.mp4 … reel-8.mp4 (o .mov).
#   El resultado queda en videos/reel-N.mp4 y videos/reel-N.jpg
set -e
IN="${1:-originales}"
OUT="$(dirname "$0")/videos"
mkdir -p "$OUT"
for n in 1 2 3 4 5 6 7 8 9 10 11 12; do
  src=$(ls "$IN"/reel-$n.* 2>/dev/null | head -1 || true)
  [ -z "$src" ] && { echo "Falta reel-$n, lo salteo"; continue; }
  echo "→ reel-$n ($src)"
  ffmpeg -loglevel error -y -i "$src" \
    -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30" \
    -c:v libx264 -preset slow -crf 27 -profile:v high -pix_fmt yuv420p \
    -c:a aac -b:a 96k -ac 2 -movflags +faststart "$OUT/reel-$n.mp4"
  ffmpeg -loglevel error -y -ss 0.5 -i "$OUT/reel-$n.mp4" -frames:v 1 -vf "scale=540:960" -q:v 5 "$OUT/reel-$n.jpg"
  ls -lh "$OUT/reel-$n.mp4" | awk '{print "   " $5}'
done
