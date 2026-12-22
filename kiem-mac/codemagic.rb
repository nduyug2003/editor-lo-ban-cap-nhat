# Chạy các bước của mac-dmg.yml (dmg, thu, tron-app) lần lượt trên MỘT máy Mac của Codemagic.
# Có xoá Python/Node của máy và file trong /Applications: chỉ chạy trên máy thuê dùng xong bỏ.
require "yaml"; require "tmpdir"; require "fileutils"
THU = ARGV.include?("--xem")   # chỉ in các bước, không chạy
abort "chỉ chạy trên Codemagic" unless THU || ENV["CM_BUILD_ID"]
TEN = "Dung-Di-Mac-ChipApple.dmg"; NHA = ENV["HOME"]; TAM = Dir.mktmpdir; KQ = File.join(Dir.pwd, "ket-qua")
jobs = YAML.load(File.read(".github/workflows/mac-dmg.yml", encoding: "UTF-8"))["jobs"]
FileUtils.mkdir_p([KQ, "#{TAM}/dmg"]) unless THU
# Codemagic không giữ mã GitHub nào: thay "gh release download" bằng tải công khai. Gói chưa phát hành nằm ở bản thử (prerelease) tên thu-<bản>.
FileUtils.mkdir_p("#{TAM}/gia")
File.write("#{TAM}/gia/gh", <<'EOF')
#!/bin/bash
[ "$1 $2" = "release download" ] || { echo "gh giả: không hỗ trợ $*"; exit 1; }
T=$3; shift 3; D=.; O=""
while [ $# -gt 0 ]; do case "$1" in --repo) K=$2; shift 2;; -p) F=$2; shift 2;; -D) D=$2; shift 2;; -O) O=$2; shift 2;; *) shift;; esac; done
[ -n "$O" ] || { mkdir -p "$D"; O="$D/$F"; }
for t in "thu-$T" "$T"; do curl -fsSL --retry 5 -o "$O" "https://github.com/$K/releases/download/$t/$F" && { echo "tải $F từ $t"; exit 0; }; done
echo "không tải được $F của $T"; exit 1
EOF
File.chmod(0755, "#{TAM}/gia/gh"); ENV["PATH"] = "#{TAM}/gia:#{ENV["PATH"]}"
exit(system("gh", "release", "download", ENV["TAG"], "--repo", ENV["R"], "-p", "EditorLo-Mac.zip", "-D", TAM) ? 0 : 1) if ARGV.include?("--tai")
hong = []
%w[dmg thu tron-app].each do |j|
  moi = { "HOME" => NHA, "RUNNER_TEMP" => TAM, "GITHUB_ENV" => "#{TAM}/env", "GITHUB_PATH" => "#{TAM}/path", "PATH" => ENV["PATH"] }
  (jobs[j]["env"] || {}).each { |k, v| moi[k] = v.to_s }
  unless THU   # job trước để lại app đang mở và thư mục khách: dọn để giống máy mới
    system("pkill -f edit-bds-map-test/server.mjs; pkill -f 'app=http://localhost:5180'; pkill -f ollama.mjs; sleep 3; sudo rm -rf '/Applications/Dựng Đi.app' /Users/Shared/khach-* '#{NHA}/EditorLo'")
  end
  loi = false
  jobs[j]["steps"].each do |b|
    next unless b["run"]
    next if loi && b["if"].to_s !~ /always/
    lenh = b["run"].gsub("${{ matrix.ten }}", TEN).gsub("${{ matrix.may }}", "codemagic-m2").gsub("${{ runner.temp }}", TAM)
    abort "còn biến GitHub chưa đổi: #{lenh[/\$\{\{.*?\}\}/]}" if lenh.include?("${{")
    puts "\n=== #{j} > #{b["name"] || lenh.lines.first.strip}"; $stdout.flush
    next if THU
    File.write("#{TAM}/buoc.sh", lenh); File.write("#{TAM}/env", ""); File.write("#{TAM}/path", "")
    t = Time.now
    ok = system(moi.merge((b["env"] || {}).transform_values(&:to_s)), "/bin/bash", "-e", "#{TAM}/buoc.sh")
    puts "=== #{ok ? "ĐẠT" : "HỎNG"} #{(Time.now - t).round}s"
    (loi = true; hong << "#{j} > #{b["name"]}") unless ok
    File.readlines("#{TAM}/env", chomp: true).each { |d| k, v = d.split("=", 2); moi[k] = v if v }
    File.readlines("#{TAM}/path", chomp: true).each { |d| moi["PATH"] = "#{d}:#{moi["PATH"]}" unless d.empty? }
  end
  next if THU
  if j == "dmg"
    abort "KHÔNG ĐÓNG ĐƯỢC .dmg" if loi
    FileUtils.mv("#{TAM}/#{TEN}", "#{TAM}/dmg/#{TEN}"); FileUtils.cp("#{TAM}/dmg/#{TEN}", KQ)
  end
  FileUtils.cp_r("ra/.", KQ) if j == "tron-app" && Dir.exist?("ra")
end
abort "HỎNG: #{hong.join(", ")}" unless hong.empty?
puts "\nĐẠT HẾT"
