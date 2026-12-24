"""Tạo biểu tượng ứng dụng từ logo BTN (tools/logo/logo-btn-goc.png, nền trong suốt).
Dùng: python3 tools/logo/tao-bieu-tuong.py   (chạy từ thư mục gốc repo)"""
import pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
LOGO = Image.open(ROOT / "tools/logo/logo-btn-goc.png").convert("RGBA")
NEN = (17, 17, 17, 255)  # đen, giống nền gốc của logo


def ve(n, ti_le):
    """Biểu tượng vuông n×n, nền đen đặc, logo chiếm ti_le cạnh."""
    im = Image.new("RGBA", (n, n), NEN)
    k = round(n * ti_le)
    lg = LOGO.resize((k, k), Image.LANCZOS)
    im.alpha_composite(lg, ((n - k) // 2, (n - k) // 2))
    return im.convert("RGB")


RA = [
    ("docs/icon-192.png", 192, 0.92),
    ("docs/icon-512.png", 512, 0.92),
    ("docs/icon-maskable-512.png", 512, 0.74),   # Android cắt tròn / bo góc: logo nằm trong vùng an toàn 80 %
    ("docs/apple-touch-icon.png", 180, 0.90),
    ("ios/SoTayPCCC/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png", 1024, 0.88),
    ("desktop/build/icon.png", 1024, 0.92),
]
for f, n, t in RA:
    ve(n, t).save(ROOT / f, optimize=True)
    print(f, n)
