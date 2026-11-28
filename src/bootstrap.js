// Polices : sous-ensemble LATIN uniquement, en woff2 seul (voir `src/fonts.css`) :
// 5 fichiers ≈ 121 ko au lieu des 270 ko de woff2 + woff émis par `@fontsource`.
// Les langues cibles (FR/EN/ES/DE/IT/PT) tiennent dans latin (Latin-1 : accents
// français, umlauts allemands, ñ espagnol, ã/ç portugais, €).
import './fonts.css';
import './style.css';
import { APP_VERSION, CHANGELOG } from './changelog.js';
import './app.js';

window.ERGO_APP_VERSION = APP_VERSION;
window.ERGO_CHANGELOG = CHANGELOG;
