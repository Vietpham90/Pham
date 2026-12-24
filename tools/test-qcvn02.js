// node tools/test-qcvn02.js <so-tay-qcvn-02.html> [thư mục ảnh]
const { chromium } = require("playwright"), path = require("path");
const [, , f, anh] = process.argv; let ok = 0, bad = 0;
const eq = (t, a, b) => { const x = JSON.stringify(a) === JSON.stringify(b); x ? ok++ : (bad++, console.log("SAI", t, "| ra:", JSON.stringify(a), "| đúng:", JSON.stringify(b))); };
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 390, height: 844 } }), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.goto("file://" + path.resolve(f));
  // bảng trong công cụ khớp bảng hiển thị
  const l = await p.evaluate(() => {
    const d = document.createElement("div"), bang = t => { d.innerHTML = SECS.flatMap(s => s.subs).find(x => x.t.includes(t)).html; return [...d.querySelectorAll("tbody tr")].map(r => [...r.cells].map(c => c.textContent)); };
    const n = s => +s.replace(/\./g, "").replace(",", ".");
    return { a: bang("Phụ lục A —").map(r => [...r.slice(0, 6).map(n), ...r[6].split(" – ").map(n), n(r[7])]), PLA, b: bang("Bảng 2.4.1.2").map(r => [r[0], n(r[1]), n(r[2])]), DC };
  });
  eq("Phụ lục A", l.a, l.PLA); eq("Phụ lục A 21 dòng", l.a.length, 21); eq("Bảng 2.4.1.2", l.b, l.DC); eq("Bảng 2.4.1.2 25 dòng", l.b.length, 25);
  const C = (q, h, n) => p.evaluate(a => chonBom(...a), [q, h, n]);
  let r = await C(30, 70, 1); eq("30 l/s", [r.lp, r.a[0], r.a[1], r.a[2], r.dp, r.vo, r.q150, +r.h150.toFixed(3)], [1800, 1892, 125, 125, 1, 19, 45, 45.5]);
  eq("biên dòng bảng", [(await C(1892 / 60, 50, 1)).a[0], (await C(1893 / 60, 50, 1)).a[0], (await C(.5, 50, 1)).a[0]], [1892, 2839, 95]);
  eq("vượt bảng", [(await C(18925 / 60, 50, 1)).a[0], (await C(316, 50, 1)).a], [18925, null]);
  eq("dự phòng", [(await C(30, 50, 3)).dp, (await C(30, 50, 4)).dp], [1, 2]);
  eq("van vỏ bơm", [(await C(9462 / 60, 50, 1)).vo, (await C(160, 50, 1)).vo], [19, 25]);
  const K = b => p.evaluate(b => kiemBom(30, 100, b).map(x => x.ok), b);
  eq("đạt ở biên", await K({ h0: 101, h1: 100, h15: 65, qm: 45 }), [true, true, true, true]);
  eq("biên trên 140 %", await K({ h0: 140 }), [true]);
  eq("không đạt", await K({ h0: 140.1, h1: 99.9, h15: 64.9, qm: 44.9 }), [false, false, false, false]);
  eq("phẳng quá", await K({ h0: 100.9 }), [false]);
  eq("áp lực", await p.evaluate(() => { const r = datApLuc(10, 0.5); return [r.dung, r.bu, r.chinh, r.dp, ...r.van].map(x => +x.toFixed(2)); }), [12, 11, 10.5, 9.5, 12.1, 12.5]);
  eq("diesel", await p.evaluate(() => { const r = dieselP(100); return [r.dc, r.dau].map(x => +x.toFixed(6)); }), [110, 550]);
  // giao diện
  const ids = await p.evaluate(() => ["home", "chon-bom", "ap-luc", "dong-co", ...SECS.map(s => s.id), ...SECS.flatMap(s => s.subs.map(x => x.id))]);
  await p.evaluate(() => { go("chon-bom"); }); await p.fill("#f-h0", "90"); await p.fill("#f-h1", "72"); await p.fill("#f-h15", "50"); await p.fill("#f-qm", "48");
  eq("bơm đạt", (await p.textContent("#kq2")).includes("Đạt 2.2.2"), true); eq("vẽ đường", await p.locator("#kq2 svg .cvh").count(), 1);
  for (const w of [320, 390, 1024]) { await p.setViewportSize({ width: w, height: 844 }); for (const id of ids) { await p.evaluate(i => go(i), id); await p.waitForTimeout(5); eq("tràn ngang " + w + " " + id, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); } }
  await p.setViewportSize({ width: 390, height: 844 });
  eq("liên kết tới mục có thật", await p.evaluate(() => { const o = []; ["home", "chon-bom", "ap-luc", "dong-co"].forEach(i => { go(i); route(); document.querySelectorAll("[data-go]").forEach(b => { const t = b.dataset.go; if (!BY_SUB[t] && !SECS.some(s => s.id === t) && !["chon-bom", "ap-luc", "dong-co", "home"].includes(t)) o.push(t); }); }); return o; }), []);
  eq("không sót mã SVG", await p.evaluate(() => JSON.stringify(SECS).includes("@@")), false);
  for (const [q, m] of [["bom du phong", "m3-"], ["jockey", "m4-"], ["ac quy", "m6-"], ["REI 150", "m2-"], ["aptomat", "m7-"], ["16m", "m2-"], ["mccb", "m7-"], ["zzz", ""]]) { await p.evaluate(() => go("home")); await p.fill("#q", q); const g = await p.$$eval(".hit", a => a.map(x => x.dataset.go)); eq("tìm " + q, m ? g.some(x => x.startsWith(m)) : g.length === 0, true); }
  await p.evaluate(() => go(CK_ID)); await p.waitForSelector("input[data-ck]"); await p.check("input[data-ck]"); await p.reload(); eq("checklist lưu", await p.isChecked("input[data-ck]"), true);
  await p.evaluate(() => go("chon-bom")); await p.waitForSelector("#f-q");
  for (const [k, v] of [["q", "abc"], ["q", "-1"], ["q", ""], ["n", "1,5"], ["h", "0"]]) { const cu = await p.inputValue("#f-" + k); await p.fill("#f-" + k, v); eq("báo lỗi " + k + "=" + v, await p.locator("#kq1 .res.bad").count(), 1); await p.fill("#f-" + k, cu); }
  await p.fill("#f-q", "400"); eq("báo vượt Phụ lục A", (await p.textContent("#kq1")).includes("vượt dòng lớn nhất"), true);
  await p.fill("#f-q", "12,5"); await p.reload(); eq("nhớ số liệu", await p.inputValue("#f-q"), "12,5");
  await p.evaluate(() => go("ap-luc")); await p.waitForSelector("#f-p"); eq("áp suất tĩnh 0 hợp lệ", await p.locator("#kq .res.bad").count(), 0);
  await p.fill("#f-s", "x"); eq("áp suất tĩnh sai", await p.locator("#kq .res.bad").count(), 1); await p.fill("#f-s", "0"); eq("sửa lại thì hết lỗi", [await p.locator("#kq .res.bad").count(), await p.getAttribute("#f-s", "aria-invalid")], [0, null]);
  await p.fill("#f-p", "1"); eq("áp lực quá thấp", await p.locator("#kq .res.bad").count(), 1); await p.fill("#f-p", "7");
  if (anh) { await p.evaluate(() => go("chon-bom")); await p.fill("#f-q", "30"); for (const id of ["home", "chon-bom", "ap-luc", "dong-co", "m2-2", "m3-1", "m4-1", "m8-3", "m8-1"]) { await p.evaluate(i => go(i), id); await p.waitForTimeout(80); await p.screenshot({ path: anh + "/" + id + ".png", fullPage: ["chon-bom", "home"].includes(id) }); } }
  eq("lỗi script", err, []); console.log(`Đạt ${ok}, sai ${bad}`); await br.close(); process.exit(bad ? 1 : 0);
})();
