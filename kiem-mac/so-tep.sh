# so từng tệp của gói thử ($1 = thư mục đã giải nén) với bản app đang cài, để chắc đang chạy đúng mã mới
cd "$1"; n=0; s=0
while IFS= read -r -d '' f; do n=$((n+1)); cmp -s "$f" "$HOME/EditorLo/$f" || { s=$((s+1)); echo "KHÁC $f"; }; done < <(find edit-bds-map-test edit-bds ban-do-ho-so edit-bds-ban-do mac -type f -print0)
echo "== so $n tệp, khác $s"; [ $s = 0 ]
