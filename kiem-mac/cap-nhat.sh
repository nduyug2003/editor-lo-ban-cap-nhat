#!/bin/bash
# Khách đang dùng bản này ($TAG) bấm "Cập nhật" trong app lên một bản sau giả (99.0.0). So NỘI DUNG file, không nhìn số bản:
# nút Cập nhật tới 2.5.0 trên Mac chỉ đổi số bản mà không chép code, phép thử cũ chỉ xem số nên bỏ sót. Chạy: cap-nhat.sh <thư mục nhà giả>
set -e
pkill -f edit-bds-map-test/server.mjs || true; sleep 3
export HOME="$1"; G="$HOME/EditorLo"; CN="$RUNNER_TEMP/cn"; mkdir -p "$HOME/.editor-lo" "$G" "$CN/sau"; echo "{\"bao\":\"$(date -u +%F)\"}" > "$HOME/.editor-lo/ban-quyen.json"
CU="${2:-$TAG}"; MOI=99.0.0; gh release download "$CU" --repo "$R" -p editor-lo-cap-nhat.zip -O "$CN/nay.zip" --clobber; unzip -q -o "$CN/nay.zip" -d "$G"; gh release download "$TAG" --repo "$R" -p editor-lo-cap-nhat.zip -O "$CN/moi.zip" --clobber; unzip -q -o "$CN/moi.zip" -d "$CN/sau"   # tham số 2: khách đang dùng bản cũ đó, lên đúng bản này
if [ "$CU" = "$TAG" ]; then for f in server.mjs index.html editor.mjs; do printf '\n' >> "$CN/sau/edit-bds-map-test/$f"; done; echo moi > "$CN/sau/edit-bds-map-test/file-moi.txt"; (cd "$CN/sau" && zip -qr ../goi.zip .); else MOI="${TAG#v}"; cp "$CN/moi.zip" "$CN/goi.zip"; echo moi > "$G/khach-giu.txt"; fi
# mã đã làm rối nên không sửa link trong file được: chỉ chuyển câu hỏi "có bản mới không" sang máy này
echo 'const f=globalThis.fetch;globalThis.fetch=(u,o)=>f(String(u).endsWith("/main/ban-moi.json")?"http://127.0.0.1:8099/ban-moi.json":u,o);' > "$CN/chuyen.mjs"; export NODE_OPTIONS="--import file://$CN/chuyen.mjs"
echo "{\"ban\":\"$MOI\",\"zip\":\"http://127.0.0.1:8099/goi.zip\",\"sha256\":\"$(shasum -a 256 "$CN/goi.zip" | cut -d' ' -f1)\"}" > "$CN/ban-moi.json"
if [ -n "$BO_CAI" ]; then nohup /bin/bash "$G/mac/chay.sh" >/dev/null 2>&1 & else /bin/bash "$G/mac/chay.sh" --cai; fi   # BO_CAI: máy thử đã có sẵn môi trường chạy
for i in $(seq 90); do curl -fs http://localhost:5180/ >/dev/null && break; sleep 1; done
export PATH="$G/_runtime/node/bin:$G/_runtime/python/bin:$G/_runtime/ffmpeg:$PATH"
(cd "$CN" && exec python3 -m http.server 8099 --bind 127.0.0.1 >/dev/null 2>&1) & PM=$!; for i in $(seq 30); do curl -fs http://127.0.0.1:8099/ban-moi.json >/dev/null && break; sleep 1; done
curl -fs http://localhost:5180/api/phien-ban; curl -fs http://localhost:5180/api/cap-nhat | head -c 300; echo
curl -fs -X POST -H "x-editor: 1" http://localhost:5180/api/cap-nhat/lam
for i in $(seq 300); do T=$(curl -fs http://localhost:5180/api/cap-nhat/tien); case "$T" in *'"xong":true'*|*'"loi"'*) break;; esac; sleep 2; done; echo "$T"; kill $PM
curl -fs -X POST -H "x-editor: 1" http://localhost:5180/api/cap-nhat/mo-lai; sleep 8
for i in $(seq 60); do curl -fs http://localhost:5180/ >/dev/null && break; sleep 1; done; V=$(curl -fs http://localhost:5180/api/phien-ban); echo "$V"; case "$V" in *'"ban":"'"$MOI"'"'*) ;; *) exit 1;; esac
(cd "$CN/sau" && find edit-bds-map-test edit-bds ban-do-ho-so edit-bds-ban-do -type f -print0) | while IFS= read -r -d "" f; do cmp "$G/$f" "$CN/sau/$f" || exit 1; done; [ "$CU" = "$TAG" ] || test -f "$G/khach-giu.txt"
echo "== Bấm Cập nhật từ $CU lên $MOI: code mới đã vào máy, ĐẠT"
