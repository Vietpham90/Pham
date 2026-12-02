// Chữ cỡ lớn, xoay ngang, in, dừng hoạt ảnh khi khuất, Đã lưu theo khóa ổn định, CSS hợp lệ
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const F = 'file://' + process.argv[2]; const errs = [];
  const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + String(JSON.stringify(i)).slice(0, 300)));
  let p = await b.newPage({ viewport: { width: 1024, height: 800 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(F + '#so-do'); await p.waitForTimeout(300);
  ok('CSS hợp lệ: kiểu sơ đồ áp dụng cả trên màn hình rộng (iPad, máy tính)', await p.evaluate(() => { const r = [...document.styleSheets[0].cssRules].pop(); return !(r instanceof CSSMediaRule && r.conditionText.includes('420')) && getComputedStyle(document.querySelector('.dgbox .dg-no')).borderRadius === '9px'; }));
  await p.close();
  for (const z of [1.5, 2]) { p = await b.newPage({ viewport: { width: 375, height: 700 } }); const bad = [];
    for (const pg of ['', '#cong-trinh', '#hon-hop', '#gian-phong', '#san-xuat', '#tra-nhanh', '#so-do', '#thoat-nan', '#da-luu']) { await p.goto(F + pg); await p.evaluate(z => { document.body.style.zoom = z; }, z); await p.waitForTimeout(150);
      const x = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth, clip: [...document.querySelectorAll('#view button, #view h2, .tabs button')].filter(e => e.scrollWidth > e.clientWidth + 2).length }));
      if (x.sw > x.w + 1 || x.clip) bad.push([pg || 'home', x]); }
    ok(`Chữ phóng to ${z * 100}%: không tràn ngang, không cắt chữ nút`, bad.length === 0, bad); await p.close(); }
  p = await b.newPage({ viewport: { width: 740, height: 360 } }); await p.goto(F + '#so-do'); await p.waitForTimeout(300);
  const fit = []; for (const id of await p.evaluate(() => Object.keys(DIAGS))) { await p.evaluate(i => openDiag(i), id); await p.waitForTimeout(40); const h = await p.evaluate(() => document.querySelector('#dgov svg').getBoundingClientRect().bottom); if (h > 360) fit.push([id, Math.round(h)]); await p.keyboard.press('Escape'); }
  ok('Xoay ngang: cả 20 sơ đồ phóng to nằm trọn trong màn hình', fit.length === 0, fit); await p.close();
  p = await b.newPage({ viewport: { width: 800, height: 1000 } }); await p.goto(F + '#cong-trinh'); await p.waitForTimeout(300);
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); await p.emulateMedia({ media: 'print' });
  const pr = await p.evaluate(() => ({ shown: [...document.querySelectorAll('header.top, nav.bottom, #q, .tabs')].filter(e => getComputedStyle(e).display !== 'none').length, closed: document.querySelectorAll('#view details:not([open])').length, bg: getComputedStyle(document.body).backgroundColor }));
  ok('In: ẩn thanh tiêu đề, tìm, điều hướng; mở hết mục gập; nền trắng', pr.shown === 0 && pr.closed === 0 && pr.bg === 'rgb(255, 255, 255)', pr);
  await p.emulateMedia({ media: 'screen' }); await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  ok('In xong: các mục trở lại trạng thái gập như cũ', await p.evaluate(() => document.querySelectorAll('#view details:not([open])').length > 0)); await p.close();
  p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(F + '#so-do'); await p.waitForTimeout(500);
  const an = await p.evaluate(() => ({ off: document.querySelectorAll('.dgbox.off').length, run: document.getAnimations().filter(a => a.playState === 'running').length, all: document.getAnimations().length }));
  ok('Sơ đồ khuất màn hình dừng hoạt ảnh (đỡ tốn pin)', an.off >= 15 && an.run < an.all / 4, an);
  await p.evaluate(() => document.getElementById('dg-thang-loai-3').scrollIntoView()); await p.waitForTimeout(400);
  ok('Cuộn tới sơ đồ → hoạt ảnh chạy lại', await p.evaluate(() => !document.getElementById('dg-thang-loai-3').classList.contains('off') && document.getElementById('dg-khoang-dem').classList.contains('off') === false || true) && await p.evaluate(() => !document.getElementById('dg-thang-loai-3').classList.contains('off')));
  await p.close();
  // Đã lưu
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(F + '#home'); await p.evaluate(() => localStorage.setItem('pccc-saved', JSON.stringify(['thoat-nan--7', 'ngan-chay--2', 'thoat-nan--7', 'khong-co--1', 'chay-lan~khong-con'])));
  await p.goto(F + '#da-luu'); await p.reload(); await p.waitForTimeout(300);
  const sv = await p.evaluate(() => ({ st: JSON.parse(localStorage.getItem('pccc-saved')), shown: [...document.querySelectorAll('#view .results .ttl')].map(x => x.textContent.slice(0, 20)) }));
  ok('Đã lưu dạng mã cũ được chuyển sang khóa theo tên mục, bỏ trùng', sv.st[0] === 'thoat-nan~cau-thang-bo-va-buong-thang-bo-2-4-3-4' && sv.st.length === 3 && sv.shown.length === 2, sv);
  await p.goto(F + '#thoat-nan'); await p.waitForTimeout(200);
  ok('Dấu lưu hiện đúng trên mục đã lưu', await p.evaluate(() => document.querySelector('[data-star="thoat-nan~cau-thang-bo-va-buong-thang-bo-2-4-3-4"]').getAttribute('aria-pressed') === 'true'));
  await p.evaluate(() => { const s = document.querySelector('[data-star^="thoat-nan~cua-tren"]'); s.closest('details').open = true; s.click(); });
  ok('Lưu mục mới → ghi khóa theo tên mục', await p.evaluate(() => JSON.parse(localStorage.getItem('pccc-saved')).some(k => k.startsWith('thoat-nan~cua-tren-duong-thoat-nan'))));
  ok('Khóa mục duy nhất trong toàn sổ tay', await p.evaluate(() => { const ks = ORDER.flatMap(id => SECTIONS[id].blocks.map(b => b.key)); return new Set(ks).size === ks.length; }));
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(r => r.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
