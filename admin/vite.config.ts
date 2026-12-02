import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// L'administration est construite dans dist/admin/, après le site public (qui vide dist/ à chaque build).
export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  build: {
    outDir: fileURLToPath(new URL('../dist/admin', import.meta.url)),
    emptyOutDir: true,
    target: 'es2020',
    sourcemap: false,
  },
  server: {
    // En développement : npx wrangler pages dev (port 8788) sert l'API ; Vite la relaie.
    proxy: { '/api': 'http://localhost:8788' },
    // Le catalogue du site public (src/data/documents.json) est lu, jamais modifié.
    fs: { allow: ['..'] },
  },
  test: {
    // Suffixe dédié : le « npm test » du site public ne doit jamais exécuter ces tests.
    include: ['tests/**/*.admin-test.ts'],
  },
});
