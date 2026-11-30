#!/usr/bin/env bash
# Builds web-optimized copies of the client's photos/videos into public/media/
# (gitignored). Then run `npm run media:upload` to push them to Vercel Blob.
# Usage: scripts/prepare-media.sh "/path/to/take a pic photos"   (needs ffmpeg)
set -euo pipefail
SRC="${1:?usage: prepare-media.sh <client media folder>}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/media"
rm -rf "$OUT" && mkdir -p "$OUT"/{hero,robot,vogue,booths,mirror,360,sidekick,gallery}

img() { # src dest [max]
  ffmpeg -v error -y -i "$1" -vf "scale='min(${3:-1600},iw)':'min(${3:-1600},ih)':force_original_aspect_ratio=decrease" -q:v 3 "$OUT/$2"
}
vid() { # src dest-without-ext [audio|-] [poster-second]   (SKIP=<s> cuts the start, CAP=<s> the length)
  local audio=(-an); [ "${3:-}" = audio ] && audio=(-c:a aac -b:a 96k)
  ffmpeg -v error -y ${SKIP:+-ss "$SKIP"} -i "$1" ${CAP:+-t "$CAP"} -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -vf "scale='min(720,iw)':-2" "${audio[@]}" -movflags +faststart "$OUT/$2.mp4"
  ffmpeg -v error -y -ss "${4:-2}" -i "$1" -frames:v 1 -vf "scale='min(720,iw)':-2" -q:v 4 "$OUT/$2.jpg"
}

# Round badge on black -> transparent circle. New file name = cache-busted URL.
logo() { ffmpeg -v error -y -i "$SRC/logo-round.jpeg" -vf "crop='min(iw,ih)':'min(iw,ih)',scale=$1:$1,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-$1/2,Y-$1/2),$1/2-1),255,0)'" "$2"; }
logo 320 "$OUT/logo-v2.png"
logo 192 "$(dirname "$OUT")/../src/app/icon.png"

vid "$SRC/Robot-feature.mp4" hero/robot-feature audio

R="$SRC/robot intro"
vid "$R/Robot Feature-2.mp4" robot/comes-to-you
vid "$R/Robot intro 01.mp4" robot/guests
vid "$R/WhatsApp Video 2026-10-26 at 4.20.53 PM.mp4" robot/crowd
vid "$R/robot intro 2.mp4" robot/branded
img "$R/Robot intro.jpeg" robot/studio.jpg
img "$R/WhatsApp Image 2026-10-26 at 4.20.47 PM.jpeg" robot/standing.jpg

# Vogue-feature-2.mp4 is skipped: it carries another vendor's watermark.
# Tiny (<250px) images and the phone screenshot are skipped too.
V="$SRC/Vogue Gallery"
vid "$V/Vogue-Demo.mp4" vogue/demo - 9
vid "$V/Vogue-frame.mp4" vogue/frame
i=0
for f in "6.14.42 PM" "6.35.29 PM" "9.03.34 PM (1)" "9.03.34 PM (2)" "9.03.34 PM" \
         "9.03.35 PM (1)" "9.03.35 PM" "9.03.36 PM (1)" "9.03.36 PM (2)" "9.03.36 PM"; do
  i=$((i+1)); img "$V/WhatsApp Image 2026-10-26 at $f.jpeg" "vogue/cover-$(printf %02d $i).jpg"
done

vid "$SRC/mirror.mp4" booths/mirror

# Magic Mirror page (booths/mirror above now belongs to the Selfie Stand page).
M="$SRC/magic mirror"
vid "$M/WhatsApp Video 2026-11-27 at 8.17.16 PM (1).mp4" mirror/hero - 3
vid "$M/WhatsApp Video 2026-11-27 at 8.17.15 PM.mp4" mirror/wedding - 3
vid "$M/WhatsApp Video 2026-11-27 at 8.17.16 PM (2).mp4" mirror/prints - 1
vid "$M/WhatsApp Video 2026-11-27 at 8.17.16 PM.mp4" mirror/party
img "$M/WhatsApp Image 2026-11-27 at 8.20.17 PM (1).jpeg" mirror/photo-01.jpg
img "$M/WhatsApp Image 2026-11-27 at 8.20.17 PM.jpeg" mirror/photo-02.jpg

