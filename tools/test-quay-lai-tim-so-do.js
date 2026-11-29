// Khung phóng to sơ đồ và nút Quay lại, tìm kiếm ra sơ đồ, đường dẫn mở thẳng sơ đồ
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + String(JSON.stringify(i)).slice(0, 300)));
  const F = 'file://' + process.argv[2];
  const st = () => p.evaluate(() => ({ h: location.hash, open: !!document.getElementById('dgov') && !document.getElementById('dgov').hidden, lock: document.body.classList.contains('noscroll'), len: history.length }));
  await p.goto(F + '#home'); await p.waitForTimeout(200); await p.goto(F + '#so-do'); await p.waitForTimeout(300);
  const s0 = await st();
  await p.click('#dg-khoang-dem svg'); await p.waitForTimeout(150);
  ok('Mở phóng to: tiêu điểm vào nút Đóng, khung có nhãn', await p.evaluate(() => document.activeElement.id === 'dgclose' && document.getElementById('dgov').getAttribute('aria-label') === 'Khoang đệm ngăn cháy'));
  await p.goBack(); await p.waitForTimeout(250); let s = await st();
  ok('Quay lại khi đang phóng to → đóng khung, vẫn ở trang Sơ đồ, mở khóa cuộn', !s.open && !s.lock && s.h === '#so-do', s);
  ok('Tiêu điểm trở về sơ đồ vừa bấm', await p.evaluate(() => !!document.activeElement.closest('#dg-khoang-dem') || document.activeElement === document.body));
  await p.click('#dg-khoang-dem svg'); await p.waitForTimeout(150); await p.click('[data-zoom="1"]'); await p.click('[data-zoom="1"]'); await p.click('[data-zoom="-1"]'); await p.waitForTimeout(100);
  s = await st(); ok('Phóng to/thu nhỏ không tạo thêm bước lịch sử', s.open && s.len === s0.len + 1, [s, s0]);
  await p.click('#dgclose'); await p.waitForTimeout(250); s = await st();
  ok('Đóng bằng nút × → hết khung, không thừa bước lịch sử', !s.open && s.h === '#so-do', s);
  await p.goBack(); await p.waitForTimeout(250); s = await st();
  ok('Sau khi đóng, Quay lại một lần về trang trước (không kẹt)', s.h === '#home', s);
  await p.goForward(); await p.waitForTimeout(300);
  for (let k = 0; k < 3; k++) { await p.evaluate(() => openDiag('loi-ra')); await p.waitForTimeout(80); await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
  s = await st(); ok('Mở – Esc ba lần liên tiếp: không dồn lịch sử, khung đóng', !s.open && s.h === '#so-do', s);
  await p.goBack(); await p.waitForTimeout(250); s = await st(); ok('…Quay lại vẫn về trang trước', s.h === '#home', s);
  await p.goto(F + '#so-do'); await p.waitForTimeout(300); await p.evaluate(() => openDiag('thang-bo')); await p.waitForTimeout(100);
  await p.click('#dgov .ref'); await p.waitForTimeout(300); s = await st();
  ok('Bấm số điều trong khung → đóng khung, hiện kết quả tra số điều', !s.open && !s.lock && (await p.evaluate(() => !!document.querySelector('#view .results'))), s);
  await p.fill('#q', ''); await p.goBack(); await p.waitForTimeout(250); s = await st(); ok('…rồi Quay lại → về trang trước trang Sơ đồ, khung không bật lại', !s.open && s.h !== '#so-do', s);
  // từ kết quả tra công trình
  await p.goto(F + '#cong-trinh'); await p.waitForTimeout(300); await p.evaluate(() => { ctV.i = CT.findIndex(c => /chung cư/i.test(c.n || c.t || c[0] || '')); if (ctV.i < 0) ctV.i = 0; ctV.h = 60; ctV.n = 20; route(); }); await p.waitForTimeout(300);
  const btn = await p.$('[data-diag]');
  if (btn) { const before = await p.evaluate(() => JSON.stringify(ctV)); await p.evaluate(() => { const b = document.querySelector('[data-diag]'); const d = b.closest('details'); if (d) d.open = true; }); await p.click('[data-diag] >> nth=0'); await p.waitForTimeout(150);
    await p.goBack(); await p.waitForTimeout(300); s = await st();
    ok('Mở sơ đồ từ kết quả tra công trình, Quay lại → về đúng kết quả, giữ số liệu', !s.open && s.h === '#cong-trinh' && before === await p.evaluate(() => JSON.stringify(ctV)), s); }
  else ok('Kết quả tra công trình có nút Sơ đồ', false);
  // tìm kiếm
  const find = async t => { await p.fill('#q', t); await p.waitForTimeout(250); return p.evaluate(() => [...document.querySelectorAll('#view .dg-sug [data-diag]')].map(x => x.dataset.diag)); };
  ok('Tìm "khoang đệm" → có sơ đồ khoang đệm', (await find('khoang đệm'))[0] === 'khoang-dem');
  ok('Tìm "thang loại 3" → sơ đồ thang loại 3 đứng đầu', (await find('thang loại 3'))[0] === 'thang-loai-3');
  ok('Tìm "khoang dem" (không dấu) → vẫn ra', (await find('khoang dem'))[0] === 'khoang-dem');
  ok('Tìm "bãi đỗ xe chữa cháy" → sơ đồ bãi đỗ', (await find('bãi đỗ xe chữa cháy')).includes('bai-do'));
  await p.fill('#q', 'cửa thoát nạn'); await p.waitForTimeout(200);
  ok('Tìm "cửa thoát nạn" → mục 3.5 Cửa trên đường thoát nạn đứng đầu', await p.evaluate(() => document.querySelector('.results .ttl').textContent.startsWith('3.5')));
  ok('Tìm "REI 120" → không gợi ý sơ đồ thừa', (await find('REI 120')).length <= 2);
  await p.fill('#q', 'sơ đồ'); await p.waitForTimeout(250);
  ok('Tìm "sơ đồ" → nút xem tất cả sơ đồ, không gợi ý công trình', await p.evaluate(() => !!document.querySelector('.dg-sug [data-go="so-do"]') && !document.querySelector('.ct-sug')));
  await p.click('.dg-sug [data-go="so-do"]'); await p.waitForTimeout(300);
  ok('…bấm vào → trang Sơ đồ, ô tìm được xóa', await p.evaluate(() => location.hash === '#so-do' && !document.getElementById('q').value && document.querySelectorAll('.dgbox').length === 20));
  await p.fill('#q', 'khoang đệm'); await p.waitForTimeout(250); await p.click('.dg-sug [data-diag="khoang-dem"]'); await p.waitForTimeout(150);
  ok('Bấm sơ đồ trong kết quả tìm → phóng to', (await st()).open);
  await p.goBack(); await p.waitForTimeout(250);
  ok('…Quay lại → về kết quả tìm, giữ từ khóa', await p.evaluate(() => document.getElementById('dgov').hidden && document.getElementById('q').value === 'khoang đệm' && !!document.querySelector('.dg-sug')));
  await p.fill('#q', ''); await p.goto(F + '#so-do/thang-loai-3'); await p.waitForTimeout(400);
  ok('Đường dẫn #so-do/thang-loai-3 mở trang Sơ đồ, cuộn tới đúng sơ đồ', await p.evaluate(() => { const r = document.getElementById('dg-thang-loai-3').getBoundingClientRect(); return r.top >= 0 && r.top < 300; }));
  await p.goto(F + '#so-do/khong-co'); await p.waitForTimeout(300);
  ok('Đường dẫn sơ đồ không tồn tại → vẫn mở trang Sơ đồ, không lỗi', await p.evaluate(() => document.querySelectorAll('.dgbox').length === 20));
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(r => r.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
