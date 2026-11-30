/**
 * Collecte des **unités exportables** : chaque pièce physique indépendante (corps ou
 * moitié, goupille, écrou, appui TPU) centrée localement, posée à Z = 0 mm, avec ses
 * triangles en millimètres et sa boîte englobante.
 *
 * Module pur : ne lit ni `state`, ni `document`, ni `window`. Le groupe d'outils, les
 * cotes et les fonctions de libellé arrivent en arguments — c'est ce qui permet à
 * l'application et aux tests de collecter les mêmes unités.
 *
 * Les libellés (`t`) et les suffixes de fichier (`fileSlug`) sont injectés pour rester
 * localisables sans dépendre de l'i18n du module.
 */
import { Matrix4, Quaternion, Vector3 } from 'three';

/** Boîte englobante « vide » (bornes infinies) pour l'accumulation des sommets. */
export function makeBounds() {
  return {
    minX: Infinity, maxX: -Infinity,
    minY: Infinity, maxY: -Infinity,
    minZ: Infinity, maxZ: -Infinity
  };
}

/** Ajoute un triangle et étend la boîte englobante (source unique de l'accumulation). */
export function addTriTo(triangles, bounds, a, b, c) {
  triangles.push([a, b, c]);
  for (const v of [a, b, c]) {
    if (v.x < bounds.minX) bounds.minX = v.x;
    if (v.x > bounds.maxX) bounds.maxX = v.x;
    if (v.y < bounds.minY) bounds.minY = v.y;
    if (v.y > bounds.maxY) bounds.maxY = v.y;
    if (v.z < bounds.minZ) bounds.minZ = v.z;
    if (v.z > bounds.maxZ) bounds.maxZ = v.z;
  }
}

