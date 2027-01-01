/**
 * Données d'archive .3MF / .ZIP et recettes de comparaison sans navigateur.
 */
import { ZONES, isKitModel, getPrintValidation } from '../data/zones.js';
import { getLocale, LOCALES, fmtNum, t } from '../i18n/index.js';
import { attributionLine, licenseFileName, licenseMetadata, modelLicenseText, stlHeader } from '../license/models.js';
import { ensureModelGraph } from '../scene/viewport.js';
import { clearToolGroup, rebuild3DModel } from '../scene/model-graph.js';
import { sceneState } from '../scene/context.js';
import { getGeneratedPieceMaterials } from '../state/selectors.js';
import { state } from '../state/store.js';
import { SLICERS } from '../ui/slicer.js';
import { validateExportUnits as validateUnitsWithToolGroup } from './assembly.js';
import { escapeXml, fileSlug, zoneNameSlug } from './names.js';
import { build3mfArchive } from './pipeline.js';
import { buildBinaryStl } from './stl.js';
import { build3mfObjectXml as build3mfMeshObjectXml } from './three-mf.js';
import { collectExportUnits as collectNamedUnits } from './units.js';
import { buildSeparatedZipArchive } from './zip-pipeline.js';

function validateUnitsForToolGroup(units, toolGroup = sceneState.toolGroup) {
  return validateUnitsWithToolGroup(units, toolGroup);
}

/**
 * Collects atomic independent build-plate export units for a role filter ('all' | 'body' | 'pad').
 * Every single physical piece is returned as its OWN independent unit centered locally at (0, 0, minZ = 0 mm)
 * so slicers treat each piece as a separate movable / rotatable / arrangeable object on the build plate:
 * - 'main': rigid monobloc / single body rotated by toolGroup.userData.printQuaternion
 * - 'halfA' / 'halfB': split halves rotated by halfAPrintQuaternion / halfBPrintQuaternion (cut plane on Z = 0)
 * - 'pin_1', 'pin_2', ...: each alignment spline (flat on -Z -> Z = 0) or dowel pin (upright) individually
 * - 'detached_1', ...: each detached rigid part (e.g. flange nut) individually
 * - 'pad_1', 'pad_2', ...: each TPU cap / sleeve seated flat on Z = 0 individually
 */
/** Unités exportables de la scène courante (cotes et libellés de l'application). */
export function collectExportUnits(roleFilter = 'all', mmScale = 18) {
  return collectNamedUnits(sceneState.toolGroup, {
    scalePercent: state.scale,
    // Un kit n'a pas de corps vissé : l'unité principale garde son nom de cadre
    // même si le mode d'assemblage persisté est resté sur « vissé ».
    assemblyMode: isKitModel(state.zoneId, state.mode) ? 'monobloc' : state.assemblyMode,
    mmScale,
    roleFilter,
    t,
    fileSlug
  });
}
function build3mfObjectXml(objectId, objectName, triangles) {
  return build3mfMeshObjectXml(objectId, objectName, triangles);
}

export function build3MFArchiveData(slicer) {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  const profile = zone[state.mode];
  const zoneSlug = zoneNameSlug(zone);
  return build3mfArchive({
    slicer,
    zone,
    profile,
    isScrewed: state.assemblyMode === 'screw' && !isKitModel(state.zoneId, state.mode),
    splitKind: (sceneState.toolGroup && sceneState.toolGroup.userData && sceneState.toolGroup.userData.splitKind) || 'none',
    perimeters: profile.perimeters || 4,
    activeMat: getGeneratedPieceMaterials().join(' + '),
    clearText: `${fmtNum(state.threadClearance, 2)}mm`,
    validation: getPrintValidation(state.zoneId, state.mode),
    baseName: `ErgoSculpt_3D_${zoneSlug}`,
    locale: getLocale(),
    locales: LOCALES,
    t,
    fileSlug,
    escapeXml,
    buildObjectXml: build3mfObjectXml,
    licenseMetadata,
    attributionLine,
    licenseFileName,
    modelLicenseText,
    collectUnits: () => collectExportUnits('all'),
    validate: validateUnitsForToolGroup
  });
}

/**
 * Recette : données d'archive 3MF de la variante demandée (même chemin que l'export).
 * Sert à comparer les empreintes avant/après un déplacement de code.
 */
export function build3mfArchiveForTest(overrides = {}) {
  const previous = { ...state };
  const previousAssemblyMemory = sceneState.assemblyModeBeforeScrewOnly;
  const createdGroup = !sceneState.toolGroup;
  Object.assign(state, overrides);
  if (createdGroup) ensureModelGraph();
  sceneState.assemblyModeBeforeScrewOnly = null;
  sceneState.headlessBuild = true;
  try {
    rebuild3DModel();
    return build3MFArchiveData(SLICERS[0]);
  } finally {
    sceneState.headlessBuild = false;
    if (createdGroup) sceneState.toolGroup = undefined;
    else clearToolGroup();
    sceneState.assemblyModeBeforeScrewOnly = previousAssemblyMemory;
    Object.assign(state, previous);
  }
}

/**
 * Recette : données d'archive `.ZIP` (STL séparés) de la variante demandée.
 * Même chemin que l'export réel, sans navigateur.
 */
export function buildSeparatedZipForTest(overrides = {}) {
  const previous = { ...state };
  const previousAssemblyMemory = sceneState.assemblyModeBeforeScrewOnly;
  const createdGroup = !sceneState.toolGroup;
  Object.assign(state, overrides);
  if (createdGroup) ensureModelGraph();
  sceneState.assemblyModeBeforeScrewOnly = null;
  sceneState.headlessBuild = true;
  try {
    rebuild3DModel();
    return buildSeparatedStlZipData();
  } finally {
    sceneState.headlessBuild = false;
    if (createdGroup) sceneState.toolGroup = undefined;
    else clearToolGroup();
    sceneState.assemblyModeBeforeScrewOnly = previousAssemblyMemory;
    Object.assign(state, previous);
  }
}


export function buildStlExport(solidName, triangles) {
  return buildBinaryStl(stlHeader(solidName), triangles);
}

export function buildSeparatedStlZipData() {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  const profile = zone[state.mode];
  const zoneSlug = zoneNameSlug(zone);
  return buildSeparatedZipArchive({
    zone,
    profile,
    isScrewed: state.assemblyMode === 'screw' && !isKitModel(state.zoneId, state.mode),
    splitKind: (sceneState.toolGroup && sceneState.toolGroup.userData && sceneState.toolGroup.userData.splitKind) || 'none',
    zoneSlug,
    materials: getGeneratedPieceMaterials(),
    locale: getLocale(),
    t,
    fileSlug,
    attributionLine,
    licenseFileName,
    modelLicenseText,
    buildStlExport,
    fmtNum,
    threadClearance: state.threadClearance,
    validation: getPrintValidation(state.zoneId, state.mode),
    usageInstructions: state.zoneId === 'neck' && state.mode === 'self' && state.padPockets && profile.instructionsWithPads
      ? profile.instructionsWithPads
      : state.zoneId === 'legs' && state.mode === 'self'
        ? (state.legsContact === 'rigid' ? profile.instructionsRigid : profile.instructionsTpu)
        : profile.instructions,
    purchases: state.zoneId === 'legs' && state.mode === 'self' && state.legsContact === 'rigid' && state.legsBearings
      ? ['2 roulements 6901 (12 × 24 × 6 mm)']
      : [],
    collectUnits: () => collectExportUnits('all'),
    validate: validateUnitsForToolGroup
  });
}
