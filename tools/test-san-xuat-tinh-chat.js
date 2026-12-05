// Tính chất bất biến của công cụ Thoát nạn nhà sản xuất (ngẫu nhiên)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2] + '#san-xuat'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const H = ["A", "B", "C1", "C2", "C3", "C4", "D", "E"], SS = ["S0", "S1", "S2", "S3"], BB = ["I", "II", "III", "IV", "V"], EX = ["out", "mid", "dead"];
    let seed = 11; const rnd = k => { seed = (seed * 16807) % 2147483647; return seed % k; };
    const bad = {}; const note = (k, x) => { (bad[k] = bad[k] || []).length < 3 && bad[k].push(x); };
    const refs = new Set();
    for (let t = 0; t < 3000; t++) {
      const v = { bac: BB[rnd(5)], S: SS[rnd(4)], hn: [0, 6, 12, 20, 30][rnd(5)], n: rnd(4), w: [0, 0.8, 1.2, 2][rnd(4)], b: [0, 0.9, 1.2][rnd(3)], hl: [0, 1, 1.4][rnd(3)], sp: !!rnd(2), rooms: [] };
      const nr = 1 + rnd(5);
      for (let k = 0; k < nr; k++) v.rooms.push({ t: "G" + k, f: [-2, -1, 1, 1, 2, 3][rnd(6)], h: H[rnd(8)], a: [0, 50, 400, 900, 1500, 5000, 20000][rnd(7)], ch: [0, 3, 5, 7, 13, 25][rnd(6)], p: [0, 3, 6, 20, 30, 60, 250][rnd(7)], den: [0, 0.5, 1.5, 3, 4.5, 6][rnd(6)], ex: EX[rnd(3)], nx: rnd(4), wx: [0, 0.8, 1.5][rnd(3)], lx: [0, 30, 300][rnd(3)], lc: [0, 20, 90][rnd(3)], L: [0, 30][rnd(2)], W: [0, 20][rnd(2)], san: !rnd(5) });
      const R = sxEvaluate(v);
      const all = [...R.rooms, ...R.fl];
      for (const x of all) { const txt = x.items.map(i => i.txt).join(" ");
        if (/NaN|undefined|Infinity|null/.test(txt)) note('văn bản có NaN/undefined', txt.match(/.{0,40}(NaN|undefined|Infinity|null).{0,20}/)[0]);
        if ((x.st === "bad") !== x.items.some(i => i.lv === "bad")) note('trạng thái không khớp mục', x.t || x.f);
        x.items.forEach(i => refTokens(i.ref).forEach(q => refs.add(q.q))); }
      for (const x of R.rooms) { if (!(x.wEach >= x.wMin - 1e-9 && x.wMin >= 0.9)) note('rộng lối < tối thiểu', [x.wEach, x.wMin]); if (x.P > 50 && x.wEach < 1.2) note('> 50 người mà < 1,2 m', x); }
      for (const x of R.fl) { if (x.bMin !== null && x.bMin < 0.7) note('bản thang < 0,7', x.bMin); if (x.f === 1 && x.bMin !== null) note('tầng 1 có bản thang', x); }
      // đơn điệu theo số người
      const r0 = v.rooms[0]; const w1 = sxEvaluate(v).rooms[0].wEach; const v2 = JSON.parse(JSON.stringify(v)); v2.rooms[0].p = (+r0.p || 0) + 40; const w2 = sxEvaluate(v2).rooms[0].wEach;
      if (w2 + 1e-9 < w1) note('tăng người mà chiều rộng giảm', [r0, w1, w2]);
      // đơn điệu theo khối tích (G.7, G.3) và mật độ (G.3, G.4)
      const v3 = JSON.parse(JSON.stringify(v)); v3.rooms[0].a = (+r0.a || 0) * 2 + 100; const a1 = sxEvaluate(v).rooms[0], a2 = sxEvaluate(v3).rooms[0];
      if (a1.g7.r && a2.g7.r && a2.g7.r < a1.g7.r) note('khối tích tăng mà G.7 giảm', [r0.h, v.S, a1.g7.r, a2.g7.r]);
      if (a1.L3 !== null && a2.L3 !== null && a2.L3 < a1.L3) note('khối tích tăng mà G.3 giảm', [r0.h, v.S, v.bac, a1.V, a2.V, a1.L3, a2.L3]);
      const v4 = JSON.parse(JSON.stringify(v)); v4.rooms[0].den = (+r0.den || 1) + 1.5; const d2 = sxEvaluate(v4).rooms[0];
      if (a1.L3 !== null && d2.L3 !== null && d2.L3 > a1.L3) note('mật độ tăng mà G.3 tăng', [a1.L3, d2.L3]);
      if (a1.L4 !== null && d2.L4 !== null && d2.L4 > a1.L4) note('mật độ tăng mà G.4 tăng', [a1.L4, d2.L4]);
    }
    const unres = [...refs].filter(q => !refFound(resolveRef(q)));
    return { bad, refs: refs.size, unres };
  });
  console.log(JSON.stringify(r, null, 1)); console.log('lỗi JS:', errs); await b.close(); })();
