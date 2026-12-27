// Serves site/ as GitHub Pages would (no special headers) and checks that each engine build searches.
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  const f = path.join('site', q.url.split('?')[0].replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(d); });
});
server.listen(8080, async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let failed = false;
  for (const full of [false, true]) {
    const page = await browser.newPage();
    page.on('pageerror', e => { console.log('page error', e.message); failed = true; });
    // choose the build before any page script runs, then do what a real visit does: load once and let the
    // service worker reload the page itself (no reload of our own, which could collide with that one)
    await page.evaluateOnNewDocument(v => localStorage.setItem('chessFull', v), full ? '1' : '0');
    await page.goto('http://localhost:8080/');
    await new Promise(r => setTimeout(r, 8000));
    await page.waitForFunction(() => window.SF && SF.state !== 'loading', { timeout: 300000 });
    const info = await page.evaluate(() => ({ iso: crossOriginIsolated, state: SF.state, note: document.getElementById('sfs').textContent }));
    console.log(JSON.stringify(info));
    const out = await page.evaluate(() => new Promise(res => {
      let last = '';
      SF.on = s => { if (s.startsWith('info depth')) last = s; if (s.startsWith('bestmove')) res(s + ' | ' + last.slice(0, 160)); };
      SF.w.postMessage('position startpos'); SF.w.postMessage('go movetime 3000');
      setTimeout(() => res('TIMEOUT'), 20000);
    }));
    console.log((full ? 'full' : 'lite') + ': ' + out);
    if (!info.iso || info.state !== 'ok' || !/已就绪（\d 核/.test(info.note) || info.note.includes('失败') || out === 'TIMEOUT') failed = true;
    await page.close();
  }
  await browser.close(); server.close();
  process.exit(failed ? 1 : 0);
});
