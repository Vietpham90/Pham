// Kiểm thử công cụ Thoát nạn nhà sản xuất (Bảng G.3, G.4, G.7, G.8)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const F = 'file://' + process.argv[2]; const errs = [];
  const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + String(JSON.stringify(i)).slice(0, 400)));
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(F + '#san-xuat'); await p.waitForTimeout(300);
  const d = await p.evaluate(() => { const R = sxEvaluate(JSON.parse(JSON.stringify(SX_DEF))); return { r: R.rooms.map(r => [r.g7.r, r.L3, r.L4, r.nNeed, +r.wEach.toFixed(2)]), f: R.fl.map(x => [x.Pc, x.top, x.r8, +x.wTot.toFixed(2), x.nNeed, x.bMin]) }; });
  ok('Xưởng C2 19 200 m³ cao 8 m, nhà 12 m: G.7 = 148 người/m (nội suy 123 + 20 %), G.3 = 136 m (113 + 20 %), 2 lối ra, mỗi lối ≥ 1,2 m (> 50 người, 3.2.9)', JSON.stringify(d.r[0]) === JSON.stringify([148, 136, null, 2, 1.2]), d.r[0]);
  ok('Kho C1 3 600 m³: G.7 110, G.3 100 m, G.4 giữa hai lối ra 120 m, 1 lối ra', JSON.stringify(d.r[1]) === JSON.stringify([110, 100, 120, 1, 0.9]), d.r[1]);
  ok('Phòng sơn B 12 người: G.7 45, G.3 40 m, G.4 60 m, 2 lối ra (A, B > 5 người)', JSON.stringify(d.r[2]) === JSON.stringify([45, 40, 60, 2, 0.9]), d.r[2]);
  ok('Xưởng D: G.7 260, G.3 không hạn chế, G.4 hành lang cụt 30 m', d.r[3][0] === 260 && d.r[3][1] === Infinity && d.r[3][2] === 30, d.r[3]);
  ok('Tầng 2: 52 người qua hành lang, hạng cao nhất B → G.8 85 người/m, tổng 0,61 m, 2 lối ra, lối ra và bản thang ≥ 1,2 m (> 50 người)', JSON.stringify(d.f[1]) === JSON.stringify([52, 'B', 85, 0.61, 2, 1.2]), d.f[1]);
  ok('Tầng 1: hạng cao nhất qua hành lang C1 → G.8 173 người/m; tầng 1 không tính bản thang', d.f[0][1] === 'C1' && d.f[0][2] === 173 && d.f[0][5] === null, d.f[0]);
  const ex = await p.evaluate(() => { const R = (o) => Object.assign({ t: 'G', f: 1, h: 'C2', a: 500, ch: 4, p: 20, den: 1, ex: 'out' }, o);
    const E = v => sxEvaluate(Object.assign({ bac: 'II', S: 'S0', hn: 10, n: '', w: '', b: '', hl: '' }, v));
    const txt = x => x.items.map(i => (i.lv || '') + ':' + i.txt).join(' | ');
    const empty = E({ rooms: [R({ a: '', ch: '', den: '', p: '' })] });
    const t0 = E({ rooms: [R({ f: 0 })] });
    const sep = E({ rooms: [R({ p: 60, L: 60, W: 40 })] }).rooms[0].sep, sepSp = E({ sp: true, rooms: [R({ p: 60, L: 60, W: 40 })] }).rooms[0].sep;
    const st3 = E({ b: 1.2, rooms: [R({ f: 3, h: 'D', p: 400, a: 3000, ex: 'out' })] });
    const e60 = E({ rooms: [R({ h: 'E', p: 60, ex: 'mid', a: 800 })] });
    const hlw = E({ hl: 1.1, rooms: [R({ p: 60, ex: 'mid' })] }).fl[0];
    const small = E({ rooms: [R({ a: 300, ch: 3, h: 'C1' })] }).rooms[0];
    const comma = E({ hn: '12,5', rooms: [R({ a: '1.200', ch: '6,5', p: '40', den: '2,5' })] }).rooms[0];
    return { emptyFl: empty.fl[0].st, emptyWarn: (txt(empty.rooms[0]).match(/warn:Chưa nhập/g) || []).length, t0: /warn:Không có tầng 0/.test(txt(t0.rooms[0])),
      sep: +sep.toFixed(1), sepSp: +sepSp.toFixed(1), st3b: st3.fl[0].bMin, st3w: +st3.rooms[0].wEach.toFixed(2), st3st: st3.fl[0].st,
      e60: e60.rooms[0].wEach, e60f: e60.fl[0].wEach, hl: hlw.hl, hlSt: hlw.st, interpTxt: /nội suy/.test(txt(small)), comma: [comma.A, comma.ch, comma.den, comma.P] }; });
  ok('Ô thiết kế của tầng để trống → không báo "0 lối ra"', ex.emptyFl !== 'bad', ex);
  ok('Thiếu diện tích, chiều cao, mật độ, số người → nhắc rõ từng ô (4 lưu ý)', ex.emptyWarn === 4, ex);
  ok('Nhập tầng 0 → nhắc "không có tầng 0", tính như tầng 1', ex.t0);
  ok('3.2.8: gian 60 × 40 m, 2 lối ra → cách nhau ≥ 36,1 m; có chữa cháy tự động ≥ 24,0 m', ex.sep === 36.1 && ex.sepSp === 24, ex);
  ok('Gian 400 người tầng 3 cửa mở thẳng vào buồng thang: bản thang ≥ cửa (1,54 m) và báo bản thang 1,2 m không đạt', ex.st3w === 1.54 && Math.abs(ex.st3b - 1.5385) < 0.001 && ex.st3st === 'bad', ex);
  ok('Hạng E 60 người: lối ra từ gian và từ hành lang ≥ 1,2 m (3.2.9)', ex.e60 === 1.2 && ex.e60f === 1.2, ex);
  ok('Hành lang chung 60 người ≥ 1,2 m (3.3.6); thiết kế 1,1 m báo không đạt', ex.hl === 1.2 && ex.hlSt === 'bad', ex);
  ok('Khối tích ≤ 15 000 m³ không ghi "nội suy"', !ex.interpTxt);
  ok('Số dạng Việt Nam: "1.200" m², "6,5" m, mật độ "2,5" đọc đúng', JSON.stringify(ex.comma) === JSON.stringify([1200, 6.5, 2.5, 40]), ex.comma);
  const gap = await p.evaluate(() => { const E = (bac, S, h) => { const R = sxEvaluate({ bac, S, hn: 10, rooms: [{ t: 'x', f: 2, h, a: 500, ch: 4, p: 20, den: 1, ex: 'mid' }] }); return [R.rooms[0].st, R.rooms[0].items.filter(i => i.lv === 'warn').map(i => i.ref).join(','), R.fl[0].items.filter(i => i.lv === 'warn').map(i => i.ref).join(',')]; };
    const G = (bac, S, h) => gpEvaluate({ g: 'F5.1', k: 0, a: 500, ch: 4, p: 20, bac, f5h: h, f5s: S, den: 1, pos: 'mid', hn: 10 }).out.flatMap(s => s.items).filter(i => i.lv === 'warn' && /dòng gần nhất/.test(i.txt)).map(i => i.ref).join(',');
    return { iiS1: E('II', 'S1', 'C2'), iS2D: E('I', 'S2', 'D'), iiiS1: E('III', 'S1', 'C2'), ivS1: E('IV', 'S1', 'C2'), iiS0: E('II', 'S0', 'C2'), vS0: E('V', 'S0', 'D'), gpII: G('II', 'S1', 'C2'), gpIV: G('IV', 'S1', 'C2') }; });
  ok('Bậc II – S1: báo Lưu ý lấy dòng gần nhất ở G.7, G.3 và G.8', gap.iiS1[0] === 'warn' && /G\.7/.test(gap.iiS1[1]) && /G\.3/.test(gap.iiS1[1]) && /G\.8/.test(gap.iiS1[2]), gap.iiS1);
  ok('Bậc I – S2 hạng D: báo Lưu ý G.3 (lấy như bậc V)', /G\.3/.test(gap.iS2D[1]), gap.iS2D);
  ok('Bậc III – S1: G.7, G.3 có dòng; G.8 (chỉ bậc IV) báo Lưu ý', !gap.iiiS1[1] && /G\.8/.test(gap.iiiS1[2]), gap.iiiS1);
  ok('Bậc IV – S1 và bậc II – S0: đúng dòng, không báo', !gap.ivS1[1] && !gap.ivS1[2] && !gap.iiS0[1] && !gap.iiS0[2] && gap.iiS0[0] === 'ok', [gap.ivS1, gap.iiS0]);
  ok('Bậc V – S0: G.7, G.8 chỉ có bậc I – IV → báo Lưu ý', /G\.7/.test(gap.vS0[1]) && /G\.8/.test(gap.vS0[2]), gap.vS0);
  ok('Công cụ Gian phòng báo cùng lưu ý (bậc II – S1), không báo khi bậc IV – S1', /G\.7/.test(gap.gpII) && /G\.8/.test(gap.gpII) && !gap.gpIV, [gap.gpII, gap.gpIV]);
  for (const [t, want] of [['thoát nạn nhà sản xuất', 'san-xuat'], ['bảng G.7', 'san-xuat'], ['nhà kho', 'san-xuat'], ['số lối ra gian phòng', 'gian-phong'], ['nhà hỗn hợp', 'hon-hop']]) {
    await p.fill('#q', t); await p.waitForTimeout(220);
    ok(`Tìm "${t}" → gợi ý công cụ ${want}`, await p.evaluate(w => !!document.querySelector(`#view .dg-sug [data-go="${w}"]`), want)); }
  for (const t of ['thoát nạn xuống tầng hầm', 'buồng thang N1']) { await p.fill('#q', t); await p.waitForTimeout(220);
    ok(`Tìm "${t}" → không gợi ý nhầm công cụ nhà sản xuất`, await p.evaluate(() => !document.querySelector('#view .dg-sug [data-go="san-xuat"]'))); }
  await p.fill('#q', 'nhà xưởng'); await p.waitForTimeout(220); await p.click('.dg-sug [data-go="san-xuat"]'); await p.waitForTimeout(250);
  ok('Bấm gợi ý → mở công cụ, ô tìm được xóa', await p.evaluate(() => location.hash === '#san-xuat' && !document.getElementById('q').value));
  ok('Nút xóa gian có nhãn đọc màn hình ghi rõ gian', await p.evaluate(() => /Xóa gian 1: /.test(document.querySelector('[data-sxdel="0"]').getAttribute('aria-label'))));
  const nf3 = await p.evaluate(() => { const base = () => JSON.parse(JSON.stringify(SX_DEF)); const out = {};
    let v = base(); v.rooms[1].la = 6; v.rooms[1].pqua = 50; v.rooms[1].nadj = 1; let r = sxEvaluate(v).rooms[1]; out.kho = [r.P, +r.den.toFixed(2), r.nNeed, +r.wEach.toFixed(2), r.items.some(i => i.lv === 'ok' && /gian liền kề/.test(i.txt))];
    v = base(); v.rooms[2].nadj = 1; out.son = sxEvaluate(v).rooms[2].items.some(i => i.lv === 'bad' && /hạng A, B \*\*không được\*\*/.test(i.txt));
    v = base(); v.rooms[0].nadj = 2; out.xuong = sxEvaluate(v).rooms[0].items.some(i => i.lv === 'bad' && /50 %/.test(i.txt));
    v = base(); out.stairAB = sxEvaluate(v).stair[0].txt;
    v = base(); v.rooms = v.rooms.filter(x => x.h !== 'B'); v.hn = 12; out.stairLow = sxEvaluate(v).stair[0].txt;
    v = base(); v.rooms = v.rooms.filter(x => x.h !== 'B'); v.hn = 35; v.rooms.push({ t: 'H1', f: -1, h: 'D', a: 400, ch: 3, p: 5, ex: 'out' }, { t: 'H2', f: -2, h: 'D', a: 400, ch: 3, p: 5, ex: 'out' }); out.stairHigh = sxEvaluate(v).stair.map(x => x.txt).join(' | ');
    out.refs = sxEvaluate(v).stair.concat(sxEvaluate(base()).rooms.flatMap(x => x.items)).flatMap(i => refTokens(i.ref)).filter(q => !refFound(resolveRef(q.q))).map(q => q.q);
    return out; });
  ok('Diện tích lối đi 6 m², 6 + 50 người → mật độ tự tính 9,33; tổng ≥ 50 người nên 2 lối ra, mỗi lối ≥ 1,2 m; 1/2 lối qua gian liền kề đạt', JSON.stringify(nf3.kho) === JSON.stringify([56, 9.33, 2, 1.2, true]), nf3.kho);
  ok('Gian hạng A, B khai lối ra qua gian liền kề → không đạt (3.2.1)', nf3.son);
  ok('2/2 lối ra qua gian liền kề → vượt 50 %', nf3.xuong);
  ok('Nhà có gian hạng B → buồng thang không nhiễm khói, có N1; được thay N2/N3 áp suất dương thường xuyên', /không nhiễm khói/.test(nf3.stairAB) && /thường xuyên/.test(nf3.stairAB), nf3.stairAB);
  ok('Nhà ≤ 28 m không có hạng A, B → L1 hoặc thang loại 3', /L1/.test(nf3.stairLow) && /loại 3/.test(nf3.stairLow), nf3.stairLow);
  ok('Nhà 35 m có 2 tầng hầm → N1 (thay N2/N3 khi cháy), thang loại 3 cần chống rơi ngã, hầm N3 hoặc N2 + khoang đệm', /không nhiễm khói/.test(nf3.stairHigh) && /chống rơi ngã/.test(nf3.stairHigh) && /N3/.test(nf3.stairHigh), nf3.stairHigh);
  ok('Số điều mới (3.2.1, 3.4.11, 3.4.13) tra được trong sổ tay', nf3.refs.length === 0, nf3.refs);
  const xl = await p.evaluate(async () => { const blob = sxXlsx(); const u = new Uint8Array(await blob.arrayBuffer()); const txt = new TextDecoder().decode(u);
    return { sig: u[0] === 0x50 && u[1] === 0x4b, end: [...u.slice(-22, -18)].join(','), sheets: ['Thông tin', 'Theo gian', 'Theo tầng'].every(n => txt.includes('name="' + n + '"')), rows: (txt.match(/<row /g) || []).length, tsv: sxTsv().split('\n').length, name: sxFileName('xlsx') }; });
  ok('Xuất Excel: tệp zip hợp lệ, đủ 3 trang tính (Thông tin, Theo gian, Theo tầng)', xl.sig && xl.end === '80,75,5,6' && xl.sheets && xl.rows > 20, xl);
  ok('Sao chép bảng: có đủ dòng gian và tầng; tên tệp không dấu', xl.tsv >= 14 && /^[\w-]+\.xlsx$/.test(xl.name), xl);
  // đối chiếu chéo với công cụ Gian phòng
  const cross = await p.evaluate(() => { const bad = []; let n = 0; const H = ["A", "B", "C1", "C2", "C3", "C4", "D", "E"], SS = ["S0", "S1", "S2", "S3"], BB = ["I", "II", "III", "IV", "V"];
    let seed = 7; const rnd = k => { seed = (seed * 16807) % 2147483647; return seed % k; };
    for (let t = 0; t < 400; t++) { const h = H[rnd(8)], S = SS[rnd(4)], bac = BB[rnd(5)], a = 100 + rnd(30) * 150, ch = [3, 4.5, 6, 8, 10, 14, 20][rnd(7)], p = 1 + rnd(150), den = [0.5, 1, 2, 2.5, 3.5, 4.5][rnd(6)], pos = rnd(2) ? "mid" : "dead", hn = [9, 12, 15, 20, 26][rnd(5)];
      const R = sxEvaluate({ bac, S, hn, n: 2, w: "", b: "", rooms: [{ t: "x", f: 1, h, a, ch, p, den, ex: pos }] }).rooms[0];
      const gtxt = gpEvaluate({ g: "F5.1", k: 0, a, ch, p, bac, f5h: h, f5s: S, den, pos, hn }).out.map(s => s.items.map(i => i.txt).join(" ")).join(" ");
      const g7 = (gtxt.match(/Định mức (\d+) người\/m/) || [])[1], g3 = (gtxt.match(/xa nhất tới lối ra thoát nạn gần nhất: \*\*≤ (\d+) m/) || [])[1], g4 = (gtxt.match(/tới lối ra gần nhất \*\*≤ (\d+) m\*\*/) || [])[1];
      const inf = /không hạn chế/.test(gtxt);
      const e = [];
      if (String(R.g7.r || "") !== String(g7 || "")) e.push("G7 " + R.g7.r + "≠" + g7);
      if (R.L3 === Infinity ? !inf : String(R.L3 === null ? "" : R.L3) !== String(g3 || "")) e.push("G3 " + R.L3 + "≠" + g3);
      if (a <= 1000 && String(R.L4 === null ? "" : R.L4) !== String(g4 || "")) e.push("G4 " + R.L4 + "≠" + g4);
      const g2 = /≥ 2 lối ra/.test(gtxt); if (g2 !== (R.nNeed === 2)) e.push("số lối ra " + R.nNeed + " / gian phòng " + (g2 ? 2 : 1));
      n++; if (e.length) bad.push([h, S, bac, a, ch, p, den, pos, e.join("; ")]); }
    return { n, bad: bad.slice(0, 5), nb: bad.length }; });
  ok(`Đối chiếu chéo với công cụ Gian phòng (${cross.n} tổ hợp ngẫu nhiên): G.7, G.3, G.4, số lối ra trùng khớp`, cross.nb === 0, cross);
  // giao diện
  ok('Thanh chuyển có 4 thẻ, thẻ "Sản xuất" đang chọn', await p.evaluate(() => document.querySelectorAll('.tabs [role=tab]').length === 4 && document.querySelector('.tabs [aria-selected=true]').textContent === 'Sản xuất'));
  await p.fill('.sxroom[data-k="2"] .sxlc input, .sxroom[data-k="2"] input.sxlc', '70'); await p.waitForTimeout(150);
  ok('Sửa "theo hành lang" phòng sơn 70 m > 60 m → báo không đạt ngay', await p.evaluate(() => document.querySelectorAll('.sx-card.st-bad').length === 1 && /mục không đạt/.test(document.querySelector('.ct-sum').textContent)));
  await p.fill('.sxroom[data-k="2"] input.sxlc', '30'); await p.waitForTimeout(150);
  await p.selectOption('.sxroom[data-k="0"] .sxex', 'mid'); await p.waitForTimeout(200);
  ok('Đổi cửa gian ra hành lang → hiện thêm ô "Theo hành lang"; xưởng > 1 000 m² ghi rõ không áp dụng G.4', await p.evaluate(() => !!document.querySelector('.sxroom[data-k="0"] input.sxlc') && /không áp dụng Bảng G.4/.test(document.getElementById('sxres').textContent)));
  const n0 = await p.$$eval('.sxroom', x => x.length);
  await p.click('#sxadd'); await p.waitForTimeout(150);
  ok('Thêm gian → thêm thẻ nhập và thẻ kết quả', (await p.$$eval('.sxroom', x => x.length)) === n0 + 1 && (await p.evaluate(() => document.querySelectorAll('#sxres .sx-cards')[0].querySelectorAll('.sx-card').length)) === n0 + 1);
  await p.click(`[data-sxdel="${n0}"]`); await p.waitForTimeout(150);
  ok('Xóa gian → trở lại như cũ', (await p.$$eval('.sxroom', x => x.length)) === n0);
  await p.fill('.sxroom[data-k="1"] input.sxt', 'Kho <b>thành phẩm</b>'); await p.waitForTimeout(150);
  ok('Tên gian có ký tự HTML được hiển thị nguyên văn, không chèn mã', await p.evaluate(() => !document.querySelector('#sxres b b, #sxres .sx-ch b b') && document.getElementById('sxres').textContent.includes('Kho <b>thành phẩm</b>')));
  await p.reload(); await p.waitForTimeout(300);
  ok('Tải lại trang: giữ nguyên số liệu đã nhập', await p.evaluate(() => sxV.rooms[1].t === 'Kho <b>thành phẩm</b>' && sxV.rooms[0].ex === 'mid'));
  ok('Dữ liệu được đưa vào gói đồng bộ tài khoản', await p.evaluate(() => !!syncBody().sx && Array.isArray(syncBody().sx.rooms)));
  await p.click('#sxreset'); await p.waitForTimeout(150);
  ok('Nạp lại ví dụ', await p.evaluate(() => sxV.rooms.length === 4 && sxV.rooms[0].t === 'Xưởng lắp ráp'));
  for (const bad of ['{"rooms":"x"}', '{"rooms":[null,5,{"h":"Z","ex":"q","t":123,"f":"abc","a":"-5","p":"nhiều"}],"bac":"VII","S":9}', '[]', '"chuỗi"']) {
    await p.evaluate(x => localStorage.setItem('pccc-sx', x), bad); await p.reload(); await p.waitForTimeout(250);
    const r = await p.evaluate(() => ({ cards: document.querySelectorAll('.sxroom').length, bac: sxV.bac, h: (sxV.rooms[0] || {}).h }));
    ok('Dữ liệu lưu bị hỏng ' + bad.slice(0, 30) + ' → vẫn mở được, làm sạch', r.cards >= 0 && ['I', 'II', 'III', 'IV', 'V'].includes(r.bac) && (!r.h || ['A', 'B', 'C1', 'C2', 'C3', 'C4', 'D', 'E'].includes(r.h)), r); }
  await p.click('#sxreset'); await p.waitForTimeout(100);
  // từ sổ tay
  await p.goto(F + '#thoat-nan'); await p.waitForTimeout(300);
  const nl = await p.evaluate(() => document.querySelectorAll('.sxlink [data-go="san-xuat"]').length);
  ok('Mục sổ tay có Bảng G.3 – G.8 có nút mở công cụ', nl >= 2, nl);
  await p.evaluate(() => { const x = document.querySelector('.sxlink [data-go="san-xuat"]'); x.closest('details').open = true; }); await p.click('details[open] .sxlink [data-go="san-xuat"]'); await p.waitForTimeout(250);
  ok('Bấm nút → mở công cụ', await p.evaluate(() => location.hash === '#san-xuat' && !!document.getElementById('sxres')));
  await p.goto(F); await p.waitForTimeout(200); await p.click('.tool[data-go="san-xuat"]'); await p.waitForTimeout(200);
  ok('Trang chủ có nút công cụ Thoát nạn nhà sản xuất', await p.evaluate(() => location.hash === '#san-xuat'));
  for (const w of [320, 768]) { const q = await b.newPage({ viewport: { width: w, height: 800 } }); await q.goto(F + '#san-xuat'); await q.waitForTimeout(300);
    ok(`Rộng ${w} px: không tràn ngang, thẻ kết quả hiện, bảng ẩn (chỉ in)`, await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && getComputedStyle(document.querySelector('.sx-cards')).display === 'grid' && getComputedStyle(document.querySelector('.sx-tbl')).display === 'none'));
    await q.close(); }
  { const q = await b.newPage({ viewport: { width: 800, height: 1000 } }); await q.goto(F + '#san-xuat'); await q.waitForTimeout(300); await q.emulateMedia({ media: 'print' });
    ok('In: hiện bảng tính, ẩn thẻ và ô nhập', await q.evaluate(() => getComputedStyle(document.querySelector('.sx-tbl')).display === 'block' && getComputedStyle(document.querySelector('.sx-cards')).display === 'none' && getComputedStyle(document.querySelector('.sx-form')).display === 'none')); await q.close(); }
  ok('Không số thập phân dấu chấm trong kết quả', await (async () => { await p.goto(F + '#san-xuat'); await p.waitForTimeout(200); return p.evaluate(() => { const t = [...document.querySelectorAll('#sxres .sx-cards, #sxres .sx-tbl, #sxres .tx')].map(x => x.textContent).join(' ').replace(/\b(\d+\.){1,3}\d+\b(?=[^m³]|$)/g, m => /^\d{1,3}(\.\d{3})+$/.test(m) ? '' : m); return !/\d\.\d{1,2} ?(m|%|người)/.test(t); }); })());
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(r => r.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
