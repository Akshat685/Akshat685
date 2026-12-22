import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(__dirname, '..');

// Serve parent /assets/* and /public-*.json cleanly during dev & copy assets on build
function repoAssetsPlugin() {
  return {
    name: 'repo-assets',
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        const url = (req.url || '').split('?')[0];
        if (url.startsWith('/assets/') || url === '/public-stats.json' || url === '/public-calendar.json') {
          const filePath = path.join(ROOT, url);
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const ext = path.extname(filePath);
            const types: Record<string, string> = {
              '.png': 'image/png',
              '.gif': 'image/gif',
              '.json': 'application/json',
              '.svg': 'image/svg+xml',
            };
            res.setHeader('Content-Type', types[ext] || 'application/octet-stream');
            fs.createReadStream(filePath).pipe(res);
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      const dist = path.join(__dirname, 'dist');
      if (!fs.existsSync(dist)) return;
      fs.cpSync(path.join(ROOT, 'assets'), path.join(dist, 'assets'), { recursive: true });
      for (const f of ['public-stats.json', 'public-calendar.json']) {
        const src = path.join(ROOT, f);
        if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dist, f));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), repoAssetsPlugin()],
  resolve: {
    alias: {
      '@studio': path.resolve(__dirname, '../studio'),
    },
  },
  server: {
    port: 5173,
    fs: { allow: [ROOT] },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
