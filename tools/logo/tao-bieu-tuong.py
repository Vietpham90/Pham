"""Tạo logo và biểu tượng ứng dụng từ logo FIRE BTN – Bắc Trung Nam PCCC (tools/logo/logo-btn-goc.png, nền trắng).
Ở cỡ nhỏ chỉ dùng phần khiên BTN (bỏ chữ "FIRE" và "BAC TRUNG NAM PCCC., JSC" vì không đọc được).
Dùng: python3 tools/logo/tao-bieu-tuong.py   (chạy từ thư mục gốc repo), rồi python3 tools/thu-vien.py ...
"""
import pathlib
from PIL import Image, ImageDraw, ImageChops, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[2]
GOC = Image.open(ROOT / "tools/logo/logo-btn-goc.png").convert("RGB")


def khien():
    """Cắt phần khiên (khối giữa trong ba khối chữ / khiên / chữ), trả về RGBA nền trong suốt."""
    W, H = GOC.size
    px = GOC.load()
    hang = [y for y in range(H) if any(min(px[x, y]) < 200 for x in range(W))]
    khoi, dau, truoc = [], hang[0], hang[0]
    for y in hang[1:]:
        if y > truoc + 1:
            khoi.append((dau, truoc)); dau = y
        truoc = y
    khoi.append((dau, truoc))
    y0, y1 = max(khoi, key=lambda k: k[1] - k[0])          # khối cao nhất = khiên
    im = GOC.crop((0, y0, W, y1 + 1))
    bb = ImageChops.invert(im.convert("L")).point(lambda v: 255 if v > 25 else 0).getbbox()
    im = im.crop(bb)
    # phóng to 4 lần trước khi dùng để thu nhỏ mượt
    return im.resize((im.width * 4, im.height * 4), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))


KH = khien()


def dat(nen, ti_le):
    """Đặt khiên vào giữa ảnh nen (RGBA), cao bằng ti_le cạnh."""
    n = nen.size[0]
    h = round(n * ti_le); w = round(KH.width * h / KH.height)
    k = KH.resize((w, h), Image.LANCZOS)
    nen.paste(k, ((n - w) // 2, (n - h) // 2))
    return nen


def vuong(n, ti_le):
    return dat(Image.new("RGB", (n, n), "white"), ti_le)


def tron(n, ti_le=0.70):
    """Khiên trên đĩa trắng, ngoài đĩa trong suốt (dùng trong trang)."""
    k = 4
    im = dat(Image.new("RGB", (n * k, n * k), "white"), ti_le).convert("RGBA")
    m = Image.new("L", (n * k, n * k), 0)
    ImageDraw.Draw(m).ellipse((0, 0, n * k - 1, n * k - 1), fill=255)
    im.putalpha(m)
    return im.resize((n, n), Image.LANCZOS)


if __name__ == "__main__":
    tron(512).save(ROOT / "tools/logo/logo-btn.png", optimize=True)
    for f, n, t in [
        ("docs/icon-192.png", 192, 0.84),
        ("docs/icon-512.png", 512, 0.84),
        ("docs/icon-maskable-512.png", 512, 0.62),   # Android cắt tròn / bo góc: trong vùng an toàn
        ("docs/apple-touch-icon.png", 180, 0.80),
        ("ios/SoTayPCCC/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png", 1024, 0.78),
        ("desktop/build/icon.png", 1024, 0.84),
    ]:
        vuong(n, t).save(ROOT / f, optimize=True)
        print(f, n)
