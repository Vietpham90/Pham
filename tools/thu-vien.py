"""Gộp các sổ tay thành một ứng dụng chung "Thư viện sổ tay PCCC".

Khi mở, trang đầu cho chọn sổ tay; trong mỗi sổ tay có nút "Sổ tay" trên thanh đầu để quay về chọn sổ tay khác.

Cách dùng (từ thư mục gốc repo, sau khi đã dựng từng sổ tay):
    python3 tools/build.py noi-dung tools/template.html /tmp/q06.html
    python3 qcvn10/tools/build.py qcvn10/noi-dung /tmp/q10.html
    python3 tools/build-so-tay.py qcvn02 /tmp/q02.html
    python3 tcvn7568-14/tools/build.py tcvn7568-14/noi-dung/so-tay.md /tmp/tc14.html
    python3 tools/build-7336.py /tmp/tc7336.html
    python3 tools/thu-vien.py /tmp/q06.html /tmp/q10.html /tmp/q02.html /tmp/tc14.html /tmp/tc7336.html

Tạo ra:
    docs/index.html            trang chọn sổ tay (PWA, GitHub Pages)
    docs/qcvn06/index.html     sổ tay QCVN 06 trong PWA
    docs/qcvn10/index.html     sổ tay QCVN 10 trong PWA
    docs/qcvn02/index.html     sổ tay QCVN 02 trong PWA
    docs/tcvn7568-14/index.html  sổ tay TCVN 7568-14 trong PWA
    docs/tcvn7336/index.html   sổ tay TCVN 7336 trong PWA
    so-tay-pccc.html           MỘT tệp HTML chứa tất cả sổ tay (mở trực tiếp trên điện thoại)
    ios/SoTayPCCC/Web/index.html  bản một tệp cho ứng dụng iOS

Thêm sổ tay mới: thêm một dòng vào SO_TAY bên dưới; đối số dòng lệnh theo đúng thứ tự SO_TAY.
"""
import sys, json, html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent

# id (thư mục con trong docs/), tiêu đề, căn cứ, mô tả, nhãn chữ trên biểu tượng
SO_TAY = [
    {"id": "qcvn06", "ten": "Sổ tay PCCC — Kiến trúc, kết cấu",
     "can_cu": "QCVN 06:2022/BXD · Sửa đổi 1:2023",
     "mo_ta": "Phân loại, bậc chịu lửa, khoang cháy, ngăn cháy, thoát nạn, chống cháy lan, tiếp cận chữa cháy, nhà cao tầng. Tra theo công trình, nhà hỗn hợp, gian phòng, thoát nạn nhà sản xuất, sơ đồ.",
     "nhan": "06"},
    {"id": "qcvn10", "ten": "Sổ tay trang bị PCCC và CNCH",
     "can_cu": "QCVN 10:2025/BCA · kèm QCVN 13:2018/BXD (gara)",
     "mo_ta": "Báo cháy, chữa cháy tự động, họng nước trong nhà, cấp nước ngoài nhà, xe – bơm, phá dỡ, mặt nạ, loa. Tra theo công trình, dự án nhiều khối, gara ô tô, cơ sở – khu.",
     "nhan": "10"},
    {"id": "qcvn02", "ten": "Sổ tay trạm bơm nước chữa cháy",
     "can_cu": "QCVN 02:2020/BCA",
     "mo_ta": "Vị trí, bố trí phòng bơm, chọn bơm, bơm dự phòng, bơm bù áp, động cơ điện, diesel, tủ điều khiển, đường ống, van, nghiệm thu, bảo dưỡng. Chọn bơm và cỡ ống, cài đặt áp lực, checklist hồ sơ.",
     "nhan": "02"},
    {"id": "tcvn7568-14", "ten": "Sổ tay báo cháy — Thiết kế, lắp đặt",
     "can_cu": "TCVN 7568-14:2025",
     "mo_ta": "Vùng phát hiện cháy, chọn và bố trí đầu báo, khoảng cách đầu báo, nút ấn, còi, đèn, trung tâm báo cháy, cáp. Tính ắc quy dự phòng (Phụ lục C), checklist hồ sơ thiết kế.",
     "nhan": "7568", "loai": "TCVN"},
    {"id": "tcvn7336", "ten": "Sổ tay chữa cháy tự động — Sprinkler, Drencher, bọt",
     "can_cu": "TCVN 7336:2021",
     "mo_ta": "Nhóm nguy cơ phát sinh cháy, cường độ phun, lưu lượng, bố trí đầu phun, màn nước, đường ống, trạm bơm, bọt. Tra thông số thiết kế, tính nhanh đầu phun và đường ống, checklist hồ sơ.",
     "nhan": "7336", "loai": "TCVN"},
]

