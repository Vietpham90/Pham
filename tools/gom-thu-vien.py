"""Gom Sổ tay TCVN 7336 vào trang thư viện "Sổ tay PCCC" (thêm mới hoặc thay bản cũ; các sổ tay khác giữ nguyên).
Dùng: python3 tools/gom-thu-vien.py <index.html của thư viện> <so-tay-tcvn-7336.html> <tệp ra>"""
import json, pathlib, re, sys
lib, book, out = (pathlib.Path(p) for p in sys.argv[1:4]); s = lib.read_text(); ID = "tcvn7336"
CARD = f'''<li><a class="card" href="#{ID}" data-id="{ID}">
  <span class="ico sm" aria-hidden="true"><b>TCVN</b>7336</span>
  <span class="txt"><b>Sổ tay chữa cháy tự động — Sprinkler, Drencher, bọt</b><span class="cc">TCVN 7336:2021</span><span class="d">Nhóm nguy cơ phát sinh cháy, cường độ phun, lưu lượng, bố trí đầu phun, màn nước, đường ống, trạm bơm, bọt. Tra thông số thiết kế, tính nhanh đầu phun và đường ống, checklist hồ sơ.</span><span class="last">Mở gần nhất</span></span>
  <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
</a></li>
'''
tag = f'<script type="application/json" id="st-{ID}">' + json.dumps(book.read_text(), ensure_ascii=False).replace("</", "<\\/") + "</script>\n"
s = re.sub(rf'<script type="application/json" id="st-{ID}">.*?</script>\n', "", s, flags=re.S)
s = re.sub(rf'<li><a class="card" href="#{ID}".*?</a></li>\n', "", s, flags=re.S)
i = s.index("  </ul>\n  <p class=\"note\">"); s = s[:i] + CARD + s[i:]
i = s.rindex("<script>\n(function () {\n  var KEY"); s = s[:i] + tag + s[i:]
s = s.replace("gộp ba sổ tay:", "gộp bốn sổ tay:").replace(" và TCVN 7568-14:2025 (thiết kế, lắp đặt hệ thống báo cháy).", ", TCVN 7568-14:2025 (thiết kế, lắp đặt hệ thống báo cháy) và TCVN 7336:2021 (chữa cháy tự động bằng nước, bọt).").replace("tính ắc quy, checklist.", "tính ắc quy, tra thông số sprinkler, checklist.")
# Tải lại trang khi đang ở trong sổ tay: chờ trang nạp xong mới mở, nếu không document.write chèn sổ tay vào giữa trang thư viện.
CU = "  if (dang && mo(dang)) return;\n"
MOI = """  if (dang && document.getElementById("st-" + dang)) {
    document.documentElement.style.visibility = "hidden";
    window.addEventListener("load", function () { setTimeout(function () { mo(dang); }, 0); });
    return;
  }
"""
assert CU in s or MOI in s, "không thấy đoạn mở lại sổ tay trong trang thư viện"
s = s.replace(CU, MOI)
out.write_text(s); print(out, len(s.encode()), re.findall(r'id="st-([^"]+)"', s))
