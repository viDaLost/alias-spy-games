#!/bin/bash
set -eo pipefail
test -s /tmp/jstate-16.json || node qa/film.cjs --states
(for i in 1 2 3; do REEL=$i node qa/film.cjs --ride || exit 1; done) | ffmpeg -y -v error -f rawvideo -video_size 768x354 -framerate 60 -pixel_format rgba -i - -vf scale=1536:708:flags=neighbor -c:v libx264 -preset veryfast -crf 18 -threads 3 -pix_fmt yuv420p /tmp/gaitfilm.mp4
ffmpeg -v error -y -i /tmp/gaitfilm.mp4 -stream_loop -1 -i assets/towers.mp3 -f f32le -ar 24000 -ac 2 -i /tmp/gait.pcm -filter_complex "[1:a]volume=0.20[m];[2:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.91,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 144k -movflags +faststart -shortest /tmp/Courts-Motion.mp4
