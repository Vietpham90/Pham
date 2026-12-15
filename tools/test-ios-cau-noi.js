// App iOS: nút Tải Excel / In gửi sang mã gốc qua window.webkit.messageHandlers.pccc (giả lập)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + JSON.stringify(i).slice(0, 300)));
  await p.addInitScript(() => { window.__msgs = []; window.webkit = { messageHandlers: { pccc: { postMessage: m => window.__msgs.push(m) } } }; });
  await p.goto('file://' + process.argv[2] + '#san-xuat'); await p.waitForTimeout(300); await p.click('#sxreset'); await p.fill('#sxprj', 'Xưởng A'); await p.waitForTimeout(100);
  await p.click('#sxxlsx'); await p.waitForTimeout(400);
  const save = await p.evaluate(() => { const m = window.__msgs.find(x => x.type === 'save'); if (!m) return null; const bin = atob(m.b64); return { name: m.name, size: bin.length, zip: bin.charCodeAt(0) === 0x50 && bin.charCodeAt(1) === 0x4b, sheets: /Theo gian/.test(bin) }; });
  ok('Tải Excel trong app iOS: gửi tệp .xlsx hợp lệ sang mã gốc (không tải bằng trình duyệt)', save && /\.xlsx$/.test(save.name) && save.zip && save.sheets && save.size > 5000, save);
  ok('…báo mở bảng chia sẻ', /bảng chia sẻ/.test(await p.textContent('#sxmsg')));
  await p.click('#sxprint'); await p.waitForTimeout(200);
  const pr = await p.evaluate(() => ({ msg: window.__msgs.find(x => x.type === 'print'), closed: document.querySelectorAll('#view details:not([open])').length }));
  ok('In trong app iOS: gửi lệnh in sang mã gốc, mở hết mục gập trước khi in', pr.msg && pr.msg.name === 'Xưởng A' && pr.closed === 0, pr);
  await p.waitForTimeout(4300);
  ok('…in xong các mục gập trở lại', await p.evaluate(() => document.querySelectorAll('#view details:not([open])').length > 0));
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(x => x.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
