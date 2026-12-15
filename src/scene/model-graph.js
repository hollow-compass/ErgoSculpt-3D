/**
 * Graphe modèle : reconstruit les 10 variantes zone × mode dans le groupe d'outils
 * et expose les recettes sans navigateur (tests de non-régression).
 */
import { Box3, CatmullRomCurve3, Mesh, Quaternion, Vector3 } from 'three';
import { createThreadedCapGeometry } from '../geometry/shells.js';
import { VARIANTS } from '../geometry/variants.js';
import { createSculptedTube } from '../geometry/tube.js';
import { createAlignmentDowelMesh } from '../geometry/dowels.js';
import { DOWEL_DIAMETER_MM, DOWEL_BORE_DEPTH_MM, DOWEL_CLEARANCE_MM } from '../geometry/dowel-specs.js';
import { t } from '../i18n/index.js';
import { fmtPlateDims } from '../i18n/units.js';
import { getEffectiveSplitKind } from '../state/selectors.js';
import { state } from '../state/store.js';
import { sceneState } from './context.js';
import { ensureModelGraph, updateDimensionsOverlay } from './viewport.js';

const hooks = {
  enforceAssemblyMode: () => {},
  updateRecommendedMaterialDisplay: () => {},
  syncAssemblyUI: () => {},
  scheduleExportRecapUpdate: () => {},
  collectExportUnits: () => [],
  getThreadSpecs: () => {},
};

/** Branche les fonctions de \`src/app.js\` appelées en fin de reconstruction. */
export function setModelHooks(next) {
  Object.assign(hooks, next);
}

export function createScrewedTpuCapMesh(anchor, studSpecs, capOptions = {}) {
  const capRadius = capOptions.outerRadius || Math.max(anchor.radius * 1.04, studSpecs.studMajor + studSpecs.clearance + 0.22);
  const capHeight = capOptions.capHeight || Math.max(studSpecs.studLength + 0.42, capRadius * 1.15);
  const geo = createThreadedCapGeometry({
    outerRadius: capRadius,
    capHeight,
    studMajor: studSpecs.studMajor,
    studLength: studSpecs.studLength,
    threadPitch: studSpecs.threadPitch,
    threadAmp: studSpecs.threadAmp,
    clearance: studSpecs.clearance,
    radialSegments: 52,
    outerProfileFn: capOptions.outerProfileFn || null,
    knurlGrip: capOptions.knurlGrip !== false
  });
  const mesh = new Mesh(geo, sceneState.tpuMaterial);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const axis = anchor.axis.clone().normalize();
  const quat = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis);
  mesh.quaternion.copy(quat);

  const explodeOffset = state.explodedView ? (studSpecs.studLength + 0.68) : 0;
  mesh.position.copy(anchor.point).addScaledVector(axis, explodeOffset);
  mesh.userData.role = 'pad';
  // Moitié porteuse (outils en coupe transversale) : en vue éclatée, l'embout doit
  // s'écarter AVEC cette moitié, sinon le décalage axial se contente de suivre la
  // moitié et l'embout reste visuellement collé au modèle.
  if (capOptions.attachedTo) mesh.userData.attachedTo = capOptions.attachedTo;
  mesh.userData.assembledPosition = anchor.point.clone();
  mesh.userData.assembledQuaternion = quat.clone();
  mesh.userData.flatLocalUp = new Vector3(0, 1, 0);
  return mesh;
}

export function clearToolGroup() {
  if (!sceneState.toolGroup) return;
  while (sceneState.toolGroup.children.length > 0) {
    const obj = sceneState.toolGroup.children[0];
    obj.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.geometry.dispose();
      }
    });
    sceneState.toolGroup.remove(obj);
  }
}

/**
 * Ajoute une pièce au groupe d'outils : ombres, rôle matière et groupe d'assemblage.
 * Accepte un `BufferGeometry` (enveloppé dans un `Mesh` avec le matériau fourni) ou un
 * `Mesh` déjà construit par `src/geometry/*`.
 */
