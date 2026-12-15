/**
 * Variantes shoulders / self et shoulders / partner.
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`.
 */
import { Vector3 } from 'three';
import {
  buildDomeHalfGeometry,
  appendDomeHalfSocketRings,
  appendDomeRimRings,
  appendDomeCrownRings,
  appendDomeConeRings,
  appendDomeCollarRings,
  appendDomeTipRings
} from '../profiles.js';
import { createSculptedRevolutionGeometry } from '../shells.js';
import { createAlignmentDowelMesh } from '../dowels.js';
import {
  KEY_AZIMUTH_HALF_A,
  TRANSVERSE_KEY_FLAT_FRAC
} from '../dowel-specs.js';

/** Variante shoulders / self. */
export function shouldersSelf(ctx) {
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

  // 3. CANNE DE LEVIER SCAPULAIRE J-HOOK (forme géométrique) — 2 moitiés 360° + 3 goupilles Ø 6 mm
  pose.printQuaternion = q.qFlatBack.clone();
  const tipR = tipRadius * 0.90;
  const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
  const flatZ = isScrewed ? -Math.min(0.42, stud.studCore - 0.01) : -0.48;

  // --- Tracé géométrique : manche droit + demi-tour d'arc + pointe conique ---
  const CANE_R = 0.80;                 // rayon du tube (Ø 28,8 mm)
  const ARC_R = 3.00;                  // rayon de courbure du crochet (ouverture interne ~79 mm)
  const handleBottom = new Vector3(-1.95, -3.60, 0);
  const handleTop = new Vector3(-1.95, 1.00, 0);
  const arcCenter = new Vector3(handleTop.x + ARC_R, handleTop.y, 0);
  const canePts = [
    handleBottom,
    new Vector3(-1.95, -1.30, 0),
    handleTop
  ];
  for (let i = 1; i <= 18; i++) {                    // demi-tour d'arc (180°)
    const a = Math.PI - (i / 18) * Math.PI;
    canePts.push(new Vector3(
      arcCenter.x + Math.cos(a) * ARC_R,
      arcCenter.y + Math.sin(a) * ARC_R,
      0
    ));
  }
  canePts.push(new Vector3(arcCenter.x + ARC_R, arcCenter.y - 0.88, 0));  // pointe

  // --- Section : cylindre constant + galet sphérique de préhension + cône de pointe ---
  const baseWidth = (t) => {
    const grip = Math.exp(-Math.pow((t - 0.44) / 0.115, 2)) * 0.15;   // galet sphérique
    const cone = t > 0.90 ? ((t - 0.90) / 0.10) * 0.20 : 0;           // cône de pointe
    return CANE_R + grip - cone;
  };

  const cane = addPlanarPart(
    canePts,
    {
      radiusFn: baseWidth,
      topHeightFn: (t) => Math.min(0.86, baseWidth(t) * 0.94),
      collars: [
        { t: 0.44, width: 0.030, height: 0.05 }
      ],
      dorsalRib: 0.10,
      dorsalRibRange: [0.10, 0.86],
      flatZMin: flatZ,
      chamfer: 0.15,
      tubularSegments: 112,
      radialSegments: 52,
      endStud: stud
    },
    // 4 goupilles Ø 6 mm : la base du manche (là où la pièce est la plus longue),
    // le haut du manche, le crochet et la jonction manche/crochet.
    { tPositions: [0.10, 0.30, 0.50, 0.78] }
  );

  // Repose-doigts : barre droite (section plate) perpendiculaire au manche
  addPlanarPart(
    [
      new Vector3(-2.42, -1.12, 0),
      new Vector3(-1.45, -1.30, 0),
      new Vector3(-0.58, -1.06, 0)
    ],
    {
      radiusFn: (t) => 0.62 - 0.08 * t,
      topHeightFn: (t) => 0.54 - 0.06 * t,
      flatZMin: flatZ,
      chamfer: 0.14,
      tubularSegments: 36,
      radialSegments: 48
    },
    null
  );

  if (isScrewed) {
    const cap = createScrewedTpuCapMesh(cane.userData.anchors.end, stud, {
      outerRadius: tipR * 1.06,
      capHeight: Math.max(stud.studLength + 0.48, tipR * 1.16)
    });
    addMesh(cap);
  }

}

