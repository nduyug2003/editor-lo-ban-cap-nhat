// Xuất thử bằng đúng API nút Xuất của Studio: node xuat-thu.mjs <engine> <job.json bản chép> <ra.mp4> <cổng> <h264|h265>
import { spawn, spawnSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const [eng, job, out, cong, codec] = process.argv.slice(2), S = "http://localhost:" + cong, ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const env = { ...process.env }; delete env.EDITOR_CONG;   // không báo về app hay trang quản lý
const p = spawn(process.execPath, [path.join(eng, "studio", "mo-studio.mjs"), "--job", job, "--out", out, "--port", cong, "--khong-mo"], { env, stdio: ["ignore", "inherit", "inherit"] });
p.on("exit", (c, g) => console.log(new Date().toLocaleTimeString("vi"), "Studio THOÁT mã", c, g));
let ma = 1; try {
  for (let i = 0; ; i++) { if (await fetch(S + "/api/job").then((r) => r.ok, () => false)) break; if (i > 120) throw new Error("Studio không mở"); await ngu(1000); }
  const goi = (b) => fetch(S + "/api/xuat", b ? { method: "POST", headers: { "x-editor": "1" }, body: JSON.stringify(b) } : {}).then((r) => r.json());
  const hoi = async () => { for (let k = 0; ; k++) try { return await goi(); } catch (e) { console.log(new Date().toLocaleTimeString("vi"), "hỏi tiến độ hỏng", e.message, String(e.cause || "")); if (k > 9) throw e; await ngu(3000); } };   // máy bận thì hỏi lại như giao diện thật
  const t0 = Date.now(); console.log("bắt đầu", JSON.stringify(await goi({ out, tuy_chon: { codec } })).slice(0, 200));
  for (let b = ""; ; ) { await ngu(1000); const x = await hoi(); if (/downloading file|đọc hụt|rror/i.test(x.log)) fs.writeFileSync(out + ".log" + Math.round((Date.now() - t0) / 5000) * 5 + ".txt", x.log); const n = x.buoc; if (n !== b) console.log(`${Math.round((Date.now() - t0) / 1000)}s ${x.pct}% ${b = n}`); if (x.loi) throw new Error(x.loi); if (x.xong) { console.log("XUẤT XONG", Math.round((Date.now() - t0) / 1000) + "s", x.luu_y || ""); break; } if (Date.now() - t0 > 25 * 6e4) throw new Error("quá 25 phút"); }
  const v = JSON.parse(spawnSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", out], { encoding: "utf8" }).stdout), h = v.streams.find((s) => s.codec_type === "video"), a = v.streams.find((s) => s.codec_type === "audio");
  const am = +/mean_volume: (-?[\d.]+)/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", out, "-vn", "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr)?.[1], loiGiai = spawnSync("ffmpeg", ["-v", "error", "-i", out, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  console.log("KẾT QUẢ", JSON.stringify({ codec: h.codec_name, tag: h.codec_tag_string, wh: [h.width, h.height], khung: h.nb_frames, giay: v.format.duration, tieng: a?.codec_name, dB: am, loiGiai: loiGiai.slice(0, 200) }));
  const J = JSON.parse(fs.readFileSync(job, "utf8")); if (h.codec_tag_string !== { h265: "hvc1", h264: "avc1" }[codec] || !a || loiGiai || !(am > -45) || Math.abs(v.format.duration - J.duration) > 0.2) throw new Error("MP4 không đạt"); ma = 0; console.log("ĐẠT");
} catch (e) { console.log("HỎNG", e.message, String(e.cause || "")); } finally { process.platform === "win32" ? spawnSync("taskkill", ["/T", "/F", "/PID", String(p.pid)]) : p.kill(); }
process.exit(ma);
