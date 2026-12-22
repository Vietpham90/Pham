const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + process.argv[2] + '#san-xuat'); await p.waitForTimeout(300);
  console.log(JSON.stringify(await p.evaluate(() => { const H = ["A", "B", "C1", "C2", "C3", "C4", "D", "E"], SS = ["S0", "S1", "S2", "S3"], BB = ["I", "II", "III", "IV", "V"]; let seed = 3; const rnd = k => { seed = (seed * 16807) % 2147483647; return seed % k; }; const bad = []; let n = 0;
    for (let t = 0; t < 600; t++) { const h = H[rnd(8)], S = SS[rnd(4)], bac = BB[rnd(5)], a = 100 + rnd(40) * 120, ch = [3, 4.5, 6, 8, 14][rnd(5)], p = 1 + rnd(200), hn = [9, 12, 20][rnd(3)];
      const R = sxEvaluate({ bac, S, hn, rooms: [{ t: 'x', f: 1, h, a, ch, p, den: 1, ex: 'out' }] }).rooms[0];
      const txt = gpEvaluate({ g: 'F5.1', k: 0, a, ch, p, bac, f5h: h, f5s: S, den: 1, pos: 'mid', hn }).out.map(s => s.items.map(i => i.txt).join(' ')).join(' ');
      const m = txt.match(/mỗi lối ≥ ([\d,]+) m|Lối ra ≥ ([\d,]+) m|Chiều rộng thông thủy mỗi lối ra \*\*≥ ([\d,]+) m/g) || [];
      const nums = m.map(x => +x.match(/([\d,]+) m/)[1].replace(',', '.'));
      const gpw = Math.max(...nums); n++;
      if (Math.abs(gpw - +R.wEach.toFixed(2)) > 0.011) bad.push([h, S, bac, a, ch, p, R.wEach.toFixed(2), gpw]); }
    return { n, nb: bad.length, ex: bad.slice(0, 6) }; })));
  await b.close(); })();
