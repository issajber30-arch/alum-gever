#!/bin/bash
# ./sheet2.sh : 8-frame contact sheets of the two 1080p deliverables on the Desktop
cd /Users/3isa./Desktop; F=/opt/homebrew/bin/ffmpeg
for v in 1080x1920 1920x1080; do
  if [ $v = 1080x1920 ]; then W=270; H=480; LAY='0_0|270_0|540_0|810_0|1080_0|1350_0|1620_0|1890_0'; else W=480; H=270; LAY='0_0|480_0|960_0|1440_0|0_270|480_270|960_270|1440_270'; fi
  args=""; fc=""; st=""; i=0
  for t in 1.0 3.2 6.5 11.6 13.6 17.5 23 31.5; do args="$args -ss $t -i JR-iphone-demo-$v.mp4"; fc="$fc[$i:v]scale=$W:$H[s$i];"; st="$st[s$i]"; i=$((i+1)); done
  $F -hide_banner -loglevel error -y $args -filter_complex "${fc}${st}xstack=inputs=8:layout=$LAY" -frames:v 1 JR-iphone-demo-$v-contact-sheet.png
  $F -hide_banner -nostats -i JR-iphone-demo-$v.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|Peak"
done