LIB_KEY = "sotay-thu-vien-gan-nhat"


def _logo(n):
    """Logo BTN (tools/logo/logo-btn.png, nền trong suốt) thu về n×n px, nhúng dạng data URI WebP."""
    import base64, io
    from PIL import Image
    im = Image.open(ROOT / "tools/logo/logo-btn.png").convert("RGBA").resize((n, n), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "WEBP", quality=86, method=6)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


LOGO_NHO = _logo(96)    # nút Sổ tay trong từng sổ tay
LOGO_LON = _logo(192)   # thanh đầu trang chọn

# Nút "Sổ tay" chèn vào thanh đầu của từng sổ tay. MODE: "link" (PWA: về ../) hoặc "reload" (bản một tệp).
NUT = """<style>
.lib-btn { flex: none; display: inline-flex; align-items: center; gap: 5px; height: 32px; padding: 0 10px; border-radius: 8px;
  border: 1px solid rgba(255,255,255,.45); background: rgba(255,255,255,.12); color: inherit; font: inherit; font-size: 13px; font-weight: 700;
  text-decoration: none; cursor: pointer; white-space: nowrap; }
.lib-btn .lb-logo { width: 26px; height: 26px; flex: none; margin-left: -6px; border-radius: 50%; background: #111; box-shadow: 0 0 0 1.5px #fff; }
/* Màn hình hẹp: chỉ còn biểu tượng để tiêu đề không bị ép xuống nhiều dòng */
@media (max-width: 400px) { .lib-btn { width: 40px; height: 40px; padding: 0; justify-content: center; border: 0; background: transparent; } .lib-btn .lb-logo { width: 36px; height: 36px; margin: 0; } .lib-btn .lb-t { display: none; } }
@media print { .lib-btn { display: none !important; } }
</style>
<script>
(function () {
  var MODE = "%MODE%", ID = "%ID%";
  try { localStorage.setItem("%KEY%", ID); } catch (e) {}
  function add() {
    var brand = document.querySelector("header.top .brand");
    if (!brand || brand.querySelector(".lib-btn")) return;
    var a = document.createElement(MODE === "link" ? "a" : "button");
    a.className = "lib-btn";
    a.setAttribute("aria-label", "Sổ tay: chọn sổ tay khác");
    a.title = "Sổ tay: chọn sổ tay khác";
    a.innerHTML = '<img class="lb-logo" src="%LOGO%" alt="" width="26" height="26"><span class="lb-t">Sổ tay</span>';
    if (MODE === "link") a.href = "../";
    else { a.type = "button"; a.addEventListener("click", function () { try { sessionStorage.removeItem("%KEY%-mo"); } catch (e) {} location.hash = ""; location.reload(); }); }
    brand.appendChild(a);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
})();
</script>"""

PWA_HEAD = """<link rel="manifest" href="../manifest.webmanifest">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="icon" type="image/png" href="../icon-192.png">"""

SW_REG = """<script>
if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
  window.addEventListener("load", function () { navigator.serviceWorker.register("%SW%").catch(function () {}); });
}
</script>"""

