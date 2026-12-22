// Comprehensive local QA verifier for Akshat685 Obsidian Precision profile & offline preview.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

const WIDTHS = [320, 375, 430, 768, 830, 1024, 1440, 1920];
const fileUrl = (rel) => pathToFileURL(path.join(ROOT, rel)).href;

async function main() {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || 'chrome',
    headless: true,
    args: ['--ignore-gpu-blocklist'],
  });

  const externalRequests = [];
  const consoleErrors = [];
  const report = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => consoleErrors.push(String(e)));
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) externalRequests.push(req.url());
    });

    for (const theme of ['dark', 'light']) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'no-preference' });
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
        await page.goto(`${fileUrl('preview/index.html')}?w=${width}&theme=${theme}`, {
          waitUntil: 'load',
        });
        await page.waitForFunction(
          (isLight) =>
            [...document.images].every((img) => {
              if (!img.complete || !img.naturalWidth) return false;
              const src = img.currentSrc || img.src;
              if (img.closest('td')) return src.endsWith('-app.png');
              return isLight ? /-light(?:\.|-static\.)/.test(src) : !/-light(?:\.|-static\.)/.test(src);
            }),
          theme === 'light',
          { timeout: 10000 }
        );
        const metrics = await page.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth,
          imgCount: document.images.length,
          broken: [...document.images].filter((i) => !i.naturalWidth).length,
          details: document.querySelectorAll('details').length,
        }));
        assert.equal(metrics.broken, 0, `Broken image at ${theme} ${width}`);
        assert.ok(
          metrics.scrollW <= metrics.clientW + 1,
          `Horizontal overflow at ${theme} ${width}: ${metrics.scrollW} > ${metrics.clientW}`
        );
        report.push({ theme, width, ...metrics });

        if ([375, 768, 830, 1440].includes(width)) {
          await page.waitForTimeout(350);
          await page.screenshot({
            fullPage: true,
            path: path.join(OUT, `profile-${theme}-${width}.png`),
          });
        }
      }

      // Check expanded details capture at 830px
      if (theme === 'dark') {
        await page.setViewportSize({ width: 830, height: 900 });
        await page.goto(`${fileUrl('preview/index.html')}?w=830&theme=dark`, { waitUntil: 'load' });
        for (const s of await page.locator('summary').all()) await s.click();
        await page.waitForTimeout(250);
        await page.screenshot({ fullPage: true, path: path.join(OUT, 'profile-dark-expanded-830.png') });
      }
    }

    // Check reduced-motion automatically swaps GIFs to static PNG fallbacks!
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 844 });
    await page.goto(`${fileUrl('preview/index.html')}?w=375&theme=dark`, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    const reducedSrcs = await page.evaluate(() =>
      [...document.images].map((i) => i.currentSrc || i.src)
    );
    const gifLeft = reducedSrcs.filter((s) => s.endsWith('.gif'));
    assert.equal(gifLeft.length, 0, `Reduced motion still loaded GIFs: ${gifLeft.join(', ')}`);
    await page.screenshot({ fullPage: true, path: path.join(OUT, 'profile-reduced-dark-375.png') });

    // Check interactive preview controls (theme/width/expand)
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.goto(fileUrl('preview/index.html'), { waitUntil: 'load' });
    await page.selectOption('#theme', 'light');
    await page.selectOption('#width', '375');
    await page.click('#expand');
    await page.waitForFunction(() =>
      [...document.images].every((i) =>
        i.naturalWidth > 0 && (i.closest('td') ? i.src.endsWith('-app.png') : /-light(?:\.|-static\.)/.test(i.currentSrc || i.src))
      )
    );
    assert.equal(await page.locator('details[open]').count(), 1);

    assert.equal(externalRequests.length, 0, `External requests leaked offline: ${externalRequests.join(', ')}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join(' | ')}`);

    console.log('ALL PROFILE QA CHECKS PASSED');
    console.table(report);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
