/**
 * Téléchargements .STL / .ZIP / .3MF : une seule génération à la fois.
 */
import { ZONES } from '../data/zones.js';
import { t } from '../i18n/index.js';
import { getGeneratedPieceMaterials } from '../state/selectors.js';
import { state } from '../state/store.js';
import { setActivityStatus, nextPaint, showToast } from '../ui/toast.js';
import { buildZipArchive, fileSlug, getZoneSlug } from './names.js';

let exportInFlight = false;

const hooks = {
  getToolGroup: () => null,
  build3MFArchiveData: () => null,
  buildSeparatedStlZipData: () => null,
  collectExportUnits: () => [],
  buildStlExport: () => new Uint8Array(),
  validateExportUnits: () => true,
};

/** Branche les constructeurs et la scène de \`src/app.js\`. */
export function setDownloadHooks(next) {
  Object.assign(hooks, next);
}

/**
 * Triangles d'un rôle, pour un STL simple. Pas de rangement : un STL simple n'a
 * de sens que pour une seule pièce. Plusieurs pièces => ZIP des STL ou 3MF.
 */
function collectRoleTriangles(roleFilter = 'all', mmScale = 18) {
  const units = hooks.collectExportUnits(roleFilter, mmScale);
  if (units.length !== 1) {
    return {
      triangles: [],
      bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 },
      multiple: units.length > 1
    };
  }
  const unit = units[0];
  return { triangles: unit.triangles, bounds: unit.bounds, multiple: false };
}

export async function export3MF(slicer) {
  const toolGroup = hooks.getToolGroup();
  if (!toolGroup || exportInFlight) return;
  exportInFlight = true;
  try {
    setActivityStatus(t('Export en cours…'));
    await nextPaint();
    const data = hooks.build3MFArchiveData(slicer);
    if (!data) return;
    const blob = buildZipArchive(data.zipEntries);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = data.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Libération différée : Safari abandonne un téléchargement dont l'URL blob
    // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    const multiNote = data.partMeta.length > 1
      ? t('{n} objets indépendants, à organiser dans le slicer', { n: data.partMeta.length })
      : t('{p} parois, {infill}', { p: data.perimeters, infill: t(data.profile.infill) });
    showToast(
      t('Export .3MF ({slicer}) prêt !', { slicer: t(slicer.name) }),
      t('Fichier « {file} » généré ({details}, matériau : {material}).', {
        file: data.fileName,
        details: multiNote,
        material: data.activeMat,
      })
    );
  } finally {
    // Le verrou est relâché avant tout accès DOM : même si le bandeau lève, un
    // export suivant doit pouvoir repartir (pas de blocage permanent).
    exportInFlight = false;
    setActivityStatus(null);
  }
}

export async function exportSeparatedStlZip() {
  const toolGroup = hooks.getToolGroup();
  if (!toolGroup || exportInFlight) return;
  exportInFlight = true;
  try {
    setActivityStatus(t('Export en cours…'));
    await nextPaint();
    const data = hooks.buildSeparatedStlZipData();
    if (!data) return;
    if (!data.unitCount) return;
    const blob = buildZipArchive(data.zipEntries, 'application/zip');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = data.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Libération différée : Safari abandonne un téléchargement dont l'URL blob
    // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    showToast(
      t('{n} fichiers .STL séparés prêts !', { n: data.unitCount }),
      t('Archive « {file} » téléchargée : chaque pièce est indépendante à Z = 0 mm, à organiser dans votre slicer.', {
        file: data.fileName,
      })
    );
  } finally {
    // Le verrou est relâché avant tout accès DOM : même si le bandeau lève, un
    // export suivant doit pouvoir repartir (pas de blocage permanent).
    exportInFlight = false;
    setActivityStatus(null);
  }
}

export async function exportSingleUnitSTL(unitIndex) {
  const toolGroup = hooks.getToolGroup();
  if (!toolGroup || exportInFlight) return;
  exportInFlight = true;
  try {
    setActivityStatus(t('Export en cours…'));
    await nextPaint();
    const units = hooks.collectExportUnits('all');
    const unit = units[unitIndex];
    if (!unit) return;
    if (!hooks.validateExportUnits([unit], toolGroup)) return;
    const solidName = `ErgoSculpt_3D_${getZoneSlug()}${unit.nameSuffix}`;
    const stlContent = hooks.buildStlExport(solidName, unit.triangles);
    const blob = new Blob([stlContent], { type: 'model/stl' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = `${solidName}.stl`;
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Libération différée : Safari abandonne un téléchargement dont l'URL blob
    // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    const matTip = unit.materialRole === 'tpu'
      ? t('Pièce souple TPU 95A/85A posée à plat sur Z = 0 mm (3 parois, 15–20 % Gyroïde).')
      : t('Pièce rigide ({material}) exportée à plat sur Z = 0 mm — à organiser dans le slicer.', {
        material: getGeneratedPieceMaterials()[0],
      });
    showToast(t('Fichier {file} téléchargé', { file: fileName }), matTip);
  } finally {
    // Le verrou est relâché avant tout accès DOM : même si le bandeau lève, un
    // export suivant doit pouvoir repartir (pas de blocage permanent).
    exportInFlight = false;
    setActivityStatus(null);
  }
}

export async function exportSTL(roleFilter = 'all') {
  const toolGroup = hooks.getToolGroup();
  if (!toolGroup || exportInFlight) return;
  exportInFlight = true;
  try {
    setActivityStatus(t('Export en cours…'));
    await nextPaint();
    const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
    const profile = zone[state.mode];
    const perimeters = profile.perimeters || 4;
    const activeMat = getGeneratedPieceMaterials().join(' + ');
    const splitKind = (toolGroup.userData && toolGroup.userData.splitKind) || 'none';
    const isSplitActive = splitKind !== 'none';
    const zoneSlug = getZoneSlug();

    const splitSuffix = (isSplitActive && roleFilter !== 'pad') ? `_${fileSlug('2 moitiés')}` : '';
    const suffix = roleFilter === 'body'
      ? `${splitSuffix}_${fileSlug('Corps rigide')}`
      : roleFilter === 'pad'
        ? `_${fileSlug('Appuis TPU')}`
        : splitSuffix;
    const solidName = `ErgoSculpt_3D_${zoneSlug}${suffix}`;
    const { triangles, multiple } = collectRoleTriangles(roleFilter);
    if (multiple) {
      showToast(
        t('Plusieurs pièces'),
        t('Utilisez le ZIP des .STL séparés ou le .3MF : le slicer organise les objets.')
      );
      return;
    }
    if (triangles.length === 0) return;
    if (!hooks.validateExportUnits([{ label: profile.title, triangles }], toolGroup)) return;

    const blob = new Blob([hooks.buildStlExport(solidName, triangles)], { type: 'model/stl' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = `${solidName}.stl`;
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Libération différée : Safari abandonne un téléchargement dont l'URL blob
    // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    showToast(
      t('Fichier {file} téléchargé', { file: fileName }),
      t('Pensez à régler votre slicer : {p} périmètres, remplissage {infill}, couches 0,20 mm ({material}).', {
        p: perimeters,
        infill: t(profile.infill),
        material: activeMat,
      })
    );
  } finally {
    // Le verrou est relâché avant tout accès DOM : même si le bandeau lève, un
    // export suivant doit pouvoir repartir (pas de blocage permanent).
    exportInFlight = false;
    setActivityStatus(null);
  }
}
