#!/bin/bash
# ./sheet.sh <mp4> <out.png> <wide|tall>   8 evenly spaced frames (first..last), 4x2 contact sheet
F=/opt/homebrew/bin/ffmpeg; N=$(/opt/homebrew/bin/ffprobe -v error -select_streams v -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$1" | tr -d ,)
E=$(python3 -c "print('+'.join(r'eq(n\,%d)'%round(i*($N-1)/7) for i in range(8)))")
W=$([ "$3" = tall ] && echo 360 || echo 640)
$F -hide_banner -loglevel error -y -i "$1" -vf "select='$E',scale=$W:-1,tile=4x2" -frames:v 1 -fps_mode passthrough "$2"
