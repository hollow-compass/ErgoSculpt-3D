/**
 * Contrôles d'assemblage et de maillage avant export (goupilles bloquées, unités).
 */
import { Matrix4, Vector3 } from 'three';
import { findBlockedDowelsInPieces } from '../geometry/dowels.js';
import { t } from '../i18n/index.js';
import { showToast } from '../ui/toast.js';
import { findInvalidUnits } from './validation.js';

export function collectAssemblyPieces(toolGroup) {
  const pieces = [];
  if (!toolGroup) return pieces;
  toolGroup.children.forEach((child) => {
    if (!child.isMesh || !child.geometry || !child.geometry.attributes.position) return;
    const group = child.userData && child.userData.partGroup;
    if (!group) return;
    const pos = child.geometry.attributes.position;
    const index = child.geometry.index;
    const count = index ? index.count : pos.count;
    const uPos = child.userData.usagePosition || child.position;
    const uQuat = child.userData.usageQuaternion || child.quaternion;
    const matrix = new Matrix4().compose(uPos, uQuat, new Vector3(1, 1, 1));
    let halfLen = 0;
    let radius = 0;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
      halfLen = Math.max(halfLen, Math.abs(ly));
      radius = Math.max(radius, Math.hypot(lx, lz));
    }
    const verts = [];
    for (let i = 0; i < pos.count; i++) {
      verts.push(new Vector3().fromBufferAttribute(pos, i).applyMatrix4(matrix));
    }
    const triangles = [];
    for (let i = 0; i < count; i += 3) {
      const a = index ? index.getX(i) : i;
      const b = index ? index.getX(i + 1) : i + 1;
      const c = index ? index.getX(i + 2) : i + 2;
      triangles.push([verts[a], verts[b], verts[c]]);
    }
    pieces.push({
      group,
      triangles,
      origin: uPos.clone(),
      axis: new Vector3(0, 1, 0).applyQuaternion(uQuat),
      side: new Vector3(1, 0, 0).applyQuaternion(uQuat),
      halfLen,
      radius
    });
  });
  return pieces;
}

export function findBlockedDowels(toolGroup) {
  return findBlockedDowelsInPieces(collectAssemblyPieces(toolGroup));
}

export function validateExportUnits(units, toolGroup) {
  const failures = findInvalidUnits(units);
  if (failures.length) {
    const summary = failures.slice(0, 3).map(({ label, result }) =>
      t('{label} : {open} arêtes ouvertes, {nonManifold} arêtes non-manifold, {degenerate} triangles dégénérés', {
        label,
        open: result.boundaryEdges,
        nonManifold: result.nonManifoldEdges,
        degenerate: result.degenerateTriangles,
      })
    ).join(' ; ');
    showToast(t('Export interrompu — maillage à vérifier'), t('{details}. Aucun fichier n’a été produit.', { details: summary }));
    return false;
  }
  // Échec fermé : sans groupe d'outils, le contrôle des goupilles ne peut pas tourner.
  // Refuser plutôt que laisser passer un export non vérifié.
  if (!toolGroup) {
    showToast(
      t('Export interrompu — modèle 3D indisponible'),
      t('Le contrôle des goupilles n’a pas pu être effectué. Aucun fichier n’a été produit.')
    );
    return false;
  }
  const blocked = findBlockedDowels(toolGroup);
  if (blocked.length) {
    showToast(
      t('Export interrompu — goupille bloquée'),
      t('Une goupille d’alignement traverse la matière d’une autre pièce : elle ne peut pas être mise en place. {n} goupille(s) concernée(s). Aucun fichier n’a été produit.', { n: blocked.length })
    );
    return false;
  }
  return true;
}
