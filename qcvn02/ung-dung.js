/* Phần dữ liệu SECS và APP_VER do tools/build-so-tay.py chèn phía trên. */
const TEN = "QCVN 02:2020/BCA";
const view = document.getElementById("view"), hdr = document.getElementById("hdr"), backBtn = document.getElementById("backBtn");
const qEl = document.getElementById("q"), clearQ = document.getElementById("clearQ");
const HDR_HOME = hdr.innerHTML;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const store = {
  get(k, d) { try { const v = localStorage.getItem("qc02-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("qc02-" + k, JSON.stringify(v)); } catch (e) {} }
};
const BY_SUB = {}; SECS.forEach(s => s.subs.forEach(x => { BY_SUB[x.id] = s; }));

function setHeader(title) {
  if (title) { hdr.innerHTML = '<span class="tt">' + esc(title) + "</span><small>" + TEN + "</small>"; backBtn.hidden = false; }
  else { hdr.innerHTML = HDR_HOME; backBtn.hidden = true; }
}
function setNav(id) { document.querySelectorAll("nav.bottom button").forEach(b => b.setAttribute("aria-current", b.dataset.nav === id ? "page" : "false")); }

function renderHome() {
  setHeader(""); setNav("home");
  view.innerHTML = `
    <p class="intro">Tra cứu yêu cầu thiết kế, lắp đặt, nghiệm thu, bảo dưỡng trạm bơm nước chữa cháy theo QCVN 02:2020/BCA. Gõ từ khóa ở ô tìm (tìm được không dấu), hoặc chọn mục bên dưới.</p>
    <button class="cta" data-go="chon-bom"><b>Chọn bơm, đường ống</b><span>Nhập lưu lượng, cột áp → số bơm dự phòng, giới hạn đường đặc tính, cỡ ống và van theo Phụ lục A; kiểm tra bơm của hãng.</span></button>
    <button class="cta alt" data-go="ap-luc"><b>Cài đặt áp lực</b><span>Mức chạy, dừng bơm bù, chạy bơm chính, bơm dự phòng, mở van an toàn.</span></button>
    <button class="cta alt" data-go="dong-co"><b>Động cơ điện, diesel</b><span>Dòng bảo vệ quá tải, aptomat, công suất diesel, dung tích bình dầu.</span></button>
    <button class="cta alt" data-go="${CK_ID}"><b>Checklist kiểm tra hồ sơ thiết kế</b><span>Đánh dấu từng mục, tự lưu trên máy.</span></button>
    <p class="label">Mục lục</p>
    <ul class="toc">${SECS.map(s => `<li><button data-go="${s.id}"><span class="num">${s.n}</span><span><b>${esc(s.t)}</b><span class="d">${esc(s.d)}</span></span><svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg></button></li>`).join("")}</ul>
    <p class="disclaimer">Sổ tay tóm tắt để tra cứu, không thay thế quy chuẩn. Mỗi giá trị kèm số điều để đối chiếu nguyên văn QCVN 02:2020/BCA. Lưu lượng, cột áp yêu cầu: tra QCVN 10 và TCVN 7336.</p>
    <p class="ver"><b>Phiên bản ${APP_VER.so}</b> · cập nhật ${APP_VER.ngay}</p>`;
}

function renderSec(s, openId) {
  setHeader(s.n + ". " + s.t); setNav(openId === CK_ID || s.subs.some(x => x.id === CK_ID) ? CK_ID : "");
  const all = !openId || openId === s.id;
  view.innerHTML = `<h2 class="sec">${s.n}. ${esc(s.t)}</h2>` + (s.lead ? `<div class="lead">${s.lead}</div>` : "") +
    s.subs.map(x => `<details class="blk" id="${x.id}"${(all || openId === x.id) ? " open" : ""}><summary>${x.th}</summary><div class="bd">${x.ck ? '<div class="progress"><div class="bar"><i></i></div><span class="pt"></span><button type="button" class="ck-reset">Làm lại</button></div>' : ""}${x.html}</div></details>`).join("");
  initChecks();
  if (!all) { const el = document.getElementById(openId); if (el) setTimeout(() => el.scrollIntoView({ block: "start" }), 0); }
}

function initChecks() {
  const st = store.get("ck", {});
  const boxes = view.querySelectorAll("input[data-ck]");
  if (!boxes.length) return;
  boxes.forEach(b => { b.checked = !!st[b.dataset.ck]; });
  const upd = () => {
    const done = [...boxes].filter(b => b.checked).length;
    view.querySelectorAll(".progress").forEach(p => { p.querySelector("i").style.width = (100 * done / boxes.length) + "%"; p.querySelector(".pt").textContent = done + "/" + boxes.length; });
  };
  boxes.forEach(b => b.addEventListener("change", () => { const s = store.get("ck", {}); if (b.checked) s[b.dataset.ck] = 1; else delete s[b.dataset.ck]; store.set("ck", s); upd(); }));
  view.querySelectorAll(".ck-reset").forEach(r => r.addEventListener("click", () => { store.set("ck", {}); boxes.forEach(b => { b.checked = false; }); upd(); }));
  upd();
}

/* ---------- Số kiểu Việt Nam ---------- */
// "0,35", "1.234,5"; cũng nhận "0.35". Ô trống → null, sai → NaN.
const num = s => {
  s = String(s == null ? "" : s).replace(/\s/g, "");
  if (!s) return null;
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d+([.,]\d+)?$/.test(s)) s = s.replace(",", ".");
  else return NaN;
  const x = Number(s); return isFinite(x) ? x : NaN;
};
const fmt = (x, d) => x.toLocaleString("vi-VN", { minimumFractionDigits: 0, maximumFractionDigits: d });
const upTo = (x, d) => Math.ceil(x * 10 ** d - 1e-7) / 10 ** d; // làm tròn lên (thiên an toàn)

/* ---------- Khung nhập liệu dùng chung ---------- */
const fIn = (k, t, u, v) => `<label class="fld" data-f="${k}"><span>${t}<small>${u}</small></span><input id="f-${k}" inputmode="decimal" data-k="${k}" value="${esc(v)}" autocomplete="off"></label>`;
const fSel = (k, t, u, v, ops) => `<label class="fld wide" data-f="${k}"><span>${t}<small>${u}</small></span><select id="f-${k}" data-k="${k}">${ops.map(([a, b]) => `<option value="${a}"${String(v) === String(a) ? " selected" : ""}>${esc(b)}</option>`).join("")}</select></label>`;
const hop = (cls, h) => `<div class="res${cls}" role="status">${h}</div>`;
const dong = (t, v, big) => `<dt>${t}</dt><dd${big ? ' class="big"' : ""}>${v}</dd>`;
function docO(list) { // list: [khóa, tên, bắt buộc, chỉ dương]
  const x = {}, bad = [], miss = [];
  list.forEach(([k, ten, req]) => {
    const el = view.querySelector(`[data-k="${k}"]`), v = num(el.value); el.removeAttribute("aria-invalid");
    if (v === null) { x[k] = null; if (req) miss.push(ten); }
    else if (isNaN(v) || v <= 0) { bad.push(ten); el.setAttribute("aria-invalid", "true"); }
    else x[k] = v;
  });
  if (bad.length) return { err: `Số không hợp lệ ở ${bad.join(", ")}. Nhập số dương, dùng dấu phẩy cho phần thập phân, ví dụ 3,6.` };
  if (miss.length) return { err: `Nhập ${miss.join(", ")} để tính.` };
  return x;
}
function gan(key, calc) {
  const run = () => { const o = {}; view.querySelectorAll("[data-k]").forEach(i => { o[i.dataset.k] = i.value; }); store.set(key, o); calc(); };
  view.querySelectorAll("[data-k]").forEach(i => i.addEventListener(i.tagName === "SELECT" ? "change" : "input", run));
  calc();
}

/* ---------- Phụ lục A, Bảng 2.4.1.2 ---------- */
// [lưu lượng l/phút, ống hút, ống đẩy, van an toàn, ống xả van an toàn, thiết bị đo, số van vòi, cỡ van vòi, ống ra van vòi]
const PLA = [[95, 25, 25, 19, 25, 32, 1, 38, 25], [189, 38, 32, 32, 38, 50, 1, 38, 38], [379, 50, 50, 38, 50, 65, 1, 65, 65], [568, 65, 65, 50, 65, 75, 1, 65, 65], [757, 75, 75, 50, 65, 75, 1, 65, 65],
  [946, 85, 75, 50, 65, 85, 1, 65, 75], [1136, 100, 100, 65, 85, 85, 1, 65, 75], [1514, 100, 100, 75, 125, 100, 2, 65, 100], [1703, 125, 125, 75, 125, 100, 2, 65, 100], [1892, 125, 125, 75, 125, 125, 2, 65, 100],
  [2839, 150, 150, 100, 150, 125, 3, 65, 150], [3785, 200, 150, 100, 200, 150, 4, 65, 150], [4731, 200, 200, 150, 200, 150, 6, 65, 200], [5677, 200, 200, 150, 200, 200, 6, 65, 200], [7570, 250, 250, 150, 250, 200, 6, 65, 200],
  [9462, 250, 250, 150, 250, 200, 8, 65, 250], [11355, 300, 300, 200, 300, 200, 12, 65, 250], [13247, 300, 300, 200, 300, 250, 12, 65, 300], [15140, 350, 300, 200, 350, 250, 16, 65, 300], [17032, 400, 350, 200, 350, 250, 16, 65, 300], [18925, 400, 350, 200, 350, 250, 20, 65, 300]];
// [Hp, kW, A]
const DC = [["1", .74, 20], ["1½", 1.12, 27], ["2", 1.49, 34], ["3", 2.24, 43], ["5", 3.72, 61], ["7½", 5.58, 84], ["10", 7.46, 107], ["15", 11.19, 154], ["20", 14.91, 194], ["25", 18.64, 243], ["30", 22.37, 289], ["40", 29.83, 387], ["50", 37.28, 482], ["60", 44.74, 578], ["75", 55.93, 722], ["100", 74.57, 965], ["125", 93.21, 1207], ["150", 111.85, 1441], ["200", 149.14, 1927], ["250", 186.42, 2534], ["300", 223.71, 3026], ["350", 260.99, 3542], ["400", 298.28, 4046], ["450", 335.56, 4539], ["500", 372.85, 5069]];
const xuong = (x, d) => Math.floor(x * 10 ** d + 1e-7) / 10 ** d; // làm tròn xuống (giá trị lớn nhất cho phép)
const E9 = 1e-9;

// q: l/s một bơm, h: m, n: số bơm chạy đồng thời
function chonBom(q, h, n) {
  const lp = q * 60, a = PLA.find(r => lp <= r[0] + 1e-6) || null;
  return { lp, a, dp: n <= 3 ? 1 : 2, hut: 2, h0: [1.01 * h, 1.4 * h], h150: .65 * h, q150: 1.5 * q, qdo: 1.75 * q, qbu: .01 * q, vo: lp <= 9462 + 1e-6 ? 19 : 25 };
}
// Kiểm tra bơm của hãng. Ô nào trống thì bỏ qua.
function kiemBom(q, h, b) {
  const o = [], c = (t, v, ok, yc, d) => { if (v != null) o.push({ t, ok, txt: `${fmt(v, 2)} ${d}; yêu cầu ${yc}` }); };
  c("Cột áp ở lưu lượng 0", b.h0, b.h0 >= 1.01 * h - E9 && b.h0 <= 1.4 * h + E9, `${fmt(upTo(1.01 * h, 2), 2)} – ${fmt(xuong(1.4 * h, 2), 2)} m`, "m");
  c("Cột áp ở lưu lượng thiết kế", b.h1, b.h1 >= h - E9, `≥ ${fmt(h, 2)} m`, "m");
  c("Cột áp ở 150 % lưu lượng", b.h15, b.h15 >= .65 * h - E9, `≥ ${fmt(upTo(.65 * h, 2), 2)} m`, "m");
  c("Lưu lượng lớn nhất của bơm", b.qm, b.qm >= 1.5 * q - E9, `≥ ${fmt(upTo(1.5 * q, 2), 2)} l/s`, "l/s");
  return o;
}
function veDacTinh(h, b) {
  if (b.h0 == null || b.h1 == null || b.h15 == null) return "";
  const p = [b.h0, b.h1, b.h15].map(x => 100 * x / h), mx = Math.max(150, ...p.map(v => Math.ceil(v / 50) * 50)), X = v => 50 + v * 1.4, Y = v => 210 - v * 180 / mx;
  // parabol qua ba điểm 0, 100, 150 %
  const A = ((p[2] - p[0]) / 150 - (p[1] - p[0]) / 100) / 50, B = (p[1] - p[0]) / 100 - A * 100;
  const f = x => p[0] + B * x + A * x * x, d = []; for (let x = 0; x <= 150; x += 5) d.push(`${d.length ? "L" : "M"}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`);
  return `<svg class="dg" viewBox="0 0 360 250" role="img" aria-label="Đường đặc tính của bơm đã nhập so với giới hạn">
    <path class="grid" d="M50 210V30M120 210V30M190 210V30M260 210V30M330 210V30M50 210H330M50 ${Y(100)}H330"/><path class="lim" d="M50 ${Y(65)}H330"/>
    <path class="cv" style="stroke-dasharray:5 4;stroke-width:1.6" d="M${X(0)} ${Y(140)}L${X(50)} ${Y(123)}L${X(100)} ${Y(100)}L${X(150)} ${Y(65)}"/><path class="cvh" d="${d.join("")}"/>
    ${[0, 100, 150].map((x, i) => `<circle class="pth" cx="${X(x)}" cy="${Y(p[i])}" r="4.5"/>`).join("")}
    <text x="44" y="${Y(140) + 4}" text-anchor="end" class="d">140</text><text x="44" y="${Y(100) + 4}" text-anchor="end" class="s">100</text><text x="44" y="${Y(65) + 4}" text-anchor="end" class="d">65</text>
    <text x="50" y="226" text-anchor="middle" class="s">0</text><text x="190" y="226" text-anchor="middle" class="s">100</text><text x="260" y="226" text-anchor="middle" class="s">150</text>
    <text x="10" y="18" class="s">% cột áp. Xanh: bơm đã nhập; đỏ: dốc nhất cho phép</text><text x="190" y="243" text-anchor="middle" class="s">Lưu lượng, % so với thiết kế</text></svg>`;
}
// p: áp lực làm việc của bơm chữa cháy, s: áp suất tĩnh tại cửa hút bơm bù (bar)
const datApLuc = (p, s) => { const d = 1.15 * p + s; return { dung: d, bu: d - 1, chinh: d - 1.5, dp: d - 2.5, van: [d + .1, d + .5] }; };
const dieselP = p => ({ dc: 1.1 * p, dau: 5.5 * p });

function renderCB() {
  setHeader("Chọn bơm, đường ống"); setNav("chon-bom");
  const v = Object.assign({ q: "30", h: "70", n: "1", h0: "", h1: "", h15: "", qm: "" }, store.get("cb", {}));
  view.innerHTML = `<h2 class="sec">Chọn bơm, đường ống</h2>
    <p class="label">Yêu cầu thiết kế</p>
    <div class="form">${fIn("q", "Lưu lượng thiết kế của một bơm", "l/s", v.q)}${fIn("h", "Cột áp thiết kế", "m", v.h)}${fIn("n", "Số bơm vận hành theo tính toán", "không kể bơm dự phòng", v.n)}</div><div id="kq1"></div>
    <p class="label">Kiểm tra bơm của hãng</p>
    <div class="form">${fIn("h0", "Cột áp ở lưu lượng 0", "m, theo đường đặc tính", v.h0)}${fIn("h1", "Cột áp ở lưu lượng thiết kế", "m", v.h1)}${fIn("h15", "Cột áp ở 150 % lưu lượng", "m", v.h15)}${fIn("qm", "Lưu lượng lớn nhất của bơm", "l/s", v.qm)}</div><div id="kq2"></div>
    <p class="disclaimer">Lưu lượng giữa hai dòng của Phụ lục A: công cụ lấy dòng lớn hơn. Nhiều bơm chạy đồng thời dùng chung ống hút, ống đẩy thì phải tính cỡ ống chung theo tổng lưu lượng. Đây là cỡ tối thiểu; vận tốc và tổn thất vẫn phải tính thủy lực.</p>
    <p><button class="link" data-go="m8-1">Xem toàn bộ Phụ lục A</button></p>`;
  gan("cb", () => {
    const b1 = document.getElementById("kq1"), b2 = document.getElementById("kq2");
    const x = docO([["q", "lưu lượng", 1], ["h", "cột áp", 1], ["n", "số bơm", 1]]), y = docO([["h0", "cột áp ở lưu lượng 0"], ["h1", "cột áp ở lưu lượng thiết kế"], ["h15", "cột áp ở 150 %"], ["qm", "lưu lượng lớn nhất"]]);
    if (!x.err && !Number.isInteger(x.n)) x.err = "Số bơm phải là số nguyên.";
    if (x.err) { b1.innerHTML = hop(" bad", `<p>${x.err}</p>`); b2.innerHTML = ""; return; }
    const r = chonBom(x.q, x.h, x.n), a = r.a;
    b1.innerHTML = hop("", `<dl>${dong("Bơm dự phòng (2.2.8)", r.dp, 1)}${dong("Số ống hút (2.2.4)", "≥ " + r.hut)}
      ${dong("Cột áp ở lưu lượng 0", `${fmt(upTo(r.h0[0], 2), 2)} – ${fmt(xuong(r.h0[1], 2), 2)} m`)}${dong(`Cột áp ở ${fmt(r.q150, 2)} l/s (150 %)`, `≥ ${fmt(upTo(r.h150, 2), 2)} m`)}
      ${dong("Lưu lượng bơm bù (≥ 1 %)", "≥ " + fmt(upTo(r.qbu, 3), 3) + " l/s")}${dong("Năng lực đường thử (≥ 175 %)", "≥ " + fmt(upTo(r.qdo, 2), 2) + " l/s")}</dl>`) +
      (a ? hop("", `<dl>${dong("Ống hút", a[1] + " mm", 1)}${dong("Ống đẩy", a[2] + " mm", 1)}${dong("Van an toàn cho bơm", a[3] + " mm")}${dong("Ống xả từ van an toàn", a[4] + " mm")}${dong("Thiết bị đo lưu lượng", a[5] + " mm")}${dong("Van vòi", `${a[6]} × ${a[7]} mm`)}${dong("Ống ra van vòi", a[8] + " mm")}${dong("Van bảo vệ vỏ bơm điện (2.6.4)", r.vo + " mm")}</dl>
        <p>Phụ lục A, dòng ${fmt(a[0], 0)} l/phút cho lưu lượng ${fmt(r.lp, 1)} l/phút. Cỡ tối thiểu danh định.</p>`)
        : hop(" bad", `<p>Lưu lượng ${fmt(r.lp, 0)} l/phút vượt dòng lớn nhất 18.925 l/phút (315,4 l/s) của Phụ lục A. Chia cho nhiều bơm.</p>`));
    if (y.err) { b2.innerHTML = hop(" bad", `<p>${y.err}</p>`); return; }
    const k = kiemBom(x.q, x.h, y), dat = k.every(z => z.ok);
    b2.innerHTML = !k.length ? `<p class="disclaimer">Nhập số liệu từ đường đặc tính của hãng để kiểm tra theo 2.2.2.</p>`
      : hop(dat ? "" : " bad", `<b>${!dat ? "Không đạt 2.2.2" : k.length === 4 ? "Đạt 2.2.2" : `Các điểm đã nhập đều đạt; còn thiếu ${4 - k.length} điểm`}</b><ul class="chk">${k.map(z => `<li class="${z.ok ? "" : "no"}"><b>${z.ok ? "Đạt" : "Không đạt"}</b> ${z.t}: ${z.txt}</li>`).join("")}</ul>`) + veDacTinh(x.h, y);
  });
}

function renderAL() {
  setHeader("Cài đặt áp lực"); setNav("ap-luc");
  const v = Object.assign({ p: "7", s: "0" }, store.get("al", {}));
  view.innerHTML = `<h2 class="sec">Cài đặt áp lực (2.2.5)</h2>
    <div class="form">${fIn("p", "Áp lực làm việc của bơm chữa cháy", "bar (10 m cột nước ≈ 0,98 bar)", v.p)}${fIn("s", "Áp suất tĩnh tại cửa hút bơm bù", "bar; bằng 0 nếu bể ngang bơm", v.s)}</div><div id="kq"></div>
    <div class="ct" tabindex="0" role="group" aria-label="Công thức">Dừng bơm bù = 1,15 × P + P<sub>tĩnh</sub></div>
    <p class="disclaimer">Các mức chạy là giá trị lớn nhất cho phép (chênh lệch đúng bằng mức tối thiểu của 2.2.5); được đặt thấp hơn. Mức cuối cùng phải hiệu chỉnh khi chạy thử.</p>
    <p><button class="link" data-go="m4-1">Xem quy định cài đặt áp lực</button></p>`;
  gan("al", () => {
    const box = document.getElementById("kq"), sEl = view.querySelector('[data-k="s"]'), s0 = num(sEl.value) === 0;
    const x = docO(s0 ? [["p", "áp lực làm việc", 1]] : [["p", "áp lực làm việc", 1], ["s", "áp suất tĩnh", 1]]);
    if (s0) { x.s = 0; sEl.removeAttribute("aria-invalid"); }
    if (x.err) { box.innerHTML = hop(" bad", `<p>${x.err}</p>`); return; }
    const r = datApLuc(x.p, x.s), B = z => fmt(z, 2) + " bar";
    if (r.dp <= 0) { box.innerHTML = hop(" bad", "<p>Áp lực quá thấp: mức chạy bơm dự phòng không còn dương. Kiểm tra lại số liệu và đơn vị (bar).</p>"); return; }
    const tk = x.p + x.s, ghi = [`Theo 2.3.2, bơm bù phải duy trì áp lực cao hơn áp lực chữa cháy thiết kế 0,3 – 0,8 bar. Nếu lấy áp lực thiết kế là ${B(tk)} (áp lực làm việc cộng áp suất tĩnh) thì khoảng này là ${fmt(tk + .3, 2)} – ${B(tk + .8)}.`];
    if (r.dung > tk + .8 + E9) ghi.push(`Mức dừng bơm bù theo 2.2.5 cao hơn khoảng đó. Hai điều không khớp nhau ở số liệu này; cần thống nhất mức cài đặt với cơ quan thẩm duyệt và nhà cung cấp.`);
    ghi.push(`Kiểm tra áp lực cho phép của ống, van, đầu phun so với mức mở van an toàn ${B(r.van[1])}.`);
    box.innerHTML = hop("", `<dl>${dong("Mở van an toàn, van xả", `${fmt(r.van[0], 2)} – ${B(r.van[1])}`)}${dong("Dừng bơm bù", B(r.dung), 1)}${dong("Chạy bơm bù", "≤ " + B(r.bu), 1)}${dong("Chạy bơm chính", "≤ " + B(r.chinh), 1)}${dong("Chạy bơm dự phòng", "≤ " + B(r.dp), 1)}</dl>`) + `<div class="lead ghi">${ghi.map(t => `<p>${t}</p>`).join("")}</div>`;
  });
}

function renderDC() {
  setHeader("Động cơ điện, diesel"); setNav("");
  const v = Object.assign({ hp: "50", i: "", pt: "37" }, store.get("dc", {}));
  view.innerHTML = `<h2 class="sec">Động cơ điện, diesel</h2>
    <p class="label">Động cơ điện 380 V, 3 pha</p>
    <div class="form">${fSel("hp", "Công suất định mức", "Bảng 2.4.1.2", v.hp, DC.map(d => [d[0], `${fmt(d[1], 2)} kW (${d[0]} Hp)`]))}${fIn("i", "Dòng đầy tải trên nhãn động cơ", "A, để trống nếu chưa có", v.i)}</div><div id="kq1"></div>
    <p class="label">Động cơ diesel</p>
    <div class="form">${fIn("pt", "Công suất trục lớn nhất của bơm", "kW, ở mọi chế độ làm việc", v.pt)}</div><div id="kq2"></div>
    <p class="disclaimer">Dòng trong Bảng 2.4.1.2 là giới hạn dòng bảo vệ quá tải roto, không phải dòng làm việc. Động cơ có công suất nằm giữa hai dòng: quy chuẩn không nói cách nội suy; lấy dòng nhỏ hơn là an toàn.</p>
    <p><button class="link" data-go="m5-4">Xem Bảng 2.4.1.2</button></p>`;
  gan("dc", () => {
    const b1 = document.getElementById("kq1"), b2 = document.getElementById("kq2"), x = docO([["i", "dòng đầy tải"]]), y = docO([["pt", "công suất trục", 1]]);
    const d = DC.find(z => z[0] === view.querySelector('[data-k="hp"]').value) || DC[0], A = z => fmt(z, 1) + " A";
    b1.innerHTML = x.err ? hop(" bad", `<p>${x.err}</p>`) : hop("", `<dl>${dong("Dòng bảo vệ quá tải roto", "≤ " + fmt(d[2], 0) + " A", 1)}
      ${x.i ? dong("Cầu dao cách ly, aptomat, khởi động từ (115 %)", "≥ " + A(upTo(1.15 * x.i, 1))) + dong("Aptomat cắt tức thời (20 lần)", "≤ " + A(xuong(20 * x.i, 1))) + dong("Bảo vệ quá tải, rôto lồng sóc (300 %)", "≥ " + A(upTo(3 * x.i, 1))) + dong("Bảo vệ quá tải, khởi động trực tiếp (400 %)", "≥ " + A(upTo(4 * x.i, 1))) : ""}</dl>` + (x.i ? "<p>Theo 2.5.2.6 – 2.5.2.9.</p>" : "<p>Nhập dòng đầy tải để tính aptomat, cầu dao, khởi động từ.</p>"));
    if (y.err) { b2.innerHTML = hop(" bad", `<p>${y.err}</p>`); return; }
    const r = dieselP(y.pt);
    b2.innerHTML = hop("", `<dl>${dong("Công suất diesel (110 %)", "≥ " + fmt(upTo(r.dc, 1), 1) + " kW", 1)}${dong("Dung tích bình dầu", "≥ " + fmt(upTo(r.dau, 1), 1) + " l", 1)}${dong("Thời gian chạy liên tục", "≥ 4 giờ")}</dl><p>Bình dầu = 1,1 × 5 l/kW × công suất trục (2.4.2.17); mỗi động cơ một bình riêng. Công suất theo 2.4.2.3.</p>`);
  });
}

/* ---------- Tìm kiếm ---------- */
const IDX = [];
SECS.forEach(s => { if (s.txt) IDX.push({ go: s.id, sec: s, t: s.n + ". " + s.t, txt: s.txt }); s.subs.forEach(x => IDX.push({ go: x.id, sec: s, t: x.t, txt: x.txt })); });
IDX.push({ go: "chon-bom", sec: null, t: "Chọn bơm, đường ống (công cụ)", txt: "Bơm dự phòng, đường đặc tính, cột áp ở lưu lượng 0 và 150 %, cỡ ống hút, ống đẩy, van an toàn, thiết bị đo lưu lượng, van vòi, bơm bù, Phụ lục A" });
IDX.push({ go: "ap-luc", sec: null, t: "Cài đặt áp lực (công cụ)", txt: "Áp lực chạy, dừng bơm bù áp, khởi động bơm chính, bơm dự phòng, mở van an toàn, bar, 2.2.5" });
IDX.push({ go: "dong-co", sec: null, t: "Động cơ điện, diesel (công cụ)", txt: "Dòng bảo vệ quá tải roto, aptomat, cầu dao, khởi động từ, công suất diesel, dung tích bình dầu, Bảng 2.4.1.2" });
IDX.forEach(e => { e.ft = fold(e.t); e.fx = fold(e.txt); });
function hl(s, words) {
  s = s.normalize("NFC"); const f = fold(s), m = new Array(s.length).fill(false);
  if (f.length === s.length) for (const w of words) { let i = 0; while ((i = f.indexOf(w, i)) >= 0) { m.fill(true, i, i + w.length); i += w.length; } }
  let out = "", on = false;
  for (let i = 0; i < s.length; i++) { if (m[i] !== on) { out += m[i] ? "<mark>" : "</mark>"; on = m[i]; } out += esc(s[i]); }
  return out + (on ? "</mark>" : "");
}
function snippet(txt, words) {
  const f = fold(txt); let pos = -1;
  for (const w of words) { pos = f.indexOf(w); if (pos >= 0) break; }
  const a = Math.max(0, pos - 50), b = Math.min(txt.length, a + 170);
  return hl((a > 0 ? "…" : "") + txt.slice(a, b) + (b < txt.length ? "…" : ""), words);
}
// Từ thường gọi → từ dùng trong quy chuẩn; tách số và đơn vị viết liền ("16m" → "16 m").
const GOI = [[/\bjockey\b|\bbom tang ap\b/g, "bom bu"], [/\b(cb|mccb|ap to mat|attomat)\b/g, "aptomat"], [/\bbinh dien\b|\bac qui\b/g, "ac quy"], [/\b(dong co|bom) dau\b/g, "diesel"], [/\btu dien\b/g, "tu dieu khien"], [/\bnha bom\b/g, "phong bom"], [/(\d)(mm|bar|kw|m|l|a)\b/g, "$1 $2"]];
const chuan = q => GOI.reduce((s, [a, b]) => s.replace(a, b), fold(q));
function renderSearch(q) {
  setHeader(""); setNav("");
  const words = chuan(q).split(/\s+/).filter(Boolean), cum = words.join(" ");
  const res = IDX.map(e => {
    let sc = 0;
    for (const w of words) { const t = e.ft.includes(w), x = e.fx.includes(w); if (!t && !x) return null; sc += t ? 3 : 1; }
    return { e, sc: sc + (e.ft.includes(cum) ? 5 : e.fx.includes(cum) ? 4 : 0) };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc);
  view.innerHTML = `<p class="label">${res.length} kết quả</p>` + (res.length ? res.map(({ e }) =>
    `<button class="hit" data-go="${e.go}"><small>${e.sec ? esc(e.sec.n + ". " + e.sec.t) : "Công cụ"}</small><b>${hl(e.t, words)}</b><span>${snippet(e.txt, words)}</span></button>`).join("")
    : `<p class="empty">Không tìm thấy “${esc(q)}”. Thử từ khác, ví dụ: bơm dự phòng, ống hút, ắc quy.</p>`);
}

/* ---------- Điều hướng ---------- */
function route() {
  let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const cu = !id && history.state && history.state.q; // quay lại danh sách kết quả tìm
  if (cu) { qEl.value = cu; clearQ.hidden = false; return renderSearch(cu); }
  qEl.value = ""; clearQ.hidden = true;
  if (id === "chon-bom") renderCB();
  else if (id === "ap-luc") renderAL();
  else if (id === "dong-co") renderDC();
  else if (SECS.find(s => s.id === id)) renderSec(SECS.find(s => s.id === id));
  else if (BY_SUB[id]) renderSec(BY_SUB[id], id);
  else renderHome();
  window.scrollTo(0, 0);
}
function go(id) {
  const q = qEl.value.trim();
  if (id !== "home" && !location.hash) history.replaceState(q ? { q } : null, "", location.pathname + location.search);
  qEl.value = ""; clearQ.hidden = true;
  const h = id === "home" ? "" : "#" + id;
  if (h && location.hash === h) route();
  else if (!h) { history.pushState(null, "", location.pathname + location.search); route(); }
  else location.hash = h;
}
document.addEventListener("click", e => { const t = e.target.closest("[data-go],[data-nav]"); if (t) { e.preventDefault(); go(t.dataset.go || t.dataset.nav); } });
backBtn.addEventListener("click", () => go("home"));
window.addEventListener("hashchange", route);
window.addEventListener("beforeprint", () => document.querySelectorAll("details.blk").forEach(d => { d.open = true; }));
window.addEventListener("popstate", route);
qEl.addEventListener("input", () => {
  const q = qEl.value.trim(); clearQ.hidden = !qEl.value;
  if (location.hash || history.state) history.replaceState(null, "", location.pathname + location.search);
  if (q) renderSearch(q); else renderHome();
});
clearQ.addEventListener("click", () => { qEl.value = ""; clearQ.hidden = true; history.replaceState(null, "", location.pathname + location.search); renderHome(); qEl.focus(); });
route();
