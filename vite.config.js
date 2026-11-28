import { defineConfig } from 'vite';

/**
 * Politique de sécurité de production, injectée dans `dist/index.html`.
 *
 * `script-src 'self'` est possible parce que le HTML ne contient plus aucun attribut
 * `on*=` : tous les contrôles passent par le dispatcher `data-action` de `src/app.js`.
 * `style-src 'self'` tient parce qu'il n'y a aucun attribut `style=` ni `<style>` en
 * ligne (les styles dynamiques passent par `element.style`/classList, non concerné).
 * `blob:` reste nécessaire aux téléchargements générés dans le navigateur.
 *
 * `frame-ancestors` est volontairement absent : ignoré dans une balise <meta>
 * (et signalé en console). Il est posé par les en-têtes serveur (`public/_headers`,
 * `deploy/nginx/`). La balise meta sert aussi l'application Electron (`file://`),
 * où aucun en-tête HTTP n'existe.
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
    // Deux entrées : présentation à `/`, application à `/app/`.
    rollupOptions: {
      input: {
        main: 'index.html',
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
