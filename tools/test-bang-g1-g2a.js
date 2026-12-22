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
  const e = await p.evaluate(() => { const bad = []; const seen = new Set();
    const tbl = { n: [[6, 8, 8, 10], [8, 10, 10, 12], [8, 10, 10, 12], [10, 12, 12, 15]], f: [[10, 12, 12, 12], [12, 12, 12, 12], [12, 12, 12, 15], [15, 15, 15, 18]] };
    CT.forEach((c, i) => [3, 6, 15, 27].forEach(h => [1, 3, 9].forEach(n => [150, 1200, 5000].forEach(a => {
      const o = ctEvaluate(Object.assign({}, ctV, { i, h, n, a, sp: false, nb: 0, p: '', v: '' })); const b = o.minBac === 'Không quy định' ? 'V' : (o.minBac || 'I');
      const it = o.out.flatMap(s => s.items).find(x => /Bảng E\.1/.test(x.ref)); if (!it) return; const t = it.txt.replace(/\*\*/g, '');
      const LB = ['bậc I – III, S0', 'bậc II, III – S1', 'bậc IV – S0, S1', 'bậc IV, V – S2, S3']; const k = LB.findIndex(l => t.includes('(' + l)); const row = LB[k] || '';
      const nums = [...t.matchAll(/: (\d+) m/g)].map(m => +m[1]).slice(0, 4); seen.add(row);
      if (k < 0 || JSON.stringify(nums) !== JSON.stringify(tbl[c.g.startsWith('F5') ? 'f' : 'n'][k])) bad.push([c.n, b, row, nums]);
      if ((b === 'IV' || b === 'V') && k < 2) bad.push(['bậc thấp mà lấy dòng bậc cao', c.n, b, row]);
    }))));
    return { nb: bad.length, bad: bad.slice(0, 4), seen: [...seen] }; });
  ok('Bảng E.1: chọn đúng dòng theo bậc, cấp S của nhà; số liệu khớp bảng (nhà ở/công cộng và nhà sản xuất)', e.nb === 0 && e.seen.length >= 3, e);
  const e2 = await p.evaluate(() => { const bad = []; const seen = new Set(); const i = CT.findIndex(c => c.g.startsWith('F5'));
    for (const h of [6, 9, 15, 24]) for (const n of [1, 2, 4]) for (const a of [1000, 3000, 8000, 20000]) for (const sp of [false, true]) {
      const o = ctEvaluate(Object.assign({}, ctV, { i, h, n, a, sp, nb: 0, p: '', v: '', hang: 'C' })); const t = o.out.flatMap(s => s.items).find(x => /E\.1/.test(x.ref)).txt.replace(/\*\*/g, '');
      const b = o.minBac || 'I'; const k = ['bậc I, II; bậc III, IV – S0', 'bậc III – S1', 'bậc III – S2, S3; bậc IV – S1 – S3; bậc V'].findIndex(l => t.includes('nhà này ' + l)); seen.add(b + '/' + k);
      const nums = [...t.split('Bảng E.2')[1].matchAll(/(\d+) m/g)].map(m => +m[1]).slice(0, 3); const want = [[9, 9, 12], [9, 12, 15], [12, 15, 18]][k];
      if (k < 0 || JSON.stringify(nums) !== JSON.stringify(want)) bad.push([h, n, a, b, k, nums]);
      if ((b === 'IV' || b === 'V') && k === 0 && !/S0\b/.test(t.split('(')[1] || '')) bad.push(['bậc IV, V lấy dòng 9 m', h, n, a, b]);
      if (sp && k === 0 && !/giảm còn 6 m/.test(t)) bad.push(['thiếu CT3', h, n, a]); }
    return { nb: bad.length, bad: bad.slice(0, 4), seen: [...seen] }; });
  ok('Bảng E.2 (giữa các nhà sản xuất): đúng dòng theo bậc, cấp S; có sprinkler ghi giảm 9 → 6 m', e2.nb === 0 && e2.seen.length >= 2, e2);
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(x => x.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
