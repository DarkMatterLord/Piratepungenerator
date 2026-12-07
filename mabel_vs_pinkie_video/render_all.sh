#!/bin/bash
# render_all.sh <outdir> [crf] [preset]  — render the whole video in 8 segments (4 at a time), then join and add the song
set -e
cd "$(dirname "$0")"
OUT=$1; CRF=${2:-17}; PRESET=${3:-veryfast}
mkdir -p "$OUT"
END=437.8
N=8
for i in $(seq 0 $((N-1))); do
  T0=$(python3 -c "print(round($END*$i/$N*30)/30)"); T1=$(python3 -c "print(round($END*($i+1)/$N*30)/30)")
  echo "$T0 $T1 $OUT/seg_$i.mp4"
done > "$OUT/segs.txt"
cat "$OUT/segs.txt" | xargs -P 4 -L 1 sh -c 'python3 render.py range $0 $1 $2 '"$CRF $PRESET"' > $2.log 2>&1'
for i in $(seq 0 $((N-1))); do echo "file 'seg_$i.mp4'"; done > "$OUT/list.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$OUT/list.txt" -i ../audio/song.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$OUT/video.mp4"
echo ALLDONE
