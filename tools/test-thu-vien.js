// Kiểm thử ứng dụng chung "Sổ tay PCCC": trang chọn, năm sổ tay, nút "Sổ tay", offline, bản một tệp, công cụ TCVN 7568-14.
// Chạy từ thư mục gốc repo sau khi đã chạy tools/thu-vien.py:  node tools/test-thu-vien.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");

const ROOT = path.resolve(__dirname, ".."), DOCS = path.join(ROOT, "docs");
const IDS = ["qcvn06", "qcvn10", "qcvn02", "tcvn7568-14", "tcvn7336"];
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png" };

let ok = 0, fail = 0;
const check = (cond, msg) => { if (cond) ok++; else { fail++; console.log("✗ " + msg); } };

function serve() {
  // Giống GitHub Pages: trang nằm dưới /Pham/, thư mục trả về index.html
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (!p.startsWith("/Pham/")) { res.writeHead(404); return res.end(); }
    p = path.join(DOCS, p.slice(6));
    if (!p.startsWith(DOCS)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
    if (!fs.existsSync(p)) { res.writeHead(404); return res.end("404"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise(r => srv.listen(0, () => r(srv)));
}

(async () => {
  const srv = await serve();
  const BASE = `http://localhost:${srv.address().port}/Pham/`;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const errs = [];
  const watch = (p, tag) => {
    p.on("pageerror", e => errs.push(tag + ": " + e.message));
    p.on("console", m => { if (m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/ERR_(NAME|TUNNEL|PROXY|INTERNET)/.test(m.text())) errs.push(tag + " console: " + m.text()); });
  };

  // 1. PWA: trang chọn → từng sổ tay → nút Sổ tay về trang chọn
  const p = await ctx.newPage(); watch(p, "pwa");
  await p.goto(BASE);
  check((await p.locator("a.card").count()) === IDS.length, "trang chọn phải có " + IDS.length + " thẻ");
  for (const id of IDS) {
    await p.click(`a.card[data-id="${id}"]`);
    await p.waitForSelector(".lib-btn", { timeout: 10000 });
    check(new URL(p.url()).pathname === `/Pham/${id}/`, id + ": địa chỉ sổ tay");
    check((await p.locator("header.top .brand .lib-btn").count()) === 1, id + ": đúng một nút Sổ tay trong thanh đầu");
    check(((await p.textContent("#view")) || "").trim().length > 200, id + ": trang đầu sổ tay có nội dung");
    await p.click(".lib-btn"); await p.waitForSelector("a.card");
    check(await p.getAttribute("a.card.is-last", "data-id") === id, id + ": đánh dấu Mở gần nhất");
  }
  // manifest và biểu tượng tải được từ mọi trang
  for (const u of ["manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "sw.js"]) {
    const r = await p.request.get(BASE + u); check(r.ok(), "tải được " + u);
  }
  const man = await (await p.request.get(BASE + "manifest.webmanifest")).json();
  check(man.start_url === "./" && man.scope === "./", "manifest start_url, scope là thư mục gốc");
  for (const id of IDS) {
    await p.goto(BASE + id + "/");
    const links = await p.evaluate(() => [...document.querySelectorAll('link[rel=manifest],link[rel=apple-touch-icon]')].map(l => l.href));
    check(links.length === 2 && links.every(h => !h.includes("/" + id + "/")), id + ": dùng manifest, biểu tượng chung ở thư mục gốc");
  }

  // 2. Offline: service worker chung lưu sẵn cả năm sổ tay và trang hướng dẫn
  await p.goto(BASE);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(800);
  await ctx.setOffline(true);
  for (const u of ["", ...IDS.map(i => i + "/"), "tcvn7568-14/index.html", "huong-dan/"]) {
    try {
      await p.goto(BASE + u);
      const ready = u === "" ? "a.card" : u === "huong-dan/" ? "#tab-ios" : ".lib-btn";
      check(await p.locator(ready).count() > 0, "offline mở được /" + u);
    } catch (e) { check(false, "offline mở được /" + u + " (" + e.message.split("\n")[0] + ")"); }
  }
  await ctx.setOffline(false);

  // 3. TCVN 7568-14: tính ắc quy, checklist, tìm kiếm, liên kết mục
  const t = await ctx.newPage(); watch(t, "tcvn");
  await t.goto(BASE + "tcvn7568-14/#ac-quy");
  await t.fill("input[data-k=iqws]", "0,35"); await t.fill("input[data-k=ia]", "2,1");
  const aq = (await t.textContent("#aqRes")).replace(/\s+/g, " ");
  // C20 = 1,25 × (0,35 × 24 + 2 × 2,1 × 0,5) = 13,125 → làm tròn lên 13,13; IC = 1,25 × (1,75 + 1,05) / 24 = 0,146
  check(aq.includes("13,13 Ah") && aq.includes("0,146 A") && aq.includes("0,496 A"), "ắc quy: " + aq);
  await t.fill("input[data-k=tq]", "12");
  check((await t.textContent("#aqRes")).includes("thấp hơn yêu cầu"), "ắc quy: cảnh báo T_Q < 24 h");
  await t.fill("input[data-k=ia]", "-1");
  check(await t.locator("#aqRes .res.bad").count() === 1, "ắc quy: số âm báo lỗi");
  await t.fill("input[data-k=ia]", "abc");
  check(await t.locator("#aqRes .res.bad").count() === 1, "ắc quy: chữ báo lỗi");
  // nhập sai, nhập cực đoan: báo đúng ô, không ra ∞, NaN, -0
  for (const [o, want] of [[{ iqws: "1e999" }, "không hợp lệ ở IQWS"], [{ iqws: "Infinity" }, "không hợp lệ"], [{ iqws: "0x10" }, "không hợp lệ"],
    [{ iqws: "0,35", tq: "abc" }, "không hợp lệ ở TQ"], [{ tq: "", ia: "1", fc: "2,5,1" }, "không hợp lệ ở Fc."], [{ fc: "", iqws: "", ia: "" }, "Nhập IQWS và IA"],
    [{ iqws: "0.35", iqanc: "", ta: "", ia: "2.1" }, "13,13 Ah"], [{ iqws: "0", ia: "0" }, "C200,00 Ah"]]) {
    for (const [k, v] of Object.entries(o)) await t.fill(`input[data-k=${k}]`, v);
    const s = (await t.textContent("#aqRes")).replace(/\s+/g, " ");
    check(s.includes(want) && !/∞|NaN|-0,00/.test(s), "ắc quy " + JSON.stringify(o) + " → " + s.slice(0, 80));
  }
  await t.goto(BASE + "tcvn7568-14/#m6-2");
  const n = await t.locator("input[data-ck]").count();
  check(n === 17, "checklist có 17 mục (" + n + ")");
  await t.check('input[data-ck="m6-2-2"]'); await t.reload(); await t.waitForSelector(".progress");
  check((await t.textContent(".progress .pt")) === "1/17", "checklist nhớ sau khi tải lại");
  await t.click(".ck-reset");
  check((await t.textContent(".progress .pt")) === "0/17", "checklist Làm lại");
  for (const [q, want] of [["nut an", "Hộp nút ấn"], ["ac quy", "Tính ắc quy"], ["ASD", "kiểu hút"], ["dau bao khoi tren tran co dam", "Khoảng cách đầu báo"]]) {
    await t.goto(BASE + "tcvn7568-14/"); await t.fill("#q", q); await t.waitForTimeout(150);
    const first = await t.locator(".hit b").first().textContent().catch(() => "");
    const all = (await t.locator(".hit b").allTextContents()).join(" | ");
    check(all.includes(want), `tìm “${q}” phải có “${want}” (được: ${first})`);
  }
  await t.fill("#q", "zzzzqqq"); check(await t.locator(".empty").count() === 1, "tìm không thấy hiện thông báo");
  for (let i = 1; i <= 6; i++) {
    await t.goto(BASE + "tcvn7568-14/#m" + i);
    check((await t.locator("h2.sec").count()) === 1, "mục " + i + " mở được");
  }
  // không tràn ngang ở 320 px, mọi trang
  await t.setViewportSize({ width: 320, height: 640 });
  for (const h of ["", "#m1", "#m2", "#m3", "#m4", "#m5", "#m6", "#ac-quy"]) {
    await t.goto(BASE + "tcvn7568-14/" + h);
    const w = await t.evaluate(() => document.documentElement.scrollWidth);
    check(w <= 320, "320 px không tràn ngang " + (h || "trang đầu") + " (" + w + ")");
  }
  // thanh đầu trang con không bị nút Sổ tay ép quá 2 dòng tiêu đề
  for (const u of ["qcvn06/#gian-phong", "qcvn06/#cong-trinh", "tcvn7568-14/#m4", "tcvn7568-14/#m6-2", "qcvn02/#m8-1", "qcvn02/#chon-bom", "qcvn10/"]) {
    await t.goto(BASE + u); await t.waitForTimeout(200);
    const h = await t.evaluate(() => Math.round(document.querySelector("#hdr").getBoundingClientRect().height));
    check(h <= 64, "320 px: tiêu đề thanh đầu " + u + " cao " + h + " px (≤ 64)");
  }
  // in: mở mọi khối đang gập
  await t.goto(BASE + "tcvn7568-14/#m3-1"); await t.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  check(await t.evaluate(() => [...document.querySelectorAll("details.blk")].every(d => d.open)), "in: mọi khối mục 3 được mở");
  for (const u of ["", ...IDS.map(i => i + "/")]) {
    await t.goto(BASE + u);
    const r = await t.evaluate(() => { const x = document.querySelector(".lib-btn, a.card"); const b = x.getBoundingClientRect(); return { w: document.documentElement.scrollWidth, right: b.right }; });
    check(r.w <= 320 && r.right <= 320, "320 px: /" + u + " không tràn, nút trong màn hình");
  }

  // 3b. Trang hướng dẫn cài lên điện thoại
  {
    await t.setViewportSize({ width: 390, height: 844 });
    await t.goto(BASE); await t.click("a.cai"); await t.waitForSelector("#tab-ios");
    check(new URL(t.url()).pathname === "/Pham/huong-dan/", "trang chọn → hướng dẫn cài");
    check(await t.isVisible("#ios") && !(await t.isVisible("#and")), "hướng dẫn: máy tính mặc định thẻ iPhone");
    await t.click("#tab-and");
    check(await t.isVisible("#and") && !(await t.isVisible("#ios")) && await t.getAttribute("#tab-and", "aria-selected") === "true", "hướng dẫn: chuyển thẻ Android");
    check(await t.locator("svg.qr path").count() === 1, "hướng dẫn: có mã QR");
    await t.click(".back"); await t.waitForSelector("a.card");
    check(new URL(t.url()).pathname === "/Pham/", "hướng dẫn: nút Sổ tay về trang chọn");
    for (const [ua, tab] of [["Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36", "#and"], ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1 Zalo iOS", "#ios"]]) {
      const c2 = await b.newContext({ userAgent: ua, viewport: { width: 320, height: 640 } }); const u = await c2.newPage(); watch(u, "hd");
      await u.goto(BASE + "huong-dan/"); await u.waitForSelector("#goiY");
      check(await u.isVisible(tab), "hướng dẫn: tự chọn thẻ " + tab + " theo máy");
      check(await u.evaluate(() => document.documentElement.scrollWidth <= 320), "hướng dẫn: 320 px không tràn ngang");
      if (tab === "#ios") check(/Zalo|nhắn tin/.test(await u.textContent("#goiY")), "hướng dẫn: nhắc mở bằng Safari khi xem trong Zalo");
      await c2.close();
    }
  }

  // 4. Bản một tệp (so-tay-pccc.html và bản iOS)
  for (const f of ["so-tay-pccc.html", "ios/SoTayPCCC/Web/index.html"]) {
    check(fs.readFileSync(path.join(ROOT, f), "utf8") === fs.readFileSync(path.join(ROOT, "so-tay-pccc.html"), "utf8"), f + " giống so-tay-pccc.html");
    const q = await ctx.newPage(); watch(q, f);
    await q.goto("file://" + path.join(ROOT, f));
    check((await q.locator("a.card").count()) === IDS.length, f + ": " + IDS.length + " thẻ");
    for (const id of IDS) {
      await q.click(`a.card[data-id="${id}"]`); await q.waitForSelector(".lib-btn");
      check(((await q.textContent("#view")) || "").trim().length > 200, f + " " + id + ": có nội dung");
      await q.fill("#q", { "tcvn7568-14": "cáp", tcvn7336: "đầu phun", qcvn02: "bơm dự phòng" }[id] || "thang"); await q.waitForTimeout(300);
      check(((await q.textContent("#view")) || "").length > 100, f + " " + id + ": tìm kiếm chạy");
      if (id === IDS[0] || id === "tcvn7336" || id === "qcvn02") {
        // Tải lại khi đang trong sổ tay: vẫn ở sổ tay đó, không lẫn trang chọn, tiêu đề đúng
        const tieuDe = await q.title();
        await q.reload(); await q.waitForSelector(".lib-btn"); await q.waitForTimeout(200);
        check((await q.locator("a.card").count()) === 0 && (await q.locator(".lib-btn").count()) === 1, f + " " + id + ": tải lại vẫn ở sổ tay, không lẫn trang chọn");
        check((await q.title()) === tieuDe && await q.evaluate(() => getComputedStyle(document.documentElement).visibility !== "hidden"), f + " " + id + ": tải lại hiện đúng trang");
      }
      await q.click(".lib-btn"); await q.waitForSelector("a.card");
    }
    await q.close();
  }

  check(errs.length === 0, "lỗi JavaScript: " + errs.join(" | "));
  console.log(`${ok}/${ok + fail} kiểm tra ứng dụng chung đạt`);
  await b.close(); srv.close();
  process.exit(fail ? 1 : 0);
})();
