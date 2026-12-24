# Sổ tay PCCC — QCVN 06:2022/BXD, QCVN 10:2025/BCA, QCVN 02:2020/BCA, TCVN 7568-14:2025, TCVN 7336:2021

Repo gồm năm sổ tay, **gộp chung trong một ứng dụng**: khi mở, trang đầu cho chọn sổ tay; trong mỗi sổ tay, nút **Sổ tay** ở góc phải thanh đầu đưa về trang chọn để đổi sang sổ tay khác. Sổ tay mở gần nhất được đánh dấu.

- **QCVN 06:2022/BXD + SĐ1:2023** — yêu cầu kiến trúc – kết cấu về an toàn cháy.
- **QCVN 10:2025/BCA** — trang bị, bố trí phương tiện PCCC và CNCH (Thông tư 103/2025/TT-BCA, hiệu lực 30/12/2025), kèm gara ô tô theo QCVN 13:2018/BXD. Xem mục [Sổ tay QCVN 10:2025/BCA](#sổ-tay-qcvn-102025bca) ở cuối.
- **QCVN 02:2020/BCA** — trạm bơm nước chữa cháy: vị trí, bố trí phòng bơm, chọn bơm, bơm bù áp, động cơ, tủ điều khiển, đường ống, nghiệm thu, bảo dưỡng; công cụ chọn bơm và cỡ ống, cài đặt áp lực, động cơ. Xem mục [QCVN 02:2020/BCA](#sổ-tay-trạm-bơm--qcvn-022020bca) ở cuối.
- **TCVN 7568-14:2025** — hệ thống báo cháy, thiết kế và lắp đặt: vùng phát hiện cháy, chọn và bố trí đầu báo, nút ấn, còi, đèn, trung tâm báo cháy, nguồn, cáp; công cụ tính ắc quy dự phòng (Phụ lục C) và checklist hồ sơ thiết kế. Nội dung ở `tcvn7568-14/noi-dung/so-tay.md` (một tệp Markdown, mỗi mục `##` là một trang), dựng bằng `tcvn7568-14/tools/build.py`.
- **TCVN 7336:2021** — hệ thống chữa cháy tự động bằng nước, bọt (Sprinkler, Drencher): nhóm nguy cơ, cường độ phun, lưu lượng, bố trí đầu phun, màn nước, đường ống, trạm bơm; công cụ tra thông số và tính nhanh. Xem mục [TCVN 7336:2021](#sổ-tay-chữa-cháy-tự-động--tcvn-73362021) ở cuối.

## Ứng dụng chung

**Địa chỉ ứng dụng (cài lên màn hình điện thoại):** https://vietpham90.github.io/Pham/docs/ — GitHub Pages đang đăng từ thư mục gốc repo, nên ứng dụng nằm dưới `docs/`; `index.html` ở thư mục gốc tự chuyển `…/Pham/` sang `…/Pham/docs/`. Hướng dẫn cài: https://vietpham90.github.io/Pham/docs/huong-dan/

| Tệp / thư mục | Nội dung |
| --- | --- |
| `docs/index.html` | Trang chọn sổ tay (PWA, GitHub Pages). Sổ tay nằm ở `docs/qcvn06/`, `docs/qcvn10/`, `docs/qcvn02/`, `docs/tcvn7568-14/` và `docs/tcvn7336/`, dùng chung `docs/sw.js` và `docs/manifest.webmanifest` |
| `docs/huong-dan/` | Hướng dẫn đưa sổ tay ra màn hình điện thoại iPhone, iPad, Android (có mã QR): https://vietpham90.github.io/Pham/docs/huong-dan/ |
| `so-tay-pccc.html` | **Một tệp HTML chứa cả năm sổ tay**, mở trực tiếp bằng trình duyệt điện thoại |
| `desktop/` | Ứng dụng desktop Windows, macOS, Linux — xem mục [Ứng dụng desktop](#ứng-dụng-desktop-windows-macos-linux) |
| `ios/` | Ứng dụng iOS chung (đóng gói `so-tay-pccc.html`) — xem `ios/README.md` |
| `tools/thu-vien.py` | Script gộp; muốn thêm sổ tay mới thì thêm một dòng vào danh sách `SO_TAY` |

### Tạo lại ứng dụng chung sau khi sửa nội dung một sổ tay

```bash
python3 tools/build.py noi-dung tools/template.html /tmp/q06.html
```

```bash
python3 qcvn10/tools/build.py qcvn10/noi-dung /tmp/q10.html
```

```bash
python3 tools/build-so-tay.py qcvn02 /tmp/q02.html
```

```bash
python3 tcvn7568-14/tools/build.py tcvn7568-14/noi-dung/so-tay.md /tmp/tc14.html
```

```bash
python3 tools/build-7336.py /tmp/tc7336.html
```

```bash
python3 tools/thu-vien.py /tmp/q06.html /tmp/q10.html /tmp/q02.html /tmp/tc14.html /tmp/tc7336.html
```

Sau đó tăng `VERSION` trong `docs/sw.js` để máy đã cài nhận bản mới.

Kiểm thử ứng dụng chung (trang chọn, năm sổ tay, nút Sổ tay, chạy offline, bản một tệp, công cụ TCVN 7568-14, thanh đầu ở 320 px, bản in, nhập sai vào máy tính ắc quy; 90 kiểm tra):

```bash
node tools/test-thu-vien.js
```

## Ứng dụng desktop (Windows, macOS, Linux)

Ứng dụng **Sổ tay PCCC** chạy trên máy tính, có biểu tượng ngoài màn hình desktop, gồm cả năm sổ tay, chạy không cần mạng. Tải bản cài ở trang [Releases → desktop-latest](https://github.com/Vietpham90/Pham/releases/tag/desktop-latest):

| Máy | Tệp |
| --- | --- |
| Windows, cài đặt (tạo biểu tượng ngoài desktop và trong Start) | `SoTayPCCC-Setup-Windows.exe` |
| Windows, không cần cài | `SoTayPCCC-Portable-Windows.exe` |
| macOS chip Apple / chip Intel | `SoTayPCCC-macOS-arm64.dmg` / `SoTayPCCC-macOS-x64.dmg` |
| Linux | `SoTayPCCC-Linux-x86_64.AppImage` |

Ứng dụng chưa ký số: Windows hiện “Windows đã bảo vệ máy tính của bạn” thì bấm **Thông tin thêm → Vẫn chạy**; macOS lần đầu bấm chuột phải vào ứng dụng → **Mở**.

Mã nguồn ở `desktop/` (Electron): `main.js` mở bản một tệp `so-tay-pccc.html`, menu tiếng Việt (In, phóng to chữ, về trang chọn sổ tay), nhớ kích thước cửa sổ, liên kết ngoài mở bằng trình duyệt. Mỗi lần đẩy thay đổi `so-tay-pccc.html` hoặc `desktop/`, GitHub Actions (`.github/workflows/desktop.yml`) tự đóng gói trên Windows, macOS, Linux và thay bản ở Releases. Chạy thử trên máy có Node.js:

```bash
cd desktop && npm ci && npm start
```

## Sổ tay QCVN 06:2022/BXD

Sổ tay tra cứu các yêu cầu **kiến trúc – kết cấu** về an toàn cháy, đối chiếu với bản hợp nhất `QCVN-06_2022-SUA-DOI-1_2023_BXD.pdf`.

| Thư mục / tệp | Nội dung |
| --- | --- |
| `noi-dung/` | Nội dung gốc dạng Markdown (9 mục). **Sửa nội dung ở đây.** |
| `docs/qcvn06/` | Trang sổ tay QCVN 06 trong ứng dụng chung (tạo bằng `tools/thu-vien.py`) |
| `so-tay-pccc-mobile.html` | Bản một tệp chỉ có QCVN 06 (bản cũ, tạo bằng `tools/standalone.py`) |
| `tools/` | Mẫu giao diện và script tạo các bản trên từ `noi-dung/` |

## Dùng trên iPhone không cần Mac (PWA)

1. Trên GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, chọn nhánh chứa sổ tay và thư mục **`/docs`**, bấm **Save**. (Tài khoản GitHub miễn phí yêu cầu repository công khai.)
2. Sau 1–2 phút, mở địa chỉ Pages bằng **Safari** trên iPhone.
3. Bấm **Chia sẻ → Thêm vào MH chính**. Ứng dụng có biểu tượng riêng, mở toàn màn hình và dùng được khi không có mạng (cả năm sổ tay được lưu sẵn).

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

## Sổ tay QCVN 10:2025/BCA

Tra cứu trang bị phương tiện PCCC và CNCH: báo cháy, chữa cháy tự động (Phụ lục A), họng nước trong nhà (B), cấp nước ngoài nhà (C), xe – tàu – bơm (D), phá dỡ (E), mặt nạ (F), loa (G), thiết kế hệ thống nước và trạm bơm (H). Nội dung đối chiếu bản scan văn bản ban hành kèm Thông tư 103/2025/TT-BCA.

| Thư mục / tệp | Nội dung |
| --- | --- |
| `qcvn10/noi-dung/` | Nội dung gốc Markdown (11 mục, gồm trang tra nhanh chung cư, kho, xưởng và mục kiến trúc QCVN 06 cho kho, xưởng). **Sửa nội dung ở đây.** |
| `qcvn10/tools/` | Giao diện (`head.html`, `app.html`), script tạo bản, bộ kiểm thử |
| `docs/qcvn10/` | Trang sổ tay QCVN 10 trong ứng dụng chung (tạo bằng `tools/thu-vien.py`) |
| `so-tay-qcvn10-mobile.html` | Một tệp HTML, mở trực tiếp bằng trình duyệt điện thoại |
| `so-tay-qcvn10-offline.html` | Một tệp HTML **chạy hoàn toàn không cần mạng**, đã nhúng phông chữ (570 KB) |
| `so-tay-qcvn10-iphone.html` | Bản **đọc tĩnh** không cần JavaScript — tải về iPhone, mở bằng ứng dụng Tệp là đọc được (không có công cụ tra) |
| `qcvn10/ios/` | Dự án Xcode riêng của QCVN 10 (bản cũ). Ứng dụng iOS chung ở `ios/` đã gồm cả QCVN 10 |

Công cụ trong sổ tay:

- **Tra theo công trình** — 42 loại nhà; nhập số tầng (1.4.24), chiều cao PCCC, diện tích sàn, khối tích → báo cháy (kể cả khi được dùng thiết bị báo cháy độc lập), chữa cháy tự động, họng nước (số tia × L/s theo Bảng H.5, H.6), lưu lượng ngoài nhà (Bảng H.2 – H.4), đường ống khô, loa, phá dỡ, mặt nạ — kèm số bảng, số điều bấm được.
- **Dự án nhiều khối** — nhập nhiều tòa, khối đế, tầng hầm chung; mỗi khối tra riêng (1.5.9), tổng hợp lưu lượng bơm họng nước (H.2.5), nước ngoài nhà theo số đám cháy (Bảng H.1, H.1.2 CT1), trụ, chế độ bơm cho cả dự án.
- **Gara ô tô theo QCVN 13:2018/BXD** — khi loại nhà là gara, hoặc nhà có phần để xe ô tô: loại gara, khoang cháy (Bảng 4 – 6), chữa cháy, phát hiện cháy, loại hệ thống báo cháy 1 – 5 (Bảng 8), họng nước, ống khô, nước ngoài nhà (Bảng 7), hút khói, áp suất dương, thoát nạn (Bảng 3), đường dốc (Bảng 2), thang máy chữa cháy. Văn bản gốc: `qcvn10/QCVN-13_2018_BXD.pdf`.
- **Tìm theo tên gọi thông dụng** (“gara ngầm”, “nhà trọ”, “quán bar”, “xưởng”…) có xếp hạng.
- **Kèm kiểm tra kiến trúc theo QCVN 06** trong cùng một lần nhập: phạm vi, bậc chịu lửa, khoang cháy, thoát nạn, ngăn cháy lan, tiếp cận chữa cháy. Bộ quy tắc lấy nguyên từ sổ tay QCVN 06 lúc dựng (`build.py` trích từ `tools/template.html`), sprinkler toàn nhà theo QCVN 10 được truyền sang QCVN 06.
- **Nhà hỗn hợp**: kiểm tra quy tắc 70 % (1.5.8) từ diện tích từng công năng. **Phần để xe trong nhà** (Bảng A.3 mục 4.4, G.1 mục 3, H.5 CT2).
- **Cơ sở, khu** — kho dầu, cảng hàng không, cảng biển, LNG, nhiệt điện, thủy điện, dệt, lọc dầu, chế biến khí, KCN, CCN: số xe, tàu, bơm chữa cháy (Bảng D.1), mặt nạ cách ly (F.1), cấp nước ngoài nhà (C.1).
- **Gian phòng, hạng mục, thiết bị** — 69 dòng Bảng A.2, A.3, A.4 (phòng máy chủ, kho tiền, máy biến áp dầu, hầm cáp…): nhập quy mô → báo cháy, chữa cháy tự động kèm ghi chú.
- **Tính nước** — khu dân cư (Bảng H.1), bãi công-ten-nơ; áp suất họng theo tia nước đặc (Bảng H.7); số bình chữa cháy cho công trình đang thi công (2.6.5).

### Xem offline trên điện thoại

- **Android**: tải `so-tay-qcvn10-offline.html` về máy → mở bằng **Chrome** (trình quản lý tệp → Mở bằng → Chrome). Dùng được khi không có mạng; dữ liệu nhập được nhớ trên máy.
- **iPhone, chỉ đọc**: tải `so-tay-qcvn10-iphone.html` → mở trong ứng dụng Tệp. Đọc được toàn bộ nội dung, không cần mạng; không có công cụ tra.
- **iPhone, đầy đủ công cụ**: trình xem trước của ứng dụng Tệp không chạy JavaScript. Dùng ứng dụng iOS (`qcvn10/ios/`, cần Mac) hoặc bản web: bật GitHub Pages (như hướng dẫn ở đầu tài liệu), mở địa chỉ Pages bằng Safari khi có mạng một lần → **Chia sẻ → Thêm vào MH chính**. Từ đó mở offline được.

Tạo lại các bản riêng của QCVN 10 sau khi sửa nội dung (chạy từ thư mục gốc repo); số phiên bản hiện ở cuối sổ tay ghi trong `qcvn10/tools/VERSION`; sau đó chạy lại bước **Tạo lại ứng dụng chung** ở đầu tài liệu. Đặt biến `FONTS` tới thư mục phông fontsource để tạo cả bản offline:

```bash
sh qcvn10/tools/build-all.sh
```

Chạy toàn bộ kiểm thử bằng một lệnh (cần Node.js và Playwright):

```bash
sh qcvn10/tools/test-all.sh
```

Hoặc từng bài, sau khi đã tạo `/tmp/q10.html`:

```bash
node qcvn10/tools/test-quy-tac.js /tmp/q10.html
```

```bash
node qcvn10/tools/test-doi-chieu.js /tmp/q10.html qcvn10/noi-dung
```

```bash
node qcvn10/tools/test-tinh-chat.js /tmp/q10.html 3000
```

```bash
node qcvn10/tools/test-giao-dien.js /tmp/q10.html
```

```bash
node qcvn10/tools/smoke.js /tmp/q10.html
```

- `test-quy-tac.js` — 171 trường hợp có đáp án tính tay từ Bảng A.1, A.3, B.1, C.1, G.1, H.2 – H.6 (ngay trên và dưới từng ngưỡng).
- `test-chung-cu-kho.js` — 46 tình huống thiết kế (chung cư, gara xe máy, khách sạn có gara hầm, xưởng có phòng IT, máy biến áp, nhà kho).
- `test-fuzz-giao-dien.js` — thao tác ngẫu nhiên trên mọi loại nhà và mọi ô nhập (số âm, chữ, số rất lớn…), bắt lỗi JavaScript và chữ “NaN/undefined”.
- `test-nguong-tu-noi-dung.js` — kiểm thử độc lập: đọc ngưỡng từ bảng A.1, B.1, C.1, G.1 trong `noi-dung` rồi thử công cụ sát dưới và đúng ngưỡng (87 ô, 191 phép thử).
- `test-nhieu-khoi.js` — dự án 3 tòa chung cư + tầng hầm gara: bơm 10 L/s do gara quyết định, 1/2/3 đám cháy, thêm, xóa, lưu khối (21 kiểm tra, gồm tầng hầm 2 – 4 tầng).
- `test-q13.js` — 20 tình huống gara theo QCVN 13 (ngầm, kín, hở, cơ khí, dạng ngăn, trong nhà khác).
- `test-tim-ten.js` — 49 tên gọi thông dụng phải ra đúng loại công trình đứng đầu.
- `test-q06.js` — phần ghép QCVN 06: kết quả giống hệt sổ tay QCVN 06 trên 400 đầu vào ngẫu nhiên; sprinkler được truyền đúng; nhóm F theo Bảng 6; số tầng nổi khi có bán hầm; gợi ý sprinkler (không áp dụng Bảng H.1) (`node qcvn10/tools/test-q06.js /tmp/q10.html /tmp/so-tay.html`).
- `test-co-so.js` — 31 trường hợp Bảng D.1, F.1, C.1 cho cơ sở, khu.
- `test-doi-chieu.js` — bảng số trong mã khớp bảng trong `noi-dung` (H.1 – H.4, H.6, H.7 và 69 dòng Bảng A.2 – A.4).
- `test-tinh-chat.js` — đầu vào ngẫu nhiên; tăng số tầng, diện tích, chiều cao không bao giờ làm giảm yêu cầu.
- `doi-chieu-ocr.py` — mọi con số trong `noi-dung` phải có trong văn bản OCR của bản scan QCVN 10; mục `10-…` (QCVN 06) đối chiếu văn bản QCVN 06, mục `11-…` (QCVN 13) đối chiếu văn bản QCVN 13 (`pdftotext` các tệp PDF trong repo) (0 số lệch; các ô OCR không đọc được đã đối chiếu bằng ảnh và ghi trong script).
- `test-offline.js` — chặn mọi yêu cầu mạng, phông nhúng phải tải được và hiện đúng tiếng Việt (`node qcvn10/tools/test-offline.js so-tay-qcvn10-offline.html`).
- `test-giao-dien.js` — nhập số kiểu Việt Nam, tìm kiếm không dấu, liên kết số điều, không tràn ngang ở 320 px, chế độ tối.

## Sổ tay chữa cháy tự động — TCVN 7336:2021

Sửa nội dung trong `tcvn-7336/noi-dung.md`, sơ đồ trong `tcvn-7336/so-do.html`, công cụ tính trong `tcvn-7336/ung-dung.js`, rồi tạo lại `tcvn-7336/so-tay-tcvn-7336.html` và gộp vào ứng dụng chung bằng `tools/thu-vien.py` (xem đầu trang):

```bash
python3 tools/build-7336.py
```

Kiểm thử (bảng trong công cụ khớp bảng hiển thị, các phép tra thông số):

```bash
node tools/test-7336.js tcvn-7336/so-tay-tcvn-7336.html
```

## Sổ tay trạm bơm — QCVN 02:2020/BCA

Tóm tắt Quy chuẩn kỹ thuật quốc gia về trạm bơm nước chữa cháy (Thông tư 52/2020/TT-BCA), đối chiếu với `qcvn02/QCVN-02_2020_BCA.pdf`.

| Tệp | Nội dung |
| --- | --- |
| `qcvn02/noi-dung.md` | Nội dung gốc (12 mục, mỗi `#` là một trang, mỗi `##` là một khối). **Sửa nội dung ở đây.** |
| `qcvn02/so-do.html` | 4 sơ đồ SVG, chèn bằng dòng `@@SVG1@@` … `@@SVG4@@` |
| `qcvn02/ung-dung.js`, `qcvn02/khuon.html` | Công cụ và khung giao diện |
| `qcvn02/phien-ban.json` | Số phiên bản, ngày cập nhật |
| `qcvn02/so-tay-qcvn-02.html` | Bản một tệp, mở trực tiếp bằng trình duyệt |

```bash
python3 tools/build-so-tay.py qcvn02 qcvn02/so-tay-qcvn-02.html
```

```bash
node tools/test-qcvn02.js qcvn02/so-tay-qcvn-02.html
```
