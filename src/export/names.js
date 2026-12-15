/**
 * Noms de fichiers, slugs, échappements et wrappers Zip des exports.
 */
import { ZONES } from '../data/zones.js';
import { t } from '../i18n/index.js';
import { slug } from '../i18n/slug.js';
import { fmtPlateDims } from '../i18n/units.js';
import { state } from '../state/store.js';
import { escapeXml as escapeXmlValue } from './three-mf.js';
import { buildZip } from './zip.js';

/** Nom de fichier exporté : libellé localisé puis translittéré en ASCII. */
export const fileSlug = (frText) => slug(t(frText));

export function escapeXml(str) {
  return escapeXmlValue(str);
}

export function buildZipArchive(entries, mimeType = 'application/zip') {
  return buildZip(entries, mimeType);
}

export function formatUnitSize(dims) {
  return fmtPlateDims(dims);
}

export function getZoneSlug() {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  return fileSlug(zone.name);
}

/**
 * Slug ASCII du nom **français** de la zone, sans localisation ni plafond de longueur :
 * base des noms d'objets `.3MF` et des entrées `.ZIP`. Volontairement distinct de
 * `getZoneSlug()` (qui traduit via `fileSlug`) — ne pas les fusionner, cela renommerait
 * les fichiers exportés.
 */
export function zoneNameSlug(zone) {
  return zone.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