/** Variante shoulders / partner. */
export function shouldersPartner(ctx) {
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

  // 4. DÔME « THUMB-SAVER » TRIPODE — 1 pièce inversée OU 2 moitiés (dôme palmaire 100 % sphérique + cône + goupille)
  pose.printQuaternion = q.qUpsideDown.clone();
  const tipR = tipRadius * 0.88;
  const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
  const collarR = Math.max(tipR * 1.08, 1.25);
  const ySeat = -1.42 - intensityNorm * 0.25;
  const tipStartY = -1.85 - intensityNorm * 0.42;
  // Les moitiés collées gardent l'écart d'assise fixe ; la pièce d'un seul tenant
  // l'élargit avec le raccord de collerette.
  const shoulderGapTapered = (rMinor) => Math.min(0.18, Math.max(0.06, (tipR - rMinor) * 0.55)) * 0.25;

  if (isSplitTrans) {
    pose.halfAPrintQuaternion = q.qIdentity.clone();
    pose.halfBPrintQuaternion = q.qUpsideDown.clone();
    pose.splitExplodeAxis = new Vector3(0, 1, 0);

    const yCut = 1.12;
    const domeH = 1.18;
    const socketR = 0.44;
    // Logement de 8 mm (échelle 100 %) : la goupille fait 16 mm, le double exact.
    const socketDepth = 8 / (18 * scaleFactor);
    // Clé anti-rotation : le dôme tri-lobe est le seul des 3 outils transversaux
    // où un vrillage se voit (le tri-lobe n'est pas de révolution).
    const keyCfg = { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth: KEY_AZIMUTH_HALF_A };

    // Moitié A : calotte palmaire sphérique (y = 1,12 → 2,30) + logement conique dessous
    const geoA = buildDomeHalfGeometry({ yCut, domeH, socketR, socketDepth, keyAzimuth: KEY_AZIMUTH_HALF_A });
    addPart(geoA, { partGroup: 'halfA', material: materials.rigid });

    // Moitié B : logement conique au plan yCut + couronne tri-lobe + cône + vis mâle
    const ringsB = [];
    const startSocketB = appendDomeHalfSocketRings(ringsB, { yCut, socketR, socketDepth, keyAzimuth: KEY_AZIMUTH_HALF_A });
    appendDomeRimRings(ringsB, { yCut });
    appendDomeConeRings(ringsB, { yStart: yCut - 0.30, drop: 1.34, collarR });
    appendDomeCollarRings(ringsB, { collarR });
    const endY = appendDomeTipRings(ringsB, {
      screwed: isScrewed,
      stud,
      collarR,
      tipR,
      tipStartY,
      ySeat
    });

    if (isScrewed) {
      const tipCap = createScrewedTpuCapMesh(
        { point: new Vector3(0, ySeat, 0), axis: new Vector3(0, -1, 0), radius: tipR },
        stud,
        { outerRadius: tipR * 1.06, capHeight: Math.max(stud.studLength + 0.50, tipR * 1.18), attachedTo: 'halfB' }
      );
      addMesh(tipCap);
    }

    const geoB = createSculptedRevolutionGeometry(startSocketB, ringsB, endY, 64);
    addPart(geoB, { partGroup: 'halfB', material: materials.rigid });

    // Goupille centrale chanfreinée cannelée, à clé anti-rotation en D
    const dowel = createAlignmentDowelMesh(socketR, socketDepth, scaleFactor, 0.22, keyCfg);
    dowel.position.set(0, yCut, 0);
    addMesh(dowel);
  } else {
    const yTop = 2.52;
    const rings = [];
    appendDomeCrownRings(rings, { yTop });
    appendDomeConeRings(rings, { yStart: 0.95, drop: 1.36, collarR });
    appendDomeCollarRings(rings, { collarR });
    const endY = appendDomeTipRings(rings, {
      screwed: isScrewed,
      stud,
      collarR,
      tipR,
      tipStartY,
      ySeat,
      shoulderGap: shoulderGapTapered
    });

    const domeGeo = createSculptedRevolutionGeometry(yTop, rings, endY, 64);
    addPart(domeGeo, { partGroup: 'main', material: materials.rigid });

    if (isScrewed) {
      const tipCap = createScrewedTpuCapMesh(
        { point: new Vector3(0, ySeat, 0), axis: new Vector3(0, -1, 0), radius: tipR },
        stud,
        { outerRadius: tipR * 1.06, capHeight: Math.max(stud.studLength + 0.50, tipR * 1.18) }
      );
      addMesh(tipCap);
    }
  }

}
