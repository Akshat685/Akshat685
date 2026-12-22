// Playwright QA script for Experience B (Interactive 3D Portfolio).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const DIST = path.resolve(__dirname, 'dist');
const OUT = path.resolve(__dirname, '../docs/screenshots');
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      if (urlPath === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      const file = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function main() {
  const { server, url } = await serve();
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || 'chrome',
    headless: true,
    args: ['--ignore-gpu-blocklist'],
  });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1400);
    const canvasCount = await page.locator('canvas').count();
    assert.ok(canvasCount >= 3, `Expected >= 3 WebGL canvases, got ${canvasCount}`);
    await page.screenshot({ path: path.join(OUT, 'portfolio-dark-1440-hero.png') });
    await page.screenshot({ fullPage: true, path: path.join(OUT, 'portfolio-dark-1440-full.png') });

    // Test interactive modal on CiteCrawl
    await page.locator('.project-card').first().click();
    await page.waitForTimeout(700);
    assert.equal(await page.locator('.modal').count(), 1);
    await page.screenshot({ path: path.join(OUT, 'portfolio-dark-modal.png') });
    await page.locator('.modal-close').click();
    await page.waitForTimeout(200);

    // Test filter tab
    await page.getByRole('tab', { name: 'AI & Search' }).click();
    assert.equal(await page.locator('.project-card').count(), 1);
    await page.getByRole('tab', { name: 'All' }).click();
    assert.equal(await page.locator('.project-card').count(), 6);

    // Toggle light theme
    await page.locator('.theme-btn').click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT, 'portfolio-light-1440-hero.png') });

    // Check responsive widths for horizontal overflow
    for (const width of [320, 375, 430, 768, 830, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      await page.waitForTimeout(300);
      const ov = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        cw: document.documentElement.clientWidth,
      }));
      assert.ok(ov.sw <= ov.cw + 1, `Portfolio overflow at ${width}: ${ov.sw} > ${ov.cw}`);
      if (width === 375) {
        await page.locator('.theme-btn').click(); // back to dark for mobile capture
        await page.waitForTimeout(600);
        await page.screenshot({ path: path.join(OUT, 'portfolio-dark-375-hero.png') });
      }
    }

    assert.equal(errors.length, 0, `Portfolio console errors: ${errors.join(' | ')}`);
    console.log('ALL PORTFOLIO QA CHECKS PASSED', { canvasCount });
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
