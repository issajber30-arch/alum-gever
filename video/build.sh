#!/bin/bash
# ./build.sh <tour|story> <framesdir> <out.mp4>   frames -> mp4, music loudnorm two-pass -14 LUFS / -1 dBTP
set -e; FF=/opt/homebrew/bin/ffmpeg; cd "$(dirname "$0")"
M=$1; D=$2; O=$3; BAR=1.967213114754098
if [ "$M" = tour ]; then SS=0; LEN=$(python3 -c "print(17*$BAR)"); VF="scale=1920:1080:flags=lanczos:in_range=pc:out_range=tv"
else SS=$(python3 -c "print(2*$BAR)"); LEN=$(python3 -c "print(9*$BAR)"); VF="scale=1080:1920:flags=lanczos:in_range=pc:out_range=tv"; fi
FADE=$([ "$M" = tour ] && echo 1.0 || echo 0.6)
AF="atrim=start=$SS:duration=$LEN,asetpts=PTS-STARTPTS,afade=t=out:st=$(python3 -c "print($LEN-$FADE)"):d=$FADE"
J=$($FF -hide_banner -i music.wav -af "$AF,loudnorm=I=-14:TP=-1:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
LN="loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
$FF -hide_banner -loglevel error -y -framerate 30 -pattern_type glob -i "$D/*.jpg" -i music.wav \
  -filter_complex "[0:v]$VF,format=yuv420p[v];[1:a]$AF,$LN,aresample=48000[a]" -map "[v]" -map "[a]" \
  -t $LEN -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -movflags +faststart "$O"
echo built "$O"
