/* قياس الطباعة: بيقيس عرض المستند في وضع print ويقارن scrollWidth بـ clientWidth،
   وأي عنصر بيطلع بره الصفحة بيتسجّل. قراءة النص مش بتكشف القص — النص موجود في الـDOM
   حتى لو مرسوم بره الورقة، فالقياس هو الحكم.
   التشغيل: MASAR_BASE=http://127.0.0.1:PORT/ node scripts/print-measure.js
   محتاج puppeteer-core + سيرفر وهمي على 8899 (زي بقية الـprobes). */
const L = require('/tmp/qa/lib');
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (b) => { const r = await fetch('http://127.0.0.1:8899/', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(b) }); return r.json(); };
async function capture(page, label, out) {
  await page.evaluate(() => { try { window.print = function () {}; } catch (e) {} });
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await sleep(900);
  await page.emulateMediaType('print');
  await sleep(600);
  const m = await page.evaluate(() => {
    const de = document.documentElement, vw = window.innerWidth, bad = [];
    document.querySelectorAll('body *').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width > vw + 1 || r.left < -1 || r.right > vw + 1) {
        const cls = (el.className && typeof el.className === 'string') ? '.' + el.className.split(/\s+/).slice(0, 2).join('.') : '';
        bad.push(el.tagName.toLowerCase() + cls + ' w=' + Math.round(r.width) + ' l=' + Math.round(r.left) + ' r=' + Math.round(r.right));
      }
    });
    return { vw, sw: de.scrollWidth, cw: de.clientWidth, bad: bad.slice(0, 8) };
  });
  console.log(label + ' MEASURE', JSON.stringify(m));
  await page.screenshot({ path: out, fullPage: true });
  try { await page.pdf({ path: out.replace('.png', '.pdf'), format: 'A4', printBackground: true }); console.log(label + ' PDF ok'); }
  catch (e) { console.log(label + ' PDF ERR', String(e.message).slice(0, 80)); }
}
(async () => {
  const b = await L.launch();
  const hr = await api({ action: 'login', identity: 'hr@masar.example', password: 'Demo#2026' });
  await api({ action: 'runPayroll', token: hr.token, month: '2026-12' });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 1000, deviceScaleFactor: 1 });
  await p.goto(L.BASE + 'dashboard.html', { waitUntil: 'networkidle2' });
  await sleep(700);
  await p.type('#pin', 'DemoPin#2026');
  await p.evaluate(() => { const f = document.getElementById('loginForm'); if (f) f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
  await sleep(3000);
  await p.evaluate(() => { const n = document.querySelector('[data-nav="payroll"]'); if (n) n.click(); });
  await sleep(1600);
  const pp = new Promise(res => p.once('popup', res));
  await p.evaluate(() => { const btn = document.querySelector('[data-act="print-payslip"]'); if (btn) btn.click(); });
  const pop = await Promise.race([pp, sleep(5000).then(() => null)]);
  if (pop) { await sleep(1200); await capture(pop, 'PAYSLIP', '/tmp/qa/shots/p2-payslip.png'); await pop.close(); }
  await p.evaluate(() => { const el = document.querySelector('[data-nav-group="settings"]'); if (el) el.click(); });
  await sleep(400);
  await p.evaluate(() => { const n = document.querySelector('[data-nav="letters_official"]'); if (n) n.click(); });
  await sleep(1800);
  const pp2 = new Promise(res => p.once('popup', res));
  await p.evaluate(() => { const btn = document.querySelector('[data-act="letters-print"]'); if (btn) btn.click(); });
  const pop2 = await Promise.race([pp2, sleep(5000).then(() => null)]);
  if (pop2) { await sleep(1200); await capture(pop2, 'LETTER', '/tmp/qa/shots/p2-letter.png'); await pop2.close(); }
  await b.close();
})();
