#!/bin/bash
# Khách đang dùng bản cũ ($2, vd v2.4.3) bấm "Cập nhật" trong app lên bản $TAG. Chạy: cap-nhat.sh <thư mục nhà giả> <bản cũ>
set -e
pkill -f edit-bds-map-test/server.mjs || true; sleep 3
export HOME="$1"; mkdir -p "$HOME/.editor-lo" "$HOME/EditorLo" "$RUNNER_TEMP/cn"; echo "{\"bao\":\"$(date -u +%F)\"}" > "$HOME/.editor-lo/ban-quyen.json"
gh release download "$2" --repo "$R" -p editor-lo-cap-nhat.zip -O "$RUNNER_TEMP/cu.zip"; unzip -q -o "$RUNNER_TEMP/cu.zip" -d "$HOME/EditorLo"
gh release download "$TAG" --repo "$R" -p editor-lo-cap-nhat.zip -O "$RUNNER_TEMP/cn/goi.zip" --clobber
# mã bản cũ đã làm rối nên không sửa link trong file được: chỉ chuyển câu hỏi "có bản mới không" sang máy này, còn lại là code của bản cũ
echo 'const f=globalThis.fetch;globalThis.fetch=(u,o)=>f(String(u).endsWith("/main/ban-moi.json")?"http://127.0.0.1:8099/ban-moi.json":u,o);' > "$RUNNER_TEMP/cn/chuyen.mjs"; export NODE_OPTIONS="--import file://$RUNNER_TEMP/cn/chuyen.mjs"
B="${TAG#v}"; echo "{\"ban\":\"$B\",\"zip\":\"http://127.0.0.1:8099/goi.zip\",\"sha256\":\"$(shasum -a 256 "$RUNNER_TEMP/cn/goi.zip" | cut -d' ' -f1)\"}" > "$RUNNER_TEMP/cn/ban-moi.json"
/bin/bash "$HOME/EditorLo/mac/chay.sh" --cai
for i in $(seq 90); do curl -fs http://localhost:5180/ >/dev/null && break; sleep 1; done
export PATH="$HOME/EditorLo/_runtime/node/bin:$HOME/EditorLo/_runtime/python/bin:$HOME/EditorLo/_runtime/ffmpeg:$PATH"
python3 -m http.server 8099 --bind 127.0.0.1 -d "$RUNNER_TEMP/cn" >/dev/null 2>&1 & PM=$!
curl -fs http://localhost:5180/api/phien-ban; curl -fs http://localhost:5180/api/cap-nhat | head -c 300; echo
curl -fs -X POST -H "x-editor: 1" http://localhost:5180/api/cap-nhat/lam
for i in $(seq 300); do T=$(curl -fs http://localhost:5180/api/cap-nhat/tien); case "$T" in *'"xong":true'*|*'"loi"'*) break;; esac; sleep 2; done; echo "$T"; kill $PM
curl -fs -X POST -H "x-editor: 1" http://localhost:5180/api/cap-nhat/mo-lai; sleep 8
for i in $(seq 60); do curl -fs http://localhost:5180/ >/dev/null && break; sleep 1; done; V=$(curl -fs http://localhost:5180/api/phien-ban); echo "$V"; [ "$V" = "{\"ban\":\"$B\"}" ]
echo "== Cập nhật $2 lên $B: ĐẠT"
