// CỔNG KIỂM TRƯỚC KHI PHÁT HÀNH: node cong-kiem.mjs <thư mục gói đã đóng, có edit-bds-map-test> [lọc tên ca]
// Dựng thử đủ 5 dạng video x mọi phong cách trên dự án mẫu tự tạo, AI giả, không mạng, không tài khoản, không tốn token. Có ca trượt thì thoát mã 1.
// AI giả: hong = không trả lời · rong = trả lời mà không chọn gì · giua = lập kế hoạch tốt rồi hỏng lúc dựng · mot-noi = video bản đồ đứng mãi một nơi · bay-canh = Motion Graphic: AI bày cảnh, chữ hiện muộn, chỉ dùng một ảnh
// APP=<thư mục mã nguồn> thì soi mã đó, các bộ dựng vẫn lấy trong gói. GIU=1 giữ lại dự án thử để xem.
// Không vẽ video: chỉ soi bản dựng (job.json) và kế hoạch bản đồ (y-do.json). Chép lời, vẽ bản đồ, chụp cảnh là giả.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process"; import { fileURLToPath, pathToFileURL } from "node:url";
const TOI = fileURLToPath(import.meta.url), [goi, ...con] = process.argv.slice(2), GOI = path.resolve(goi || "."), APP = process.env.APP || path.join(GOI, "edit-bds-map-test"), DAI = 16;
const TEN = "CONG KIEM", SDT = "0912345678", NOI = ["Bến Thành", "Thảo Điền"];
const KET = con[0] === "--ca" && JSON.parse(con[3]).ai === "rong" ? "Giá bán hiện tại từ sáu tỷ cho căn hai phòng ngủ." : "Giá bán từ sáu tỷ, liên hệ mình để xem nhà.";   // hai kiểu câu cuối: thường và lời mời
const CAU = ["Xin chào các anh chị, hôm nay mình giới thiệu một dự án mới.", "Dự án nằm ngay khu đô thị Sala rất dễ tìm.", "Hồ bơi và công viên nằm ngay dưới sảnh.", "Từ đây đi Bến Thành chỉ mất mười phút.", "Đi Thảo Điền cũng rất gần và thuận tiện.", KET];
const CHU = (() => { const w = CAU.flatMap((c, cau) => c.split(" ").map((x) => ({ w: x, cau }))), b = (DAI - 0.8) / w.length; return w.map((x, i) => ({ ...x, s: +(0.3 + i * b).toFixed(2), e: +(0.3 + (i + 0.9) * b).toFixed(2) })); })();
const HINH = { "ho-boi.jpg": { loai: "phoi-canh", mo_ta: "Hồ bơi và công viên của dự án" }, "toan-canh.mp4": { loai: "flycam", mo_ta: "Toàn cảnh dự án nhìn từ trên cao", dai: 5, hinh: true, tieng: false }, "co-nguon.jpg": { loai: "canh-quay", mo_ta: "Sảnh dự án", loi: "Có chữ / logo kênh khác. Cần xin phép", chu_thay: "Ảnh: Nguyễn Văn A" },
  "kenh-khac.jpg": { loai: "canh-quay", mo_ta: "Đường nội khu", loi: "Có logo kênh khác. Cần xin phép", chu_thay: "KENH NHA DAT" } };

if (con[0] !== "--ca") await chinh(); else await motCa(...con.slice(1));

