#!/bin/bash
# Tạo tư liệu thử giống khách hay đưa: người nói, video iPhone HEVC 4K HDR, ảnh HEIC, máy quay MTS, ghi âm AMR, file hỏng
RT="$HOME/EditorLo/_runtime"; export PATH="$RT/node/bin:$RT/python/bin:$RT/ffmpeg:$PATH"; mkdir -p tl
L="Xin chào các bạn, hôm nay mình giới thiệu một căn nhà ở thành phố Thủ Đức. Dự án này nằm gần ga metro, đi vào trung tâm chỉ mất hai mươi phút. Căn nhà có ba phòng ngủ, sân vườn rộng và đón nắng buổi sáng. Bạn nào quan tâm thì nhắn tin cho mình nhé."
python3 -m edge_tts --voice vi-VN-HoaiMyNeural --text "$L" --write-media tl/noi.mp3 || { say -v Linh -o tl/noi.aiff "$L"; ffmpeg -y -v error -i tl/noi.aiff tl/noi.mp3; }
ff() { ffmpeg -y -v error "$@"; }
# người nói quay iPhone: HEVC, tiếng 4 kênh + 1 đường tiếng phụ
ff -f lavfi -i testsrc2=s=1080x1920:r=30 -i tl/noi.mp3 -filter_complex "[1:a]asplit[a][b];[a]pan=quad|c0=c0|c1=c0|c2=c0|c3=c0[q]" -map 0:v -map "[q]" -map "[b]" -shortest -pix_fmt yuv420p -c:v libx265 -x265-params log-level=none -preset ultrafast -tag:v hvc1 -c:a aac tl/noi.mov
ff -f lavfi -i testsrc2=s=2160x3840:r=60 -t 6 -vf "zscale=t=arib-std-b67:p=bt2020:m=bt2020nc:tin=bt709:pin=bt709:min=bt709,format=yuv420p10le" -c:v libx265 -preset ultrafast -x265-params "log-level=none:colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc" -tag:v hvc1 tl/iphone.mov
ff -f lavfi -i testsrc2=s=1920x1080:r=25 -f lavfi -i sine=440 -t 5 -c:v mpeg2video -b:v 15M -c:a ac3 tl/may-quay.mts
ff -i tl/noi.mp3 -t 4 -ar 8000 -ac 1 -c:a libopencore_amrnb tl/ghi.amr || rm -f tl/ghi.amr
ff -f lavfi -i mandelbrot=s=1200x1600 -frames:v 1 tl/anh.jpg; sips -s format heic tl/anh.jpg --out tl/anh.heic >/dev/null || true
# thêm ảnh rời và brochure PDF có 2 ảnh: app phải tách được ảnh trong brochure thành tư liệu
ff -f lavfi -i mandelbrot=s=1600x1200:start_scale=0.3 -frames:v 1 tl/anh2.jpg; ff -f lavfi -i testsrc2=s=1600x1200 -frames:v 1 tl/anh3.jpg
ff -f lavfi -i mandelbrot=s=1500x1000:start_scale=0.02 -frames:v 1 tl/b1.png; ff -f lavfi -i smptebars=s=1500x1000 -frames:v 1 tl/b2.png
python3 - <<'PY'
from PIL import Image
a, b = (Image.open(f"tl/{x}.png").convert("RGB") for x in ("b1", "b2")); a.save("tl/brochure.pdf", save_all=True, append_images=[b])
PY
echo "hỏng" > tl/hong.mp4; echo "hỏng" > tl/hong.jpg; ls -la tl; test -s tl/noi.mov && test -s tl/iphone.mov && test -s tl/may-quay.mts && test -s tl/brochure.pdf
