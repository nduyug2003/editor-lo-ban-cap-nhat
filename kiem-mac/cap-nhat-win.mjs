// Bấm Cập nhật trong app (Windows): đang chạy bản cũ -> bản mới $TAG, so NỘI DUNG từng tệp. Chạy: node cap-nhat-win.mjs <thư mục cài> <thư mục tạm có goi.zip, sau/>
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { spawn, spawnSync } from "node:child_process";
const [G, CN] = process.argv.slice(2), MOI = process.env.TAG.slice(1), U = "http://localhost:5180", ngu = (ms) => new Promise((r) => setTimeout(r, ms)), bam = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const goi = async (u, b) => { const r = await fetch(U + u, b && { method: "POST", headers: { "x-editor": "1" }, body: "" }), t = await r.text(); if (!r.ok) throw new Error(u + " " + r.status + " " + t.slice(0, 300)); return JSON.parse(t); }, len = async (n) => { for (let i = 0; i < n; i++) { try { return await goi("/api/phien-ban"); } catch { await ngu(1000); } } throw new Error("app không lên"); };
http.createServer((q, s) => { const f = path.join(CN, path.basename(q.url)); if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader("Content-Length", fs.statSync(f).size); fs.createReadStream(f).pipe(s); }).listen(8099, "127.0.0.1");
fs.writeFileSync(path.join(CN, "ban-moi.json"), JSON.stringify({ ban: MOI, zip: "http://127.0.0.1:8099/goi.zip", sha256: bam(path.join(CN, "goi.zip")) }));
// mã đã làm rối: chỉ chuyển câu hỏi "có bản mới không" sang máy này
fs.writeFileSync(path.join(CN, "chuyen.mjs"), 'const f=globalThis.fetch;globalThis.fetch=(u,o)=>f(String(u).endsWith("/main/ban-moi.json")?"http://127.0.0.1:8099/ban-moi.json":u,o);');
fs.writeFileSync(path.join(G, "khach-giu.txt"), "moi"); const { pathToFileURL } = await import("node:url");
spawn("wscript.exe", [path.join(G, "EditorLo.vbs")], { detached: true, stdio: "ignore", env: { ...process.env, NODE_OPTIONS: "--import " + pathToFileURL(path.join(CN, "chuyen.mjs")).href } }).unref();
console.log("đang chạy", await len(120)); console.log(JSON.stringify(await goi("/api/cap-nhat")).slice(0, 300)); await goi("/api/cap-nhat/lam", 1);
let t; for (let i = 0; i < 300; i++) { t = await goi("/api/cap-nhat/tien").catch(() => null); if (t?.xong || t?.loi) break; await ngu(2000); } console.log(JSON.stringify(t).slice(0, 500)); if (!t?.xong) process.exit(1);
await goi("/api/cap-nhat/mo-lai", 1).catch(() => {}); await ngu(8000); const v = await len(120); console.log(v); if (v.ban !== MOI) throw new Error("vẫn là bản " + v.ban);
let n = 0, khac = []; const di = (d) => { for (const e of fs.readdirSync(path.join(CN, "sau", d), { withFileTypes: true })) { const r = path.join(d, e.name); if (e.isDirectory()) di(r); else if (e.name !== "cau-hinh.json") { n++; const f = path.join(G, r); if (!fs.existsSync(f) || bam(f) !== bam(path.join(CN, "sau", r))) khac.push(r); } } };
for (const d of ["edit-bds-map-test", "edit-bds", "ban-do-ho-so", "edit-bds-ban-do"]) di(d); console.log(`so ${n} tệp, khác ${khac.length}`, khac.slice(0, 20)); if (khac.length || !fs.existsSync(path.join(G, "khach-giu.txt"))) process.exit(1);
console.log("== Bấm Cập nhật lên " + MOI + ": mã mới đã vào máy, tệp của khách còn nguyên, ĐẠT"); process.exit(0);
