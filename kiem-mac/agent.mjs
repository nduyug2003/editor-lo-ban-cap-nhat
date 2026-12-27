// Phần AI Agent trên app ĐÃ CÀI (gói đã làm rối), đang mở: node agent.mjs <cổng> . Không đăng nhập, không gọi mô hình.
// HOME phải là thư mục nhà giả: phép thử này ghi cấu hình của ba agent.
import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import readline from "node:readline"; import { spawn, spawnSync } from "node:child_process";
const G = `http://127.0.0.1:${process.argv[2] || 5180}`, nha = os.homedir(), win = process.platform === "win32"; if (!process.env.GITHUB_ACTIONS && !/thu|khach|nha/i.test(path.basename(nha))) throw new Error("HOME không phải nhà giả: " + nha);
const app = async (u, b) => { const r = await fetch(G + u, b ? { method: "POST", headers: { "x-editor": "1" }, body: JSON.stringify(b) } : undefined), j = await r.json(); if (!r.ok) throw new Error(u + ": " + j.loi); return j; };
const env = { ...process.env, CODEX_HOME: path.join(nha, ".codex") }; for (const k of Object.keys(env)) if (/^(CLAUDE|ANTHROPIC|MCP_)/.test(k)) delete env[k];
const tat = (p) => (win ? spawnSync("taskkill", ["/pid", String(p.pid), "/t", "/f"]) : p.kill());
const noiDay = (p) => { const cho = new Map(); let so = 0; readline.createInterface({ input: p.stdout }).on("line", (l) => { let j; try { j = JSON.parse(l); } catch { return; } cho.get(j.id)?.(j); });
  return (method, params) => Promise.race([new Promise((r) => { const id = ++so; cho.set(id, r); p.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n"); }), new Promise((_, r) => setTimeout(() => r(new Error("hết giờ: " + method)), 60000).unref())]); };

// 1. Bấm Kết nối cho cả ba, cấu hình khách đang có phải còn nguyên
const f = { claude: path.join(nha, ".claude.json"), codex: path.join(nha, ".codex", "config.toml"), agy: path.join(nha, ".gemini", "config", "mcp_config.json") };
for (const x of [".claude", ".codex", ".gemini/config"]) fs.mkdirSync(path.join(nha, x), { recursive: true });
fs.writeFileSync(f.claude, '{"theme":"dark","mcpServers":{"cua-khach":{"command":"node","args":["-v"]}}}'); fs.writeFileSync(f.codex, 'model = "x-cua-khach"\n'); fs.writeFileSync(f.agy, '{"mcpServers":{"cua-khach":{"command":"node","args":["-v"]}}}');
for (const id of Object.keys(f)) await app("/api/agent/noi", { id });
assert.deepEqual((await app("/api/agent/ds")).ds.map((x) => x.noi), ["dung", "dung", "dung"]); for (const id of Object.keys(f)) assert.match(fs.readFileSync(f[id], "utf8"), /cua-khach/); console.log("✓ kết nối một chạm cả ba, giữ cấu hình của khách");

// 2. Agent thật bắt tay (có cài thì thử)
const co = (c) => spawnSync(c, ["--version"], { env, shell: win, encoding: "utf8" }).status === 0;
if (co("claude")) { const r = spawnSync("claude", ["mcp", "list"], { env, cwd: nha, shell: win, encoding: "utf8", timeout: 60000 }), d = (r.stdout + r.stderr).split("\n").find((l) => l.includes("dung-di")); assert.match(d || r.stdout + r.stderr, /Connected/); console.log("✓ Claude Code thật:", d.trim().slice(-40)); } else console.log("- không có Claude Code để thử");
if (co("codex")) { fs.writeFileSync(f.codex, fs.readFileSync(f.codex, "utf8").replace(/^model = .*\n/m, "")); const p = spawn("codex", ["app-server"], { env, cwd: nha, shell: win }), rpc = noiDay(p); await rpc("initialize", { clientInfo: { name: "thu", version: "1" } }); p.stdin.write('{"method":"initialized"}\n');
  const s = (await rpc("mcpServerStatus/list", {})).result.data.find((x) => x.name === "dung-di"); assert.ok(Object.keys(s.tools).length >= 14); console.log("✓ Codex thật thấy", Object.keys(s.tools).length, "lệnh"); tat(p); } else console.log("- không có Codex để thử");

// 3. Chạy đúng dòng lệnh app ghi cho Antigravity, rồi điều khiển app
const c = JSON.parse(fs.readFileSync(f.agy, "utf8")).mcpServers["dung-di"], m = spawn(c.command, c.args, { env }), rpc = noiDay(m); m.stderr.on("data", (x) => process.stderr.write(x));
const cc = async (name, a = {}) => { const r = (await rpc("tools/call", { name, arguments: a })).result, t = r.content[0].text; if (r.isError) throw new Error(name + ": " + t); return JSON.parse(t); };
assert.equal((await rpc("initialize", { protocolVersion: "2025-06-18", clientInfo: { name: "antigravity" } })).result.serverInfo.name, "dung-di"); m.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
const sk = path.join(nha, ".claude", "skills", "video-can"); fs.mkdirSync(path.join(sk, "scripts"), { recursive: true }); fs.writeFileSync(path.join(sk, "SKILL.md"), "---\nname: video-can\ndescription: Dựng video chỉ căn\n---\nTông xanh #25D3C0, chữ lớn. ".padEnd(600, "x ")); fs.writeFileSync(path.join(sk, "scripts", "dung.py"), "print(1)");
const a = await cc("nap_skill", { duong_dan: sk, phong_cach: { ten: "Chỉ căn", dang: "nguoi-noi", mau_nhan: "#25D3C0", khuon: [{ khi: "giá", y: 0.3, vao: "nhoe", dong: [{ vai: "chinh", font: "main", co: 120, dam: 800, mau: "#25D3C0" }] }] } }); assert.ok((await cc("xem_app")).phong_cach.some((x) => x.id === a.id)); console.log("✓ nạp skill, phong cách nằm trong app");
const { job } = await cc("tao_du_an", { ten: "Agent tao " + Date.now() % 1e5, loai: "Người nói + tư liệu" }); await cc("ghi_yeu_cau", { du_an: job, phong_cach: a.id }); assert.equal((await cc("xem_du_an", { du_an: job })).phong_cach.ten, "Chỉ căn"); await assert.rejects(cc("lenh_khac", { du_an: job, lenh: "xoa" }), /chỉ người dùng/); console.log("✓ tạo dự án, chọn phong cách, không cho agent xoá");

// 4. Video đã dựng sẵn (nếu có): agent chèn hình, để lại cho Studio mở kiểm tiếp
const hinh = (j) => fs.readdirSync(path.dirname(path.dirname(j))).find((x) => /\.(png|jpe?g|mp4)$/i.test(x) && !/-edit|-studio/.test(x)), xong = (await app("/api/ed/ds")).map((x) => x.job).find((j) => { try { return JSON.parse(fs.readFileSync(j, "utf8")).studio?.clips?.length && hinh(j); } catch { return false; } });   // video motion, bản đồ có thể không có tệp hình nào
if (xong) { const doc = () => JSON.parse(fs.readFileSync(xong, "utf8")).studio.clips, n = doc().length, dir = path.dirname(path.dirname(xong)), h = hinh(xong);
  const chen = () => cc("sua_video", { du_an: xong, tra_loi: "Đã chèn hình.", loi_khach: "chèn hình", viec: [{ lam: "them_clip", du_lieu: { file: h, tu: 1, den: 2.5 } }] }); const k = await chen(); assert.deepEqual(k.loi, []); assert.equal(doc().length, n + 1); await cc("hoan_tac", { du_an: xong, moc: k.hoan_tac }); assert.equal(doc().length, n); await chen(); assert.equal(doc().length, n + 1); console.log("✓ sửa video đã dựng, hoàn tác, sửa lại:", path.basename(dir)); } else console.log("- chưa có video dựng sẵn để sửa");
for (const id of Object.keys(f)) await app("/api/agent/bo", { id }); assert.ok(!fs.readFileSync(f.claude, "utf8").includes("dung-di")); console.log("✓ gỡ kết nối"); tat(m); process.exit(0);
