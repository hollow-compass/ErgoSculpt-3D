/**
 * Unités d'affichage — le modèle et les exports restent TOUJOURS en millimètres.
 *
 * Seuls les éléments que l'utilisateur compare au monde réel sont convertis :
 * cotes du modèle et taille du plateau d'impression. Buse, couche, parois, filetage,
 * goupilles et fichiers exportés restent en mm (standard des slicers).
 */
import { fmtNum } from './index.js';

export const UNIT_SYSTEMS = {
  metric: { label: 'mm', mmPerUnit: 1, digits: 0, step: 1 },
  imperial: { label: 'in', mmPerUnit: 25.4, digits: 2, step: 0.1 },
};

export const DEFAULT_UNIT_SYSTEM = 'metric';
export const UNIT_STORAGE_KEY = 'ergosculpt.unitSystem';

let activeUnitSystem = DEFAULT_UNIT_SYSTEM;

export function getUnitSystem() {
  return activeUnitSystem;
}

export function isSupportedUnitSystem(id) {
  return Object.prototype.hasOwnProperty.call(UNIT_SYSTEMS, id);
}

export function setUnitSystem(id, { persist = true } = {}) {
  const next = isSupportedUnitSystem(id) ? id : DEFAULT_UNIT_SYSTEM;
  activeUnitSystem = next;
  if (persist && typeof localStorage !== 'undefined') {
    try { localStorage.setItem(UNIT_STORAGE_KEY, next); } catch { /* stockage refusé */ }
  }
  return next;
}

export function initUnitSystem(preferred) {
  let saved = null;
  if (typeof localStorage !== 'undefined') {
    try { saved = localStorage.getItem(UNIT_STORAGE_KEY); } catch { saved = null; }
  }
  if (isSupportedUnitSystem(saved)) return setUnitSystem(saved, { persist: false });
  if (isSupportedUnitSystem(preferred)) return setUnitSystem(preferred, { persist: false });
  return setUnitSystem(DEFAULT_UNIT_SYSTEM, { persist: false });
}

const current = () => UNIT_SYSTEMS[activeUnitSystem];

/** Millimètres → valeur dans l'unité active (nombre brut, pour remplir un champ). */
export function toDisplayLength(mm) {
  return Number(mm) / current().mmPerUnit;
}

/** Saisie dans l'unité active → millimètres. 0 si la valeur est invalide. */
export function parseLengthToMm(text) {
  const value = Number(String(text == null ? '' : text).replace(',', '.'));
  if (!Number.isFinite(value) || value <= 0) return 0;
  return value * current().mmPerUnit;
}

/** « 157 mm » en métrique, « 6.18 in » en impérial (séparateur décimal selon la langue). */
export function fmtLength(mm, digits = current().digits) {
  return `${fmtNum(toDisplayLength(mm), digits)} ${current().label}`;
}

/** « 220 × 220 × 250 mm » (ou en pouces). */
export function fmtPlateDims(dims, digits = current().digits) {
  const f = (v) => fmtNum(toDisplayLength(v), digits);
  return `${f(dims.width)} × ${f(dims.depth)} × ${f(dims.height)} ${current().label}`;
}

/** Valeur d'un champ de saisie pour une cote en mm (arrondie à la précision de l'unité). */
export function displayFieldValue(mm) {
  const system = current();
  const value = toDisplayLength(mm);
  return String(Number(value.toFixed(system.digits)));
}

export function unitStep() {
  return current().step;
}

export function unitLabel() {
  return current().label;
}
