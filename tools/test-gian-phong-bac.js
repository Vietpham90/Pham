// Công cụ Gian phòng: Bảng G.1, G.2a lấy đúng dòng theo bậc chịu lửa đang chọn
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const res = []; const ok = (n, c, i) => res.push((c ? 'ĐẠT  ' : 'LỖI  ') + n + (c ? '' : ' → ' + JSON.stringify(i).slice(0, 400)));
  await p.goto('file://' + process.argv[2] + '#gian-phong'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const W1 = { I: ['40 / 25'], II: ['40 / 25', '30 / 20'], III: ['30 / 20', '25 / 15'], IV: ['25 / 15', '20 / 10'], V: ['20 / 10'] };
    const W2 = { I: ['60 / 50 / 40 / 35 / 20', '30 / 25 / 20 / 15 / 10'], II: ['60 / 50 / 40 / 35 / 20', '30 / 25 / 20 / 15 / 10'], III: ['60 / 50 / 40 / 35 / 20', '30 / 25 / 20 / 15 / 10'], IV: ['40 / 35 / 30 / 25 / 15', '20 / 15 / 15 / 10 / 7'], V: ['30 / 25 / 20 / 15 / 10', '15 / 10 / 10 / 5 / 5'] };
    const bad = []; let n1 = 0, n2 = 0;
    for (const bac of ['I', 'II', 'III', 'IV', 'V']) for (const g of ['F1.2', 'F1.3', 'F2.1', 'F3.1', 'F4.3']) for (let k = 0; k < G9.length; k++) {
      const t = gpEvaluate({ g, k, a: 200, ch: 3.5, p: '', bac, L: 15, W: 10, d: '', sp: false, xe: 10 }).out.flatMap(s => s.items).map(i => i.txt.replace(/\*\*/g, ''));
      t.filter(x => /Bảng G\.1/.test(x)).forEach(x => { n1++; if (!W1[bac].every(w => x.includes(w)) || (bac !== 'I' && bac !== 'II' && x.includes('40 / 25'))) bad.push(['G1', bac, g, k, x.slice(0, 120)]); });
      t.filter(x => /Bảng G\.2a/.test(x)).forEach(x => { n2++; if (!W2[bac].every(w => x.includes(w))) bad.push(['G2a', bac, g, k, x.slice(0, 140)]); });
    }
    return { n1, n2, nb: bad.length, bad: bad.slice(0, 4) }; });
  ok(`Bảng G.1 (${r.n1} lần) và G.2a (${r.n2} lần) đúng dòng theo bậc I – V trên mọi nhóm nhà, loại gian`, r.nb === 0 && r.n1 > 10 && r.n2 > 50, r);
  ok('Không lỗi JS', errs.length === 0, errs);
  console.log(res.join('\n')); console.log(`${res.filter(x => x.startsWith('ĐẠT')).length}/${res.length}`); await b.close(); })();
