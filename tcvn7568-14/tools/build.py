"""Dựng sổ tay TCVN 7568-14:2025 thành một trang (dạng trang artifact: <title>, <style>, thân, <script>).

    python3 tcvn7568-14/tools/build.py tcvn7568-14/noi-dung/so-tay.md /tmp/tc14.html

Trang dùng chung bố cục với hai sổ tay kia (thanh đầu đỏ có .brand, ô tìm, nội dung, thanh điều hướng đáy)
để tools/thu-vien.py gắn được nút "Sổ tay".
"""
import sys, re, json, html, pathlib, unicodedata

APP_VER = {"so": "1.0", "ngay": "12/12/2026"}


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    return s


def cong_thuc(s):
    s = html.escape(s, quote=False)
    return re.sub(r"\b([A-Za-z])_([A-Za-z0-9]+)", r"\1<sub>\2</sub>", s)


def md_html(lines, checklist_id=None):
    """Markdown tối giản: đoạn, bảng, danh sách (- hoặc 1.), khối cong-thuc."""
    out, i, n = [], 0, len(lines)
    ck = 0
    while i < n:
        ln = lines[i]
        if not ln.strip():
            i += 1; continue
        if ln.startswith("```"):
            kind = ln[3:].strip(); body = []
            i += 1
            while i < n and not lines[i].startswith("```"):
                body.append(lines[i]); i += 1
            i += 1
            if kind == "cong-thuc":
                out.append('<div class="ct" tabindex="0" role="group" aria-label="Công thức">' + "<br>".join(cong_thuc(b) for b in body) + "</div>")
            else:
                out.append("<pre>" + html.escape("\n".join(body)) + "</pre>")
            continue
        if ln.startswith("|"):
            rows = []
            while i < n and lines[i].startswith("|"):
                rows.append(lines[i]); i += 1
            cells = [[c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", r.strip())[1:-1]] for r in rows]
            head, body = cells[0], [c for c in cells[1:] if not all(re.fullmatch(r"-+", x) for x in c)]
            t = '<div class="tbl" tabindex="0" role="group" aria-label="Bảng">' + '<table><thead><tr>' + "".join(f"<th>{inline(h)}</th>" for h in head) + "</tr></thead><tbody>"
            for r in body:
                t += "<tr>" + "".join(f'<td data-h="{html.escape(head[k] if k < len(head) else "")}">{inline(c)}</td>' for k, c in enumerate(r)) + "</tr>"
            out.append(t + "</tbody></table></div>")
            continue
        m = re.match(r"^(\s*)(-|\d+\.)\s+(.*)", ln)
        if m:
            ordered = m.group(2) != "-"
            items = []
            while i < n:
                m = re.match(r"^(\s*)(-|\d+\.)\s+(.*)", lines[i])
                if not m: break
                items.append(m.group(3)); i += 1
            if checklist_id:
                lis = []
                for it in items:
                    ck += 1
                    cid = f"{checklist_id}-{ck}"
                    lis.append(f'<li><label><input type="checkbox" data-ck="{cid}"><span>{inline(it)}</span></label></li>')
                out.append('<ul class="ck">' + "".join(lis) + "</ul>")
            else:
                tag = "ol" if ordered else "ul"
                out.append(f"<{tag}>" + "".join(f"<li>{inline(it)}</li>" for it in items) + f"</{tag}>")
            continue
        para = []
        while i < n and lines[i].strip() and not re.match(r"^(\||```|\s*(-|\d+\.)\s)", lines[i]):
            para.append(lines[i]); i += 1
        out.append("<p>" + inline(" ".join(para)) + "</p>")
    return "\n".join(out)


def plain(s):
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def parse(md):
    md = re.sub(r"<!--.*?-->", "", md, flags=re.S)
    secs = []
    for chunk in re.split(r"^## ", md, flags=re.M)[1:]:
        lines = chunk.split("\n")
        title = lines[0].strip()
        m = re.match(r"(\d+)\.\s*(.*)", title)
        num, name = (m.group(1), m.group(2)) if m else (str(len(secs) + 1), title)
        sid = f"m{num}"
        parts = re.split(r"^### ", "\n".join(lines[1:]), flags=re.M)
        lead_html = md_html(parts[0].split("\n"))
        subs = []
        for k, p in enumerate(parts[1:], 1):
            pl = p.split("\n")
            st = pl[0].strip()
            is_ck = "checklist" in st.lower()
            subs.append({"id": f"{sid}-{k}", "t": st, "html": md_html(pl[1:], f"{sid}-{k}" if is_ck else None), "ck": is_ck})
        secs.append({"id": sid, "n": num, "t": name, "lead": lead_html, "subs": subs})
    for s in secs:
        s["d"] = plain(s["lead"])[:120] if s["lead"] else " · ".join(x["t"] for x in s["subs"])[:120]
        if len(s["d"]) == 120: s["d"] = s["d"].rsplit(" ", 1)[0] + "…"
        for x in s["subs"]:
            x["txt"] = plain(x["html"])
        s["txt"] = plain(s["lead"])
    return secs


CSS = r"""
:root {
  --bg: #efe5d0; --panel: #fbf7ee; --tint: #e5d8bd; --line: #d3c3a3;
  --ink: #1f1a17; --muted: #5e554d;
  --fire: #b42318; --fire-bg: #fde4e1; --on-fire: #ffffff;
  --exit: #067647; --exit-bg: #dcf5e7;
  --amber: #f2a516; --amber-ink: #7a5000; --amber-bg: #fff1d1;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --mono: ui-monospace, "SF Mono", Menlo, Consolas, "Roboto Mono", monospace;
  --nav-h: 60px; color-scheme: light;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
input[type=search]::-webkit-search-cancel-button { -webkit-appearance: none; display: none; }
html, body { background: var(--bg); color: var(--ink); }
body { font-family: var(--sans); font-size: 15px; line-height: 1.6; -webkit-text-size-adjust: 100%; margin: 0; }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 30; background: var(--fire); }
button, input { font: inherit; color: inherit; }
:focus-visible { outline: 3px solid var(--amber); outline-offset: 2px; }
.gutter { padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
.wrap { max-width: 760px; margin: 0 auto; }
header.top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 20; background: var(--fire); color: var(--on-fire); padding-block: 10px 12px; }
.brand { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; min-height: 32px; }
.brand h1 { font-size: 17px; line-height: 1.2; font-weight: 800; margin: 0; flex: 1; min-width: 0; letter-spacing: -0.01em; }
/* Tiêu đề trang con dài: tối đa 2 dòng trên thanh đầu (tên đầy đủ có ở đầu trang) */
.brand h1 .tt { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.brand small { display: block; font-weight: 500; font-size: 12px; opacity: .85; }
.back { border: 0; background: transparent; color: inherit; width: 36px; height: 36px; margin-left: -8px; border-radius: 8px; display: grid; place-items: center; cursor: pointer; }
.back svg { width: 22px; height: 22px; }
.search { position: relative; }
.search input { width: 100%; height: 44px; border-radius: 10px; border: 0; padding: 0 40px; font-size: 16px; background: var(--panel); color: var(--ink); }
.search input::placeholder { color: var(--muted); }
.search .ico { position: absolute; left: 12px; top: 12px; width: 20px; height: 20px; color: var(--muted); pointer-events: none; }
.search .clear { position: absolute; right: 4px; top: 4px; width: 36px; height: 36px; border: 0; background: transparent; color: var(--muted); border-radius: 8px; cursor: pointer; font-size: 20px; line-height: 1; }
main { padding-block: 16px calc(var(--nav-h) + 24px + env(safe-area-inset-bottom, 0px)); }
nav.bottom { position: fixed; left: 0; right: 0; bottom: 0; z-index: 20; background: var(--panel); border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom, 0px); }
nav.bottom .row { display: grid; grid-template-columns: repeat(3, 1fr); max-width: 760px; margin: 0 auto; height: var(--nav-h); }
nav.bottom button { border: 0; background: transparent; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 11px; font-weight: 600; color: var(--muted); cursor: pointer; }
nav.bottom button svg { width: 22px; height: 22px; }
nav.bottom button[aria-current="page"] { color: var(--fire); }
.intro { font-size: 14px; color: var(--muted); margin: 0 0 16px; }
.label { font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); margin: 24px 0 8px; }
.label:first-child { margin-top: 0; }
.cta { display: block; width: 100%; text-align: left; border: 0; border-radius: 12px; background: var(--fire); color: #fff; padding: 14px 16px; cursor: pointer; margin: 0 0 10px; }
.cta b { display: block; font-size: 16px; } .cta span { display: block; font-size: 13px; opacity: .92; margin-top: 2px; }
.cta.alt { background: var(--panel); color: var(--ink); border: 1px solid var(--line); } .cta.alt span { color: var(--muted); }
.toc { list-style: none; margin: 0; padding: 0; background: var(--panel); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.toc li + li { border-top: 1px solid var(--line); }
.toc button { width: 100%; text-align: left; border: 0; background: transparent; display: grid; grid-template-columns: 36px 1fr 16px; gap: 12px; align-items: center; padding: 12px 14px; cursor: pointer; }
.toc .num { width: 36px; height: 36px; border-radius: 8px; display: grid; place-items: center; font-family: var(--mono); font-size: 13px; background: var(--tint); }
.toc b { display: block; font-size: 15px; line-height: 1.35; } .toc .d { display: block; font-size: 12.5px; color: var(--muted); line-height: 1.45; margin-top: 2px; }
.chev { color: var(--muted); }
.disclaimer { font-size: 12.5px; color: var(--muted); margin: 18px 0 0; }
.ver { font-size: 12px; color: var(--muted); margin-top: 12px; }
h2.sec { font-size: 20px; line-height: 1.3; margin: 0 0 10px; }
.lead { background: var(--amber-bg); border-left: 4px solid var(--amber); border-radius: 8px; padding: 10px 12px; margin: 0 0 14px; }
.lead p { margin: 0; }
.bd.solo { margin-bottom: 10px; }
details.blk { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; margin: 0 0 10px; overflow: hidden; }
details.blk > summary { list-style: none; cursor: pointer; padding: 12px 14px; font-weight: 700; display: flex; gap: 10px; align-items: center; }
details.blk > summary::-webkit-details-marker { display: none; }
details.blk > summary::after { content: ""; margin-left: auto; width: 9px; height: 9px; border-right: 2px solid var(--muted); border-bottom: 2px solid var(--muted); transform: rotate(45deg); transition: transform .15s; flex: none; }
details.blk[open] > summary::after { transform: rotate(-135deg); }
details.blk .bd { padding: 0 14px 12px; }
.bd p { margin: 8px 0; } .bd ul, .bd ol { margin: 8px 0; padding-left: 20px; } .bd li { margin: 4px 0; }
.tbl { overflow-x: auto; margin: 8px 0; border: 1px solid var(--line); border-radius: 10px; background: #fff; }
table { border-collapse: collapse; width: 100%; font-size: 13.5px; line-height: 1.45; }
th, td { text-align: left; vertical-align: top; padding: 7px 9px; border-bottom: 1px solid var(--line); }
th { background: var(--tint); font-size: 12.5px; }
tbody tr:last-child td { border-bottom: 0; }
td:first-child { font-weight: 600; }
.ct { font-family: var(--mono); font-size: 14px; background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; margin: 8px 0; overflow-x: auto; white-space: nowrap; }
ul.ck { list-style: none; padding: 0; }
ul.ck li { margin: 0; border-top: 1px solid var(--line); } ul.ck li:first-child { border-top: 0; }
ul.ck label { display: grid; grid-template-columns: 24px 1fr; gap: 10px; padding: 9px 0; cursor: pointer; }
ul.ck input { width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--exit); }
ul.ck input:checked + span { color: var(--muted); text-decoration: line-through; }
.progress { display: flex; align-items: center; gap: 10px; font-size: 13px; margin: 4px 0 8px; }
.progress .bar { flex: 1; height: 8px; border-radius: 4px; background: var(--tint); overflow: hidden; } .progress .bar i { display: block; height: 100%; background: var(--exit); width: 0; }
.progress button { border: 1px solid var(--line); background: var(--panel); border-radius: 8px; padding: 4px 10px; cursor: pointer; font-size: 12.5px; }
.hit { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 10px 14px; margin: 0 0 10px; cursor: pointer; display: block; width: 100%; text-align: left; }
.hit small { display: block; font-size: 12px; color: var(--muted); } .hit b { display: block; font-size: 15px; } .hit span { display: block; font-size: 13.5px; color: var(--muted); }
mark { background: var(--amber-bg); color: inherit; border-radius: 3px; box-shadow: 0 0 0 1px #f2c96b inset; }
.empty { color: var(--muted); text-align: center; padding: 24px 0; }
.form { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; }
.fld { display: grid; grid-template-columns: 1fr 120px; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid var(--line); }
.fld:first-child { border-top: 0; }
.fld span { font-size: 14px; line-height: 1.35; } .fld span small { display: block; color: var(--muted); font-size: 12px; }
.fld input[aria-invalid=true] { border-color: var(--fire); box-shadow: 0 0 0 1px var(--fire) inset; }
.fld input { width: 100%; height: 40px; border: 1px solid var(--line); border-radius: 8px; padding: 0 10px; background: #fff; font-size: 16px; text-align: right; }
.res { margin-top: 12px; background: var(--exit-bg); border: 1px solid #a6dcbd; border-radius: 12px; padding: 12px 14px; }
.res.bad { background: var(--fire-bg); border-color: #f5b3ab; }
.res dl { display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; margin: 0; } .res dt { font-size: 14px; } .res dd { margin: 0; font-weight: 800; font-family: var(--mono); text-align: right; }
.res p { margin: 8px 0 0; font-size: 13px; color: var(--muted); }
.res dd.big { font-size: 18px; color: var(--exit); }
@media print { header.top, nav.bottom { display: none !important; } details.blk { break-inside: avoid; } }
"""

BODY = r"""
<header class="top gutter">
  <div class="wrap">
    <div class="brand">
      <button class="back" id="backBtn" aria-label="Quay lại" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <h1 id="hdr">Sổ tay báo cháy<small>TCVN 7568-14:2025 · Thiết kế, lắp đặt</small></h1>
    </div>
    <div class="search">
      <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
      <input id="q" type="search" inputmode="search" autocomplete="off" placeholder="Tìm: khoảng cách đầu báo, nút ấn, ắc quy…" aria-label="Tìm trong sổ tay">
      <button class="clear" id="clearQ" aria-label="Xóa tìm kiếm" hidden>×</button>
    </div>
  </div>
</header>
<main class="gutter"><div class="wrap" id="view"></div></main>
<nav class="bottom" aria-label="Điều hướng"><div class="row">
  <button data-nav="home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>Mục lục</button>
  <button data-nav="ac-quy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="16" height="11" rx="2"/><path d="M21 11v3M7 12.5h4M9 10.5v4"/></svg>Tính ắc quy</button>
  <button data-nav="m6-2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/></svg>Checklist</button>
</div></nav>
"""

JS = r"""
const view = document.getElementById("view"), hdr = document.getElementById("hdr"), backBtn = document.getElementById("backBtn");
const qEl = document.getElementById("q"), clearQ = document.getElementById("clearQ");
const HDR_HOME = hdr.innerHTML;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fold = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const store = {
  get(k, d) { try { const v = localStorage.getItem("tc14-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("tc14-" + k, JSON.stringify(v)); } catch (e) {} }
};
const BY_SUB = {}; SECS.forEach(s => s.subs.forEach(x => { BY_SUB[x.id] = s; }));

function setHeader(title) {
  if (title) { hdr.innerHTML = '<span class="tt">' + esc(title) + "</span><small>TCVN 7568-14:2025</small>"; backBtn.hidden = false; }
  else { hdr.innerHTML = HDR_HOME; backBtn.hidden = true; }
}
function setNav(id) { document.querySelectorAll("nav.bottom button").forEach(b => b.setAttribute("aria-current", b.dataset.nav === id ? "page" : "false")); }

function renderHome() {
  setHeader(""); setNav("home");
  view.innerHTML = `
    <p class="intro">Tra cứu yêu cầu thiết kế, lắp đặt hệ thống báo cháy theo TCVN 7568-14:2025. Gõ từ khóa ở ô tìm (tìm được không dấu), hoặc chọn mục bên dưới.</p>
    <button class="cta" data-go="ac-quy"><b>Tính ắc quy dự phòng</b><span>Nhập dòng tĩnh, dòng báo cháy → dung lượng C20, dòng nạp, dòng nguồn theo Phụ lục C.</span></button>
    <button class="cta alt" data-go="m6-2"><b>Checklist kiểm tra hồ sơ thiết kế</b><span>Đánh dấu từng mục, tự lưu trên máy.</span></button>
    <p class="label">Mục lục</p>
    <ul class="toc">${SECS.map(s => `<li><button data-go="${s.id}"><span class="num">${s.n}</span><span><b>${esc(s.t)}</b><span class="d">${esc(s.d)}</span></span><svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg></button></li>`).join("")}</ul>
    <p class="disclaimer">Sổ tay tóm tắt để tra cứu, không thay thế tiêu chuẩn. Mỗi giá trị kèm số điều để đối chiếu nguyên văn TCVN 7568-14:2025 (thay thế TCVN 7568-14:2015 và TCVN 5738:2021).</p>
    <p class="ver"><b>Phiên bản ${APP_VER.so}</b> · cập nhật ${APP_VER.ngay}</p>`;
}

function renderSec(s, openId) {
  setHeader(s.n + ". " + s.t); setNav(openId === "m6-2" ? "m6-2" : "");
  view.innerHTML = `<h2 class="sec">${s.n}. ${esc(s.t)}</h2>` + (s.lead ? (s.subs.length ? `<div class="lead">${s.lead}</div>` : `<div class="bd solo">${s.lead}</div>`) : "") +
    s.subs.map(x => `<details class="blk" id="${x.id}"${(!openId || openId === x.id) ? " open" : ""}><summary>${esc(x.t)}</summary><div class="bd">${x.ck ? '<div class="progress"><div class="bar"><i></i></div><span class="pt"></span><button type="button" class="ck-reset">Làm lại</button></div>' : ""}${x.html}</div></details>`).join("");
  initChecks();
  if (openId && openId !== s.id) { const el = document.getElementById(openId); if (el) setTimeout(() => el.scrollIntoView({ block: "start" }), 0); }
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

/* ---------- Tính ắc quy theo Phụ lục C ---------- */
const AQ_F = [
  ["iqws", "Dòng tĩnh lớn nhất của HTBC", "I<sub>QWS</sub>, A", ""],
  ["iqanc", "Dòng tĩnh phụ tải phụ trợ", "I<sub>QANC</sub>, A", "0"],
  ["tq", "Thời gian dự phòng tĩnh", "T<sub>Q</sub>, h — thường 24", "24"],
  ["ia", "Dòng tổng khi báo cháy", "I<sub>A</sub>, A", ""],
  ["ta", "Thời gian toàn tải báo cháy", "T<sub>A</sub>, h — thường 0,5", "0,5"],
  ["fc", "Hệ số giảm dung lượng ở I<sub>A</sub>", "F<sub>c</sub> — điển hình 2", "2"]
];
// Số kiểu Việt Nam: "0,35", "1.234,5"; cũng nhận "0.35". Không nhận 1e5, 0x10, Infinity, phân số. Ô trống → null.
const num = s => {
  s = String(s == null ? "" : s).replace(/\s/g, "");
  if (!s) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d+([.,]\d+)?$/.test(s)) s = s.replace(",", ".");
  else return NaN;
  const x = Number(s); return isFinite(x) ? x : NaN;
};
const fmt = (x, d) => x.toLocaleString("vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
function renderAQ() {
  setHeader("Tính ắc quy dự phòng"); setNav("ac-quy");
  const v = store.get("aq", {});
  view.innerHTML = `<h2 class="sec">Tính ắc quy dự phòng (5.13, Phụ lục C)</h2>
    <div class="lead"><p>Ắc quy phải đủ <b>24 h thường trực + 30 min báo cháy</b>. Dung lượng tính ở chế độ phóng 20 h, nhiệt độ 15–30 °C.</p></div>
    <div class="form">${AQ_F.map(([k, t, u, d]) => `<label class="fld"><span>${t}<small>${u}</small></span><input inputmode="decimal" data-k="${k}" value="${esc(v[k] != null ? v[k] : d)}" autocomplete="off"></label>`).join("")}</div>
    <div id="aqRes"></div>
    <div class="ct" tabindex="0" role="group" aria-label="Công thức">C<sub>20</sub> = 1,25 × [(I<sub>Q</sub> × T<sub>Q</sub>) + F<sub>c</sub> × (I<sub>A</sub> × T<sub>A</sub>)]<br>I<sub>C</sub> = 1,25 × [(I<sub>Q</sub> × 5) + (I<sub>A</sub> × 0,5)] / 24<br>I<sub>Q</sub> = I<sub>QWS</sub> + I<sub>QANC</sub> · I<sub>PSE</sub> = I<sub>Q</sub> + I<sub>C</sub></div>
    <p class="disclaimer">Nhiệt độ ắc quy ngoài 15–30 °C: áp thêm hệ số giảm dung lượng theo dữ liệu nhà sản xuất. Chọn ắc quy có dung lượng định mức (C20) không nhỏ hơn kết quả.</p>`;
  const calc = () => {
    const o = {}; view.querySelectorAll("input[data-k]").forEach(i => { o[i.dataset.k] = i.value; });
    store.set("aq", o);
    const box = document.getElementById("aqRes");
    // Ô bắt buộc: I_QWS, I_A. Ô có giá trị thường dùng: để trống thì lấy giá trị đó. Nhập sai thì báo đúng ô.
    const DEF = { iqanc: 0, tq: 24, ta: 0.5, fc: 2 }, x = {}, bad = [], miss = [];
    view.querySelectorAll("input[data-k]").forEach(i => {
      const k = i.dataset.k, v = num(i.value), name = AQ_F.find(f => f[0] === k)[2].split(/,| —/)[0];
      if (v === null) { if (k in DEF) x[k] = DEF[k]; else miss.push(name); i.removeAttribute("aria-invalid"); }
      else if (isNaN(v)) { bad.push(name); i.setAttribute("aria-invalid", "true"); }
      else { x[k] = v; i.removeAttribute("aria-invalid"); }
    });
    if (bad.length) { box.innerHTML = `<div class="res bad" role="status"><p>Số không hợp lệ ở ${bad.join(", ")}. Nhập số không âm, dùng dấu phẩy cho phần thập phân, ví dụ 0,35.</p></div>`; return; }
    if (miss.length) { box.innerHTML = `<div class="res bad" role="status"><p>Nhập ${miss.join(" và ")} (ampe) để tính.</p></div>`; return; }
    const iqanc = x.iqanc, tq = x.tq, ta = x.ta, fc = x.fc;
    const iq = x.iqws + iqanc;
    const c20 = 1.25 * (iq * tq + fc * (x.ia * ta));
    const ic = 1.25 * (iq * 5 + x.ia * 0.5) / 24;
    const warn = (tq < 24 || ta < 0.5) ? `<p>⚠ T<sub>Q</sub> &lt; 24 h hoặc T<sub>A</sub> &lt; 0,5 h: thấp hơn yêu cầu 24 h + 30 min của 5.13.</p>` : "";
    box.innerHTML = `<div class="res" role="status"><dl>
      <dt>Dòng tĩnh tổng I<sub>Q</sub></dt><dd>${fmt(iq, 3)} A</dd>
      <dt>Dung lượng ắc quy C<sub>20</sub></dt><dd class="big">${fmt(Math.max(0, Math.ceil(c20 * 100 - 1e-9)) / 100, 2)} Ah</dd>
      <dt>Dòng nạp nhỏ nhất I<sub>C</sub></dt><dd>${fmt(ic, 3)} A</dd>
      <dt>Dòng nguồn cấp I<sub>PSE</sub></dt><dd>${fmt(iq + ic, 3)} A</dd></dl>${warn}</div>`;
  };
  view.querySelectorAll("input[data-k]").forEach(i => i.addEventListener("input", calc));
  calc();
}

/* ---------- Tìm kiếm ---------- */
const IDX = [];
SECS.forEach(s => {
  if (s.txt) IDX.push({ go: s.id, sec: s, t: s.n + ". " + s.t, txt: s.txt });
  s.subs.forEach(x => IDX.push({ go: x.id, sec: s, t: x.t, txt: x.txt }));
});
IDX.push({ go: "ac-quy", sec: null, t: "Tính ắc quy dự phòng (công cụ)", txt: "ắc quy C20 dòng nạp I_C nguồn dự phòng 24 h 30 min Phụ lục C tính dung lượng battery" });
IDX.forEach(e => { e.ft = fold(e.t); e.fx = fold(e.txt); });
function snippet(txt, words) {
  const f = fold(txt); let pos = -1;
  for (const w of words) { pos = f.indexOf(w); if (pos >= 0) break; }
  const a = Math.max(0, pos - 50), b = Math.min(txt.length, a + 170);
  let s = (a > 0 ? "…" : "") + txt.slice(a, b) + (b < txt.length ? "…" : "");
  return hl(s, words);
}
function hl(s, words) {
  const f = fold(s); const marks = new Array(s.length).fill(false);
  for (const w of words) { let i = 0; while ((i = f.indexOf(w, i)) >= 0) { for (let k = i; k < i + w.length; k++) marks[k] = true; i += w.length; } }
  let out = "", on = false;
  for (let i = 0; i < s.length; i++) { if (marks[i] && !on) { out += "<mark>"; on = true; } if (!marks[i] && on) { out += "</mark>"; on = false; } out += esc(s[i]); }
  return out + (on ? "</mark>" : "");
}
function renderSearch(q) {
  setHeader(""); setNav("");
  const words = fold(q).split(/\s+/).filter(Boolean);
  const res = IDX.map(e => {
    let sc = 0;
    for (const w of words) { const inT = e.ft.includes(w), inX = e.fx.includes(w); if (!inT && !inX) return null; sc += inT ? 3 : 1; }
    if (e.ft.includes(words.join(" "))) sc += 5; else if (e.fx.includes(words.join(" "))) sc += 2;
    return { e, sc };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc);
  view.innerHTML = `<p class="label">${res.length} kết quả</p>` + (res.length ? res.map(({ e }) =>
    `<button class="hit" data-go="${e.go}"><small>${e.sec ? esc(e.sec.n + ". " + e.sec.t) : "Công cụ"}</small><b>${hl(e.t, words)}</b><span>${snippet(e.txt, words)}</span></button>`).join("")
    : `<p class="empty">Không tìm thấy “${esc(q)}”. Thử từ khác, ví dụ: đầu báo khói, còi, cáp.</p>`);
}

/* ---------- Điều hướng ---------- */
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (qEl.value.trim() && !id) return renderSearch(qEl.value.trim());
  if (id === "ac-quy") renderAQ();
  else if (SECS.find(s => s.id === id)) renderSec(SECS.find(s => s.id === id));
  else if (BY_SUB[id]) renderSec(BY_SUB[id], id);
  else renderHome();
  window.scrollTo(0, 0);
}
function go(id) {
  qEl.value = ""; clearQ.hidden = true;
  const h = id === "home" ? "" : "#" + id;
  if (location.hash === h || (!h && !location.hash)) route();
  else if (!h) { history.pushState(null, "", location.pathname + location.search); route(); }
  else location.hash = h;
}
document.addEventListener("click", e => { const t = e.target.closest("[data-go],[data-nav]"); if (t) { e.preventDefault(); go(t.dataset.go || t.dataset.nav); } });
backBtn.addEventListener("click", () => go("home"));
window.addEventListener("hashchange", route);
// In: mở mọi khối đang gập để bản in đủ nội dung
window.addEventListener("beforeprint", () => document.querySelectorAll("details.blk").forEach(d => { d.open = true; }));
window.addEventListener("popstate", route);
qEl.addEventListener("input", () => {
  const q = qEl.value.trim(); clearQ.hidden = !qEl.value;
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  if (q) renderSearch(q); else renderHome();
});
clearQ.addEventListener("click", () => { qEl.value = ""; clearQ.hidden = true; renderHome(); qEl.focus(); });
route();
"""


def main():
    md = pathlib.Path(sys.argv[1]).read_text()
    secs = parse(md)
    data = json.dumps(secs, ensure_ascii=False).replace("</", "<\\/")
    page = ("<title>Sổ tay TCVN 7568-14</title>\n<meta name=\"theme-color\" content=\"#b42318\">\n<style>" + CSS + "</style>\n" + BODY +
            "<script>\nconst SECS = " + data + ";\nconst APP_VER = " + json.dumps(APP_VER, ensure_ascii=False) + ";\n" + JS + "</script>\n")
    pathlib.Path(sys.argv[2]).write_text(page)
    print(sys.argv[2], len(page), "·", len(secs), "mục,", sum(len(s["subs"]) for s in secs), "khối")


if __name__ == "__main__":
    main()
