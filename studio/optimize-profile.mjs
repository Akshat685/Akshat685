// Re-encode the original frames and app screenshots for the GitHub README.
// The daily Python refresh only needs the committed outputs.
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
function encode(args, output) {
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args,
    '-compression_level', '6', output], { cwd: root, stdio: 'inherit' });
  console.log(output, statSync(root + output).size, 'bytes');
}

for (const suffix of ['', '-light']) {
  for (const [name, fps, width, quality] of [['hero-3d', 6, 720, 70], ['id-card-3d', 8, 300, 76]]) {
    const stem = name + suffix;
    encode(['-framerate', String(fps), '-i', `studio/frames/${stem}/f_%04d.png`,
      '-vf', `fps=${fps / 2},scale=${width}:-1:flags=lanczos,format=yuv420p`,
      '-c:v', 'libwebp_anim', '-quality', String(quality), '-loop', '0'],
    `assets/3d/${stem}.webp`);
  }
}

for (const file of readdirSync(root + 'assets/projects')) {
  if (!file.endsWith('-app.png')) continue;
  encode(['-i', 'assets/projects/' + file, '-vf', 'scale=800:-1:flags=lanczos',
    '-c:v', 'libwebp', '-quality', '84'], 'assets/projects/' + file.replace('.png', '.webp'));
}