const addPart = (geometryOrMesh, { role = 'body', partGroup = null, material = null } = {}) => {
  const mesh = geometryOrMesh.isMesh ? geometryOrMesh : new Mesh(geometryOrMesh, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.role = role;
  if (partGroup !== null) mesh.userData.partGroup = partGroup;
  sceneState.toolGroup.add(mesh);
  return mesh;
};

export function rebuild3DModel() {
  if (!sceneState.toolGroup) return;
  const viewportContainer = typeof document !== 'undefined' ? document.getElementById('viewport-container') : null;
  if (viewportContainer) viewportContainer.setAttribute('aria-busy', 'true');
  hooks.enforceAssemblyMode();
  clearToolGroup();

  const intensityNorm = (state.intensity - 15) / 80;
  const scaleFactor = state.scale / 100;
  const isScrewed = state.assemblyMode === 'screw';
  const splitKind = state.splitMode === 'split' ? getEffectiveSplitKind() : 'none';
  const isSplitLong = splitKind === 'longitudinal';
  const isSplitTrans = splitKind === 'transverse';
  const tipRadius = 1.16 - intensityNorm * 0.48;

  // Pure right-handed rotations (det = +1) placing each part's flat print face straight DOWN (-Y)
  const qIdentity = new Quaternion();
  const qFlatBack = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);  // -Z -> -Y
  const qFlatFront = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);  // +Z -> -Y
  const qUpsideDown = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI);     // +Y -> -Y
  const qUprightPosX = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2);  // -X -> -Y, +X -> +Y
  const qUprightNegX = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2); // +X -> -Y, -X -> +Y

  let printQuaternion = qIdentity.clone();
  let halfAPrintQuaternion = qFlatBack.clone();
  let halfBPrintQuaternion = qFlatFront.clone();
  let splitExplodeAxis = new Vector3(0, 0, 1);

  // Helper for all 6 planar XY hand tools: builds 1 flat-backed piece OR 2 symmetric 360° halves
  // aligned by cylindrical dowels (one socket pair at each end + one in the middle).
  const addPlanarPart = (pts, opts, dowelOpts = null) => {
    if (!isSplitLong) {
      const mesh = createSculptedTube(pts, opts);
      mesh.userData.partGroup = 'main';
      sceneState.toolGroup.add(mesh);
      return mesh;
    }
    const halfOpts = { ...opts, flatZMin: null };
    // Alignment sockets: drilled in the joint face of BOTH halves (coaxial along Z),
    // so a loose Ø6 mm dowel locks the two halves together. A cylinder has no
    // orientation: the parts can no longer be assembled the wrong way round.
    const sockets = [];
    if (dowelOpts) {
      const curve = new CatmullRomCurve3(pts, false, 'centripetal', 0.5);
      const positions = dowelOpts.tPositions || [0.22, 0.5, 0.78];
      const mmUnit = 18 * scaleFactor;
      const socketRadius = (DOWEL_DIAMETER_MM * 0.5 + DOWEL_CLEARANCE_MM) / mmUnit;
      const socketDepth = DOWEL_BORE_DEPTH_MM / mmUnit;
      for (const t of positions) {
        const p = curve.getPointAt(t);
        sockets.push({ x: p.x, y: p.y, radius: socketRadius, depth: socketDepth, t });
      }
    }
    const topMesh = createSculptedTube(pts, { ...halfOpts, splitHalf: 'top', sockets });
    const botMesh = createSculptedTube(pts, { ...halfOpts, splitHalf: 'bottom', sockets });
    sceneState.toolGroup.add(topMesh);
    sceneState.toolGroup.add(botMesh);
    if (dowelOpts) {
      for (const s of sockets) {
        const dowel = createAlignmentDowelMesh(s.radius, s.depth, scaleFactor, DOWEL_CLEARANCE_MM);
        // Assembly pose: dowel axis along the split axis (Z), centred on the joint plane.
        dowel.quaternion.copy(qFlatFront);
        dowel.position.set(s.x, s.y, 0);
        sceneState.toolGroup.add(dowel);
      }
    }
    return topMesh;
  };

  const pose = {
    printQuaternion: qIdentity.clone(),
    halfAPrintQuaternion: qFlatBack.clone(),
    halfBPrintQuaternion: qFlatFront.clone(),
    splitExplodeAxis: new Vector3(0, 0, 1)
  };
  const variant = VARIANTS[`${state.zoneId}/${state.mode}`];
  if (!variant) return;
  variant({
    pose,
    materials: { rigid: sceneState.filamentMaterial, tpu: sceneState.tpuMaterial },
    addPart,
    addMesh: (mesh) => sceneState.toolGroup.add(mesh),
    addPlanarPart,
    createScrewedTpuCapMesh,
    getThreadSpecs: hooks.getThreadSpecs,
    quaternions: { qIdentity, qFlatBack, qFlatFront, qUpsideDown, qUprightPosX, qUprightNegX },
    intensityNorm,
    scaleFactor,
    tipRadius,
    isScrewed,
    splitKind,
    isSplitLong,
    isSplitTrans,
    legsContact: state.legsContact,
    legsBearings: state.legsBearings,
    lumbarContact: state.lumbarContact,
    explodedView: state.explodedView,
    padPockets: state.padPockets,
    scalePercent: state.scale,
    threadClearance: state.threadClearance
  });
  printQuaternion = pose.printQuaternion;
  halfAPrintQuaternion = pose.halfAPrintQuaternion;
  halfBPrintQuaternion = pose.halfBPrintQuaternion;
  splitExplodeAxis = pose.splitExplodeAxis;

  // Enregistre les poses d'usage exactes (avant tout décalage éclaté) pour l'export déterministe
  sceneState.toolGroup.userData.splitKind = splitKind;
  sceneState.toolGroup.userData.printQuaternion = printQuaternion.clone();
  sceneState.toolGroup.userData.halfAPrintQuaternion = halfAPrintQuaternion.clone();
  sceneState.toolGroup.userData.halfBPrintQuaternion = halfBPrintQuaternion.clone();
  sceneState.toolGroup.userData.mainUnitLabel = pose.mainUnitLabel || null;
  sceneState.toolGroup.userData.mainUnitSuffix = pose.mainUnitSuffix || null;
  sceneState.toolGroup.children.forEach((child) => {
    if (!child.isMesh) return;
    child.userData.usagePosition = child.position.clone();
    child.userData.usageQuaternion = child.quaternion.clone();
  });

  // Mode Vue Usage + Éclaté en mode 2 moitiés : écarte Moitié A et Moitié B pour révéler la clavette / goupille
  if (state.explodedView && splitKind !== 'none') {
    const sepDist = 1.25;
    sceneState.toolGroup.children.forEach((child) => {
      if (!child.isMesh) return;
      if (child.userData.partGroup === 'halfA') {
        child.position.addScaledVector(splitExplodeAxis, sepDist);
      } else if (child.userData.partGroup === 'halfB') {
        child.position.addScaledVector(splitExplodeAxis, -sepDist);
      } else if (child.userData.attachedTo === 'halfA') {
        // Embout TPU vissé sur la moitié A : il s'écarte avec elle (puis son propre
        // décalage axial, déjà appliqué à la construction, le détache de la vis). Le
        // double de la distance est nécessaire pour que l'embout (qui recouvre la
        // vis) sorte complètement de la pièce au lieu de rester « collé » dessus.
        child.position.addScaledVector(splitExplodeAxis, sepDist * 2);
      } else if (child.userData.attachedTo === 'halfB') {
        child.position.addScaledVector(splitExplodeAxis, -sepDist * 2);
      }
    });
  }

  // Kit jambes : chaque pièce porte son propre vecteur d'éclatement (tambour,
  // axe, capuchon, poignées, manchon). Les autres variantes n'en définissent pas.
  if (state.explodedView) {
    sceneState.toolGroup.children.forEach((child) => {
      if (!child.isMesh) return;
      const offset = child.userData.explodeOffset;
      if (offset) child.position.add(offset);
    });
  }

  sceneState.toolGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);

  const savedRotation = sceneState.toolGroup.rotation.clone();
  sceneState.toolGroup.rotation.set(0, 0, 0);
  sceneState.toolGroup.updateMatrixWorld(true);
  const box = new Box3().setFromObject(sceneState.toolGroup);
  if (!box.isEmpty()) {
    const yOffset = -4.18 - box.min.y;
    sceneState.toolGroup.position.y += yOffset;
    sceneState.toolGroup.updateMatrixWorld(true);
    box.translate(new Vector3(0, yOffset, 0));

    sceneState.dimensionBoundsLocal = new Box3();
    for (let i = 0; i < 8; i++) {
      const corner = new Vector3(
        (i & 1) ? box.max.x : box.min.x,
        (i & 2) ? box.max.y : box.min.y,
        (i & 4) ? box.max.z : box.min.z
      );
      sceneState.dimensionBoundsLocal.expandByPoint(sceneState.toolGroup.worldToLocal(corner));
    }

    const size = new Vector3();
    box.getSize(size);
    const mmX = Math.round(size.x * 18);
    const mmY = Math.round(size.y * 18);
    const mmZ = Math.round(size.z * 18);
    if (!sceneState.headlessBuild) {
      document.getElementById('dim-badge').textContent = t('L × P × H : {dims}', { dims: fmtPlateDims({ width: mmX, depth: mmZ, height: mmY }) });
    }
  }
  sceneState.toolGroup.rotation.copy(savedRotation);
  sceneState.toolGroup.updateMatrixWorld(true);

  if (!sceneState.headlessBuild) {
    updateDimensionsOverlay();
    hooks.updateRecommendedMaterialDisplay();
    hooks.syncAssemblyUI();
    hooks.scheduleExportRecapUpdate();
  }
  if (viewportContainer) viewportContainer.removeAttribute('aria-busy');
}

