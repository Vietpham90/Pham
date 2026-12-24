// Chạy thử ứng dụng desktop (cần Playwright; trên Linux không màn hình: xvfb-run -a node scripts/test.js)
const { _electron: electron } = require('playwright');
(async () => {
  const D = require('path').resolve(__dirname, '..'), S = process.argv[2] || require('os').tmpdir();
  const app = await electron.launch({ executablePath: require(D + '/node_modules/electron'), args: [D, '--no-sandbox'], env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: '1' } });
  const errs = [];
  const w = await app.firstWindow(); w.on('pageerror', e => errs.push(e.message));
  w.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await w.waitForSelector('a.card');
  const info = await app.evaluate(({ BrowserWindow, Menu }) => { const b = BrowserWindow.getAllWindows()[0]; return { title: b.getTitle(), size: b.getSize(), menu: Menu.getApplicationMenu().items.map(i => i.label) }; });
  console.log('cửa sổ', JSON.stringify(info));
  await w.screenshot({ path: S + '/el-chon.png' });
  const res = [];
  for (const id of ['qcvn06', 'qcvn10', 'qcvn02', 'tcvn7568-14', 'tcvn7336']) {
    await w.click(`a.card[data-id="${id}"]`); await w.waitForSelector('.lib-btn');
    res.push(id + ': ' + (await w.textContent('#hdr')).slice(0, 30));
    if (id === 'qcvn06') { await w.evaluate(() => location.hash = 'cong-trinh'); await w.waitForTimeout(300); await w.screenshot({ path: S + '/el-q06.png' }); }
    if (id === 'tcvn7568-14') { await w.evaluate(() => location.hash = 'ac-quy'); await w.waitForTimeout(200); await w.fill('input[data-k=iqws]', '0,35'); await w.fill('input[data-k=ia]', '2,1'); res.push('ắc quy: ' + (await w.textContent('#aqRes')).replace(/\s+/g, ' ').slice(0, 70)); }
    await w.click('.lib-btn'); await w.waitForSelector('a.card');
  }
  console.log(res.join('\n'));
  // menu "Về trang chọn sổ tay"
  await w.click('a.card[data-id=qcvn10]'); await w.waitForSelector('.lib-btn');
  await app.evaluate(({ Menu }) => Menu.getApplicationMenu().items.find(i => i.label === 'Xem').submenu.items[0].click());
  await w.waitForSelector('a.card'); console.log('menu về trang chọn: OK');
  // liên kết ngoài không mở trong ứng dụng
  const before = w.url();
  await w.evaluate(() => { const a = document.createElement('a'); a.href = 'https://example.com/'; document.body.appendChild(a); a.click(); });
  await w.waitForTimeout(500); console.log('liên kết ngoài giữ trang:', w.url() === before, '| số cửa sổ:', app.windows().length);
  // dữ liệu nhập còn sau khi tắt mở lại
  await app.close();
  const app2 = await electron.launch({ executablePath: require(D + '/node_modules/electron'), args: [D, '--no-sandbox'] });
  const w2 = await app2.firstWindow(); await w2.waitForSelector('a.card');
  console.log('mở lại: sổ tay gần nhất =', await w2.getAttribute('a.card.is-last', 'data-id'));
  await w2.click('a.card[data-id="tcvn7568-14"]'); await w2.waitForSelector('.lib-btn'); await w2.evaluate(() => location.hash = 'ac-quy'); await w2.waitForTimeout(200);
  console.log('mở lại: ắc quy I_QWS =', await w2.inputValue('input[data-k=iqws]'));
  await app2.close();
  console.log('lỗi JS:', errs);
})();
