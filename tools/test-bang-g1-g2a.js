// Bảng G.1, G.2a trong kết quả tra công trình lấy đúng dòng theo bậc chịu lửa tối thiểu
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + JSON.stringify(i)));
  await p.goto('file://' + process.argv[2] + '#cong-trinh'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const H = []; const want = {
      G1: { I: ['40 / 25'], II: ['40 / 25', '30 / 20'], III: ['30 / 20', '25 / 15'], IV: ['25 / 15', '20 / 10'], V: ['20 / 10'] },
      G2: { I: '60 / 50 / 40 / 35 / 20', II: '60 / 50 / 40 / 35 / 20', III: '60 / 50 / 40 / 35 / 20', IV: '40 / 35 / 30 / 25 / 15', V: '30 / 25 / 20 / 15 / 10' },
      G2d: { I: '30 / 25 / 20 / 15 / 10', II: '30 / 25 / 20 / 15 / 10', III: '30 / 25 / 20 / 15 / 10', IV: '20 / 15 / 15 / 10 / 7', V: '15 / 10 / 10 / 5 / 5' } };
    const bad = []; const seen = new Set();
    CT.forEach((c, i) => [3, 6, 9, 15, 21, 27, 40].forEach(h => [1, 2, 3, 5, 9].forEach(n => [100, 400, 1200, 4000].forEach(a => [true, false].forEach(sp => {
      const o = ctEvaluate(Object.assign({}, ctV, { i, h, n, a, sp, nb: 0, p: '', v: '' })); const mb = o.minBac === 'Không quy định' ? 'V' : (o.minBac || 'I');
      o.out.forEach(s => s.items.forEach(x => { const t = x.txt.replace(/\*\*/g, '');
        if (/^Bảng G\.1/.test(t)) { seen.add('G1' + mb); if (!want.G1[mb].every(w => t.includes(w))) bad.push(['G1', c.n, h, mb, t.slice(0, 120)]); }
        if (/^Bảng G\.2a \(từ cửa gian phòng\)/.test(t)) { seen.add('G2' + mb); const head = t.split('Nhà bậc I – III')[0]; if (!head.includes(want.G2[mb]) || !head.includes(want.G2d[mb])) bad.push(['G2a', c.n, h, mb, t.slice(0, 140)]); }
      })); })))));
    return { bad: bad.slice(0, 5), nb: bad.length, seen: [...seen].sort() }; });
  ok('Bảng G.1 và G.2a đúng dòng theo bậc tối thiểu trên mọi công trình, chiều cao, diện tích', r.nb === 0, r);
  ok('Đã gặp đủ các bậc cần kiểm (G.2a bậc IV, V; G.1 nhiều bậc)', ['G2IV', 'G2V', 'G2I'].every(k => r.seen.includes(k)) && r.seen.filter(k => k.startsWith('G1')).length >= 2, r.seen);
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(x => x.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
