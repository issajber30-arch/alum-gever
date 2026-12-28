#!/bin/bash
# ./deliver.sh  : 4K masters from HyperFrames renders (out/*.mp4) + 1080p versions, music = normalised assets/music.wav
cd "$(dirname "$0")/out"; D=/Users/3isa./Desktop; F=/opt/homebrew/bin/ffmpeg; W=../iphone-demo/assets/music.wav
for p in "vertical4k 2160x3840 1080x1920" "wide4k 3840x2160 1920x1080"; do set -- $p
 $F -hide_banner -loglevel error -y -i $1.mp4 -i $W -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart -t 33.4426 "$D/JR-iphone-demo-$2-4K-master.mp4" &
 $F -hide_banner -loglevel error -y -i $1.mp4 -i $W -map 0:v -map 1:a -vf "scale=${3%x*}:${3#*x}:flags=lanczos" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -r 30 -c:a aac -b:a 320k -movflags +faststart -t 33.4426 "$D/JR-iphone-demo-$3.mp4" &
done; wait
