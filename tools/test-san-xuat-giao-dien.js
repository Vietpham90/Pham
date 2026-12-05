// Nhập liệu ngẫu nhiên trên giao diện công cụ nhà sản xuất
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 360, height: 760 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2] + '#san-xuat'); await p.waitForTimeout(300); await p.click('#sxreset'); await p.waitForTimeout(100);
  let seed = 5; const rnd = k => { seed = (seed * 16807) % 2147483647; return seed % k; };
  const vals = ['', '0', '12', '1,5', '2.400', '-3', 'abc', '99999999', '0,7', ' 45 ', '6,5'];
  const mism = [];
  for (let t = 0; t < 150; t++) {
    const act = rnd(10);
    if (act < 6) { const inp = await p.$$('.sx-form input[type=text]'); if (!inp.length) continue; const el = inp[rnd(inp.length)]; await el.fill(vals[rnd(vals.length)]); }
    else if (act < 8) { const sels = await p.$$('.sx-form select'); const el = sels[rnd(sels.length)]; const opts = await el.$$eval('option', o => o.map(x => x.value)); await el.selectOption(opts[rnd(opts.length)]); }
    else if (act === 8) { if ((await p.$$('.sxroom')).length < 8) await p.click('#sxadd'); }
    else { const dl = await p.$$('[data-sxdel]'); if (dl.length > 1) await dl[rnd(dl.length)].click(); }
    await p.waitForTimeout(30);
    if (t % 10 === 9) { const m = await p.evaluate(() => { const tmp = document.createElement('div'); tmp.innerHTML = sxResult(); const want = tmp.innerHTML; const got = document.getElementById('sxres').innerHTML; const st = JSON.stringify(sxV) === JSON.stringify(JSON.parse(localStorage.getItem('pccc-sx'))); return { same: want === got, st }; }); if (!m.same || !m.st) mism.push([t, m]); }
  }
  const fin = await p.evaluate(() => ({ rooms: sxV.rooms.length, cards: document.querySelectorAll('#sxres .sx-cards')[0].children.length, sw: document.documentElement.scrollWidth, txt: /NaN|undefined/.test(document.getElementById('sxres').textContent) }));
  console.log(JSON.stringify({ mism, fin, errs })); await b.close(); })();
