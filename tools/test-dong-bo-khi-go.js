// Dữ liệu đồng bộ tới khi đang gõ: không mất thay đổi của máy khác, không mất chữ đang gõ (4 công cụ)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + JSON.stringify(i)));
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push(e.message)); const F = 'file://' + process.argv[2];
  // Sản xuất
  await p.goto(F + '#san-xuat'); await p.waitForTimeout(300); await p.click('#sxreset');
  await p.click('.sxroom[data-k="0"] input.sxp'); await p.keyboard.press('End'); await p.keyboard.type('5');
  await p.evaluate(() => { const d = { v: 1, at: Date.now() + 5000, sx: Object.assign(JSON.parse(JSON.stringify(SX_DEF)), { hn: 20 }) }; d.sx.rooms[1].t = 'Kho từ máy khác'; syncApply(d); });
  ok('Sản xuất: đang gõ khi dữ liệu tới → ô đang gõ giữ nguyên, vẫn còn con trỏ', await p.evaluate(() => document.activeElement.classList.contains('sxp') && document.activeElement.value === '805'));
  await p.keyboard.type('0'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(200);
  let r = await p.evaluate(() => ({ hn: sxV.hn, t1: sxV.rooms[1].t, p0: sxV.rooms[0].p, st: JSON.parse(localStorage.getItem('pccc-sx')).hn }));
  ok('Sản xuất: giữ cả thay đổi máy khác (cao 20 m, tên gian) lẫn số đang gõ (8050)', r.hn === 20 && r.t1 === 'Kho từ máy khác' && r.p0 === 8050 && r.st === 20, r);
  // Hỗn hợp
  await p.goto(F + '#hon-hop'); await p.waitForTimeout(300);
  await p.click('#mxh'); await p.keyboard.press('End'); await p.keyboard.type('1');
  const h0 = await p.evaluate(() => document.getElementById('mxh').value);
  await p.evaluate(() => { const d = { v: 1, at: Date.now() + 6000, mx: Object.assign(JSON.parse(JSON.stringify(mxV)), { n: 33 }) }; syncApply(d); });
  await p.keyboard.type('2'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ n: mxV.n, h: mxV.h, form: document.getElementById('mxh').value }));
  ok('Hỗn hợp: giữ số tầng 33 từ máy khác và chiều cao đang gõ', +r.n === 33 && String(r.form) === h0 + '2', [r, h0]);
  // Gian phòng
  await p.goto(F + '#gian-phong'); await p.waitForTimeout(300);
  await p.click('#gpa'); await p.keyboard.press('End'); await p.keyboard.type('7');
  const a0 = await p.evaluate(() => document.getElementById('gpa').value);
  await p.evaluate(() => { const d = { v: 1, at: Date.now() + 7000, gp: Object.assign(JSON.parse(JSON.stringify(gpV)), { ch: 9 }) }; syncApply(d); });
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ ch: gpV.ch, a: gpV.a, form: document.getElementById('gpa').value }));
  ok('Gian phòng: giữ chiều cao 9 m từ máy khác và diện tích đang gõ', +r.ch === 9 && r.form === a0, [r, a0]);
  // Toàn nhà
  await p.goto(F + '#cong-trinh'); await p.waitForTimeout(300);
  await p.click('#cta'); await p.keyboard.press('End'); await p.keyboard.type('3');
  const c0 = await p.evaluate(() => document.getElementById('cta').value);
  await p.evaluate(() => { const d = { v: 1, at: Date.now() + 8000, ct: Object.assign(JSON.parse(JSON.stringify(ctV)), { n: 7 }) }; syncApply(d); });
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ n: ctV.n, form: document.getElementById('cta').value, nform: document.getElementById('ctn').value }));
  ok('Toàn nhà: giữ số tầng 7 từ máy khác và diện tích đang gõ', +r.n === 7 && r.nform === '7' && r.form === c0, [r, c0]);
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(x => x.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
