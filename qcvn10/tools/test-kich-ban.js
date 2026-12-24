// Kịch bản tổng hợp nhiều loại công trình (TTTM có hầm, rạp chưa nhập số người, nhiều tầng hầm để xe…).
// Dùng: node qcvn10/tools/test-kich-ban.js /tmp/q10.html
const { chromium } = require("playwright");
// [tên, loại, tham số, [[mẫu, "req" | "no" | "val" | "có" | "không có"]]]
const C = [
  ["Nhà thi đấu gian cao 15 m → tia 16 m: lăng 13 mm 3,2 L/s, dự trữ 23 m³", "the-thao", { n: 1, h: 15, a: 4000, vol: 60000, nb: 0, hGian: 15 }, [[/Tia nước đặc tối thiểu 15 m\*\* — theo chiều cao gian lớn nhất 15 m|tia đặc ≥ 15 m.*Chọn \*\*lăng 13 mm\*\*: lưu lượng thiết kế lấy \*\*3,2 L\/s/, "val"]]],
  ["Xưởng gian cao 20 m → H.7 không có DN 50 tia 20 m → DN 65 (không ghi nhầm > 4 L/s)", "san-xuat", { n: 1, h: 20, a: 6000, vol: 120000, nb: 0, hang: "C2", hGian: 20 }, [[/Bảng H\.7 không có dòng DN 50 cho tia đặc ≥ 20 m → họng \*\*DN 65\*\*/, "val"], [/tia 20 m.*4 L\/s.*Lưu lượng mỗi tia > 4 L\/s/, "không có"]]],
  ["Xưởng gian cao 22 m → vượt Bảng H.7, cần tính riêng", "san-xuat", { n: 1, h: 22, a: 6000, vol: 120000, nb: 0, hang: "C2", hGian: 22 }, [[/Bảng H\.7 không có dòng nào cho tia đặc ≥ 22 m/, "info"]]],
  ["TTTM 5 tầng có 2 hầm → sprinkler theo 15.2.2 (trên mặt đất ≥ 3 tầng)", "cho-tttm", { n: 5, h: 24, a: 40000, nb: 2, bas: true }, [[/^\*\*Hệ thống chữa cháy tự động\*\* — trên mặt đất ≥ 3 tầng.*15\.2\.2.*15\.1/, "req"]]],
  ["TTTM 2 tầng 3 000 m² có hầm → sprinkler do tầng hầm (15.1)", "cho-tttm", { n: 2, h: 9, a: 3000, nb: 1, bas: true }, [[/^\*\*Hệ thống chữa cháy tự động\*\* — tầng hầm, bán hầm: ≥ 200 m² \(15\.1\) — phần trên mặt đất 1 – 2 tầng/, "req"]]],
  ["TTTM 2 tầng 3 000 m² không hầm → không bắt buộc", "cho-tttm", { n: 2, h: 9, a: 3000, nb: 0 }, [[/^\*\*Hệ thống chữa cháy tự động\*\* — trên mặt đất 1 – 2 tầng: ≥ 3 500/, "no"]]],
  ["Rạp 3 tầng 800 chỗ, chưa nhập người/tầng → loa (ước 267 người)", "nha-hat", { n: 3, h: 12, a: 3000, nb: 0, seats: 800 }, [[/^\*\*Loa thông báo.*ước ≥ 267 người/, "req"]]],
  ["Rạp 2 tầng 80 chỗ → ước 40 người, không bắt buộc loa", "nha-hat", { n: 2, h: 8, a: 600, nb: 0, seats: 80 }, [[/^\*\*Loa thông báo/, "no"]]],
  ["Karaoke chưa nhập gì → nhắc nhập số người", "karaoke", { n: 2, h: 8, a: 300, nb: 0 }, [[/nhập số người trên 1 tầng để xét mục 2/, "no"]]],
  ["Văn phòng 3 hầm 2 500 m² để xe → khoang mỗi tầng 833 m²", "van-phong", { n: 25, h: 98, a: 50000, vol: 180000, nb: 3, bas: true, pcar: 250, parea: 2500, phh: 3.5 }, [[/Họng nước khu để xe.*833 m² \(2\.500 m² \/ 3 tầng hầm\).*2 lăng × 2,5 L\/s/, "val"]]],
  ["TTTM 2 hầm 8 000 m² để xe → khoang 4 000 m², 2 × 5 L/s", "cho-tttm", { n: 5, h: 24, a: 40000, vol: 200000, nb: 2, bas: true, pcar: 300, parea: 8000, phh: 3.5 }, [[/Họng nước khu để xe.*4\.000 m².*2 lăng × 5 L\/s/, "val"]]],
  ["Bệnh viện 9 tầng 32 m → báo cháy địa chỉ, sprinkler, ống khô, nước ngoài nhà 30 L/s", "benh-vien", { n: 9, h: 32, a: 22500, vol: 80000, nb: 0 }, [
    [/Báo cháy địa chỉ/, "req"], [/^\*\*Hệ thống chữa cháy tự động/, "req"], [/Đường ống khô/, "req"], [/Lưu lượng ngoài nhà 30 L\/s/, "val"]]],
  ["Mầm non 2 tầng 150 cháu → báo cháy, họng nước; không sprinkler", "mam-non", { n: 2, h: 7, a: 1200, vol: 4500, nb: 0, kids: 150 }, [
    [/^\*\*Hệ thống báo cháy tự động/, "req"], [/^\*\*Hệ thống họng nước/, "req"], [/^\*\*Hệ thống chữa cháy tự động/, "no"]]],
  ["Chung cư 30 tầng, hành lang > 10 m → H.5 tối thiểu 3 × 2,5 L/s", "chung-cu", { n: 30, h: 99, a: 30000, vol: 100000, nb: 0, hl: true }, [[/Số tia × lưu lượng\*\*: 3 × 2,5 L\/s.*chỉ quy định chung cư đến 25 tầng/, "val"]]],
  ["Nhà để xe hở 5 tầng → báo cháy (≥ 4 tầng), không sprinkler", "de-xe", { n: 5, h: 15, a: 15000, vol: 50000, nb: 0, gara: "ho", cho: 500 }, [[/^\*\*Hệ thống báo cháy tự động\*\* — dạng hở/, "req"], [/^\*\*Hệ thống chữa cháy tự động\*\* — dạng hở/, "no"]]],
  ["Chung cư 9 tầng 30 m → H.7: tia 6 m, chọn lăng 16 mm 2,6 L/s, 0,100 MPa", "chung-cu", { n: 9, h: 30, a: 9000, vol: 30000, nb: 0 }, [[/Lưu lượng, áp suất mỗi tia theo Bảng H\.7\*\* \(DN 50; yêu cầu mỗi tia ≥ 2,5 L\/s và tia đặc ≥ 6 m.*lăng 16 mm → tia 6 m, 2,6 L\/s, 0,100 MPa.*Chọn \*\*lăng 16 mm\*\*: lưu lượng thiết kế lấy \*\*2,6 L\/s\/tia\*\*/, "val"]]],
  ["Chung cư 9 tầng → nước dự trữ họng theo 2,6 L/s (H.7) ≈ 9,4 m³", "chung-cu", { n: 9, h: 30, a: 9000, vol: 30000, nb: 0 }, [[/nước dự trữ cho họng ≈ \*\*9,4 m³\*\* \(theo lưu lượng thiết kế 2,6 L\/s, Bảng H\.7\)/, "val"]]],
  ["Văn phòng 95 m → tia 16 m: lăng 13 mm 3,2 L/s, tổng 4 × 3,2 = 12,8", "van-phong", { n: 25, h: 95, a: 50000, vol: 180000, nb: 0 }, [[/tia đặc ≥ 16 m.*lăng 13 mm → tia 16 m, 3,2 L\/s, 0,328 MPa.*Chọn \*\*lăng 13 mm\*\*.*4 × 3,2 = \*\*12,8 L\/s/, "val"]]],
  ["Rạp 800 chỗ 5 L/s/tia → H.7: lăng 19 mm, tia 12 m, 5,2 L/s, 0,199 MPa (lăng 13 không đạt)", "nha-hat", { n: 3, h: 12, a: 3000, vol: 15000, seats: 800, nb: 0 }, [[/DN 65; yêu cầu mỗi tia ≥ 5 L\/s.*lăng 19 mm → tia 12 m, 5,2 L\/s, 0,199 MPa.*lăng 13 mm: không đạt trong bảng.*Chọn \*\*lăng 19 mm\*\*: lưu lượng thiết kế lấy \*\*5,2 L\/s\/tia\*\*, áp suất họng \*\*0,199 MPa\*\*.*2 × 5,2 = \*\*10,4 L\/s/, "val"]]],
  ["Kho 1 tầng cao 12 m → thêm dòng tia ≥ 12 m", "kho", { n: 1, h: 12, a: 6000, vol: 72000, nb: 0, hang: "C1" }, [[/Nhà 1 tầng: nếu gian cao \*\*12 m\*\*.*tia đặc ≥ 12 m.*lăng 13 mm → tia 12 m, 2,6 L\/s, 0,210 MPa/, "val"]]],
  ["Nhà xưởng hạng C cao 55 m → 4 × 5 L/s, tia 16 m: lăng 16 mm tia 18 m 5,1 L/s", "san-xuat", { n: 8, h: 55, a: 40000, vol: 200000, hang: "C2", nb: 0 }, [[/yêu cầu mỗi tia ≥ 5 L\/s và tia đặc ≥ 16 m.*Chọn \*\*lăng 16 mm\*\*: lưu lượng thiết kế lấy \*\*5,1 L\/s\/tia\*\*, áp suất họng \*\*0,346 MPa\*\* \(tia đặc 18 m\)/, "val"]]],
  ["Chung cư F1.3 12 tầng 40 m → không bắt buộc ống khô (> 50 m mới phải); nhắc 2.4.3 khi thi công", "chung-cu", { n: 12, h: 40, a: 12000, vol: 40000, nb: 0 }, [[/^\*\*Đường ống khô\*\*.*chung cư nhóm F1\.3: chỉ bắt buộc khi chiều cao PCCC \*\*> 50 m\*\*/, "no"], [/^\*\*Giai đoạn thi công\*\*/, "info"]]],
  ["Chung cư 16 tầng 51 m → phải có ống khô", "chung-cu", { n: 16, h: 51, a: 16000, vol: 52000, nb: 0 }, [[/^\*\*Đường ống khô\*\* DN65.*> 50 m/, "req"]]],
  ["Nhà hỗn hợp 40 m → ống khô (ngưỡng 28 m, không thuần F1.3)", "hon-hop", { n: 12, h: 40, a: 12000, vol: 40000, nb: 0 }, [[/^\*\*Đường ống khô\*\* DN65.*không thuần nhóm F1\.3/, "req"]]],
  ["Khách sạn 5 tầng 16 m → không ống khô, không nhắc thi công", "khach-san", { n: 5, h: 16, a: 3000, vol: 10000, nb: 0 }, [[/^\*\*Đường ống khô\*\*.*16 m ≤ 28 m/, "no"], [/Giai đoạn thi công/, "không có"]]],
  ["Khách sạn 6 tầng 19,5 m → bơm tự động (2.4.2 nêu khách sạn; nhà nghỉ < 25 m ghi chú)", "khach-san", { n: 6, h: 19.5, a: 6000, vol: 20000, nb: 0 }, [[/^Bơm chữa cháy: \*\*điều khiển bằng tay tại phòng bơm và tự động\*\* \(2\.4\.2 nêu \*\*khách sạn\*\*/, "req"]]],
  ["Họng nước: áp suất H.2.6 đủ 2 ý (hệ chung ≤ 0,45 MPa; hệ riêng ≤ 0,6 MPa)", "chung-cu", { n: 9, h: 30, a: 9000, vol: 30000, nb: 0 }, [[/hệ \*\*chung sinh hoạt – chữa cháy\*\* ≤ \*\*0,45 MPa\*\*.*hệ riêng: áp suất tĩnh tại họng thấp nhất \*\*≤ 0,6 MPa\*\*/, "val"]]],
  ["Kho gỗ hở → thời gian chữa cháy ngoài nhà 5 h (H.1.3.3)", "kho", { n: 1, h: 8, a: 3000, vol: 20000, nb: 0, hang: "C2", go: true, open: true }, [[/Thời gian chữa cháy\*\* 5 h|Thời gian chữa cháy 5 h|\*\*5 h\*\*/, "val"]]],
  ["Nhà SX bậc II hạng D, 25 L/s → thời gian 2 h (H.1.3.3)", "san-xuat", { n: 2, h: 12, a: 60000, vol: 500000, nb: 0, hang: "D", bac: "II" }, [[/Thời gian chữa cháy 2 h\*\* \(bậc I, II, hạng D, E\)/, "val"]]],
  ["Loại trừ 1.5.11 đủ: hồ bơi, hành lang bên, khu không nguy hiểm cháy; bệnh viện (F1.1) gian C4 vẫn trang bị", "benh-vien", { n: 5, h: 16, a: 5000, vol: 18000, nb: 0 }, [[/Loại trừ \(1\.5\.11\) — nhà F1\.1: gian hạng C4 \*\*vẫn phải trang bị\*\*.*hồ bơi.*hành lang bên.*không có nguy hiểm cháy/, "info"]]],
  ["Văn phòng: gian C4 được loại trừ", "van-phong", { n: 5, h: 16, a: 5000, vol: 18000, nb: 0 }, [[/Loại trừ \(1\.5\.11\): .*gian hạng \*\*C4\*\*; hành lang bên/, "info"]]],
  ["Loa chung cư > 10 tầng: thêm phòng ngủ ≥ 70 dBA, loa tường ≥ 2,3 m (H.4)", "chung-cu", { n: 12, h: 40, a: 12000, vol: 40000, nb: 0 }, [[/^\*\*Loa thông báo và hướng dẫn thoát nạn\*\*.*\*\*phòng ngủ\*\*: tổng thể \*\*≥ 70 dBA\*\*.*2,3 m/, "req"]]],
  ["Nhà ở KD 4 tầng: không họng nước nhưng nhắc B.1 CT1 (phần công năng đạt ngưỡng)", "nha-o-kd", { n: 4, h: 13, a: 1000, vol: 3500, nb: 0 }, [[/trang bị họng nước cho phần nhà đó/, "info"], [/đóng gói/, "không có"]]],
  ["Chung cư 9 tầng có họng nước → nhắc họng nước đóng gói (B.1 CT2)", "chung-cu", { n: 9, h: 30, a: 9000, vol: 30000, nb: 0 }, [[/họng nước đóng gói \(Package\)/, "info"]]],
  ["Văn phòng bậc IV 1 300 m² → hệ thống báo cháy, không thay TBĐL (A.1 CT1)", "van-phong", { n: 2, h: 6, a: 1300, vol: 4500, nb: 0, bac: "IV" }, [[/^\*\*Hệ thống báo cháy tự động\*\*.*không thay bằng TBĐL/, "req"]]],
  ["Văn phòng bậc I 1 300 m² → vẫn được dùng TBĐL", "van-phong", { n: 2, h: 6, a: 1300, vol: 4500, nb: 0, bac: "I" }, [[/^\*\*Hệ thống báo cháy tự động\*\*/, "alt"]]],
  ["Khách sạn 3 tầng 900 m² → TBĐL, mặt nạ, không họng nước", "khach-san", { n: 3, h: 10, a: 900, vol: 3000, nb: 0 }, [[/^\*\*Hệ thống báo cháy tự động/, "alt"], [/Mặt nạ lọc độc/, "req"], [/^\*\*Hệ thống họng nước/, "no"]]]
];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.goto("file://" + process.argv[2]);
  const res = await p.evaluate(C => C.map(([ten, id, v0, ex]) => {
    const v = Object.assign({}, DEF, v0); ["n", "h", "a", "vol", "nb"].forEach(k => v[k] = +v[k] || 0);
    const all = ctEvaluate(TI[id], v).flatMap(s => s.items).map(i => ({ lv: i.lv, txt: i.txt }));
    const bad = [];
    for (const [src, want] of ex) {
      const re = new RegExp(src.source || src); const it = all.find(i => re.test(i.txt));
      const got = !it ? "không có" : want === "có" ? "có" : it.lv;
      if (got !== want) bad.push(`${src}: mong đợi ${want}, nhận ${got}${it ? " — " + it.txt.slice(0, 90) : ""}`);
    }
    return { ten, bad };
  }), C.map(([a, b, c, d]) => [a, b, c, d.map(([r, w]) => [r.source, w])]));
  const fail = res.filter(r => r.bad.length);
  fail.forEach(r => console.log("✗", r.ten, "\n   " + r.bad.join("\n   ")));
  console.log(`${res.length - fail.length}/${res.length} kịch bản tổng hợp đạt`);
  await b.close(); process.exit(fail.length ? 1 : 0);
})();
