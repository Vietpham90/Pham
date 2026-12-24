"""Tạo Sổ tay TCVN 7336 (một tệp HTML) từ tcvn-7336/.  Dùng: python3 tools/build-7336.py [tệp ra]"""
import pathlib, runpy, sys
T = pathlib.Path(__file__).resolve().parent
sys.argv = [sys.argv[0], "tcvn-7336", sys.argv[1] if len(sys.argv) > 1 else str(T.parent / "tcvn-7336/so-tay-tcvn-7336.html")]
runpy.run_path(str(T / "build-so-tay.py"))
