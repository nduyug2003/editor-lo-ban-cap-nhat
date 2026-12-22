#!/bin/bash
# Dựng Đi.app (bản .dmg đóng sẵn): lần đầu bung gói có sẵn vào ~/EditorLo, sau đó chạy ~/EditorLo/mac/chay.sh như bản thường.
GOC="$HOME/EditorLo"; RS="$(cd "$(dirname "$0")/../Resources" && pwd)"
hop() { osascript -e "display dialog \"$1\" with title \"Dựng Đi\" buttons {\"OK\"} default button 1" >/dev/null 2>&1; }
# bản .dmg cũ có Python hỏng (thiếu numpy): bung lại gói, video của khách không nằm trong gói nên giữ nguyên
# cài đè .dmg mới lên máy đã có app: cũng bung, vì nút Cập nhật tới 2.5.0 trên Mac chỉ đổi số bản mà không chép code. Máy đã lên bản cao hơn .dmg thì để yên.
BAN=$(cat "$RS/ban"); DIA=$(sed -n 's/.*"ban": *"\([^"]*\)".*/\1/p' "$GOC/cap-nhat.json" 2>/dev/null | head -1); DE=""
[ "$(cat "$GOC/_may/ban-dmg" 2>/dev/null)" = "$BAN" ] || [ "$(printf '%s\n%s\n' "$DIA" "$BAN" | sort -V | tail -1)" != "$BAN" ] || DE=1
if { [ -n "$DE" ] || [ ! -f "$GOC/_may/san-sang" ] || ! "$GOC/_runtime/python/bin/python3" -c "import numpy" 2>/dev/null; } && [ -f "$RS/goi.tar" ]; then
  pkill -f "$GOC/edit-bds-map-test/server.mjs"   # máy chủ bản cũ còn chạy ngầm thì cửa sổ mới vẫn hiện bản cũ
  [ ! -d "$GOC/_runtime/python" ] || rm -rf "$GOC/_runtime/python"
  osascript -e 'display notification "Đang chuẩn bị Dựng Đi lần đầu, khoảng 1 phút..." with title "Dựng Đi"' >/dev/null 2>&1
  mkdir -p "$GOC" && tar -xf "$RS/goi.tar" -C "$GOC" || { hop "Ổ đĩa không đủ chỗ hoặc không ghi được vào thư mục EditorLo. Dọn bớt ổ đĩa rồi mở lại."; exit 1; }
  CU=$(cat "$GOC/_may/goc-build" 2>/dev/null)
  if [ -n "$CU" ] && [ "$CU" != "$GOC" ]; then   # gói làm trên máy khác: đổi đường dẫn cũ sang thư mục của máy này
    find "$GOC/_runtime" -type l | while read -r l; do t=$(readlink "$l"); case "$t" in "$CU"*) ln -sfn "$GOC${t#"$CU"}" "$l";; esac; done
    grep -rlI "$CU" "$GOC/_runtime/python/bin" "$GOC/_runtime/python/pyvenv.cfg" 2>/dev/null | while read -r f; do sed -i '' "s#$CU#$GOC#g" "$f"; done
    echo "$GOC" > "$GOC/_may/goc-build"
  fi
  echo "$BAN" > "$GOC/_may/ban-dmg"
fi
exec /bin/bash "$GOC/mac/chay.sh"
