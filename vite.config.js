import { defineConfig } from 'vite';

/**
 * Politique de sécurité de l'application, injectée dans `dist/app/index.html`.
 *
 * `script-src 'self'` est possible parce que le HTML ne contient aucun attribut
 * `on*=` : tous les contrôles passent par le dispatcher `data-action` de `src/app.js`.
 * `style-src 'self'` tient parce qu'il n'y a aucun attribut `style=` ni `<style>` en
 * ligne (les styles dynamiques passent par `element.style`/classList, non concernés).
 * `blob:` reste nécessaire aux téléchargements générés depuis l'application.
 *
 * La balise meta sert l'application Electron (`file://`), où aucun en-tête HTTP
 * n'existe. `frame-ancestors` est volontairement absent : ignoré dans une balise
 * <meta> et signalé en console.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const cspPlugin = {
  name: 'ergosculpt-csp',
  // Uniquement au build : le serveur de dev garde son HMR (scripts inline, websocket).
  apply: 'build',
  transformIndexHtml() {
    return [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
        injectTo: 'head-prepend',
      },
    ];
  },
};

export default defineConfig({
  base: './',
  plugins: [cspPlugin],
  build: {
    // Une seule entrée : l'application, chargée par Electron depuis `dist/app/index.html`.
    rollupOptions: {
      input: {
        app: 'app/index.html',
      },
      output: {
        // Rolldown (Vite 8) n'accepte plus la forme objet : le chunk `three` est
        // isolé par prédicat pour rester hors du chunk applicatif.
        manualChunks(id) {
          return id.includes('node_modules/three') ? 'three' : undefined;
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