async function chinh() {
  for (const f of ["editor.mjs", "ai.mjs", "phong-cach-dung.mjs"]) if (!fs.existsSync(path.join(APP, f))) { console.error("CỔNG KIỂM: không thấy " + path.join(APP, f)); process.exit(2); }
  const W = fs.mkdtempSync(path.join(os.tmpdir(), "cong-kiem-")), ff = (...a) => { const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...a], { encoding: "utf8", windowsHide: true }); if (r.status) throw new Error("ffmpeg: " + r.stderr); }; let ma = 2;
  try {
    const M = path.join(W, "mau"); fs.mkdirSync(M); const v = (d) => ["-f", "lavfi", "-i", `testsrc2=s=360x640:r=30:d=${d}`], x = ["-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p"], a = ["-f", "lavfi", "-i", `sine=f=220:d=${DAI}`];
    ff(...v(DAI), ...a, ...x, "-c:a", "aac", path.join(M, "MC.mp4")); ff(...v(5), ...x, path.join(M, "toan-canh.mp4")); ff(...a, "-ar", "48000", path.join(M, "voice.wav"));
    for (const t of ["ho-boi.jpg", "co-nguon.jpg", "kenh-khac.jpg"]) ff(...v(1), "-frames:v", "1", path.join(M, t));
    ff("-f", "lavfi", "-i", "color=white:s=500x120,format=rgba", "-frames:v", "1", path.join(M, "logo.png"));
    const P = await import(pathToFileURL(path.join(APP, "phong-cach-dung.mjs"))), co = JSON.parse(fs.readFileSync(path.join(APP, "phong-cach-co-san.json"), "utf8")), cu = (Array.isArray(co) ? co : co.ds || Object.values(co)).filter((m) => m?.id), moi = P.phongMoi();
    const NN = "Người nói + tư liệu", BD = "Người nói + bản đồ", dang = [NN, BD, P.MOTION.id, P.KHONG_NOI, "Bản đồ"]; let ca = [];
    for (const d of dang) { const ds = d === "Bản đồ" ? [{ ten: "chung", id: "" }] : [...moi.filter((m) => P.hopDang(m, d)), ...(d === NN || d === BD ? cu : [])]; if (!ds.length) throw new Error(`dạng ${d} không có phong cách nào`);
      for (const m of ds) for (const ai of ["hong", "rong", "giua", ...(d === "Bản đồ" ? ["mot-noi"] : []), ...(d === P.MOTION.id ? ["bay-canh"] : [])]) ca.push({ d, id: m.id, ten: `${d} | ${m.ten} | ${ai}`, ai }); }
    if (con[0]) ca = ca.filter((c) => c.ten.toLowerCase().includes(con[0].toLowerCase())); if (!ca.length) throw new Error("không có ca nào khớp");
    const kq = [], cho = ca.map((c, i) => [i, c]), t0 = Date.now(), n = Math.max(1, Math.min(6, Math.floor(os.cpus().length / 2)));
    await Promise.all(Array.from({ length: n }, async () => { for (let x; (x = cho.shift()); ) { const [i, c] = x; kq[i] = { c, loi: await chayCa(c, path.join(W, "ca" + i), M) }; } }));
    const truot = kq.filter((k) => k.loi.length); for (const k of truot) console.log(`TRƯỢT  ${k.c.ten}\n${k.loi.map((l) => "       - " + l).join("\n")}`);
    console.log(`CỔNG KIỂM: ${kq.length - truot.length}/${kq.length} ca đạt, ${Math.round((Date.now() - t0) / 1000)} giây`); ma = truot.length ? 1 : 0;
  } catch (x) { console.error("CỔNG KIỂM hỏng: " + x.stack); } finally { if (process.env.GIU) console.log("giữ lại: " + W); else fs.rmSync(W, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
  process.exit(ma);
}
// mỗi ca một tiến trình, nhà riêng (USERPROFILE) để không đụng cài đặt, đăng nhập, danh bạ của máy
function chayCa(c, d, M) {
  fs.mkdirSync(path.join(d, "nha"), { recursive: true });
  return new Promise((ok) => { const p = spawn(process.execPath, [TOI, GOI, "--ca", d, M, JSON.stringify(c)], { env: { ...process.env, USERPROFILE: path.join(d, "nha"), HOME: path.join(d, "nha"), PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1" }, windowsHide: true }); let s = "";
    p.stdout.on("data", (x) => (s += x)); p.stderr.on("data", (x) => (s += x)); const h = setTimeout(() => p.kill(), 180000);
    p.on("close", (q) => { clearTimeout(h); fs.writeFileSync(path.join(d, "nhat-ky.txt"), s); const m = /^KQ=(.*)$/m.exec(s); ok(m ? JSON.parse(m[1]) : [`không chạy xong (mã ${q}): ${s.trim().split("\n").slice(-4).join(" / ").slice(0, 500)}`]); }); });
}

async function motCa(d, M, cj) {
  const c = JSON.parse(cj), { registerHooks } = await import("node:module"), aiF = pathToFileURL(path.join(APP, "ai.mjs")).href;
  let buocDung = false; const rong = (k) => (k?.enum ? k.enum[0] : k?.type === "object" ? Object.fromEntries(Object.entries(k.properties || {}).map(([t, v]) => [t, rong(v)])) : k?.type === "array" ? [] : k?.type === "boolean" ? false : /integer|number/.test(k?.type) ? 0 : "");
  const canh = (cau, loai, them) => ({ cau, tai: "", dai: 3, loai, nhan: CAU[cau].slice(0, 20), ...them });
  globalThis.aiGia = async (_he, nd, k) => {
    const p = k?.properties || {}; if (c.ai === "hong" || (c.ai === "giua" && buocDung)) throw new Error("AI giả không trả lời");
    if (c.ai === "rong") return rong(k);
    if (p.giu && p.canh) { const so = (f) => /\bT\d+/.exec(String(nd).split("\n").find((l) => /^T\d+ /.test(l) && l.includes(f)) || "")?.[0], tl = (cau, f) => (so(f) ? [canh(cau, "tu-lieu", { file: so(f), phim: "giua", chac: "cao" })] : []), bd = /bản đồ/i.test(c.d) ? [canh(1, "ban-do", { kieu: "dinh-vi" }), ...NOI.map((n, i) => canh(3 + i, "ban-do", { kieu: "duong-di", diem_den: n }))] : [];
      return { ...rong(k), giu: CAU.map((_, i) => i), canh: [...bd, ...tl(2, "ho-boi.jpg"), ...tl(5, "toan-canh.mp4")] }; }
    if (p.dia_danh && p.canh) return { ...rong(k), canh: CAU.map((_, i) => ({ ...rong(p.canh.items), cau: i, cam_tam: "khu-chinh", rong_km: 2 })) };
    if (c.ai === "bay-canh" && p.canh?.items?.properties?.cum) { const v = p.canh.items.properties.vat.items; return { canh: [...String(nd).matchAll(/^(\d+) \[[\d.]+ đến [\d.]+\] (.+)$/gm)].filter((_, i) => i % 2 === 0).map((m, i) => { const w = m[2].split(" "); return { ...rong(p.canh.items), cum: Number(m[1]), vat: [{ ...rong(v), loai: "chu", chu: w.slice(0, 3).join(" "), khi: w.slice(-1)[0] }, ...(i === 1 ? [{ ...rong(v), loai: "anh", anh: 1, khi: w[0] }] : [])] }; }) }; }
    const r = rong(k); for (const [t, v] of Object.entries(p)) if (v.type === "array" && v.items?.properties?.hop) r[t] = Array.from({ length: 8 }, (_, i) => ({ ...rong(v.items), hop: true, file: "T" + (i + 1), so: i + 1, cau: 2 }));   // bước soát hình: hình nào cũng hợp
    return r;
  };
  const nguon = `export * from ${JSON.stringify(aiF + "?that")}; export const ai=(...a)=>globalThis.aiGia(...a), sanSang=async()=>{}, daDangNhap=async()=>true, chayAgent=async()=>{throw new Error("không dùng agent")}, dangDung=()=>"agy", coWeb=()=>false, tim=(x)=>x==="agy"?"gia":null;`;
  registerHooks({ resolve: (s, x, n) => { const r = n(s, x); return r.url === aiF ? { url: "data:text/javascript," + encodeURIComponent(nguon), shortCircuit: true } : r; } });
  globalThis.fetch = async () => { throw new Error("cổng kiểm không dùng mạng"); };
  const docJson = (p, m = null) => { try { return JSON.parse(fs.readFileSync(p, "utf-8")); } catch { return m; } }, ghiJson = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 1)); };
  const probe = (p) => { const x = JSON.parse(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", p], { encoding: "utf-8", windowsHide: true }).stdout || "{}"), v = x.streams?.find((s) => s.codec_type === "video"); return { dai: Number(x.format?.duration) || 0, w: v?.width || 1080, h: v?.height || 1920 }; };
  const that = (cmd, ar, o) => new Promise((ok, no) => { const p = spawn(cmd, ar, { ...o, windowsHide: true }); let s = "", e = ""; p.stdout.on("data", (x) => (s += x)); p.stderr.on("data", (x) => (e += x)); p.on("error", no); p.on("close", (q) => (q ? no(new Error(`${path.basename(String(ar[0]))}: ${e.slice(-400)}`)) : ok(s))); });
  const phimGia = (ra, giay) => { fs.mkdirSync(path.dirname(ra), { recursive: true }); return that("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", `testsrc2=s=360x640:r=30:d=${giay}`, "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", ra], {}); };
  let yDo = null; const log = [];
  const chay = async (cmd, ar = [], { im, han, yen, ...o } = {}) => { const s = ar.map(String), co = (t) => s.some((x) => x.endsWith(t));
    if (co("chep_loi.py")) { ghiJson(path.join(s[s.findIndex((x) => x.endsWith("chep_loi.py")) + 2], "loi.json"), { tu: CHU.map(({ w, s, e }) => ({ w, s, e, c: 0.9 })) }); return ""; }
    if (co("nghe_vap.py")) { ghiJson(s.at(-1), CHU.map((x) => [x.w.toLowerCase(), x.s])); return ""; }
    if (co("khung.mjs")) return "";
    if (co("lam.py")) { if (co("--tra")) return "KQ={}"; const pr = s[2]; yDo = docJson(s[1]); ghiJson(path.join(pr, "src", "ke-hoach.json"), yDo); ghiJson(path.join(pr, "public", "ban-do.json"), { bien: [], layers: [] }); return ""; }
    if (co("lop.mjs")) { ghiJson(path.join(s[1], "out", "lop.json"), []); return ""; }
    if (s.includes("render")) { await phimGia(path.join(o.cwd, "out", "ho-so.mp4"), yDo.canh.reduce((a, x) => a + x.giay, 0)); return ""; }
    if (s.some((x) => /^data[\\/]|[\\/]ban-do-ho-so[\\/]data[\\/]/.test(x))) throw new Error("cổng kiểm không tra bản đồ");
    const t0 = Date.now(); try { return await that(cmd, s, o); } finally { log.push(`${((Date.now() - t0) / 1000).toFixed(1)}s ${path.basename(cmd)} ${s.map((x) => path.basename(x)).join(" ").slice(0, 90)}`); } };
  const VIDEO = path.join(d, "duan"), D = path.join(VIDEO, "mau"), job = path.join(D, "_edit", "job.json"), kin = !/^Người nói/.test(c.d); let viecCho = null; const viec = { cho: [1], log: [], dung: false, tien: null }, keHoachPath = (j) => path.join(path.dirname(j), "ban-do.json");
  const loi = [], bao = (x) => loi.push(x);
  try {
    fs.mkdirSync(D, { recursive: true }); const tieng = kin ? "voice.wav" : "MC.mp4"; for (const t of [...Object.keys(HINH), "logo.png", tieng]) fs.copyFileSync(path.join(M, t), path.join(D, t));
    const L = await import(pathToFileURL(path.join(APP, "lien-he.mjs"))); fs.mkdirSync(L.D_LH, { recursive: true }); const lg = "logo-0123456789ab.png"; fs.copyFileSync(path.join(M, "logo.png"), path.join(L.D_LH, lg));
    const E = await import(pathToFileURL(path.join(APP, "editor.mjs")));
    const ed = E.taoEditor({ VIDEO, EDIT_SKILL: path.join(GOI, "edit-bds", "edit-bds"), MAP_SKILL: path.join(GOI, "edit-bds-ban-do", "edit-bds-ban-do"), MAP_GOC: d, HS_NM: NM(), HS_WORK: path.join(d, "ho-so"), HERE: APP, PY: PY(), docJson, ghiJson, probe, viec, chay, keHoachPath,
      ghiLog: (x) => log.push(String(x)), xepViec: (_t, fn) => { viecCho = fn(); viecCho.catch(() => {}); }, dungViec() {}, studioDangMo: () => null, theoDoi() {}, geocode: () => ({}), toaDo: () => null, async damBaoPy() {}, baoLoi() {}, xuatDut() {}, guiPhongCach() {},
      async dungClip(j, id) { const k = docJson(keHoachPath(j)), m = k.muc.find((y) => y.id === id); m.dai_clip = +(m.den - m.tu + 0.2).toFixed(2); m.clip = path.join(d, "clip", id + ".mp4"); await phimGia(m.clip, m.dai_clip); ghiJson(keHoachPath(j), k); } });
    ghiJson(path.join(D, "_edit", "editor.json"), { v: 1, tao: Date.now(), buoc: 1, ten: "mau", yeu_cau: { loai: c.d, thoi_luong: "Giữ nguyên", giong: "thu", nho: "", ghi_chu: "", y_chinh: "", kho: false, phong_mau: c.id }, kich_ban: CAU.join(" "), sua: Date.now(), ho_so: { tom_tat: "Dự án mẫu", can: [] },
      thong_tin: { du_an: "Khu đô thị Sala", vi_tri: "Thủ Thiêm, TP.HCM", nen_ban_do: "tu-nhien", toa_do: "10.771368, 106.725922", vi_tri_duyet: true, khu: [{ khoa: "khu-chinh", ten: "Khu đô thị Sala", chinh: true, toa_do: [10.771368, 106.725922] }], chan_trang: { bat: false, ten: TEN, sdt: SDT, logo: { f: lg, tl: 4.17, nen: "", cx: 0.5, cy: 0.5, z: 1 } } },
      files: { ...Object.fromEntries(Object.entries(HINH).map(([k, v]) => [k, { chu_thay: "", hop_khi: "", tay: true, ...v }])), [tieng]: { loai: kin ? "ghi-am" : "nguoi-noi", dai: DAI, hinh: !kin, tieng: true, tay: true, mo_ta: "lời đọc" } } });
    const goiViec = async (viecGi, them = {}) => { viecCho = null; const r = await ed.tuyen({ method: "POST" }, "/api/ed/" + viecGi, new URLSearchParams(), async () => JSON.stringify({ job, ep: true, ...them }), (x) => x); viec.cho = []; if (!viecCho) throw new Error(`${viecGi} không chạy: ${JSON.stringify(r)}`); viec.cho = [1]; await viecCho; };
    viec.cho = []; await goiViec("phan-tich"); buocDung = true;
    { const p = path.join(D, "_edit", "editor.json"), e = docJson(p); e.thong_tin.vi_tri_duyet = true; ghiJson(p, e); }   // khách bấm Đúng vị trí
    viec.cho = []; await goiViec("dung-video");
    soi(docJson(job), docJson(path.join(D, "_edit", "editor.json")), yDo, c, D, bao);
    if (process.env.GIU) console.log(log.join("\n"));
  } catch (x) { bao(`app báo lỗi, không ra video: ${x.message}`); console.log(x.stack, log.join("\n")); }
  console.log("KQ=" + JSON.stringify(loi)); process.exit(0);
}
function NM() { const f = path.join(GOI, "_may", "engine-ban-do", "node_modules"); return f; }
function PY() { const f = path.join(GOI, "_runtime", "python", "python.exe"); return fs.existsSync(f) ? f : "python"; }

// ---------------- luật: thứ khách đã từng gặp ----------------
function toiNhat(f) { const r = spawnSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=0xF3EEE2:s=300x300", "-i", f, "-filter_complex", "[1]scale=200:-1[a];[0][a]overlay=50:50,format=gray", "-frames:v", "1", "-f", "rawvideo", "-"], { windowsHide: true }).stdout; return r?.length ? Math.min(...r) : 255; }
function soi(j, e, yDo, c, D, bao) {
  if (!j?.studio?.clips?.length) return bao("bản dựng trống"); const cl = j.studio.clips, dai = j.duration, gon = (s) => String(s).normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  // 1. hình khách đưa: lên video, hoặc nằm trong danh sách chưa dùng kèm lý do
  const s = JSON.stringify([cl, yDo?.canh || []]).replaceAll("\\\\", "/"), ghi = Object.fromEntries((e.ke_hoach?.chua_dung || []).map((x) => [x.f, x.ly_do]));
  for (const f of Object.keys(HINH)) if (!s.includes(f) && !ghi[f]?.trim()) bao(`${f} không lên video mà app không nói lý do`);
  // logo kênh khác: chỉ Bản đồ và Motion Graphic giữ lại và nói rõ; các dạng khác dùng như hình thường (đã soi ở vòng trên). Dòng ghi nguồn không bao giờ chặn hình
  if (["Bản đồ", "Motion"].includes(c.d)) { if (s.includes("kenh-khac.jpg")) bao("tự dùng ảnh có logo kênh khác"); else if (!/logo|kênh/i.test(ghi["kenh-khac.jpg"] || "logo")) bao(`ảnh có logo kênh khác nhưng app báo lý do khác: ${ghi["kenh-khac.jpg"]}`); }
  if (!s.includes("co-nguon.jpg") && /logo|kênh khác|xin phép|đọc không được/i.test(ghi["co-nguon.jpg"] || "")) bao(`ảnh chỉ có dòng ghi nguồn mà bị chặn: ${ghi["co-nguon.jpg"]}`);
  // 2. tên và số điện thoại có trên hình ở cuối video
  const cuoi = gon(JSON.stringify(cl.filter((x) => x.tu < dai - 0.3 && x.den > dai - 1.5).map((x) => [x.chu, x.mon, x.lop])) + JSON.stringify((j.canh || []).filter((x) => x.den > dai - 1.5))); if (!cuoi.includes(SDT)) bao("cuối video không có số điện thoại"); if (!cuoi.includes(gon(TEN))) bao("cuối video không có tên");
  { const lg = cl.find((x) => x.id === "logo-kenh"); if (e.mau?.ma === "ban-thao") { if (!lg) bao("không có logo"); else if (toiNhat(path.join(D, lg.nguon)) > 170) bao("logo trắng chìm vào nền giấy sáng"); } }   // chỉ Bản Thảo nền sáng
  // 3. không đoạn nào trống: phải có hình, người nói hoặc chữ; nền trơn và chuyển cảnh không tính
  const PHU = /^(mo-nen|mo-chuyen)$/, thay = cl.filter((x) => x.track !== "logo" && !/^(giong|nhac|sfx|pc-tieng)/.test(x.track) && !PHU.test(x.mon?.loai || "") && !/^lh/.test(x.track)); let t0 = null;
  for (let t = 0; t < dai + 0.05; t += 0.1) { const co = t < dai && thay.some((x) => x.tu <= t + 0.02 && x.den > t); if (!co && t < dai) t0 ??= t; else if (t0 != null) { if (t - t0 >= 0.5) bao(`trống hình từ ${t0.toFixed(1)} đến ${Math.min(t, dai).toFixed(1)} giây`); t0 = null; } }
  // 4. phong cách có phụ đề thì phụ đề phải chạy tới chữ cuối
  const an = cl.filter((x) => x.mon?.loai === "mo-phu-de"), pd = (j.phu_de?.an ? [] : j.phu_de?.tu || []), hien = (w) => { const m = (w.s + w.e) / 2; return pd.some((x) => gon(x.w) === gon(w.w) && Math.abs(x.s - w.s) < 0.3) || cl.some((x) => (x.chu || x.mon) && x.tu <= m && x.den >= m && gon(JSON.stringify(x.chu || x.mon)).includes(gon(w.w))); };
  const lech = (j.phu_de?.tu?.[0]?.s ?? CHU[0].s) - CHU[0].s, chu = j.phu_de?.tu?.length ? j.phu_de.tu : CHU.map((w) => ({ ...w, s: w.s + lech, e: w.e + lech })), co = chu.filter(hien).length / chu.length, duoi = chu.slice(-4);
  if (co >= 0.6 && duoi.some((w) => !hien(w))) bao(`phụ đề tắt trước câu cuối, mất chữ: ${duoi.filter((w) => !hien(w)).map((w) => w.w).join(" ")}`);
  // 5. bản đồ tới đủ nơi trong kế hoạch
  if (c.d === "Bản đồ") { const kh = new Set((e.ke_hoach?.canh || []).filter((x) => x.loai === "ban-do" && !x.bo && x.diem_den).map((x) => x.diem_den)); if (!yDo) bao("bản đồ đầy đủ không dựng được, app rơi về bản đơn giản"); else { const n = new Set(yDo.canh.map((x) => x.cam?.tam)).size; if (n < kh.size + 1 && kh.size) bao(`kế hoạch có ${kh.size + 1} nơi, bản đồ chỉ tới ${n}`); } }
  if (c.d === "Người nói + bản đồ" && !cl.some((x) => /map-/.test(x.nguon || ""))) bao("không có cảnh bản đồ nào");
}
