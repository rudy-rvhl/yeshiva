#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────
#  Builds /public/assets/background-video.mp4 (+ mobile version + poster)
#  from the YouTube source, keeping only the requested segments:
#     0:05–0:11,  0:15–0:22,  0:40–0:43   (16 s total, looped by the site)
#
#  Requirements:  yt-dlp  and  ffmpeg   (brew install yt-dlp ffmpeg)
#  Usage:         npm run media:background
#                 or: bash scripts/build-background-video.sh [URL]
#  Make sure you have the rights to use the footage on your website.
# ─────────────────────────────────────────────────────────────────────
set -euo pipefail

URL="${1:-https://www.youtube.com/watch?v=9Im3Zkkf6Zk}"
SEGMENTS=("5-11" "15-22" "40-43")   # start-end in seconds
# Optional reframing per segment (ffmpeg crop, applied after the black bars are removed).
# Segment 2 has the burned-in caption "Depuis 14 ans, la yeshiva éclaire des vies" in its
# lower third (from ~65% of the height down): keep only the top 61%, centred on the people.
REFRAME=("" "crop=w=ih*0.61*16/9:h=ih*0.61:x=(iw-ow)*0.48:y=0" "")
FADE=0.6                           # cross-fade between segments (seconds)

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC_DIR="$ROOT/media-src"
OUT="$ROOT/public/assets"
mkdir -p "$SRC_DIR" "$OUT"

command -v yt-dlp >/dev/null || { echo "yt-dlp is not installed"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg is not installed"; exit 1; }

SRC="$SRC_DIR/source.mp4"
if [ ! -f "$SRC" ]; then
  echo "→ Downloading source video…"
  yt-dlp -f "bv*[height<=1080][ext=mp4]/bv*[height<=1080]/b" --no-audio -o "$SRC_DIR/source.%(ext)s" "$URL"
  # normalise the extension if yt-dlp picked webm/mkv
  f=$(ls "$SRC_DIR"/source.* | head -1); [ "$f" != "$SRC" ] && ffmpeg -y -loglevel error -i "$f" -c:v libx264 -crf 16 -preset fast -an "$SRC"
fi

echo "→ Detecting black bars…"
# letterboxed sources (cinema bars) are cropped so the background fills the screen
CROP=$(ffmpeg -ss 2 -t 40 -i "$SRC" -vf cropdetect=24:2:0 -f null - 2>&1 | grep -o "crop=[0-9:]*" | sort | uniq -c | sort -rn | head -1 | awk '{print $2}')
CROP=${CROP:-crop=iw:ih:0:0}
echo "   $CROP"

echo "→ Cutting segments…"
inputs=(); i=0
for seg in "${SEGMENTS[@]}"; do
  s=${seg%-*}; e=${seg#*-}
  rf=${REFRAME[$i]:-}; rf=${rf:+$rf,}
  ffmpeg -y -loglevel error -ss "$s" -to "$e" -i "$SRC" -an \
    -vf "$CROP,${rf}scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,fps=30,format=yuv420p" \
    -c:v libx264 -crf 14 -preset fast "$SRC_DIR/seg$i.mp4"
  inputs+=("$SRC_DIR/seg$i.mp4"); i=$((i+1))
done

echo "→ Joining with cross-fades…"
# durations
d0=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "${inputs[0]}")
d1=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "${inputs[1]}")
o1=$(echo "$d0 - $FADE" | bc -l)
o2=$(echo "$d0 + $d1 - 2*$FADE" | bc -l)
ffmpeg -y -loglevel error -i "${inputs[0]}" -i "${inputs[1]}" -i "${inputs[2]}" -filter_complex \
  "[0][1]xfade=transition=fade:duration=$FADE:offset=$o1[a];[a][2]xfade=transition=fade:duration=$FADE:offset=$o2,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 14 -preset fast "$SRC_DIR/joined.mp4"

echo "→ Encoding web versions…"
ffmpeg -y -loglevel error -i "$SRC_DIR/joined.mp4" -an -c:v libx264 -profile:v high -crf 26 -preset slow \
  -movflags +faststart "$OUT/background-video.mp4"
ffmpeg -y -loglevel error -i "$SRC_DIR/joined.mp4" -an -vf "scale=-2:720" -c:v libx264 -profile:v main -crf 28 -preset slow \
  -movflags +faststart "$OUT/background-video-mobile.mp4"
ffmpeg -y -loglevel error -i "$SRC_DIR/joined.mp4" -frames:v 1 -q:v 4 "$OUT/background-poster.jpg"

ls -lh "$OUT"/background-*
echo "✓ Done. Reload the site to see the new background."
