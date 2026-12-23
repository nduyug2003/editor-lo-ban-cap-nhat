#!/bin/bash
# EDITOR LỎ trên Mac: (lần đầu) tải Node/Python/ffmpeg → kiểm tra cập nhật → máy chủ nội bộ (ẩn) → cửa sổ app.
#   Nằm ở ~/EditorLo/mac/chay.sh, được app "Dựng Đi.app" gọi. Đi theo gói cập nhật nên sửa được từ xa.
{   # đọc hết file vào bộ nhớ trước khi chạy: bản cập nhật chép đè chính file này lúc app đang mở
GOC="$HOME/EditorLo"; RT="$GOC/_runtime"; MAY="$GOC/_may"; PORT=5180
NODE_VER=v26.13.1
mkdir -p "$MAY"
export PATH="$RT/node/bin:$RT/python/bin:$RT/ffmpeg:$RT/cli/bin:$HOME/.local/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export npm_config_prefix="$RT/cli" PYTHONIOENCODING=utf-8
# kho tạm riêng của app: ~/.npm, ~/.cache của khách có khi thuộc quyền root (từng chạy sudo npm) nên cài mãi vẫn EACCES
export npm_config_cache="$MAY/kho-npm" UV_CACHE_DIR="$MAY/kho-uv"
mkdir -p "$HOME/.cache/huggingface/hub" 2>/dev/null; [ -w "$HOME/.cache/huggingface/hub" ] || export HF_HOME="$MAY/huggingface"
URL="http://localhost:$PORT/"
hop() { osascript -e "display dialog \"$1\" with title \"Dựng Đi\" buttons {\"OK\"} default button 1" >/dev/null 2>&1; }
# Node của app không chạy được trên macOS cũ hơn 13.5: nói rõ ngay thay vì cài dở rồi hỏng
V=$(sw_vers -productVersion); [ "$(printf '13.5\n%s\n' "$V" | sort -V | head -1)" = 13.5 ] || { hop "Dựng Đi cần macOS 13.5 trở lên, máy này đang dùng macOS $V. Vào Cài đặt hệ thống > Cài đặt chung > Cập nhật phần mềm để nâng cấp, rồi mở lại Dựng Đi. Video của bạn vẫn còn nguyên."; exit 1; }
can_cai() { echo "bo-cai-2 $(shasum "$GOC/edit-bds/edit-bds/engine/package.json" | cut -c1-40)"; }   # tăng bo-cai-N khi thêm thư viện cho máy đã cài
# Python của app chạy được và đủ thư viện? (gói .dmg cũ, hoặc Python gốc trên máy bị gỡ, thì liên kết đứt: Mac lấy Python khác không có numpy)
py_du() { "$RT/python/bin/python3" -c 'import numpy,importlib.util as u; assert all(map(u.find_spec,["faster_whisper","av","pypdf","PIL","edge_tts","requests","shapely"]))' >/dev/null 2>&1; }
# nạp thật từng thư viện: có đủ tệp mà không hợp đời macOS thì vẫn "Symbol not found". Chậm nên mỗi đời macOS chỉ thử tới khi đạt một lần
py_nap() { "$RT/python/bin/python3" -c 'import numpy,av,ctranslate2,onnxruntime,tokenizers,faster_whisper,shapely.geometry,PIL.Image,cv2,pypdf,edge_tts,requests' 2>"$MAY/py-loi.txt"; }
DOI="$(sw_vers -productVersion) $HOME"
py_ok() { py_du && { [ "$(cat "$MAY/py-tot" 2>/dev/null)" = "$DOI" ] || { py_nap && echo "$DOI" > "$MAY/py-tot"; }; }; }
dangchay() { lsof -nP -iTCP:$PORT -sTCP:LISTEN -t 2>/dev/null | head -1; }

# Python riêng của app + thư viện; hỏng thì dựng lại. Chỉ dùng Python do uv tải về, không mượn Python có sẵn trên máy.
cai_py() {
  export UV_PYTHON_INSTALL_DIR="$RT/uv-python"
  if [ ! -x "$RT/uv/uv" ]; then
    echo "== Python"; curl -LsSf https://astral.sh/uv/install.sh | env UV_INSTALL_DIR="$RT/uv" UV_NO_MODIFY_PATH=1 sh || return 1
  fi
  if ! "$RT/python/bin/python3" -c "" 2>/dev/null; then rm -rf "$RT/python"; UV_PYTHON_PREFERENCE=only-managed "$RT/uv/uv" venv --seed --python 3.12 "$RT/python" || return 1; fi
  echo "== Thư viện Python"
  # luôn lấy bản chạy được từ macOS 13.5 (đời thấp nhất Node của app chạy được): bộ .dmg đóng trên máy macOS 15 mà để uv tự chọn thì máy macOS 13 không nạp được
  rm -f "$MAY/py-tot"; K=aarch64; [ "$(uname -m)" = arm64 ] || K=x86_64
  cai_tv() { MACOSX_DEPLOYMENT_TARGET=13.5 "$RT/uv/uv" pip install "$@" --python-platform $K-apple-darwin --python "$RT/python/bin/python3" --only-binary av,ctranslate2,onnxruntime,tokenizers,numpy,shapely,pillow,opencv-python-headless pip pypdf faster-whisper pillow edge-tts requests numpy shapely opencv-python-headless onnxruntime huggingface_hub harmochrono; }
  cai_tv || { echo "!! Cài thư viện Python chưa được (lỗi ở dòng ngay phía trên). Chụp màn hình này gửi qua nút Góp ý."; return 1; }   # chỉ lấy bản dựng sẵn: Mac không có pkg-config để tự build PyAV
  py_ok || { echo "== Thư viện không hợp máy này, đang cài lại"; cai_tv --reinstall && py_ok; } || { cat "$MAY/py-loi.txt" >&2; echo "!! Python của app vẫn thiếu thư viện. Chụp màn hình này gửi qua nút Góp ý."; return 1; }
}

# ---------- 1. Lần đầu: cài môi trường chạy (hiện trong Terminal cho người dùng thấy tiến độ) ----------
cai() {
  set -o pipefail   # lỗi tải trong "curl | tar" cũng tính là lỗi (cai chạy trong subshell nên không lan ra ngoài)
  A=$(uname -m); [ "$A" = arm64 ] || A=x64
  echo "== Dựng Đi: cài lần đầu (tải khoảng 1-2 GB, 10-30 phút tuỳ mạng). Đừng đóng cửa sổ này."
  mkdir -p "$RT"; T="$MAY/tam-cai"; rm -rf "$T"; mkdir -p "$T"
  if [ ! -x "$RT/node/bin/node" ]; then
    echo "== Node.js"; curl -fL --retry 3 "https://nodejs.org/dist/$NODE_VER/node-$NODE_VER-darwin-$A.tar.gz" | tar xz -C "$T" || return 1
    rm -rf "$RT/node"; mv "$T/node-$NODE_VER-darwin-$A" "$RT/node" || return 1
  fi
  cai_py || return 1
  if [ ! -x "$RT/ffmpeg/ffprobe" ]; then
    echo "== ffmpeg"; mkdir -p "$RT/ffmpeg"
    for f in ffmpeg ffprobe; do
      curl -fL --retry 3 "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/$f-darwin-$A.gz" | gunzip > "$RT/ffmpeg/$f" || return 1
      chmod +x "$RT/ffmpeg/$f"; codesign -s - -f "$RT/ffmpeg/$f" 2>/dev/null || true
    done
  fi
  echo "== Thư viện dựng video"
  (cd "$GOC/edit-bds/edit-bds/engine" && npm install --no-audit --no-fund && npx remotion browser ensure) || return 1
  if [ ! -d "$MAY/engine-ban-do/node_modules/remotion" ]; then
    echo "== Bộ dựng bản đồ"
    python3 "$GOC/edit-bds-ban-do/edit-bds-ban-do/cai_dat.py" --goc "$GOC/edit-bds-ban-do/VIDEO-BAN-DO" --engine "$MAY/engine-ban-do" || return 1
    rm -f "$GOC"/edit-bds-ban-do/edit-bds-ban-do/cau-hinh.*.json "$GOC/edit-bds-ban-do/VIDEO-BAN-DO/.env"
  fi
  rm -rf "$T" "$npm_config_cache" "$UV_CACHE_DIR"
  can_cai > "$MAY/san-sang"
  echo "== XONG. Dựng Đi đang mở, cửa sổ này tự đóng."
}
if [ "$1" = "--sua-python" ]; then (set -o pipefail; cai_py); exit $?; fi   # máy chủ gọi khi thấy thiếu thư viện
if [ "$1" != "--nen" ] && { [ "$(cat "$MAY/san-sang" 2>/dev/null)" != "$(can_cai)" ] || ! py_ok; }; then   # bản mới cần thêm thư viện thì cài bổ sung (phần đã có được bỏ qua)
  if [ "$1" != "--cai" ]; then   # mở từ app (không có Terminal) → mở Terminal chạy phần cài
    # cài xong thì tự đóng cửa sổ Terminal; lỗi thì để mở cho người dùng đọc
    cat > "$MAY/cai-dat.command" <<'EOF'
#!/bin/bash
/bin/bash "$HOME/EditorLo/mac/chay.sh" --cai || exit 1
(sleep 2; osascript -e 'tell application "Terminal" to close (every window whose name contains "cai-dat")') >/dev/null 2>&1 &
EOF
    chmod +x "$MAY/cai-dat.command"
    open -a Terminal "$MAY/cai-dat.command"; exit 0
  fi
  if ! (cai); then echo; echo "!! Cài chưa xong, lỗi nằm ở các dòng phía trên. Do mạng thì mở lại Dựng Đi để cài tiếp; mở lại vẫn lỗi thì chụp màn hình này gửi nhóm Zalo Dựng Đi."; exit 1; fi
  nohup /bin/bash "$GOC/mac/chay.sh" >/dev/null 2>&1 & exit 0
fi

# Phần còn lại chạy tách hẳn khỏi "Dựng Đi.app" rồi cho app thoát ngay. Trước đây app nằm chờ tới khi Chrome thoát hẳn, mà trên Mac đóng cửa sổ thì Chrome vẫn chạy:
# khách bấm mở lại, macOS tưởng app đang mở, gọi không thấy trả lời nên báo "Ứng dụng Dựng Đi không còn mở nữa". Node không chạy được thì đi tiếp tại chỗ để hiện lỗi như cũ.
if [ "$1" != "--nen" ]; then node -e 'require("child_process").spawn("/bin/bash",process.argv.slice(1),{detached:true,stdio:"ignore"}).unref()' "$GOC/mac/chay.sh" --nen && exit 0; fi

# ---------- 2. Cấu hình bộ bản đồ theo thư mục cài trên máy này ----------
#   (Cập nhật: bảng "Có bản mới" hiện ngay trong app; xong thì máy chủ thoát mã 42 và vòng lặp dưới chạy lại nó.)
BD="$GOC/edit-bds-ban-do"; mkdir -p "$BD/VIDEO-BAN-DO/out"
node -e "const [bd,may]=process.argv.slice(1);require('fs').writeFileSync(bd+'/edit-bds-ban-do/cau-hinh.json',JSON.stringify({goc:bd+'/VIDEO-BAN-DO',engine:may+'/engine-ban-do',work:may+'/ban-do-render',chrome:'',nhac:bd+'/edit-bds-ban-do/nhac/showroom-keys.mp3',kho_nhac:''},null,2))" "$BD" "$MAY"

# ---------- 3. Máy chủ nội bộ (ẩn), tự chạy lại sau khi cập nhật ----------
SV=""
if [ -z "$(dangchay)" ]; then
  ( while :; do node "$GOC/edit-bds-map-test/server.mjs" --port $PORT --khong-mo --drive "$GOC" > "$MAY/nhat-ky.txt" 2> "$MAY/loi.txt"; [ $? = 42 ] || break; done ) &
  SV=$!
  for i in $(seq 60); do [ -n "$(dangchay)" ] && break; kill -0 $SV 2>/dev/null || break; sleep 0.5; done
  if [ -z "$(dangchay)" ]; then hop "Dựng Đi không mở được. $(tail -5 "$MAY/loi.txt" | tr -d '"\\')"; exit 1; fi
fi

# ---------- 4. Cửa sổ app: Chrome/Edge/Brave chế độ app; không có thì trình duyệt mặc định ----------
TD=""
for b in "Google Chrome" "Microsoft Edge" "Brave Browser" "Chromium"; do
  [ -d "/Applications/$b.app" ] || [ -d "$HOME/Applications/$b.app" ] && { TD="$b"; break; }
done
if [ -n "$TD" ]; then
  if [ -n "$SV" ]; then open -n -W -a "$TD" --args --app="$URL" --user-data-dir="$MAY/cua-so" --window-size=1500,950 --no-first-run
  else open -n -a "$TD" --args --app="$URL" --user-data-dir="$MAY/cua-so" --window-size=1500,950 --no-first-run; fi
else
  open "$URL"; [ -n "$SV" ] && hop "Dựng Đi đang mở trong trình duyệt. Bấm OK để tắt Dựng Đi."
fi
[ -n "$SV" ] && { pkill -P $SV 2>/dev/null; kill $SV 2>/dev/null; }
exit 0
}
