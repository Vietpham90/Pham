# TCVN 7568-14 Bỏ túi

Ứng dụng tra cứu nhanh **TCVN 7568-14:2025 – Hệ thống báo cháy, Phần 14: Thiết kế, lắp đặt**, dạng một tệp HTML cho điện thoại.

Bản đang dùng: https://claude.ai/artifact/XM5oYkDRhc69QkchBbzsAq

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Toàn bộ ứng dụng (giao diện, dữ liệu, hình minh họa, nguyên văn 146 điều 4.1–5.14.11). Mở trực tiếp bằng trình duyệt |
| `tests/suite.js` | Bộ kiểm thử gộp (38 hạng mục): hiển thị 4 khổ màn hình × nền sáng/tối, độ tương phản, phép tính, chuyển tab, chip điều khoản, tìm kiếm, dữ liệu lưu bị hỏng |

## Chạy kiểm thử

Cần Node.js và Playwright (Chromium).

```bash
node tcvn7568-14/tests/suite.js "$PWD/tcvn7568-14/index.html"
```

Kết quả `ALL PASS` là đạt; ngược lại script in từng dòng `FAIL`.

> Ứng dụng là tài liệu tóm tắt để tra cứu, không thay thế tiêu chuẩn. Các công cụ tính (còi, loop, sụt áp) có ghi rõ phần giả định không thuộc TCVN.
