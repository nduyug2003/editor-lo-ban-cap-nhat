# khách mở, đóng cửa sổ, thoát, mở lại bằng Finder (open đi qua LaunchServices như bấm đúp). $1 = tên lượt
A="/Applications/Dựng Đi.app"; H="user-data-dir=$HOME/EditorLo/_may/cua-so"; hong=0
cs() { osascript -e 'tell application "System Events" to get name of every window of (every process whose name contains "Chrome")' 2>&1 | head -c 200; }
tt() { echo "   may chu: $(lsof -nP -iTCP:5180 -sTCP:LISTEN -t | tr '\n' ' ') | Chrome cua app: $(pgrep -f "$H" | wc -l | tr -d ' ') | app con song: $(pgrep -fl 'mac/chay.sh' | wc -l | tr -d ' ') | LS: $(lsappinfo find bundleid=vn.editorlo.app) | cua so: $(cs)"; }
mo() { echo "-- $1: $2"; O=$(open "$A" 2>&1); M=$?; echo "   open ma $M $O"; for i in $(seq 60); do curl -s -o /dev/null http://localhost:5180/ && break; sleep 1; done; sleep 8; tt; [ $M = 0 ] && curl -s -o /dev/null http://localhost:5180/ && pgrep -f "$H" >/dev/null || { echo "   !! HONG: $2"; hong=1; }; screencapture -x "$RUNNER_TEMP/anh/$1-$3.png"; }
mkdir -p "$RUNNER_TEMP/anh"
mo "$1" "mo lan dau" 1
mo "$1" "bam mo lai khi dang mo" 2
echo "-- dong het cua so"; osascript -e 'tell application "Google Chrome" to close every window' 2>&1 | head -c 300; sleep 4; tt
mo "$1" "mo lai sau khi dong cua so" 3
echo "-- thoat han (Cmd+Q)"; pkill -TERM -f "MacOS/Google Chrome .*$H"; sleep 6; tt
mo "$1" "mo lai sau khi thoat" 4
pkill -TERM -f "MacOS/Google Chrome .*$H"; sleep 6; tt; pkill -f mac/chay.sh; pkill -f edit-bds-map-test/server.mjs; sleep 3
exit $hong