/**
 * Construit la variante `zoneId` × `mode` demandée sans navigateur ni WebGL et
 * renvoie ses maillages, pour les tests de non-régression des 12 combinaisons.
 * La scène n'est pas modifiée durablement : l'état et le groupe d'outils sont
 * rétablis avant de rendre la main.
 */
export function buildVariantScene(overrides = {}) {
  const previous = { ...state };
  const previousAssemblyMemory = sceneState.assemblyModeBeforeScrewOnly;
  const createdGroup = !sceneState.toolGroup;
  Object.assign(state, overrides);
  // Même chemin que l'application quand WebGL n'est pas disponible : la scène
  // logique et les matériaux sont créés sans renderer.
  if (createdGroup) ensureModelGraph();
  // Chaque combinaison repart d'une mémoire d'assemblage vide : le verrou nuque
  // ne doit pas restaurer le mode d'une variante précédente.
  sceneState.assemblyModeBeforeScrewOnly = null;
  sceneState.headlessBuild = true;
  try {
    rebuild3DModel();
    const meshes = [];
    sceneState.toolGroup.traverse((object) => {
      if (object.isMesh && object.geometry) meshes.push(object);
    });
    return meshes;
  } finally {
    sceneState.headlessBuild = false;
    // En test, le groupe est jeté en bloc : les maillages rendus restent lisibles
    // (pas de `dispose()` sur des géométries encore en cours d'inspection).
    if (createdGroup) sceneState.toolGroup = undefined;
    else clearToolGroup();
    sceneState.assemblyModeBeforeScrewOnly = previousAssemblyMemory;
    Object.assign(state, previous);
  }
}

/**
 * Recette : unités exportables de la variante demandée, sans navigateur.
 * Emprunte exactement le chemin de l'export réel (`collectExportUnits`).
 */
export function buildExportUnits(overrides = {}) {
  const previous = { ...state };
  const previousAssemblyMemory = sceneState.assemblyModeBeforeScrewOnly;
  const createdGroup = !sceneState.toolGroup;
  Object.assign(state, overrides);
  if (createdGroup) ensureModelGraph();
  sceneState.assemblyModeBeforeScrewOnly = null;
  sceneState.headlessBuild = true;
  try {
    rebuild3DModel();
    return hooks.collectExportUnits('all', 18);
  } finally {
    sceneState.headlessBuild = false;
    if (createdGroup) sceneState.toolGroup = undefined;
    else clearToolGroup();
    sceneState.assemblyModeBeforeScrewOnly = previousAssemblyMemory;
    Object.assign(state, previous);
  }
}
