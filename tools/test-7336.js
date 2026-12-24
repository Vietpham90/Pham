// node tools/test-7336.js <so-tay-tcvn-7336.html> [thư viện.html] [thư mục ảnh]
const { chromium } = require("playwright"), path = require("path");
const [, , f, lib, anh] = process.argv; let ok = 0, bad = 0;
const eq = (t, a, b) => { const x = JSON.stringify(a) === JSON.stringify(b); x ? ok++ : (bad++, console.log("SAI", t, "| ra:", JSON.stringify(a), "| đúng:", JSON.stringify(b))); };
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 390, height: 844 } }), err = [];
  p.on("pageerror", e => err.push(e.message));
  await p.goto("file://" + path.resolve(f));
  const T = o => p.evaluate(o => traThongSo(o), o), tron = (x, d) => +x.toFixed(d);
  // bảng trong công cụ khớp bảng hiển thị
  const lech = await p.evaluate(() => {
    const out = []; let so = 0; const d = document.createElement("div");
    const bang = tt => { d.innerHTML = SECS[2].subs.find(x => x.t.includes(tt)).html; return [...d.querySelector("table").rows].slice(1).map(r => [...r.cells].map(c => c.textContent)); };
    const c = (t, a, b) => { so++; const y = b === "–" ? null : parseFloat(b.replace(",", ".")); if ((a ?? null) !== y) out.push([t, a, b]); };
    bang("Bảng 1 —").slice(0, 5).forEach(r => { const b = B1[r[0]]; c("B1", b.i[0], r[1]); c("B1", b.i[1], r[2]); c("B1", b.q[0], r[3]); c("B1", b.q[1], r[4]); c("B1", b.s, r[5]); c("B1", b.t, r[6]); c("B1", b.l, r[7]); });
    [["cường độ phun", "i"], ["lưu lượng", "q"]].forEach(([t, k]) => {
      const cot2 = [["5", 0], ["5", 1], ["6", 0], ["6", 1], ["7", 1]], cot3 = [["1", 0], ["2", 0], ["2", 1], ["3", 0], ["3", 1], ["4.1", 0], ["4.1", 1], ["4.2", 1]];
      bang("7: " + t).forEach((r, n) => cot2.forEach(([g, a], m) => c("B2" + k, B2[g][k][a][n], r[m + 1])));
      bang("20 m: " + t).forEach((r, n) => cot3.forEach(([g, a], m) => c("B3" + k, B3[g][k][a][n], r[m + 1])));
    });
    bang("diện tích").forEach((r, n) => ["1", "2", "3", "4.1", "4.2"].forEach((g, m) => c("B3s", B3[g].s[n], r[m + 1])));
    [["dẫn khí", 0], ["hàn điện", 1]].forEach(([t, n]) => { d.innerHTML = SECS[7].subs.find(x => x.t.includes("Bảng B.2") && x.t.includes(t)).html; const hien = [...d.querySelectorAll("tr")].slice(1).map(r => [...r.cells].map(x => x.textContent.replace("*", "")).join("|")); KT[n][1].forEach(k => { so++; if (!hien.includes([k[0], k[1], k[2].toFixed(1), k[3]].join("|").replace(/\./g, ","))) out.push(["B.2", k]); }); });
    return { out, so };
  });
  eq("bảng công cụ = bảng hiển thị", lech.out, []); console.log("ô bảng đối chiếu:", lech.so);
  let r = await T({ g: "2", a: 0, h: 4, tt: null, l: 3.5, tai: 0 }); eq("N2", [r.i, r.q, r.s, r.t, r.v, r.n], [.12, 30, 120, 60, 108, 10]);
  r = await T({ g: "1", a: 0, h: 3, tt: 30, l: 4, tai: 0 }); eq("N1 K=0,5", [r.q, r.v, r.n], [5, 9, 2]);
  r = await T({ g: "2", a: 0, h: 9.99, tt: null, l: null, tai: 2 }); eq("N2 x2,5", [tron(r.i, 3), r.q], [.3, 75]);
  r = await T({ g: "3", a: 0, h: 10, tt: null, l: null, tai: 0 }); eq("biên 10 m", [r.i, r.q, r.s], [.26, 70, 132]);
  r = await T({ g: "3", a: 0, h: 12, tt: null, l: null, tai: 0 }); eq("biên 12 m", r.q, 70);
  r = await T({ g: "3", a: 0, h: 12.1, tt: null, l: null, tai: 0 }); eq("trên 12 m", r.q, 85);
  r = await T({ g: "5", a: 0, h: 10, hx: 4, tt: null, l: 3, tai: 0 }); eq("kho 10 m không tăng", [r.i, r.q, r.n], [.32, 60, 10]);
  r = await T({ g: "5", a: 0, h: 13, hx: 5.5, tt: null, l: 3.2, tai: 0 }); eq("kho 13 m +20 %", [tron(r.i, 3), tron(r.q, 3), !!r.canh], [.48, 90, true]);
  r = await T({ g: "7", a: 1, h: 6, hx: 1, tt: null, l: null, tai: 0 }); eq("N7 bọt", [r.i, r.q, r.t, r.v], [.1, 18, 25, 27]);
  eq("chặn", [!!(await T({ g: "7", a: 0, h: 5, hx: 2 })).loi, !!(await T({ g: "1", a: 1, h: 5 })).loi, !!(await T({ g: "2", a: 0, h: 20.1 })).loi, !!(await T({ g: "5", a: 0, h: 9, hx: 5.6 })).loi], [true, true, true, true]);
  const s = await p.evaluate(() => [dauPhun(.12, 3.5, 80, null), dauPhun(.08, 3, 80, .05), doanOng(ONG.find(o => o.dn === 100), 30, 20)]);
  eq("K80 ở 1 bar = 80 l/min", tron(await p.evaluate(() => dauPhun(0.0001, 1, 80, .1).q * 60), 6), 80);
  eq("đầu phun", [tron(s[0].qc, 3), tron(s[0].p, 4), s[1].p], [1.47, .1216, .05]);
  eq("ống DN100", [tron(s[2].v, 2), tron(s[2].dp, 4)], [3.4, .0346]);
  eq("nhập số", await p.evaluate(() => ["1.200", "0,35", "0.350", "abc", "", "-3", "1.234,5"].map(x => { const v = num(x); return v !== v ? "NaN" : v; })), [1200, .35, .35, "NaN", null, "NaN", 1234.5]);
  // đủ cường độ nhưng thiếu lưu lượng phải cảnh báo; RTI theo 5.2.19; đủ ống Bảng B.2
  r = await T({ g: "2", a: 0, h: 4, tt: null, l: 4, tai: 0 }); eq("bình quân đầu phun", [r.n, tron(r.qd, 2), r.qtb, /15,4 l\/s, nhỏ hơn 30/.test(r.ghi[0])], [8, 1.92, 3.75, true]);
  r = await T({ g: "3", a: 0, h: 4, tt: 9, l: 1.5, tai: 0 }); eq("bình quân khi giảm K", [r.n, r.q, tron(r.qtb, 3)], [4, 4.5, 1.125]);
  const rti = async o => (await T(o)).ghi.filter(x => x.includes("RTI")).length;
  eq("RTI", [await rti({ g: "7", a: 1, h: 6, hx: 1 }), await rti({ g: "4.2", a: 1, h: 6 }), await rti({ g: "5", a: 0, h: 6, hx: 1 }), await rti({ g: "2", a: 0, h: 11 }), await rti({ g: "2", a: 0, h: 10 })], [1, 1, 1, 1, 0]);
  eq("ống B.2", await p.evaluate(() => [ONG.length, new Set(ONG.map(o => o.id)).size, SECS[7].subs.filter(x => x.t.includes("Bảng B.2")).reduce((n, x) => n + x.html.split("<tr>").length - 2, 0)]), [34, 34, 34]);
  // giao diện
  const rong = async t => eq("tràn ngang " + t, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const ids = await p.evaluate(() => ["home", "tra-thong-so", "thuy-luc", ...SECS.map(s => s.id), ...SECS.flatMap(s => s.subs.map(x => x.id))]);
  for (const w of [320, 390, 1024]) { await p.setViewportSize({ width: w, height: 844 }); for (const id of ids) { await p.evaluate(i => go(i), id); await p.waitForTimeout(5); await rong(w + " " + id); } }
  await p.setViewportSize({ width: 390, height: 844 });
  for (const [q, m] of [["gara", "m2-"], ["cach tuong", "m4-"], ["may mac", "m2-"], ["REI 45", "m7-"], ["1200", "m4-"], ["K80", "m8-2"], ["zzz", ""]]) { await p.fill("#q", q); const g = await p.$$eval(".hit", a => a.map(x => x.dataset.go)); eq("tìm " + q, m ? g.some(x => x.startsWith(m)) : g.length === 0, true); }
  for (const [q, m] of [["bãi đỗ xe", "m2-2"], ["xưởng may", "m2-"], ["20m", "m4-"], ["hướng xuống", "m4-"]]) { await p.fill("#q", q); eq("tìm " + q, (await p.$$eval(".hit", a => a.map(x => x.dataset.go))).some(x => x.startsWith(m)), true); }
  await p.fill("#q", "gara"); await p.click(".hit"); await p.waitForSelector("h2.sec"); eq("mở kết quả thì xóa ô tìm", await p.inputValue("#q"), ""); await p.goBack(); await p.waitForSelector(".hit"); eq("quay lại kết quả tìm", await p.inputValue("#q"), "gara");
  await p.click('[data-nav="home"]'); eq("về mục lục sau khi tìm", [await p.locator(".hit").count(), await p.locator(".toc").count(), await p.inputValue("#q")], [0, 1, ""]);
  await p.evaluate(() => { location.hash = "%"; }); await p.waitForTimeout(50); eq("địa chỉ hỏng về mục lục", await p.locator(".toc").count(), 1);
  await p.evaluate(() => { store.set("tl", { o: "8" }); go("thuy-luc"); }); eq("số liệu lưu từ bản 1.0", await p.inputValue("#f-o"), "114x4");
  await p.evaluate(() => go(CK_ID)); await p.check("input[data-ck]"); await p.reload(); eq("checklist lưu", await p.isChecked("input[data-ck]"), true);
  await p.evaluate(() => go("tra-thong-so")); await p.selectOption("#f-g", "5"); await p.fill("#f-h", "abc"); eq("báo lỗi", await p.isVisible(".res.bad"), true);
  await p.fill("#f-h", "12"); await p.reload(); eq("nhớ số liệu", await p.inputValue("#f-h"), "12");
  if (anh) for (const [id, t] of [["home", 0], ["tra-thong-so", 0], ["thuy-luc", 0], ["m3", 0], ["m4", 0], ["m5", 0], ["m7-4", 0], ["m8", 0]]) { await p.evaluate(i => go(i), id); await p.waitForTimeout(60); await p.screenshot({ path: anh + "/" + id + ".png" }); }
  if (lib) {
    const q = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); q.on("pageerror", e => err.push("TV: " + e.message));
    await q.goto("file://" + path.resolve(lib)); if (anh) await q.screenshot({ path: anh + "/thu-vien.png", fullPage: true });
    const the = await q.$$eval("a.card", a => a.map(x => x.dataset.id)); eq("5 thẻ", the, ["qcvn06", "qcvn10", "qcvn02", "tcvn7568-14", "tcvn7336"]);
    for (const id of the) {
      await q.click(`a.card[data-id="${id}"]`); await q.waitForSelector(".lib-btn"); eq("mở " + id, (await q.title()).length > 5 && await q.locator("#view").innerText().then(t => t.length > 200), true);
      if (id === "tcvn7336") { await q.click('[data-go="tra-thong-so"]'); eq("công cụ trong thư viện", await q.isVisible(".res dd.big"), true); }
      const ten = await q.title(); await q.reload(); await q.waitForSelector(".lib-btn"); eq("tải lại vẫn ở " + id, [await q.title(), await q.locator("a.card").count(), await q.isVisible(".lib-btn")], [ten, 0, true]);
      await q.click(".lib-btn"); await q.waitForSelector("a.card");
    }
  }
  eq("lỗi script", err, []); console.log(`Đạt ${ok}, sai ${bad}`); await br.close(); process.exit(bad ? 1 : 0);
})();