# 360 page. The two 90s clips are trimmed to 30s.
CAP=30
T="$SRC/360/WhatsApp Video 2026-11-28 at"
vid "$T 3.37.20 AM.mp4" 360/hero - 3
vid "$T 3.37.28 AM (1).mp4" 360/clip-01 - 3
vid "$T 3.38.55 AM.mp4" 360/clip-02 - 4
SKIP=5 vid "$T 3.38.54 AM.mp4" 360/clip-03 - 8   # skips the title card
vid "$T 3.37.46 AM.mp4" 360/clip-04 - 3
vid "$T 3.38.57 AM.mp4" 360/clip-05 - 3
vid "$T 3.37.19 AM.mp4" 360/clip-06 - 4
vid "$T 3.38.56 AM.mp4" 360/clip-07 - 3
vid "$T 3.38.05 AM.mp4" 360/clip-08 - 50
vid "$T 3.37.28 AM.mp4" 360/wide - 6
T="$SRC/360/WhatsApp Image 2026-11-28 at"
img "$T 3.37.19 AM.jpeg" 360/photo-01.jpg
img "$T 3.37.20 AM.jpeg" 360/photo-02.jpg
img "$T 3.38.58 AM.jpeg" 360/photo-03.jpg
img "$T 3.38.58 AM (1).jpeg" 360/photo-04.jpg
unset CAP

# Sidekick (drone) page: a curated 15 of the client's 62 photos (the rest are near-duplicates).
D="$SRC/drones"; A="$D/WhatsApp Unknown 2026-11-30 at 6.09.44 AM/WhatsApp Image 2026-11-28 at"
B="$D/WhatsApp Unknown 2026-11-30 at 6.09.51 AM"; C="$D/WhatsApp Unknown 2026-11-30 at 6.10.21 AM/WhatsApp Image 2026-11-29 at"
img "$D/WhatsApp Image 2026-11-29 at 10.40.52 PM.jpeg" sidekick/hero.jpg
i=0
for f in "$A 3.43.37 AM (1).jpeg" "$A 3.43.35 AM.jpeg" "$A 3.43.36 AM (2).jpeg" "$A 3.43.37 AM (3).jpeg" "$A 3.43.37 AM (4).jpeg" \
         "$A 3.43.36 AM (3).jpeg" "$A 3.43.39 AM.jpeg" "$B/WhatsApp Image 2026-11-28 at 3.46.38 AM (1).jpeg" \
         "$B/WhatsApp Image 2026-11-28 at 3.46.38 AM.jpeg" "$B/WhatsApp Image 2026-11-28 at 3.46.36 AM (2).jpeg" \
         "$C 10.27.34 AM.jpeg" "$C 10.27.35 AM (2).jpeg" "$C 10.27.38 AM (1).jpeg" "$C 10.27.33 AM (3).jpeg" \
         "$D/WhatsApp Unknown 2026-11-30 at 6.10.24 AM/WhatsApp Image 2026-11-29 at 5.40.51 PM.jpeg"; do
  i=$((i+1)); img "$f" "sidekick/photo-$(printf %02d $i).jpg"
done
vid "$B/WhatsApp Video 2026-11-28 at 3.46.35 AM.mp4" sidekick/deck - 1

# Event gallery: both folders, exact duplicates removed.
i=0; seen=" "
while IFS= read -r -d '' f; do
  h=$(md5 -q "$f" 2>/dev/null || md5sum "$f" | cut -d' ' -f1)
  [[ "$seen" == *" $h "* ]] && continue; seen+="$h "
  i=$((i+1)); img "$f" "gallery/event-$(printf %02d $i).jpg"
done < <(find "$SRC/Gallery1" "$SRC/gallery 2" -maxdepth 1 -name '*.jp*g' -print0 | sort -z)

du -sh "$OUT"
