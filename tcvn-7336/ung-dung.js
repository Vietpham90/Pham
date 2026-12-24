/* Phần dữ liệu SECS và APP_VER do tools/build-7336.py chèn phía trên. */
const TEN = "TCVN 7336:2021";
const view = document.getElementById("view"), hdr = document.getElementById("hdr"), backBtn = document.getElementById("backBtn");
const qEl = document.getElementById("q"), clearQ = document.getElementById("clearQ");
const HDR_HOME = hdr.innerHTML;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const store = {
  get(k, d) { try { const v = localStorage.getItem("tc7336-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("tc7336-" + k, JSON.stringify(v)); } catch (e) {} }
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
    <p class="intro">Tra cứu yêu cầu thiết kế, lắp đặt hệ thống chữa cháy tự động bằng nước, bọt (Sprinkler, Drencher) theo TCVN 7336:2021. Gõ từ khóa ở ô tìm (tìm được không dấu), hoặc chọn mục bên dưới.</p>
    <button class="cta" data-go="tra-thong-so"><b>Tra thông số thiết kế</b><span>Chọn nhóm nguy cơ, chiều cao → cường độ, lưu lượng, diện tích, thời gian, khoảng cách, số đầu phun, thể tích nước.</span></button>
    <button class="cta alt" data-go="thuy-luc"><b>Tính nhanh đầu phun và đường ống</b><span>Áp suất, lưu lượng đầu phun chủ đạo; vận tốc, tổn thất một đoạn ống theo Phụ lục B.</span></button>
    <button class="cta alt" data-go="${CK_ID}"><b>Checklist kiểm tra hồ sơ thiết kế</b><span>Đánh dấu từng mục, tự lưu trên máy.</span></button>
    <p class="label">Mục lục</p>
    <ul class="toc">${SECS.map(s => `<li><button data-go="${s.id}"><span class="num">${s.n}</span><span><b>${esc(s.t)}</b><span class="d">${esc(s.d)}</span></span><svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg></button></li>`).join("")}</ul>
    <p class="disclaimer">Sổ tay tóm tắt để tra cứu, không thay thế tiêu chuẩn. Mỗi giá trị kèm số điều để đối chiếu nguyên văn TCVN 7336:2021. Công trình nào bắt buộc trang bị chữa cháy tự động: tra Sổ tay trang bị PCCC (QCVN 10).</p>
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

/* ---------- Bảng 1, 2, 3 ---------- */
const N = null;
const B1 = { // cường độ [nước, bọt], lưu lượng [nước, bọt], diện tích, thời gian, khoảng cách
  "1": { i: [.08, N], q: [10, N], s: 60, t: 30, l: 4 }, "2": { i: [.12, .08], q: [30, 20], s: 120, t: 60, l: 4 },
  "3": { i: [.24, .12], q: [60, 30], s: 120, t: 60, l: 4 }, "4.1": { i: [.3, .15], q: [110, 55], s: 180, t: 60, l: 4 },
  "4.2": { i: [N, .17], q: [N, 65], s: 180, t: 60, l: 3 }, "5": { s: 90, t: 60, l: 3 }, "6": { s: 90, t: 60, l: 3 }, "7": { s: 90, t: 25, l: 3 }
};
const B2_H = [1, 2, 3, 4, 5.5];
const B2 = {
  "5": { i: [[.08, .16, .24, .32, .4], [.04, .08, .12, .16, .32]], q: [[15, 30, 45, 60, 75], [7.5, 15, 22.5, 30, 37.5]] },
  "6": { i: [[.16, .32, .4, .4, .5], [.08, .2, .24, .32, .4]], q: [[30, 60, 75, 75, 90], [15, 36, 45, 60, 75]] },
  "7": { i: [N, [.1, .2, .3, .4, .4]], q: [N, [18, 36, 54, 75, 75]] }
};
const B3_H = [12, 14, 16, 18, 20];
const B3 = {
  "1": { i: [[.09, .1, .11, .12, .13], N], q: [[12, 14, 17, 20, 24], N], s: [66, 72, 78, 84, 90] },
  "2": { i: [[.13, .14, .16, .17, .18], [.09, .1, .11, .12, .13]], q: [[35, 40, 50, 57, 65], [25, 30, 35, 40, 50]], s: [132, 144, 156, 168, 180] },
  "3": { i: [[.26, .29, .31, .34, .36], [.13, .14, .16, .17, .18]], q: [[70, 85, 95, 115, 130], [35, 45, 50, 60, 65]], s: [132, 144, 156, 168, 180] },
  "4.1": { i: [[.33, .36, .39, .42, .45], [.17, .18, .2, .21, .23]], q: [[130, 155, 180, 215, 240], [65, 80, 90, 105, 120]], s: [198, 216, 230, 252, 270] },
  "4.2": { i: [N, [.2, .22, .25, .27, .3]], q: [N, [95, 115, 140, 165, 195]], s: [238, 259, 276, 303, 325] }
};
const bac = (h, arr) => arr.findIndex(m => h <= m + 1e-9);
const TEN_NHOM = { "1": "nhà ở, văn phòng, trường học, bệnh viện, khách sạn", "2": "thương mại, karaoke, gara, sản xuất hạng C3", "3": "sản xuất cao su, giấy, dệt, nhựa", "4.1": "sợi dễ cháy, buồng sơn, vecni, keo", "4.2": "khí cháy, xăng, cồn, hạng C1", "5": "kho vật liệu dễ cháy, bao bì dễ cháy", "6": "kho cao su, nhựa", "7": "kho sơn, vecni, chất lỏng cháy" };

// o: {g, a: 0 nước | 1 bọt, h: cao phòng, hx: cao xếp hàng, tt: diện tích thực tế|null, l: khoảng cách|null, tai: 0|1|2}
function traThongSo(o) {
  const kho = +o.g >= 5, b = B1[o.g], ghi = [], loi = [];
  if (o.h > 20) loi.push("Phòng cao trên 20 m: ngoài phạm vi, đầu phun chỉ thiết kế cho phòng cao không quá 20 m (5.2.2).");
  if (kho && o.hx > 5.5) loi.push("Xếp hàng cao trên 5,5 m: Bảng 2 không có số liệu; phải thử nghiệm xác nhận thông số và được chấp thuận (Bảng 2, CT5).");
  if (kho && o.hx > o.h) loi.push("Chiều cao xếp hàng lớn hơn chiều cao phòng.");
  if (o.a === 0 && (o.g === "4.2" || o.g === "7")) loi.push("Nhóm " + o.g + " không có thông số cho nước; chọn dung dịch chất tạo bọt.");
  if (o.a === 1 && o.g === "1") loi.push("Nhóm 1 không có thông số cho bọt; chọn nước.");
  if (loi.length) return { loi };
  let i, q, s = b.s, src;
  if (kho) {
    const k = bac(o.hx, B2_H); i = B2[o.g].i[o.a][k]; q = B2[o.g].q[o.a][k]; src = "Bảng 2, Bảng 1";
    if (o.h > 10) {
      const n = Math.ceil((o.h - 10) / 2 - 1e-9), f = 1 + .1 * n; i *= f; q *= f;
      ghi.push(`Phòng kho cao hơn 10 m: đã tăng cường độ và lưu lượng ${n * 10} % (10 % cho mỗi 2 m, phần lẻ tính tròn 2 m; Bảng 2, CT3).` + (n > 1 ? ` Tiêu chuẩn không nói cộng dồn hay nhân dồn; công cụ cộng dồn. Nếu nhân dồn, hệ số là ${fmt(1.1 ** n, 2)}.` : ""));
    }
  } else if (o.h < 10) { i = b.i[o.a]; q = b.q[o.a]; src = "Bảng 1"; }
  else { const k = bac(o.h, B3_H), t = B3[o.g]; i = t.i[o.a][k]; q = t.q[o.a][k]; s = t.s[k]; src = "Bảng 3; thời gian, khoảng cách theo Bảng 1"; }
  if (o.g === "2" && o.tai) {
    const f = o.tai === 2 ? 2.5 : 1.5; i *= f; q *= f;
    ghi.push(`Tải trọng cháy trên ${o.tai === 2 ? 2200 : 1400} MJ/m²: đã nhân ${fmt(f, 1)} lần cường độ và lưu lượng (Phụ lục A, CT4).` + (o.h >= 10 ? " CT4 chỉ nêu Bảng 1; áp dụng cho Bảng 3 là thiên về an toàn." : ""));
  }
  const q0 = q; let st = s;
  if (o.tt != null && o.tt < s) { st = o.tt; q *= o.tt / s; ghi.push(`Diện tích bảo vệ ${fmt(o.tt, 1)} m² nhỏ hơn diện tích tính toán ${s} m²: lưu lượng được giảm theo K = ${fmt(o.tt / s, 3)}, từ ${fmt(upTo(q0, 2), 2)} l/s (${o.h >= 10 && !kho ? "Bảng 3, CT4" : "Bảng 1, CT5"}).`); }
  if (o.g === "7") ghi.push("Thời gian phun 25 min áp dụng cho bọt bội số nở thấp, trung bình khi chữa cháy theo diện tích (Bảng 1, CT1).");
  else if (o.a === 1) ghi.push("Bọt bội số nở thấp, trung bình chữa cháy theo diện tích: Bảng 1, CT1 nêu 15 min (phòng hạng A, B, C1) hoặc 10 min (hạng C2, C3). Kết quả ở đây dùng thời gian trong bảng.");
  if (o.g === "6" && o.a === 0) ghi.push("Kho cao su, nhựa: nước phải pha phụ gia thẩm thấu, hoặc dùng bọt bội số nở thấp (Bảng 2, CT2).");
  if (o.g === "1") ghi.push("Phòng kho trong nhà nhóm 1: tra theo nhóm 2 (Phụ lục A, CT3).");
  const rti = o.h > 10 ? "Phòng cao hơn 10 m" : o.g === "7" || o.g === "4.2" ? "Phòng có chất cháy chủ yếu là chất lỏng cháy, dễ cháy" : kho ? "Kho có tải trọng cháy từ 1400 MJ/m²" : "";
  if (rti) ghi.push(rti + ": đầu phun phải có RTI nhỏ hơn 50 (m.s)⁰·⁵ (5.2.19).");
  const r = { i, q, s, st, t: b.t, lmax: b.l, src, ghi, v: q * b.t * 60 / 1000 };
  if (o.l != null) {
    if (o.l > b.l) r.canh = `Khoảng cách ${fmt(o.l, 2)} m vượt ${b.l} m cho phép của nhóm ${o.g} (Bảng 1).`;
    else if (o.l < 1.5) r.canh = `Khoảng cách ${fmt(o.l, 2)} m nhỏ hơn 1,5 m tối thiểu (5.2.22).`;
    r.n = Math.ceil(st / (o.l * o.l) - 1e-9); r.qd = i * o.l * o.l; r.qtb = q / r.n;
    if (!r.canh && r.qtb > r.qd * (1 + 1e-9)) ghi.unshift(`Chỉ đủ cường độ thì chưa đủ lưu lượng: ${r.n} đầu phun × ${fmt(upTo(r.qd, 3), 3)} l/s = ${fmt(r.n * r.qd, 1)} l/s, nhỏ hơn ${fmt(upTo(q, 2), 2)} l/s tối thiểu. Phải tăng áp suất, hệ số K hoặc tính thêm đầu phun cùng phun để tổng lưu lượng đạt mức tối thiểu (B.1.9, B.3.1).`);
  }
  return r;
}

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

function renderTS() {
  setHeader("Tra thông số thiết kế"); setNav("tra-thong-so");
  const v = Object.assign({ g: "2", a: "0", h: "4", hx: "3", tai: "0", tt: "", l: "3,5" }, store.get("ts", {}));
  view.innerHTML = `<h2 class="sec">Tra thông số thiết kế (Bảng 1, 2, 3)</h2>
    <div class="form">
      ${fSel("g", "Nhóm nguy cơ phát sinh cháy", "Phụ lục A", v.g, Object.keys(TEN_NHOM).map(g => [g, "Nhóm " + g + ": " + TEN_NHOM[g]]))}
      ${fSel("a", "Chất chữa cháy", "Nước hoặc dung dịch chất tạo bọt", v.a, [["0", "Nước"], ["1", "Dung dịch chất tạo bọt"]])}
      ${fSel("tai", "Tải trọng cháy", "Nhóm 2, Phụ lục A CT4", v.tai, [["0", "Đến 1400 MJ/m²"], ["1", "Trên 1400 MJ/m²"], ["2", "Trên 2200 MJ/m²"]])}
      ${fIn("h", "Chiều cao phòng", "m, không quá 20", v.h)}
      ${fIn("hx", "Chiều cao xếp hàng", "m, không quá 5,5", v.hx)}
      ${fIn("tt", "Diện tích khu vực bảo vệ", "m², để trống nếu lớn hơn diện tích tính toán", v.tt)}
      ${fIn("l", "Khoảng cách đầu phun L", "m, để trống nếu chưa bố trí", v.l)}
    </div><div id="kq"></div>
    <p class="disclaimer">Lưu lượng là giá trị tối thiểu theo bảng. Lưu lượng thực tế lấy theo tính thủy lực (Phụ lục B) và không nhỏ hơn giá trị này. Thể tích nước chỉ của hệ thống này, chưa gồm màn nước, họng nước trong nhà và cấp nước ngoài nhà.</p>
    <p><button class="link" data-go="m2">Xem danh sách công trình theo nhóm (Phụ lục A)</button></p>`;
  const V = k => view.querySelector(`[data-k="${k}"]`).value;
  gan("ts", () => {
    const g = V("g"), kho = +g >= 5, box = document.getElementById("kq");
    view.querySelector('[data-f="hx"]').hidden = !kho; view.querySelector('[data-f="tai"]').hidden = g !== "2";
    const x = docO([["h", "chiều cao phòng", 1], ...(kho ? [["hx", "chiều cao xếp hàng", 1]] : []), ["tt", "diện tích"], ["l", "khoảng cách"]]);
    if (x.err) { box.innerHTML = hop(" bad", `<p>${x.err}</p>`); return; }
    const r = traThongSo({ g, a: +V("a"), h: x.h, hx: x.hx, tt: x.tt, l: x.l, tai: g === "2" ? +V("tai") : 0 });
    if (r.loi) { box.innerHTML = hop(" bad", r.loi.map(t => `<p>${t}</p>`).join("")); return; }
    box.innerHTML = hop("", `<dl>${dong("Cường độ phun", fmt(upTo(r.i, 3), 3) + " l/s.m²", 1)}${dong("Lưu lượng tối thiểu", fmt(upTo(r.q, 2), 2) + " l/s", 1)}
      ${dong("Diện tích tính toán", fmt(r.s, 1) + " m²")}${dong("Thời gian phun", r.t + " min")}
      ${dong(+V("a") ? "Thể tích dung dịch bọt" : "Thể tích nước tối thiểu", fmt(upTo(r.v, 1), 1) + " m³")}
      ${dong("Khoảng cách đầu phun", "1,5 – " + r.lmax + " m")}${dong("Đến tường K0, K1", "≤ " + fmt(r.lmax / 2, 1) + " m")}${dong("Đến tường K2, K3", "≤ 1,2 m")}
      ${r.n && !r.canh ? dong(`Số đầu phun tối thiểu trên ${fmt(r.st, 1)} m² (n ≥ S/L²)`, r.n) + dong("Lưu lượng một đầu phun để đủ cường độ (i × L²)", fmt(upTo(r.qd, 3), 3) + " l/s") + dong(`Bình quân mỗi đầu phun để đủ lưu lượng (${r.n} đầu phun)`, fmt(upTo(r.qtb, 3), 3) + " l/s") : ""}</dl>
      <p>Theo ${r.src}.</p>`) + (r.canh ? hop(" bad", `<p>${r.canh}</p>`) : "") + (r.ghi.length ? `<div class="lead ghi">${r.ghi.map(t => `<p>${t}</p>`).join("")}</div>` : "");
  });
}

/* ---------- Đầu phun, đường ống (Phụ lục B) ---------- */
const KQD = 60 * 10 * Math.sqrt(.1); // K [l/min.bar^0,5] → K [l/(s.MPa^0,5)] của công thức q = 10K√P
const KT = [["Thép dẫn khí và nước", [[15, 21.3, 2.5, .18], [20, 26.8, 2.5, .926], [25, 33.5, 2.8, 3.65], [32, 42.3, 2.8, 16.5], [40, 48, 3, 34.5], [50, 60, 3, 135], [65, 75.5, 3.2, 517], [80, 88.5, 3.5, 1262], [90, 101, 3.5, 2725], [100, 114, 4, 5205], [125, 140, 4, 16940], [150, 165, 4, 43000]]],
  ["Thép hàn điện", [[15, 18, 2, .0755], [20, 25, 2, .75], [25, 32, 2.2, 3.44], [32, 40, 2.2, 13.97], [40, 45, 2.2, 28.7], [50, 57, 2.5, 110], [65, 76, 2.8, 572], [80, 89, 2.8, 1429], [100, 108, 2.8, 4322], [100, 108, 3, 4231], [100, 114, 2.8, 5872], [100, 114, 3, 5757], [125, 133, 3.2, 13530], [125, 133, 3.5, 13190], [125, 140, 3.2, 18070], [150, 152, 3.2, 28690], [150, 159, 3.2, 36920], [150, 159, 4, 34880], [200, 219, 4, 209900], [250, 273, 4, 711300], [300, 325, 4, 1856000], [350, 377, 5, 4062000]]]];
const ONG = []; KT.forEach(([t, a]) => a.forEach(p => ONG.push({ t, dn: p[0], od: p[1], e: p[2], k: p[3], id: p[1] + "x" + p[2] + (t.includes("hàn") ? "h" : "") })));
const dauPhun = (i, l, k, pmin) => { const K = k / KQD, qc = i * l * l, pc = (qc / (10 * K)) ** 2, p = Math.max(pc, pmin || 0); return { K, qc, pc, p, q: 10 * K * Math.sqrt(p) }; };
const doanOng = (o, q, l) => { const d = o.od - 2 * o.e; return { d, v: 4 * q / 1000 / (Math.PI * (d / 1000) ** 2), dp: q * q * l / (100 * o.k) }; };

function renderTL() {
  setHeader("Tính nhanh đầu phun, đường ống"); setNav("thuy-luc");
  const v = Object.assign({ i: "0,12", ld: "3,5", kk: "80", pm: "", q: "30", o: "114x4", lo: "20", loai: "10" }, store.get("tl", {}));
  if (!ONG.some(x => x.id === v.o)) v.o = "114x4"; // bản 1.0 lưu số thứ tự
  view.innerHTML = `<h2 class="sec">Tính nhanh theo Phụ lục B</h2>
    <p class="label">Đầu phun chủ đạo</p>
    <div class="form">${fIn("i", "Cường độ phun yêu cầu", "l/s.m², Bảng 1, 2, 3", v.i)}${fIn("ld", "Khoảng cách đầu phun L", "m", v.ld)}${fIn("kk", "Hệ số K theo catalogue", "l/min.bar⁰·⁵: 80, 115, 160…", v.kk)}${fIn("pm", "Áp suất tối thiểu của hãng", "MPa, để trống nếu không xét", v.pm)}</div><div id="kq1"></div>
    <div class="ct" tabindex="0" role="group" aria-label="Công thức">q = 10·K·√P ; q ≥ i·L² ; K = K<sub>catalogue</sub> / 189,7</div>
    <p class="label">Một đoạn ống</p>
    <div class="form">${fIn("q", "Lưu lượng Q", "l/s", v.q)}${fIn("lo", "Chiều dài đoạn ống", "m", v.lo)}${fSel("o", "Đường ống (Bảng B.2)", "DN, đường kính ngoài × độ dày", v.o, ONG.map(o => [o.id, `DN ${o.dn} (${fmt(o.od, 1)} × ${fmt(o.e, 1)}) ${o.t.toLowerCase()}`]))}${fSel("loai", "Vị trí ống", "Giới hạn vận tốc B.1.9", v.loai, [["10", "Ống cấp, ống chính, ống nhánh (10 m/s)"], ["2.8", "Ống hút (2,8 m/s)"]])}</div><div id="kq2"></div>
    <div class="ct" tabindex="0" role="group" aria-label="Công thức">v = 4Q / (π·d²) ; ΔP = Q²·L / (100·K<sub>T</sub>)</div>
    <p class="disclaimer">Công cụ tính từng đầu phun, từng đoạn ống để kiểm tra nhanh. Tính cả mạng (nhiều nhánh, vòng, chọn bơm) phải làm đủ các bước của Phụ lục B.</p>`;
  const V = k => view.querySelector(`[data-k="${k}"]`).value;
  gan("tl", () => {
    const a = docO([["i", "cường độ phun", 1], ["ld", "khoảng cách", 1], ["kk", "hệ số K", 1], ["pm", "áp suất tối thiểu"]]), b1 = document.getElementById("kq1");
    if (a.err) b1.innerHTML = hop(" bad", `<p>${a.err}</p>`);
    else {
      const r = dauPhun(a.i, a.ld, a.kk, a.pm);
      b1.innerHTML = hop(r.p > 1 ? " bad" : "", `<dl>${dong("Lưu lượng cần (i × L²)", fmt(upTo(r.qc, 3), 3) + " l/s")}${dong("Áp suất cần tại đầu phun", fmt(upTo(r.pc, 4), 4) + " MPa", 1)}${dong("Áp suất tính toán", fmt(upTo(r.p, 4), 4) + " MPa (" + fmt(upTo(r.p * 10, 2), 2) + " bar)")}${dong("Lưu lượng đầu phun q", fmt(upTo(r.q, 3), 3) + " l/s", 1)}${dong("K theo TCVN 7336", fmt(r.K, 4))}</dl>` +
        (r.p > 1 ? "<p>Áp suất vượt 1 MPa cho phép tại đầu phun (5.1.4). Chọn K lớn hơn hoặc giảm khoảng cách.</p>" : "") + "<p>Đây là áp suất để đủ cường độ. Tổng lưu lượng các đầu phun trên diện tích tính toán còn phải đạt lưu lượng tối thiểu ở Bảng 1, 2, 3 (B.3.1).</p>" + (a.ld > 4 ? "<p>Khoảng cách vượt 4 m, lớn nhất trong Bảng 1.</p>" : a.ld < 1.5 ? "<p>Khoảng cách nhỏ hơn 1,5 m tối thiểu (5.2.22).</p>" : ""));
    }
    const c = docO([["q", "lưu lượng", 1], ["lo", "chiều dài", 1]]), b2 = document.getElementById("kq2");
    if (c.err) { b2.innerHTML = hop(" bad", `<p>${c.err}</p>`); return; }
    const lim = +V("loai"), o = ONG.find(x => x.id === V("o")), r = doanOng(o, c.q, c.lo), ok = r.v <= lim;
    b2.innerHTML = hop(ok ? "" : " bad", `<dl>${dong("Đường kính trong", fmt(r.d, 1) + " mm")}${dong("Vận tốc", fmt(upTo(r.v, 2), 2) + " m/s", 1)}${dong("Tổn thất dọc đường", fmt(upTo(r.dp, 4), 4) + " MPa", 1)}${dong("Kèm 20 % tổn thất cục bộ (B.3.13)", fmt(upTo(r.dp * 1.2, 4), 4) + " MPa")}</dl><p>${ok ? `Đạt giới hạn ${fmt(lim, 1)} m/s.` : `Vượt giới hạn ${fmt(lim, 1)} m/s: tăng đường kính ống.`}</p>`);
  });
}

/* ---------- Tìm kiếm ---------- */
const IDX = [];
SECS.forEach(s => { if (s.txt) IDX.push({ go: s.id, sec: s, t: s.n + ". " + s.t, txt: s.txt }); s.subs.forEach(x => IDX.push({ go: x.id, sec: s, t: x.t, txt: x.txt })); });
IDX.push({ go: "tra-thong-so", sec: null, t: "Tra thông số thiết kế (công cụ)", txt: "Cường độ phun, lưu lượng, diện tích tính toán, thời gian phun, khoảng cách, số đầu phun, thể tích nước theo nhóm nguy cơ và chiều cao, Bảng 1, 2, 3" });
IDX.push({ go: "thuy-luc", sec: null, t: "Tính nhanh đầu phun và đường ống (công cụ)", txt: "Áp suất đầu phun chủ đạo, hệ số K80 K115, vận tốc ống, tổn thất áp suất, thủy lực, Phụ lục B" });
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
// Từ thường gọi → từ dùng trong tiêu chuẩn; tách số và đơn vị viết liền ("20m" → "20 m").
const GOI = [[/\b(bai|nha|ham|cho) (do|dau|de|giu) xe\b|\bham xe\b/g, "gara"], [/\b(nha|phan) xuong\b/g, "san xuat"], [/\bxuong (?=(may|go|det|in|nhua|giay|san xuat)\b)/g, "san xuat "], [/\bsan xuat san xuat\b/g, "san xuat"], [/(\d)(mm|mpa|min|m|l)\b/g, "$1 $2"]];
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
    : `<p class="empty">Không tìm thấy “${esc(q)}”. Thử từ khác, ví dụ: gara, khoảng cách tường, trạm bơm.</p>`);
}

/* ---------- Điều hướng ---------- */
function route() {
  let id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const cu = !id && history.state && history.state.q; // quay lại danh sách kết quả tìm
  if (cu) { qEl.value = cu; clearQ.hidden = false; return renderSearch(cu); }
  qEl.value = ""; clearQ.hidden = true;
  if (id === "tra-thong-so") renderTS();
  else if (id === "thuy-luc") renderTL();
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
