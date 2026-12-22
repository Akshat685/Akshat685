// Re-encode the original frames and app screenshots for the GitHub README.
// The daily Python refresh only needs the committed outputs.
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
function encode(args, quality, output) {
  execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args,
    '-c:v', 'libaom-av1', '-cpu-used', '5', '-crf', String(quality), '-b:v', '0',
    '-threads', '4', output], { cwd: root, stdio: 'inherit' });
  console.log(output, statSync(root + output).size, 'bytes');
}

for (const suffix of ['', '-light']) {
  for (const [name, fps, width, quality] of [['hero-3d', 6, 720, 30], ['id-card-3d', 8, 300, 27]]) {
    const stem = name + suffix;
    encode(['-framerate', String(fps), '-i', `studio/frames/${stem}/f_%04d.png`,
      '-vf', `fps=${fps / 2},scale=${width}:-1:flags=lanczos,format=yuv420p`,
      '-loop', '0'], quality, `assets/3d/${stem}.avif`);
  }
}

for (const file of readdirSync(root + 'assets/projects')) {
  if (!file.endsWith('-app.png')) continue;
  encode(['-i', 'assets/projects/' + file, '-vf', 'scale=768:-1:flags=lanczos,format=yuv420p',
    '-still-picture', '1'], 28, 'assets/projects/' + file.replace('.png', '.avif'));
}
