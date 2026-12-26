# Sổ tay PCCC — QCVN 06:2022/BXD và Sửa đổi 1:2023

Sổ tay tra cứu các yêu cầu **kiến trúc – kết cấu** về an toàn cháy, đối chiếu với bản hợp nhất `QCVN-06_2022-SUA-DOI-1_2023_BXD.pdf`.

| Thư mục / tệp | Nội dung |
| --- | --- |
| `noi-dung/` | Nội dung gốc dạng Markdown (9 mục). **Sửa nội dung ở đây.** |
| `docs/` | Bản web cài được lên màn hình chính (PWA), chạy offline. Dùng cho GitHub Pages |
| `ios/` | Dự án Xcode ứng dụng iOS — xem `ios/README.md` |
| `so-tay-pccc-mobile.html` | Một tệp HTML duy nhất, mở trực tiếp bằng trình duyệt điện thoại |
| `tcvn-7336/` | Sổ tay chữa cháy tự động TCVN 7336:2021 (xem mục cuối trang) |
| `tools/` | Mẫu giao diện và script tạo các bản trên từ `noi-dung/` |

## Dùng trên iPhone không cần Mac (PWA)

1. Trên GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, chọn nhánh chứa sổ tay và thư mục **`/docs`**, bấm **Save**. (Tài khoản GitHub miễn phí yêu cầu repository công khai.)
2. Sau 1–2 phút, mở địa chỉ Pages bằng **Safari** trên iPhone.
3. Bấm **Chia sẻ → Thêm vào MH chính**. Sổ tay có biểu tượng riêng, mở toàn màn hình và dùng được khi không có mạng.

## Tạo lại các bản sau khi sửa nội dung

```bash
python3 tools/build.py noi-dung tools/template.html /tmp/so-tay.html
```

```bash
python3 tools/standalone.py /tmp/so-tay.html pwa docs/index.html
```

```bash
python3 tools/standalone.py /tmp/so-tay.html ios ios/SoTayPCCC/Web/index.html
```

```bash
python3 tools/standalone.py /tmp/so-tay.html ios so-tay-pccc-mobile.html
```

Sau đó tăng `VERSION` trong `docs/sw.js` để máy đã cài nhận bản mới.

> Sổ tay là tài liệu tóm tắt để tra cứu, không thay thế văn bản quy chuẩn. Mỗi giá trị kèm số điều, số bảng để đối chiếu nguyên văn.

## Kiểm thử công cụ "Tra theo công trình"

Bộ kiểm thử có đáp án (78 trường hợp: toàn nhà, nhà hỗn hợp, gian phòng, Bảng G.3 – G.8) nằm ở `tools/test-cong-trinh.js`. Cần Node.js và Playwright:

```bash
python3 tools/build.py noi-dung tools/template.html /tmp/so-tay.html
```

```bash
node tools/test-cong-trinh.js /tmp/so-tay.html
```

Ba bộ kiểm tra bổ sung (chạy sau khi tạo `/tmp/so-tay.html`):

```bash
node tools/test-ngau-nhien.js /tmp/so-tay.html 3000
```

```bash
node tools/test-doi-chieu-bang.js /tmp/so-tay.html noi-dung
```

```bash
node tools/test-tinh-chat.js /tmp/so-tay.html
```

```bash
node tools/test-tinh-nang.js /tmp/so-tay.html /tmp/anh
```

```bash
node tools/test-bam-sau-khi-go.js /tmp/so-tay.html
```

```bash
node tools/test-do-ben.js /tmp/so-tay.html /tmp/anh
```


```bash
node tools/test-dau-thap-phan.js /tmp/so-tay.html
```


```bash
node tools/test-tom-tat-cong-trinh.js /tmp/so-tay.html /tmp/anh
```

```bash
node tools/test-tim-cong-trinh.js /tmp/so-tay.html
```

```bash
node tools/test-so-do.js /tmp/so-tay.html
node tools/test-so-do-sau.js /tmp/so-tay.html
node tools/test-quay-lai-tim-so-do.js /tmp/so-tay.html
node tools/test-hien-thi-in-luu.js /tmp/so-tay.html
node tools/test-san-xuat.js /tmp/so-tay.html
node tools/test-san-xuat-tinh-chat.js /tmp/so-tay.html
node tools/test-san-xuat-giao-dien.js /tmp/so-tay.html
node tools/test-san-xuat-lien-thong.js /tmp/so-tay.html
node tools/test-xuat-excel-gia-lap.js /tmp/so-tay.html
node tools/test-ios-cau-noi.js /tmp/so-tay.html
node tools/test-gian-phong-bac.js /tmp/so-tay.html
node tools/test-phu-luc-a.js /tmp/so-tay.html
mkdir -p /tmp/xl && node tools/test-xuat-excel.js /tmp/so-tay.html /tmp/xl
node tools/test-dong-bo-khi-go.js /tmp/so-tay.html
node tools/test-bang-g1-g2a.js /tmp/so-tay.html
node tools/test-doi-chieu-rong-loi-ra.js /tmp/so-tay.html
# Ngoại tuyến (PWA): chạy máy chủ tĩnh trong docs/ ở cổng 8765 rồi:
# (cd docs && python3 -m http.server 8765 --bind 127.0.0.1) & node tools/test-ngoai-tuyen.js
```

```bash
node tools/test-dong-bo.js /tmp/so-tay.html
```

```bash
node tools/test-nguong.js /tmp/so-tay.html
```

```bash
node tools/test-nhap-bien.js /tmp/so-tay.html
```

```bash
node tools/test-tim-so-tay.js /tmp/so-tay.html
```

```bash
node tools/test-man-hinh.js /tmp/so-tay.html
```

## Sổ tay chữa cháy tự động — TCVN 7336:2021

Sửa nội dung trong `tcvn-7336/noi-dung.md`, sơ đồ trong `so-do.html`, công cụ tính trong `ung-dung.js`, rồi tạo lại `tcvn-7336/so-tay-tcvn-7336.html`:

```bash
python3 tools/build-7336.py
```

Gộp vào trang thư viện "Sổ tay PCCC" (các sổ tay khác giữ nguyên):

```bash
python3 tools/gom-thu-vien.py thu-vien.html tcvn-7336/so-tay-tcvn-7336.html /tmp/thu-vien-moi.html
```

Kiểm thử:

```bash
node tools/test-7336.js tcvn-7336/so-tay-tcvn-7336.html /tmp/thu-vien-moi.html
```
