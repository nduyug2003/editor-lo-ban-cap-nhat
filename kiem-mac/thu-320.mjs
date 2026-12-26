// Thứ tự lớp trong Studio (3.2.0): đưa hình phủ kín lên trên cùng thì chữ và phụ đề phải bị che, để mặc định thì phải còn. Chạy sau ra.mjs studio
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync } from "node:child_process";
const job = fs.readFileSync(path.join(os.tmpdir(), "job.txt"), "utf8"), S = "http://localhost:5192", d = path.dirname(path.dirname(job)), cu = fs.readFileSync(job, "utf8");
const G = process.env.GOC || path.join(os.homedir(), "EditorLo"), { thuTuLop } = await import("file://" + path.join(G, "edit-bds/edit-bds/engine/src/studio/thuTuLop.mjs").replace(/\\/g, "/"));
const chup = async (ten, sua) => { const j = JSON.parse(cu); sua(j); fs.writeFileSync(job, JSON.stringify(j)); const r = await fetch(S + "/api/anh-tinh", { method: "POST", headers: { "x-editor": "1" }, body: JSON.stringify({ t: 1.5 }) }), x = await r.json(); if (!r.ok) throw new Error(ten + ": " + JSON.stringify(x));
  const f = path.join(os.tmpdir(), `lop-${ten}.png`); fs.copyFileSync(x.out, f); return f; };
// độ lệch lớn nhất giữa hai hình, thu nhỏ về xám
const lech = (a, b) => { const [x, y] = [a, b].map((f) => execFileSync("ffmpeg", ["-v", "error", "-i", f, "-vf", "scale=90:160,format=gray", "-frames:v", "1", "-f", "rawvideo", "-"])); let m = 0; x.forEach((v, i) => (m = Math.max(m, Math.abs(v - y[i])))); return m; };
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", "color=c=0x305080:s=1080x1920", "-frames:v", "1", path.join(d, "phu-kin.jpg")]);
const them = (j) => { j.doan_quay.nguon["phu-kin.jpg"] = { loai: "anh" }; j.studio.tracks.splice(j.studio.tracks.findIndex((t) => t.loai === "broll"), 0, { id: "brthu", loai: "broll", ten: "thử" }); j.studio.clips.push({ id: "phu1", track: "brthu", nguon: "phu-kin.jpg", vao: 0, tu: 0, den: 3, am: 0 });
  j.studio.tracks.unshift({ id: "chuthu", loai: "chu", ten: "thử chữ" }); j.studio.clips.push({ id: "ct1", track: "chuthu", tu: 0, den: 3, am: 0, chu: { noi_dung: "THỨ TỰ LỚP", kieu: "sans-dam", co: 120, mau: "#FFFFFF", vao: "mo", ra: "mo" }, khung: { y: -0.22 } }); };
try {
  const macDinh = await chup("mac-dinh", them), tren = await chup("hinh-tren", (j) => { them(j); const l = thuTuLop(j.studio).filter((k) => k !== "brthu"); j.studio.lop = ["brthu", ...l]; }), nen = path.join(os.tmpdir(), "nen.png");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", path.join(d, "phu-kin.jpg"), nen]); const a = lech(macDinh, nen), b = lech(tren, nen); console.log("== thứ tự lớp: chữ hiện khi mặc định, lệch", a, "| hình lên trên che hết chữ, lệch", b); if (!(a > 60 && b < 12)) throw new Error("THỨ TỰ LỚP SAI");
  console.log("== thứ tự lớp: ĐẠT");
  // mọi kiểu chữ trong Studio phải vẽ được (chụp 1 khung mỗi kiểu trên nền phủ kín): kiểu nào không hiện chữ hoặc báo lỗi thì trượt
  const KIEU = [...new Set(["kieu.ts", "mauChuMoi.tsx"].flatMap((f) => [...fs.readFileSync(path.join(G, "edit-bds/edit-bds/engine/src/studio", f), "utf8").matchAll(/\bid: "([\w-]+)", ten: "/g)].map((m) => m[1])))], hong = [], t0 = Date.now(); let xong = 0;
  for (const k of KIEU) { if (Date.now() - t0 > 20 * 60000) break; xong++; try { const d1 = lech(await chup("kieu", (j) => { them(j); j.phu_de = undefined; j.studio.clips.find((c) => c.id === "ct1").chu.kieu = k; }), nen); if (!(d1 > 25)) hong.push(k + " (không thấy chữ, lệch " + d1 + ")"); } catch (e) { hong.push(k + " " + String(e.message).slice(0, 160)); } }
  console.log(`== kiểu chữ: thử ${xong}/${KIEU.length}, hỏng ${hong.length}`, hong.join(" | ")); if (hong.length || xong < 30) throw new Error("KIỂU CHỮ HỎNG");
} finally { fs.writeFileSync(job, cu); }