export function collectExportUnits(toolGroup, {
  scalePercent = 100,
  assemblyMode = 'monobloc',
  mmScale = 18,
  roleFilter = 'all',
  t = (text) => text,
  fileSlug = (text) => text
} = {}) {
  if (!toolGroup) return [];

  const scaleMm = (scalePercent / 100) * mmScale;
  const qIdentity = new Quaternion();
  const printQuat = (toolGroup.userData && toolGroup.userData.printQuaternion)
    ? toolGroup.userData.printQuaternion.clone()
    : qIdentity.clone();
  const halfAQuat = (toolGroup.userData && toolGroup.userData.halfAPrintQuaternion)
    ? toolGroup.userData.halfAPrintQuaternion.clone()
    : printQuat.clone();
  const halfBQuat = (toolGroup.userData && toolGroup.userData.halfBPrintQuaternion)
    ? toolGroup.userData.halfBPrintQuaternion.clone()
    : printQuat.clone();
  const splitKind = (toolGroup.userData && toolGroup.userData.splitKind) || 'none';
  const unitScale = new Vector3(1, 1, 1);

  const finalizeUnit = (id, nameSuffix, label, materialRole, triangles, bounds) => {
    if (!triangles.length || !Number.isFinite(bounds.minX)) return null;
    return {
      id,
      nameSuffix,
      label,
      materialRole,
      triangles,
      bounds,
      width: bounds.maxX - bounds.minX,
      depth: bounds.maxY - bounds.minY,
      height: bounds.maxZ - bounds.minZ
    };
  };

  const buildUsageGroupUnit = (id, nameSuffix, label, materialRole, meshes, groupQuat) => {
    if (!meshes.length) return null;
    const rotMat = new Matrix4().makeRotationFromQuaternion(groupQuat);
    const meshMatrices = meshes.map((child) => {
      const uPos = child.userData.usagePosition || child.position;
      const uQuat = child.userData.usageQuaternion || child.quaternion;
      const usageMat = new Matrix4().compose(uPos, uQuat, unitScale);
      return new Matrix4().multiplyMatrices(rotMat, usageMat);
    });

    let pMinX = Infinity, pMaxX = -Infinity, pMinY = Infinity, pMinZ = Infinity, pMaxZ = -Infinity;
    const tmpV = new Vector3();
    meshes.forEach((child, mIdx) => {
      const pos = child.geometry.attributes.position;
      if (!pos) return;
      const mat = meshMatrices[mIdx];
      for (let i = 0; i < pos.count; i++) {
        tmpV.fromBufferAttribute(pos, i).applyMatrix4(mat);
        if (tmpV.x < pMinX) pMinX = tmpV.x;
        if (tmpV.x > pMaxX) pMaxX = tmpV.x;
        if (tmpV.y < pMinY) pMinY = tmpV.y;
        if (tmpV.z < pMinZ) pMinZ = tmpV.z;
        if (tmpV.z > pMaxZ) pMaxZ = tmpV.z;
      }
    });
    if (!Number.isFinite(pMinX)) return null;

    const cx = (pMinX + pMaxX) * 0.5;
    const cz = (pMinZ + pMaxZ) * 0.5;
    const triangles = [];
    const bounds = makeBounds();

    const toPrintSlicer = (pos, idx, mat) => {
      const v = new Vector3().fromBufferAttribute(pos, idx).applyMatrix4(mat);
      return new Vector3(
        (v.x - cx) * scaleMm,
        -(v.z - cz) * scaleMm,
        (v.y - pMinY) * scaleMm
      );
    };

    meshes.forEach((child, mIdx) => {
      const geo = child.geometry;
      const pos = geo.attributes.position;
      if (!pos) return;
      const mat = meshMatrices[mIdx];
      const index = geo.index;
      if (index) {
        for (let i = 0; i < index.count; i += 3) {
          addTriTo(
            triangles, bounds,
            toPrintSlicer(pos, index.getX(i), mat),
            toPrintSlicer(pos, index.getX(i + 1), mat),
            toPrintSlicer(pos, index.getX(i + 2), mat)
          );
        }
      } else {
        for (let i = 0; i < pos.count; i += 3) {
          addTriTo(
            triangles, bounds,
            toPrintSlicer(pos, i, mat),
            toPrintSlicer(pos, i + 1, mat),
            toPrintSlicer(pos, i + 2, mat)
          );
        }
      }
    });

    return finalizeUnit(id, nameSuffix, label, materialRole, triangles, bounds);
  };

  const buildSingleLocalUnit = (id, nameSuffix, label, materialRole, mesh) => {
    if (!mesh || !mesh.geometry) return null;
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    if (!pos) return null;

    // Local print rotation: splines use rotateX(-90°); dowels, detached rigid nuts & TPU pads use Identity (+Y -> +Z)
    const localQuat = (mesh.userData.partGroup === 'pin' && mesh.userData.pinKind === 'spline' && mesh.userData.printQuaternion)
      ? mesh.userData.printQuaternion
      : qIdentity;
    const localRotMat = new Matrix4().makeRotationFromQuaternion(localQuat);
    const tmpV = new Vector3();

    let lMinX = Infinity, lMaxX = -Infinity, lMinY = Infinity, lMinZ = Infinity, lMaxZ = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      tmpV.fromBufferAttribute(pos, i).applyMatrix4(localRotMat);
      if (tmpV.x < lMinX) lMinX = tmpV.x;
      if (tmpV.x > lMaxX) lMaxX = tmpV.x;
      if (tmpV.y < lMinY) lMinY = tmpV.y;
      if (tmpV.z < lMinZ) lMinZ = tmpV.z;
      if (tmpV.z > lMaxZ) lMaxZ = tmpV.z;
    }
    if (!Number.isFinite(lMinX)) return null;

    const cx = (lMinX + lMaxX) * 0.5;
    const cz = (lMinZ + lMaxZ) * 0.5;
    const triangles = [];
    const bounds = makeBounds();

    const toVec = (idx) => {
      const v = new Vector3().fromBufferAttribute(pos, idx).applyMatrix4(localRotMat);
      return new Vector3(
        (v.x - cx) * scaleMm,
        -(v.z - cz) * scaleMm,
        (v.y - lMinY) * scaleMm
      );
    };

    const index = geo.index;
    if (index) {
      for (let i = 0; i < index.count; i += 3) {
        addTriTo(triangles, bounds, toVec(index.getX(i)), toVec(index.getX(i + 1)), toVec(index.getX(i + 2)));
      }
    } else {
      for (let i = 0; i < pos.count; i += 3) {
        addTriTo(triangles, bounds, toVec(i), toVec(i + 1), toVec(i + 2));
      }
    }

    return finalizeUnit(id, nameSuffix, label, materialRole, triangles, bounds);
  };

  const groups = { main: [], halfA: [], halfB: [], pins: [], detached: [], pads: [] };
  toolGroup.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;
    const role = child.userData.role || 'body';
    if (roleFilter === 'pad' && role !== 'pad') return;
    if (roleFilter === 'body' && role !== 'body') return;

    if (role === 'pad') groups.pads.push(child);
    else if (child.userData.detachedRigid) groups.detached.push(child);
    else if (child.userData.partGroup === 'halfA') groups.halfA.push(child);
    else if (child.userData.partGroup === 'halfB') groups.halfB.push(child);
    else if (child.userData.partGroup === 'pin') groups.pins.push(child);
    else groups.main.push(child);
  });

  const units = [];
  const isScrewed = assemblyMode === 'screw';

  const mainUnit = buildUsageGroupUnit(
    'main',
    isScrewed
      ? `_${fileSlug('Corps rigide')}`
      : (toolGroup.userData && toolGroup.userData.mainUnitSuffix ? `_${fileSlug(toolGroup.userData.mainUnitSuffix)}` : ''),
    isScrewed
      ? t('Corps rigide')
      : (toolGroup.userData && toolGroup.userData.mainUnitLabel ? t(toolGroup.userData.mainUnitLabel) : t('Pièce complète')),
    'rigid',
    groups.main,
    printQuat
  );
  if (mainUnit) units.push(mainUnit);

  const halfAUnit = buildUsageGroupUnit('halfA', `_${fileSlug('Moitié A')}`, t('Moitié A'), 'rigid', groups.halfA, halfAQuat);
  if (halfAUnit) units.push(halfAUnit);

  const halfBUnit = buildUsageGroupUnit('halfB', `_${fileSlug('Moitié B')}`, t('Moitié B'), 'rigid', groups.halfB, halfBQuat);
  if (halfBUnit) units.push(halfBUnit);

  groups.pins.forEach((pinMesh, idx) => {
    const isDowel = splitKind === 'transverse' || pinMesh.userData.pinKind === 'dowel';
    const multiPin = groups.pins.length > 1;
    const suffix = isDowel
      ? (multiPin ? `_${fileSlug('Goupille d’alignement')}_${idx + 1}` : `_${fileSlug('Goupille de centrage')}`)
      : (multiPin ? `_${fileSlug('Goupille')}_${idx + 1}` : `_${fileSlug('Goupille de centrage')}`);
    const label = isDowel
      ? (multiPin ? t('{name} {n}', { name: t('Goupille d’alignement'), n: idx + 1 }) : t('Goupille de centrage'))
      : (multiPin ? t('{name} {n}', { name: t('Goupille'), n: idx + 1 }) : t('Goupille de centrage'));
    const u = buildSingleLocalUnit(`pin_${idx + 1}`, suffix, label, 'rigid', pinMesh);
    if (u) units.push(u);
  });

  groups.detached.forEach((detMesh, idx) => {
    const multiDet = groups.detached.length > 1;
    const customLabel = detMesh.userData.unitLabel;
    const customSuffix = detMesh.userData.unitSuffix;
    const suffix = customSuffix
      ? `_${fileSlug(customSuffix)}`
      : (multiDet ? `_${fileSlug('Écrou rigide')}_${idx + 1}` : `_${fileSlug('Écrou rigide')}`);
    const label = customLabel
      ? t(customLabel)
      : (multiDet ? t('{name} {n}', { name: t('Écrou rigide'), n: idx + 1 }) : t('Écrou rigide'));
    const u = buildSingleLocalUnit(`detached_${idx + 1}`, suffix, label, 'rigid', detMesh);
    if (u) units.push(u);
  });

  groups.pads.forEach((padMesh, idx) => {
    const multiPad = groups.pads.length > 1;
    const customLabel = padMesh.userData.unitLabel;
    const customSuffix = padMesh.userData.unitSuffix;
    const suffix = customSuffix
      ? `_${fileSlug(customSuffix)}`
      : (multiPad ? `_${fileSlug('Appui TPU')}_${idx + 1}` : `_${fileSlug('Appui TPU')}`);
    const label = customLabel
      ? t(customLabel)
      : (multiPad ? t('{name} {n}', { name: t('Appui TPU'), n: idx + 1 }) : t('Appui TPU'));
    const u = buildSingleLocalUnit(`pad_${idx + 1}`, suffix, label, 'tpu', padMesh);
    if (u) units.push(u);
  });

  return units;
}

