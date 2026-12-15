/**
 * Variantes legs / self et legs / partner.
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`.
 */
import { Vector3 } from 'three';
import {
  addLegDrum,
  addLegPistolFrame,
  addLegAxlePin,
  addLegAxleCap
} from './leg-parts.js';

/** Variante legs / self — rouleau à poignée pistolet, tambour libre. */
export function legsSelf(ctx) {
  const { pose, quaternions: q, getThreadSpecs, scaleFactor, intensityNorm, legsContact, legsBearings } = ctx;
  const contact = legsContact === 'rigid' ? 'rigid' : 'tpu';
  // Roulements 6901 (12 × 24 × 6) : chambrage Ø 23,9 × 6,2 mm, réservé au rigide.
  const bearingPocket = legsBearings && contact === 'rigid'
    ? { radius: 0.664, depth: 0.3444 }
    : null;
  const outerR = 1.34 - 0.12 * intensityNorm;
  // Le cadre est déjà dans son orientation d'impression : U horizontal à plat,
  // poignée verticale. Aucune rotation de pose n'est nécessaire.
  pose.printQuaternion = q.qIdentity.clone();
  pose.mainUnitLabel = 'Cadre pistolet';
  pose.mainUnitSuffix = 'Cadre';
  addLegPistolFrame(ctx);
  addLegDrum(ctx, { x: 3.2, axis: 'z', outerR, contact, bearingPocket });
  const stud = getThreadSpecs(0.28, scaleFactor);
  addLegAxlePin(ctx, stud);
  addLegAxleCap(ctx, stud);
}

/** Variante legs / partner. */
export function legsPartner(ctx) {
  const {
    pose,
    materials,
    addPart,
    addMesh,
    addPlanarPart,
    createScrewedTpuCapMesh,
    getThreadSpecs,
    quaternions: q,
    intensityNorm,
    scaleFactor,
    tipRadius,
    isScrewed,
    splitKind,
    isSplitLong,
    isSplitTrans,
    explodedView: explodedViewOption,
    padPockets: padPocketsOption,
    scalePercent: scaleOption,
    threadClearance: threadClearanceOption
  } = ctx;

  // Outil à manche avec tête double arrondie, dessiné comme un unique contour coplanaire fermé.
  pose.printQuaternion = q.qFlatBack.clone();
  const tipR = tipRadius * 0.82;
  const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
  const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;
  const headTool = addPlanarPart([
    new Vector3(-3.35, -1.12, 0),
    new Vector3(-3.08, 0.02, 0),
    new Vector3(-2.20, 1.02, 0),
    new Vector3(-1.08, 1.54, 0),
    new Vector3(0, 1.70, 0),
    new Vector3(1.08, 1.54, 0),
    new Vector3(2.20, 1.02, 0),
    new Vector3(3.08, 0.02, 0),
    new Vector3(3.35, -1.12, 0)
  ], {
    radiusFn: (t) => {
      const endHead = Math.max(Math.exp(-Math.pow(t / 0.105, 2)), Math.exp(-Math.pow((1 - t) / 0.105, 2)));
      const palmGrip = Math.exp(-Math.pow((t - 0.5) / 0.15, 2));
      return (isScrewed ? 0.54 : 0.58) + endHead * (tipR * 0.42) + palmGrip * 0.14;
    },
    widthLeftFn: (t) => 0.52 + 0.10 * Math.sin(t * Math.PI) + 0.10 * Math.exp(-Math.pow(t / 0.14, 2)),
    widthRightFn: (t) => 0.60 + 0.10 * Math.sin(t * Math.PI) - 0.06 * Math.exp(-Math.pow((1 - t) / 0.14, 2)),
    topHeightFn: (t) => 0.58 + 0.08 * Math.sin(t * Math.PI)
      + 0.06 * Math.exp(-Math.pow(t / 0.14, 2))
      - 0.03 * Math.exp(-Math.pow((1 - t) / 0.14, 2)),
    collars: [
      { t: 0.10, width: 0.04, height: 0.07 },
      { t: 0.90, width: 0.04, height: 0.07 }
    ],
    dorsalRib: 0.12,
    dorsalRibRange: [0.17, 0.83],
    flatZMin: flatZ,
    chamfer: 0.14,
    tubularSegments: 104,
    radialSegments: 52,
    startStud: stud,
    endStud: stud
  }, { tPositions: [0.22, 0.5, 0.78] });

  if (isScrewed) {
    addMesh(createScrewedTpuCapMesh(headTool.userData.anchors.start, stud, {
      outerRadius: tipR * 1.05,
      capHeight: Math.max(stud.studLength + 0.46, tipR * 1.12)
    }));
    addMesh(createScrewedTpuCapMesh(headTool.userData.anchors.end, stud, {
      outerRadius: tipR * 1.05,
      capHeight: Math.max(stud.studLength + 0.46, tipR * 1.12)
    }));
  }
}
