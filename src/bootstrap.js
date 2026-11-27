// Polices : sous-ensemble LATIN uniquement, en woff2 (le .woff de secours reste livré
// par le paquet mais n'est jamais téléchargé par un navigateur moderne).
// Avant : 400/500/600/700/800 × tous les sous-ensembles (cyrillique, grec, vietnamien,
// latin-ext) ≈ 1,1 Mo de fichiers, dont ~24 ko utiles par graisse.
// Après : 5 fichiers latin ≈ 121 ko, soit ~880 ko de moins dans dist/ et autant de
// moins à télécharger. Les langues cibles (FR/EN/ES/DE/IT/PT) tiennent dans latin
// (Latin-1 : accents français, umlauts allemands, ñ espagnol, ã/ç portugais, €).
// Pour ajouter une langue hors Latin-1 (polonais, tchèque…), importer en plus
// '@fontsource/inter/latin-ext-<graisse>.css'.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import './style.css';
import { APP_VERSION, CHANGELOG } from './changelog.js';
import './app.js';

window.ERGO_APP_VERSION = APP_VERSION;
window.ERGO_CHANGELOG = CHANGELOG;
