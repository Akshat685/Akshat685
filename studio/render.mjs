import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', '3d');
const FRAMES_ROOT = path.join(__dirname, 'frames');

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      if (urlPath === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      let filePath;
      if (urlPath.startsWith('/assets/')) {
        filePath = path.join(ROOT, urlPath);
      } else {
        filePath = path.join(__dirname, urlPath === '/' ? 'render.html' : urlPath);
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function encodeGif(frameDir, outPath, fps, scaleWidth, maxColors = 128) {
  const palette = path.join(frameDir, 'palette.png');
  const pattern = path.join(frameDir, 'f_%04d.png');
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-framerate', String(fps), '-i', pattern,
    '-vf', `scale=${scaleWidth}:-1:flags=lanczos,palettegen=max_colors=${maxColors}:stats_mode=diff`,
    palette,
  ]);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-framerate', String(fps), '-i', pattern, '-i', palette,
    '-lavfi', `scale=${scaleWidth}:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle`,
    '-loop', '0', outPath,
  ]);
}

function saveStaticPng(srcPng, outPath, width) {
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', srcPng,
    '-vf', `scale=${width}:-1:flags=lanczos`,
    '-compression_level', '9', outPath,
  ]);
}

async function renderJob(page, job) {
  const { name, kind, id, theme, width, height, outWidth, duration, fps, staticTime, maxColors } = job;
  const frameDir = path.join(FRAMES_ROOT, name);
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });

  await page.setViewportSize({ width, height });
  await page.evaluate((spec) => window.__prepare(spec), { kind, id, theme, width, height, initialTime: 0 });

  const totalFrames = Math.round(duration * fps);
  for (let i = 0; i < totalFrames; i++) {
    const t = (i / totalFrames) * duration;
    await page.evaluate((time) => window.__setTime(time), t);
    await page.screenshot({ path: path.join(frameDir, `f_${String(i).padStart(4, '0')}.png`) });
  }

  // Save crisp static fallback PNG at peak visual moment
  await page.evaluate((time) => window.__setTime(time), staticTime);
  const rawStatic = path.join(frameDir, 'static_raw.png');
  await page.screenshot({ path: rawStatic });
  const staticPath = path.join(OUT_DIR, `${name}-static.png`);
  saveStaticPng(rawStatic, staticPath, outWidth);

  const gifPath = path.join(OUT_DIR, `${name}.gif`);
  encodeGif(frameDir, gifPath, fps, outWidth, maxColors ?? 128);

  const gifKB = (fs.statSync(gifPath).size / 1024).toFixed(1);
  const pngKB = (fs.statSync(staticPath).size / 1024).toFixed(1);
  console.log(`${name.padEnd(28)} GIF: ${gifKB.padStart(7)} KB   PNG: ${pngKB.padStart(6)} KB   (${totalFrames} frames @ ${fps}fps)`);
}

const ALL_JOBS = [];
for (const theme of ['dark', 'light']) {
  const suf = theme === 'light' ? '-light' : '';
  ALL_JOBS.push({
    name: `hero-3d${suf}`, kind: 'hero', theme,
    width: 1200, height: 560, outWidth: 840,
    duration: 16, fps: 6, staticTime: 6.4, maxColors: 96,
  });
  ALL_JOBS.push({
    name: `id-card-3d${suf}`, kind: 'idcard', theme,
    width: 560, height: 584, outWidth: 340,
    duration: 8, fps: 8, staticTime: 0.9, maxColors: 96,
  });
  for (const id of ['citecrawl', 'workforce', 'flowboard', 'gymfuel', 'converter', 'invytrack']) {
    ALL_JOBS.push({
      name: `project-${id}${suf}`, kind: 'project', id, theme,
      width: 720, height: 380, outWidth: 440,
      duration: 6, fps: 7, staticTime: 1.5, maxColors: 88,
    });
  }
}

const filter = process.argv.slice(2);
const jobs = filter.length ? ALL_JOBS.filter((j) => filter.some((f) => j.name.includes(f))) : ALL_JOBS;

fs.mkdirSync(OUT_DIR, { recursive: true });
const { server, baseUrl } = await startServer();
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 560 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('PAGEERROR:', e));
  page.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE:', m.text()); });
  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
  console.log(`Rendering ${jobs.length} 3D scenes...`);
  for (const job of jobs) {
    await renderJob(page, job);
  }
} finally {
  await browser.close();
  server.close();
}