BASE_META = """<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Sổ tay PCCC">
<meta name="format-detection" content="telephone=no">"""

EXTRA_CSS = """<style>
html { padding-top: env(safe-area-inset-top, 0px); -webkit-tap-highlight-color: transparent; }
[hidden] { display: none !important; }
body { margin: 0; overscroll-behavior-y: none; }
img { max-width: 100%; }
</style>"""


def trang_so_tay(src, sid, mode, pwa):
    """Bọc trang artifact của một sổ tay thành tài liệu HTML đầy đủ, có nút về thư viện."""
    if src.lstrip().lower().startswith("<!doctype"):
        return trang_day_du(src, sid, mode, pwa)
    head_end = src.index("</style>") + len("</style>")
    head, body = src[:head_end], src[head_end:]
    nut = NUT.replace("%MODE%", mode).replace("%ID%", sid).replace("%KEY%", LIB_KEY).replace("%LOGO%", LOGO_NHO)
    extra = (PWA_HEAD + "\n") if pwa else ""
    sw = SW_REG.replace("%SW%", "../sw.js") if pwa else ""
    return ("<!doctype html>\n<html lang=\"vi\">\n<head>\n" + BASE_META + "\n" + extra + head + "\n" + EXTRA_CSS +
            "\n</head>\n<body>\n" + body + "\n" + nut + "\n" + sw + "\n</body>\n</html>\n")


def trang_day_du(src, sid, mode, pwa):
    """Sổ tay đã là một tài liệu HTML đầy đủ (vd TCVN 7336): bỏ nút thư viện có sẵn, chèn nút và PWA."""
    src = re.sub(r'<style>\n\.lib-btn .*?</script>\n', "", src, flags=re.S)
    assert "lib-btn" not in src, sid
    nut = NUT.replace("%MODE%", mode).replace("%ID%", sid).replace("%KEY%", LIB_KEY).replace("%LOGO%", LOGO_NHO)
    if pwa:
        src = src.replace("</head>", PWA_HEAD + "\n</head>", 1)
    sw = SW_REG.replace("%SW%", "../sw.js") if pwa else ""
    i = src.rindex("</body>")
    return src[:i] + nut + "\n" + sw + "\n" + src[i:]


