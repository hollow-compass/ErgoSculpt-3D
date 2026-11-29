/**
 * Contrôle de maillage des unités exportables : rapport **pur** (aucun DOM, aucune
 * notification). L'application décide ensuite quoi afficher.
 */

import { validateTriangleMesh } from './mesh-validation.js';

/**
 * Unités dont le maillage est refusé (arêtes ouvertes, non-manifold, triangles
 * dégénérés ou inversés).
 *
 * @param {Array<{ label: string, triangles: Array }>} units
 * @returns {Array<{ label: string, result: ReturnType<typeof validateTriangleMesh> }>}
 */
export function findInvalidUnits(units) {
  if (!Array.isArray(units)) return [];
  return units
    .map((unit) => ({ label: unit.label, result: validateTriangleMesh(unit.triangles) }))
    .filter(({ result }) => !result.ok);
}
