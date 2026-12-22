// Kiểm tra app nhận được mọi loại file: node thu-chuan-tep.mjs [python] [thư mục có sẵn file thật: .heic, HDR .mov …]
import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync } from "node:child_process";
import { chuanTep, soi } from "./chuan-tep.mjs";
const PY = process.argv[2] || "python", d = fs.mkdtempSync(path.join(os.tmpdir(), "thử tệp ")), T = (x) => path.join(d, x);
const ff = (...a) => { const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...a], { encoding: "utf8" }); if (r.status) console.log("  (không tạo được mẫu)", a.at(-1), r.stderr.split("\n")[0]); };
const H = (s, r = 30) => ["-f", "lavfi", "-i", `testsrc2=s=${s}:r=${r}`], A = (cl = "stereo") => ["-f", "lavfi", "-i", `anoisesrc=a=0.1:r=48000,aformat=channel_layouts=${cl}`], N = ["-t", "3"], X = ["-c:v", "libx264", "-pix_fmt", "yuv420p"];
ff(...H("1080x1920"), ...A(), ...N, ...X, "-c:a", "aac", T("chuẩn.mp4"));
ff(...H("1080x1920"), ...N, ...X, T("không tiếng.mp4"));
ff(...H("2160x3840", 60), ...A(), ...N, "-c:v", "libx265", "-x265-params", "log-level=none", "-tag:v", "hvc1", "-c:a", "aac", T("iphone 4k.MOV"));
ff(...H("1081x1921"), ...A("5.1"), ...N, "-c:v", "libx264", "-pix_fmt", "yuv444p", "-c:a", "aac", T("lẻ 5.1.mov"));
ff(...H("720x1280"), ...A("quad"), ...A(), ...N, "-map", "0:v", "-map", "1:a", "-map", "2:a", ...X, "-c:a", "pcm_s16le", T("hai đường tiếng.mov"));
ff(...H("720x1280"), ...A("mono"), ...N, "-c:v", "prores_ks", "-c:a", "pcm_s24le", T("prores.mov"));
ff(...H("1440x1080"), ...A(), ...N, "-vf", "setsar=4/3", "-flags", "+ildct+ilme", "-c:v", "mpeg2video", "-c:a", "ac3", T("máy quay.MTS"));
ff(...H("640x360"), ...A(), ...N, "-c:v", "libvpx-vp9", "-c:a", "libopus", "-live", "1", "-f", "webm", T("thu màn hình.webm"));
ff(...H("640x360"), ...A(), ...N, "-c:v", "mpeg4", "-c:a", "libmp3lame", T("cũ.avi")); ff(...H("640x360"), ...A(), ...N, "-c:v", "wmv2", "-c:a", "wmav2", T("cũ.wmv"));
ff(...H("640x360", 120), ...N, "-c:v", "libaom-av1", "-cpu-used", "8", T("av1.mkv")); ff(...H("320x240", 10), "-t", "2", T("động.gif")); ff(...H("320x240"), "-frames:v", "1", T("tĩnh.gif"));
for (const [t, ...c] of [["thoại.opus", "-c:a", "libopus"], ["zalo.ogg", "-c:a", "libvorbis"], ["mac.aiff"], ["táo.m4a", "-c:a", "alac"], ["nhạc.flac"], ["nhạc.mp3"], ["ghi âm.wav"], ["ghi âm.wma"], ["ghi âm.aac"]]) ff(...A(), ...N, ...c, T(t));
ff(...A("mono"), ...N, "-ar", "8000", "-c:a", "libopencore_amrnb", T("máy cũ.amr"));
for (const x of ["bmp", "tiff", "jpg", "png", "webp", "avif"]) ff(...H("1200x800"), "-frames:v", "1", ...(x === "avif" ? ["-c:v", "libaom-av1", "-still-picture", "1"] : []), T("ảnh." + x));
spawnSync(PY, ["-c", "import sys;from PIL import Image;Image.new('CMYK',(9000,5000)).save(sys.argv[1]);Image.new('RGBA',(500,500),(9,9,9,0)).save(sys.argv[2])", T("cmyk lớn.jpg"), T("logo trong.tiff")]);
fs.copyFileSync(T("ảnh.png"), T("sai đuôi.jpg")); fs.copyFileSync(T("ảnh.jpg"), T("không đuôi"));
{ const b = fs.readFileSync(T("prores.mov")); for (let i = 200000; i < Math.min(b.length, 900000); i += 7919) b[i] ^= 255; fs.writeFileSync(T("hỏng vài khung.mov"), b); }
fs.copyFileSync(T("chuẩn.mp4"), T("trùng.mp4")); fs.copyFileSync(T("prores.mov"), T("trùng.mov"));
for (const f of process.argv[3] ? fs.readdirSync(process.argv[3]).filter((x) => /\.(heic|mov|mp4|jpe?g|amr|dng)$/i.test(x) && !/^hong/.test(x)) : []) fs.copyFileSync(path.join(process.argv[3], f), T("thật " + f));
fs.writeFileSync(T("rác.mp4"), "không phải video"); fs.writeFileSync(T("rác.jpg"), "không phải ảnh"); fs.writeFileSync(T("rỗng.mov"), "");
let hong = 0; for (const f of fs.readdirSync(d)) { const t0 = Date.now(), nen = /^(rác|rỗng)/.test(f); try {
  const co = await soi(T(f)), r = await chuanTep(T(f), PY), i = await soi(r), e = path.extname(r).toLowerCase(); assert.ok(!nen, "file hỏng phải báo lỗi");
  if (/^\.(jpe?g|png|webp)$/.test(e)) assert.ok(i.v?.width > 0); else if (i.v) { assert.equal(i.v.codec_name, "h264"); assert.equal(i.v.pix_fmt, "yuv420p"); assert.ok(Math.min(i.v.width, i.v.height) <= 1088 && i.v.width % 2 === 0 && i.v.height % 2 === 0); assert.equal(i.am.length, Math.min(1, co.am.length)); } else assert.match(e, /^\.(mp3|m4a|wav)$/);
  if (i.am.length) assert.ok(i.am[0].channels <= 2); if (/^chuẩn|không tiếng/.test(f)) assert.equal(path.basename(r), f);
  console.log("ĐẠT ", f, "→", path.basename(r), i.v ? `${i.v.width}x${i.v.height}` : "", i.dai || "", `${Date.now() - t0}ms`);
} catch (x) { if (nen && x.code !== "ERR_ASSERTION") console.log("ĐẠT ", f, "→ báo lỗi:", x.message); else { hong++; console.log("HỎNG", f, x.message); } } }
assert.ok(fs.existsSync(T("trùng.mp4")), "không đè file trùng tên"); if (process.argv[4]) fs.cpSync(d, process.argv[4], { recursive: true }); fs.rmSync(d, { recursive: true, force: true }); console.log(hong ? `HỎNG ${hong}` : "OK"); process.exit(hong ? 1 : 0);
