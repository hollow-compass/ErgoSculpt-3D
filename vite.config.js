import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    // Les artefacts de build (exe, unpacked, dist) ne doivent pas déclencher de
    // rechargement complet du navigateur pendant une compilation.
    watch: {
      ignored: ['**/release/**', '**/dist/**', '**/build/**'],
    },
  },
});
