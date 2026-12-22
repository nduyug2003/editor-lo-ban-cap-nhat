V='-f lavfi -i testsrc2=s=360x640:r=30:d=8'; X='-c:v libx264 -preset ultrafast -pix_fmt yuv420p'
S='sin(440*2*PI*t)*0.2*(1+sin(3*t))'
g(){ o=$1; shift; ffmpeg -v error -y "$@" "$o" || echo "tao hong $o"; }
g stereo.mp4 $V -f lavfi -i "aevalsrc=$S|$S:s=48000:d=8" $X -c:a aac
g mono44.mp4 $V -f lavfi -i "aevalsrc=$S:s=44100:d=8" $X -c:a aac
g a51.mp4 $V -f lavfi -i "aevalsrc=$S|$S|$S|$S|$S|$S:c=5.1:s=48000:d=8" $X -c:a aac
g a71.mkv $V -f lavfi -i "aevalsrc=$S|$S|$S|$S|$S|$S|$S|$S:c=7.1:s=48000:d=8" $X -c:a flac
g pcm4ch.mov $V -f lavfi -i "aevalsrc=$S|$S|$S|$S:c=quad:s=48000:d=8" $X -c:a pcm_s24le
g pcm3ch.mov $V -f lavfi -i "aevalsrc=$S|$S|$S:c=3.0:s=48000:d=8" $X -c:a pcm_s16le
g pcmstereo.mkv $V -f lavfi -i "aevalsrc=$S|$S:s=48000:d=8" $X -c:a pcm_s16le
g pcm12ch.mkv $V -f lavfi -i "aevalsrc=$S|$S|$S|$S|$S|$S|$S|$S|$S|$S|$S|$S:c=7.1.4:s=48000:d=8" $X -c:a pcm_s16le
g amr8k.mkv $V -f lavfi -i "aevalsrc=$S:s=8000:d=8" $X -c:a pcm_mulaw
g ngantieng.mp4 $V -f lavfi -i "aevalsrc=$S|$S:s=48000:d=2" $X -c:a aac
g tre.mkv $V -itsoffset 3 -f lavfi -i "aevalsrc=$S|$S:s=48000:d=4" $X -c:a aac -map 0:v -map 1:a
g im.mp4 $V -f lavfi -i "anullsrc=r=48000:cl=stereo:d=8" $X -c:a aac -shortest
g opus.webm $V -f lavfi -i "aevalsrc=$S|$S:s=48000:d=8" -c:v libvpx -deadline realtime -c:a libopus
g nan.mkv $V -f lavfi -i "aevalsrc=if(lt(t\,3)\,$S\,0/0)|$S:s=48000:d=8" $X -c:a pcm_f32le
g chi.m4a -f lavfi -i "aevalsrc=$S:s=44100:d=8" -c:a aac
g chi.mp3 -f lavfi -i "aevalsrc=$S:s=44100:d=8" -c:a libmp3lame
g hevc10.mov $V -f lavfi -i "aevalsrc=$S|$S:s=48000:d=8" -c:v libx265 -x265-params log-level=error -preset ultrafast -pix_fmt yuv420p10le -c:a aac
g cam.mp4 $V $X -an
python - <<'P'
import random
random.seed(1); b=bytearray(open('stereo.mp4','rb').read())
for _ in range(1500): i=random.randrange(3000,int(len(b)*.95)); b[i]=random.randrange(256)
open('hong.mp4','wb').write(b)
P
