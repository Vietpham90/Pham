// Chương 9 sổ tay phủ đủ mọi điều của Phụ lục A.2, A.3; Bảng A.1 đủ 24 dòng; công cụ Tra công trình có mục hệ thống kỹ thuật cho nhà thuộc Phụ lục A
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + JSON.stringify(i).slice(0, 400)));
  await p.goto('file://' + process.argv[2] + '#cao-tang'); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const t = document.body.textContent.replace(/\u00a0/g, ' ');
    const have = new Set();
    for (const m of t.matchAll(/A\.([23])\.(\d+)(?:\.(\d+))?(?:\s*[–-]\s*A\.\1\.(\d+)(?:\.(\d+))?)?/g)) {
      const [, x, a, bb, c, d] = m;
      if (c === undefined) { have.add(`A.${x}.${a}` + (bb ? '.' + bb : '')); continue; }
      if (bb === undefined) for (let k = +a; k <= +c; k++) have.add(`A.${x}.${k}`);
      else if (d !== undefined && a === c) for (let k = +bb; k <= +d; k++) have.add(`A.${x}.${a}.${k}`);
      else { have.add(`A.${x}.${a}.${bb}`); have.add(`A.${x}.${c}.${d}`); }
    }
    const need = [...Array(30)].map((_, i) => 'A.2.' + (i + 1)).concat([...Array(17)].map((_, i) => 'A.3.1.' + (i + 1)), ['A.3.2.1', 'A.3.2.2']);
    const miss = need.filter(n => !have.has(n) && ![...have].some(h => h.startsWith(n + '.')));
    const tbl = [...document.querySelectorAll('table')].find(x => /Tường giữa các căn hộ/.test(x.textContent));
    const rows = tbl ? tbl.rows.length - 1 : 0;
    const chk = ['EI 180', '0,08 L/(s·m²)', '≥ 10 L/s', 'D 65', '≥ 3 giờ', '≥ 120 phút', '0,999', 'EI 120', 'BC3', 'ĐT2', 'rơ le dòng', '≤ 30 m'].filter(k => !t.includes(k));
    return { miss, rows, chk };
  });
  ok('Mọi điều A.2.1 – A.2.30, A.3.1.1 – A.3.1.17, A.3.2.1, A.3.2.2 có trong chương 9', r.miss.length === 0, r.miss);
  ok(`Bảng A.1 đủ 24 dòng (có ${r.rows})`, r.rows === 24, r.rows);
  ok('Có các trị số chính về cấp nước, điện, chống khói, vật liệu', r.chk.length === 0, r.chk);
  await p.goto('file://' + process.argv[2] + '#cong-trinh'); await p.waitForTimeout(300);
  const q = await p.evaluate(() => { const bad = []; let n = 0;
    CT.forEach((c, i) => [40, 60, 80, 120].forEach(h => { const o = ctEvaluate(Object.assign({}, ctV, { i, h, n: 30 }));
      const s = o.out.find(s => /Phụ lục A/.test(s.t || s.title || ''));
      const isA = o.out.some(s => s.items.some(x => /A\.2\.1, A\.2\.24/.test(x.ref)));
      if (!!s !== isA) bad.push([i, h, !!s, isA]); if (s) n++; if (s && h <= 50) bad.push(['<=50', i, h]); }));
    return { bad, n }; });
  ok(`Tra công trình: mục hệ thống kỹ thuật Phụ lục A hiện đúng khi nhà thuộc Phụ lục A (${q.n} trường hợp)`, q.bad.length === 0 && q.n > 20, q.bad.slice(0, 5));
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(x => x.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
