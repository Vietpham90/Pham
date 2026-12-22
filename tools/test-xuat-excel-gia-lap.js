// Giả lập claude.ai: khả năng downloads — chấp nhận, từ chối, không có
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const out = [];
  for (const mode of ['ok', 'declined', 'unavailable']) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(m => { window.__saved = null; window.claude = { use: async n => { if (n !== 'downloads') return null; return { save: async ({ filename, data }) => { if (m === 'ok') { window.__saved = { filename, size: data.size, type: typeof data }; return { status: 'saved' }; } const e = new Error(m); e.code = m; throw e; } }; } }; }, mode);
    await p.goto('file://' + process.argv[2] + '#san-xuat'); await p.waitForTimeout(300); await p.click('#sxxlsx'); await p.waitForTimeout(300);
    out.push([mode, await p.evaluate(() => window.__saved), await p.textContent('#sxmsg'), errs]); await p.close(); }
  console.log(JSON.stringify(out, null, 1)); await b.close(); })();