def trang_chon(pwa, nhung=None):
    """Trang chọn sổ tay. pwa: liên kết tới thư mục con. nhung: {id: html} để chạy trong một tệp."""
    the = []
    for s in SO_TAY:
        href = f'href="{s["id"]}/"' if pwa else f'href="#{s["id"]}"'
        the.append(f"""<li><a class="card" {href} data-id="{s['id']}">
  <span class="ico{' sm' if len(s['nhan']) > 2 else ''}" aria-hidden="true"><b>{s.get('loai', 'QCVN')}</b>{s['nhan']}</span>
  <span class="txt"><b>{html.escape(s['ten'])}</b><span class="cc">{html.escape(s['can_cu'])}</span><span class="d">{html.escape(s['mo_ta'])}</span><span class="last">Mở gần nhất</span></span>
  <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
</a></li>""")
    pwa_head = """<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" type="image/png" href="icon-192.png">""" if pwa else ""
    data = ""
    run = ""
    if nhung is not None:
        # Mỗi sổ tay được lưu dạng chuỗi JSON (an toàn trong <script> nhờ thay "</" và "<!--").
        parts = []
        for sid, doc in nhung.items():
            j = json.dumps(doc, ensure_ascii=False).replace("</", "<\\/").replace("<!--", "<\\!--")
            parts.append(f'<script type="application/json" id="st-{sid}">{j}</script>')
        data = "\n".join(parts)
        run = """
  function mo(id) {
    var el = document.getElementById("st-" + id);
    if (!el) return false;
    var doc = JSON.parse(el.textContent);
    try { localStorage.setItem(KEY, id); sessionStorage.setItem(KEY + "-mo", id); } catch (e) {}
    document.open(); document.write(doc); document.close();
    return true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.card");
    if (!a) return;
    e.preventDefault();
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    mo(a.getAttribute("data-id"));
  });
  // Tải lại trang khi đang ở trong một sổ tay (kéo để làm mới) thì vẫn ở sổ tay đó.
  // Chờ trang nạp xong mới mở: gọi document.write lúc trang còn đang nạp sẽ chèn sổ tay vào giữa trang chọn.
  var dang = ""; try { dang = sessionStorage.getItem(KEY + "-mo") || ""; } catch (e) {}
  if (dang && document.getElementById("st-" + dang)) {
    document.documentElement.style.visibility = "hidden";
    window.addEventListener("load", function () { setTimeout(function () { mo(dang); }, 0); });
    return;
  }"""
    sw = SW_REG.replace("%SW%", "sw.js") if pwa else ""
    # Bản một tệp (desktop, iOS, mở trực tiếp): mở trang hướng dẫn trên GitHub Pages bằng trình duyệt
    hd_href = 'href="huong-dan/"' if pwa else 'href="https://vietpham90.github.io/Pham/docs/huong-dan/" target="_blank" rel="noopener"'
    return f"""<!doctype html>
<html lang="vi">
<head>
{BASE_META}
<title>Sổ tay PCCC</title>
<meta name="theme-color" content="#b42318">
{pwa_head}
<style>
:root {{ --bg: #efe5d0; --panel: #fbf7ee; --tint: #e5d8bd; --line: #d3c3a3; --ink: #1f1a17; --muted: #5e554d; --fire: #b42318; --amber: #f2a516;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --mono: ui-monospace, "SF Mono", Menlo, Consolas, "Roboto Mono", monospace; color-scheme: light; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; background: var(--bg); color: var(--ink); }}
html {{ -webkit-tap-highlight-color: transparent; }}
body {{ font-family: var(--sans); font-size: 15px; line-height: 1.55; -webkit-text-size-adjust: 100%; min-height: 100vh; }}
:focus-visible {{ outline: 3px solid var(--amber); outline-offset: 2px; }}
.gutter {{ padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }}
.wrap {{ max-width: 760px; margin: 0 auto; }}
header {{ background: var(--fire); color: #fff; padding-top: calc(env(safe-area-inset-top, 0px) + 18px); padding-bottom: 20px; }}
.dau {{ display: flex; align-items: center; gap: 12px; }}
.logo {{ width: 64px; height: 64px; flex: none; border-radius: 50%; background: #111; box-shadow: 0 0 0 2px #fff, 0 2px 6px rgba(0,0,0,.35); }}
header h1 {{ margin: 0; font-size: 22px; line-height: 1.2; font-weight: 800; letter-spacing: -0.01em; }}
header p {{ margin: 6px 0 0; font-size: 13.5px; opacity: .9; }}
main {{ padding-top: 18px; padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px)); }}
.label {{ font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); margin: 0 0 8px; }}
ul {{ list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }}
.card {{ display: grid; grid-template-columns: 56px 1fr 18px; gap: 14px; align-items: center; padding: 14px; border-radius: 14px;
  background: var(--panel); border: 1px solid var(--line); color: inherit; text-decoration: none; }}
.card:active {{ background: var(--tint); }}
.card.is-last {{ border-color: var(--fire); box-shadow: 0 0 0 1px var(--fire) inset; }}
.ico {{ width: 56px; height: 56px; border-radius: 12px; background: var(--fire); color: #fff; display: grid; place-content: center; text-align: center;
  font-family: var(--mono); font-size: 20px; font-weight: 700; line-height: 1; }}
.ico.sm {{ font-size: 15px; }}
.ico b {{ display: block; font-size: 9.5px; letter-spacing: .08em; font-weight: 700; margin-bottom: 4px; opacity: .9; }}
.txt {{ min-width: 0; }}
.txt > b {{ display: block; font-size: 16px; line-height: 1.3; }}
.cc {{ display: block; font-size: 12.5px; font-weight: 600; color: var(--fire); margin-top: 2px; }}
.d {{ display: block; font-size: 13px; color: var(--muted); margin-top: 4px; }}
.last {{ display: none; margin-top: 6px; font-size: 11.5px; font-weight: 700; color: var(--fire); }}
.card.is-last .last {{ display: inline-block; }}
.chev {{ width: 18px; height: 18px; color: var(--muted); }}
.cai {{ display: flex; gap: 12px; align-items: center; margin-top: 14px; padding: 12px 14px; border-radius: 14px; border: 1px dashed var(--fire);
  color: var(--ink); text-decoration: none; background: transparent; }}
.cai:active {{ background: var(--tint); }}
.cai svg {{ width: 26px; height: 26px; flex: none; color: var(--fire); }}
.cai b {{ display: block; font-size: 14.5px; color: var(--fire); }}
.cai span span {{ display: block; font-size: 12.5px; color: var(--muted); }}
.note {{ font-size: 12.5px; color: var(--muted); margin: 18px 0 0; }}
</style>
</head>
<body>
<header class="gutter"><div class="wrap">
  <div class="dau"><img class="logo" src="{LOGO_LON}" alt="Logo BTN Design" width="64" height="64"><h1>Sổ tay PCCC</h1></div>
  <p>Chọn sổ tay để tra cứu. Trong mỗi sổ tay, bấm nút <b>Sổ tay</b> (logo BTN) ở góc phải thanh đầu để đổi sang sổ tay khác.</p>
</div></header>
<main class="gutter"><div class="wrap">
  <p class="label">Thư viện sổ tay</p>
  <ul>
{chr(10).join(the)}
  </ul>
  <a class="cai" {hd_href}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg><span><b>Đưa sổ tay ra màn hình điện thoại</b><span>Hướng dẫn cài trên iPhone, iPad, Android: dùng không cần mạng</span></span></a>
  <p class="note">Sổ tay là tài liệu tóm tắt để tra cứu, không thay thế văn bản quy chuẩn. Mỗi giá trị kèm số điều, số bảng để đối chiếu nguyên văn.</p>
</div></main>
{data}
<script>
(function () {{
  var KEY = "{LIB_KEY}";{run}
  var last = ""; try {{ last = localStorage.getItem(KEY) || ""; }} catch (e) {{}}
  var cards = document.querySelectorAll("a.card");
  for (var i = 0; i < cards.length; i++) if (cards[i].getAttribute("data-id") === last) cards[i].classList.add("is-last");
}})();
</script>
{sw}
</body>
</html>
"""


def main():
    if len(sys.argv) - 1 != len(SO_TAY):
        sys.exit("Cần %d tệp, theo thứ tự: %s" % (len(SO_TAY), ", ".join(s["id"] for s in SO_TAY)))
    src = {s["id"]: pathlib.Path(a).read_text() for s, a in zip(SO_TAY, sys.argv[1:])}
    docs = ROOT / "docs"
    for sid, s in src.items():
        (docs / sid).mkdir(exist_ok=True)
        (docs / sid / "index.html").write_text(trang_so_tay(s, sid, "link", True))
    (docs / "index.html").write_text(trang_chon(True))
    mot = trang_chon(False, {sid: trang_so_tay(s, sid, "reload", False) for sid, s in src.items()})
    (ROOT / "so-tay-pccc.html").write_text(mot)
    (ROOT / "ios/SoTayPCCC/Web/index.html").write_text(mot)
    for p in ["docs/index.html"] + [f"docs/{s}/index.html" for s in src] + ["so-tay-pccc.html", "ios/SoTayPCCC/Web/index.html"]:
        print(p, (ROOT / p).stat().st_size)
    print("Nhớ tăng VERSION trong docs/sw.js")


if __name__ == "__main__":
    main()
