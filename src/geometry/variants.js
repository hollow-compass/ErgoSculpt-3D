/**
 * Les 10 variantes de `rebuild3DModel()` (5 zones × 2 modes), sorties de `src/app.js`.
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`. Tout ce qui vient de
 * l'application (matériaux, outils d'ajout au groupe, cotes calculées) arrive par `ctx`,
 * et les poses d'usage sont écrites dans `ctx.pose`.
 *
 * Les corps sont déplacés **tels quels** : l'ordre d'ajout des maillages et les cotes sont
 * observés par les empreintes de `tests/variant-smoke.test.js`.
 */
import { CatmullRomCurve3, Quaternion, Vector3 } from 'three';
import { createSculptedTube } from './tube.js';
import { buildClosedTorusMeshGeometry } from './mesh-builders.js';
import { threadEnvelope, threadWave } from './threads.js';
import {
  buildPeanutHalfGeometry,
  buildFootHalfGeometry,
  buildDomeHalfGeometry,
  appendDomeHalfSocketRings,
  appendDomeRimRings,
  appendDomeCrownRings,
  appendDomeConeRings,
  appendDomeCollarRings,
  appendDomeTipRings
} from './profiles.js';
import {
  createSculptedRevolutionGeometry,
  createSculptedBasePlate,
  createThreadedCapGeometry,
  createRigidThreadedBossGeometry,
  createThreadedSleeveGeometry
} from './shells.js';
import { createAlignmentDowelMesh } from './dowels.js';
import { createFootRigidCoreGeometry, createPeanutRigidCoreGeometry } from './cores.js';
import {
  KEY_AZIMUTH_HALF_A,
  KEY_AZIMUTH_HALF_B,
  TRANSVERSE_KEY_FLAT_FRAC
} from './dowel-specs.js';

/** Variante neck / self. */
export function neckSelf(ctx) {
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

  // 1. BERCEAU SOUS-OCCIPITAL AUTONOME — Déjà optimal en 1 pièce grâce à sa large semelle 100 % plate au sol
  pose.printQuaternion = q.qIdentity.clone();
  const baseYMin = -2.85;
  // 1 unité = 18 mm au gabarit 100 % : les logements restent à Ø 12,6 mm réels.
  const mmPerUnit = 18 * (scaleOption / 100);
  const padPockets = padPocketsOption
    ? {
      radius: 6.3 / mmPerUnit,
      depth: 1.8 / mmPerUnit,
      chamfer: 0.4 / mmPerUnit,
      offsetX: 2.75,
      offsetZ: 0.55
    }
    : null;

  const baseGeo = createSculptedBasePlate({
    yMin: baseYMin,
    height: 0.98,
    halfW: 4.35,
    halfD: 1.88,
    sweepZ: 0.36,
    waistPinch: 0.22,
    bottomChamfer: 0.16,
    topBevel: 0.22,
    centerDip: 0.58,
    radialSegments: 72,
    padPockets
  });
  const baseMesh = addPart(baseGeo, { partGroup: 'main', material: materials.rigid });

  const bridgePts = [
    new Vector3(-1.82, -1.96, 0),
    new Vector3(-0.92, -1.72, 0),
    new Vector3(0, -1.90, 0),
    new Vector3(0.92, -1.72, 0),
    new Vector3(1.82, -1.96, 0)
  ];
  const bridge = createSculptedTube(bridgePts, {
    radiusFn: (t) => 0.48 - 0.08 * Math.sin(t * Math.PI),
    tubularSegments: 48,
    radialSegments: 40,
    flatBaseY: baseYMin,
    flatStartCap: true
  });
  {
    const bPos = bridge.geometry.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      if (bPos.getY(i) < -2.02) bPos.setY(i, baseYMin);
    }
    bPos.needsUpdate = true;
    bridge.geometry.computeVertexNormals();
  }
  bridge.userData.partGroup = 'main';
  addMesh(bridge);

  [-1.82, 1.82].forEach((xSign) => {
    // Empreintes actives : le pied des piliers est remonté à 0,35 unité au-dessus
    // de la semelle (soit ~4,5 mm), pour ne pas traverser les logements de patins.
    const pillarBaseY = padPocketsOption ? baseYMin + 0.35 : baseYMin;
    if (isScrewed) {
      const stud = getThreadSpecs(tipRadius, scaleFactor);
      const pillar = createSculptedTube(
        [
          new Vector3(xSign, baseYMin, 0.04),
          new Vector3(xSign * 0.96, -1.35, -0.05),
          new Vector3(xSign * 0.88, 1.18 + intensityNorm * 0.32, -0.22)
        ],
        {
          radiusFn: (t) => {
            const baseFlare = Math.exp(-Math.pow((t - 0.14) / 0.20, 2)) * 0.24;
            return (1.14 * (1 - t) + tipRadius * t) + baseFlare;
          },
          collars: [
            { t: 0.32, width: 0.055, height: 0.09 },
            { t: 0.96, width: 0.05, height: 0.16 },
            { t: 0.88, width: 0.045, height: 0.07 }
          ],
          tubularSegments: 56,
          radialSegments: 52,
          flatBaseY: pillarBaseY,
          flatStartCap: true,
          endStud: stud
        }
      );
      pillar.userData.partGroup = 'main';
      addMesh(pillar);

      const cap = createScrewedTpuCapMesh(pillar.userData.anchors.end, stud, {
        outerRadius: tipRadius * 1.05,
        capHeight: Math.max(stud.studLength + 0.52, tipRadius * 1.14)
      });
      addMesh(cap);
    } else {
      const pillar = createSculptedTube(
        [
          new Vector3(xSign, baseYMin, 0.04),
          new Vector3(xSign * 0.96, -1.25, -0.05),
          new Vector3(xSign * 0.88, 1.08 + intensityNorm * 0.45, -0.24)
        ],
        {
          radiusFn: (t) => {
            const baseFlare = Math.exp(-Math.pow((t - 0.14) / 0.20, 2)) * 0.24;
            return (1.14 * (1 - t) + tipRadius * t) + baseFlare;
          },
          collars: [
            { t: 0.30, width: 0.055, height: 0.09 },
            { t: 0.74, width: 0.045, height: 0.07 }
          ],
          tubularSegments: 60,
          radialSegments: 52,
          flatBaseY: pillarBaseY,
          flatStartCap: true
        }
      );
      pillar.userData.partGroup = 'main';
      addMesh(pillar);
    }
  });

}

/** Variante neck / partner. */
export function neckPartner(ctx) {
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

  // 2. FOURCHE OCCIPITALE ERGONOMIQUE — 1 pièce dos plat OU 2 moitiés 360° arrondies + clavettes 45°
  pose.printQuaternion = q.qFlatBack.clone();
  const tipR = tipRadius * 0.94;
  const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
  const flatZ = isScrewed ? -Math.min(0.42, stud.studCore - 0.01) : -0.48;

  const handlePts = [
    new Vector3(0, -5.05, 0),
    new Vector3(0, -1.75, 0),
    new Vector3(0, 0.12, 0)
  ];
  addPlanarPart(
    handlePts,
    {
      radiusFn: (t) => {
        const pommel = Math.exp(-Math.pow(t / 0.16, 2)) * 0.20;
        const fingerWaves = (t > 0.16 && t < 0.78)
          ? -Math.sin(((t - 0.16) / 0.62) * Math.PI * 3) * 0.095
          : 0;
        const guard = Math.exp(-Math.pow((t - 0.88) / 0.09, 2)) * 0.22;
        return 0.78 + 0.18 * Math.sin(t * Math.PI) + pommel + fingerWaves + guard;
      },
      topHeightFn: (t) => 0.66 + 0.14 * Math.sin(t * Math.PI),
      collars: [
        { t: 0.12, width: 0.04, height: 0.07 },
        { t: 0.88, width: 0.05, height: 0.09 }
      ],
      dorsalRib: 0.13,
      dorsalRibRange: [0.10, 0.94],
      flatZMin: flatZ,
      chamfer: 0.15,
      tubularSegments: 68,
      radialSegments: 52
    },
    // Les 3 logements du manche doivent rester HORS des embouts de fourche (dont la
    // base, large de 0,86, démarre à y = -0,04) : le 3e est donc remonté à t = 0,64.
    { tPositions: [0.22, 0.48, 0.64] }
  );

  [-1, 1].forEach((dir) => {
    const prongPts = isScrewed
      ? [
          new Vector3(0, -0.04, 0),
          new Vector3(dir * 1.15, 0.96, 0),
          new Vector3(dir * 1.58, 1.96 + intensityNorm * 0.24, 0)
        ]
      : [
          new Vector3(0, -0.04, 0),
          new Vector3(dir * 1.25, 1.08, 0),
          new Vector3(dir * 1.72, 2.38 + intensityNorm * 0.34, 0)
        ];

    const prong = addPlanarPart(
      prongPts,
      {
        radiusFn: (t) => 0.86 * (1 - t) + tipR * t,
        topHeightFn: (t) => 0.68 * (1 - t) + Math.min(0.76, tipR * 0.92) * t,
        collars: [
          { t: 0.18, width: 0.06, height: 0.08 },
          { t: 0.74, width: 0.035, height: 0.20 },
          { t: 0.88, width: 0.045, height: 0.07 }
        ],
        dorsalRib: 0.11,
        dorsalRibRange: [0.06, 0.84],
        flatZMin: flatZ,
        chamfer: 0.14,
        tubularSegments: 56,
        radialSegments: 52,
        endStud: stud
      },
      // Le 1er logement de fourche doit rester hors du capuchon du manche (rayon 0,82
      // centré sur y = 0,12) : il est donc remonté à t = 0,36.
      dir === 1 ? { tPositions: [0.36, 0.58, 0.78] } : null
    );

    if (isScrewed) {
      const cap = createScrewedTpuCapMesh(prong.userData.anchors.end, stud, {
        outerRadius: tipR * 1.06,
        capHeight: Math.max(stud.studLength + 0.48, tipR * 1.16)
      });
      addMesh(cap);
    }
  });

}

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

/** Variante lumbar / self. */
export function lumbarSelf(ctx) {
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

  // 5. DOUBLE ROULEAU « PEANUT » DÉCHARGÉ — Cylindrique roulant (1 pièce debout OU 2 moitiés sphériques + goupille)
  pose.printQuaternion = q.qUprightPosX.clone();
  const spinalChannel = 0.78;
  const peakRadius = 1.80 + intensityNorm * 0.44;
  const halfLen = 4.25;

  if (isScrewed) {
    const mmUnit = 18 * scaleFactor;
    const threadPitch = 2.6 / mmUnit;
    const clearance = (threadClearanceOption || 0.25) / mmUnit;
    const studMajor = 0.64;
    const threadAmp = Math.min(0.42 / mmUnit, studMajor * 0.14);
    const rMinor = Math.max(0.14, studMajor - 2 * threadAmp);
    const collarR = Math.max(studMajor + 0.20, 0.84);
    const collarTaper = Math.max(0.22, (collarR - rMinor) * 1.15);
    const spinalHalf = 0.56;
    const seatOffset = spinalHalf + collarTaper;
    const shaftHalf = 3.62;
    const studLen = shaftHalf - seatOffset;

    const coreGeo = createPeanutRigidCoreGeometry({
      halfLen: shaftHalf,
      spinalHalf,
      studMajor,
      threadPitch,
      threadAmp,
      radialSegments: 52
    });
    coreGeo.rotateZ(-Math.PI / 2); // +Y -> +X
    const coreMesh = addPart(coreGeo, { partGroup: 'main', material: materials.rigid });
    coreMesh.position.y = -1.6;

    const lobeLength = studLen + 0.82;
    const lobeOuterFn = (u, maxR, totalH) => {
      const flatEndR = Math.min(1.06, maxR * 0.56);
      const endCh = 0.42;
      if (u < 0.12) {
        const f = u / 0.12;
        return { r: Math.max(0.05, flatEndR * f), y: totalH };
      }
      if (u < 0.26) {
        const f = (u - 0.12) / 0.14;
        return { r: flatEndR + endCh * f, y: totalH - endCh * f };
      }
      const t = (u - 0.26) / 0.74;
      const y = (totalH - endCh) * (1 - t) + 0.04 * t;
      const rStart = flatEndR + endCh;
      // Base large et trapue : le galbe estupported par l'embout TPU, une base
      // trop fine le faisait fléchir (et trop coller) sous le poids du rouleau.
      const rEnd = Math.max(1.20, studMajor + clearance + 0.50);
      const swell = Math.sin(t * Math.PI) * Math.max(0, maxR - (rStart + rEnd) * 0.5);
      return { r: rStart * (1 - t) + rEnd * t + swell, y };
    };

    [-1, 1].forEach((dir) => {
      const anchor = {
        point: new Vector3(dir * seatOffset, -1.6, 0),
        axis: new Vector3(dir, 0, 0),
        radius: peakRadius
      };
      const lobeMesh = createScrewedTpuCapMesh(anchor, {
        studMajor,
        studLength: studLen,
        threadPitch,
        threadAmp,
        clearance
      }, {
        outerRadius: peakRadius,
        capHeight: lobeLength,
        outerProfileFn: lobeOuterFn,
        knurlGrip: false
      });
      addMesh(lobeMesh);
    });
  } else if (isSplitTrans) {
    // 2 moitiés identiques coupées en x = 0 : extrémités 100 % hémisphériques arrondies + goupille centrale 45° !
    pose.halfAPrintQuaternion = q.qUprightPosX.clone(); // +X half: x = 0 face down
    pose.halfBPrintQuaternion = q.qUprightNegX.clone(); // -X half: x = 0 face down
    pose.splitExplodeAxis = new Vector3(1, 0, 0);

    const cutR = 0.88;
    const socketR = 0.36;
    // Logement de 10 mm (échelle 100 %) : la goupille fait 20 mm, le double exact.
    const socketDepth = 10 / (18 * scaleFactor);
    const lobePeakY = 2.45;
    const tipEndY = halfLen + 0.10;

    const halfGeoArgs = { cutR, socketR, socketDepth, lobePeakY, peakRadius, tipEndY };
    const geoRight = buildPeanutHalfGeometry({ keyAzimuth: KEY_AZIMUTH_HALF_A, ...halfGeoArgs });
    geoRight.rotateZ(-Math.PI / 2); // +Y -> +X
    const meshA = addPart(geoRight, { partGroup: 'halfA', material: materials.rigid });
    meshA.position.y = -1.6;

    const geoLeft = buildPeanutHalfGeometry({ keyAzimuth: KEY_AZIMUTH_HALF_B, ...halfGeoArgs });
    geoLeft.rotateZ(Math.PI / 2); // +Y -> -X
    const meshB = addPart(geoLeft, { partGroup: 'halfB', material: materials.rigid });
    meshB.position.y = -1.6;

    // Les 2 moitiés sont pivotées de ±90° autour de Z : le plat de la clé est donc
    // miroir sur la moitié gauche (azimut π) pour que les 2 boss plats restent
    // coaxiaux et alignés sur le même côté une fois assemblés.
    const dowel = createAlignmentDowelMesh(socketR, socketDepth, scaleFactor, 0.22, { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth: KEY_AZIMUTH_HALF_A });
    dowel.position.set(0, -1.6, 0);
    dowel.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2);
    addMesh(dowel);
  } else {
    const endFlatR = 0.98;
    const endBevel = 0.36;
    const rShoulder = endFlatR + endBevel;
    const bodyHalf = halfLen - endBevel;
    const rings = [];

    rings.push({ y: -halfLen, rFn: () => endFlatR * 0.5 });
    rings.push({ y: -halfLen, rFn: () => endFlatR });
    for (let k = 1; k <= 5; k++) {
      const f = k / 5;
      rings.push({ y: -halfLen + endBevel * f, rFn: () => endFlatR + endBevel * f });
    }

    const bodySteps = 88;
    const peakPos = 0.56;
    for (let i = 1; i < bodySteps; i++) {
      const u = i / bodySteps;
      const y = -bodyHalf + u * (bodyHalf * 2);
      const lobeDist = Math.abs(u - 0.5) * 2;
      const rBase = lobeDist <= peakPos
        ? spinalChannel + (peakRadius - spinalChannel) * 0.5 * (1 - Math.cos((lobeDist / peakPos) * Math.PI))
        : rShoulder + (peakRadius - rShoulder) * 0.5 * (1 + Math.cos(((lobeDist - peakPos) / (1 - peakPos)) * Math.PI));
      const collar = Math.exp(-Math.pow((Math.abs(y) - 0.56) / 0.14, 2)) * 0.11;
      const fluteFade = Math.sin(lobeDist * Math.PI);
      rings.push({
        y,
        rFn: (phi) => {
          const tractionFlute = Math.cos(phi * 14) * 0.024 * fluteFade;
          const facets = Math.cos(phi * 6) * 0.05 * Math.exp(-Math.pow((Math.abs(y) - 0.56) / 0.16, 2));
          return Math.max(0.45, rBase + collar + tractionFlute + facets);
        }
      });
    }

    for (let k = 0; k <= 5; k++) {
      const f = k / 5;
      rings.push({ y: bodyHalf + endBevel * f, rFn: () => rShoulder - endBevel * f });
    }
    rings.push({ y: halfLen, rFn: () => endFlatR * 0.5 });

    const peanutGeo = createSculptedRevolutionGeometry(-halfLen, rings, halfLen, 64);
    peanutGeo.rotateZ(-Math.PI / 2);
    const peanutMesh = addPart(peanutGeo, { partGroup: 'main', material: materials.rigid });
    peanutMesh.position.y = -1.6;
  }

}

/* Cotes du kit lombaire partenaire (unités d'application, 1 u = 18 mm). */
const PARTNER_KIT = {
  halfLen: 3.90,      // tambour 140,4 mm
  endFlat: 0.98,      // embout plat Ø 35,3 mm (face d'impression)
  endBevel: 0.36,     // chanfrein 45°
  waist: 0.78,        // gorge rachidienne Ø 28,1 mm
  bore: 0.353,        // alésage Ø 12,7 mm (jeu 0,35 mm sur l'axe Ø 12)
  pivotX: -5.80,      // traverse et poignées
  eyeZ: 4.60,         // paliers à ±82,8 mm
  eyeHalf: 0.475,     // demi-épaisseur d'un palier
  armEnd: -0.40,      // le bras s'arrête 1 mm avant l'alésage
  crossHalf: 5.00,    // traverse prolongée sous les poignées
  headSeat: 10.45     // assise du filetage mesurée depuis la face externe de la tête
};

/** Rayon du profil Peanut en fonction de l'abscisse axiale (0 au centre). */
function partnerDrumRadius(y, peakRadius) {
  const { halfLen, endFlat, endBevel, waist } = PARTNER_KIT;
  const shoulder = endFlat + endBevel;
  const body = halfLen - endBevel;
  const ay = Math.abs(y);
  if (ay > halfLen) return 0;
  if (ay > body) {
    const t = (halfLen - ay) / endBevel;
    return endFlat + (shoulder - endFlat) * t;
  }
  const d = ay / body;
  const peakPos = 0.56;
  const base = d <= peakPos
    ? waist + (peakRadius - waist) * 0.5 * (1 - Math.cos((d / peakPos) * Math.PI))
    : shoulder + (peakRadius - shoulder) * 0.5 * (1 + Math.cos(((d - peakPos) / (1 - peakPos)) * Math.PI));
  // Collet : léger renflement de part et d'autre de la gorge, comme la version autonome.
  return base + Math.exp(-Math.pow((ay - 0.56) / 0.14, 2)) * 0.11;
}

/**
 * Tambour creux : paroi extérieure sculptée + alésage traversant, refermés par
 * `buildClosedTorusMeshGeometry` (aucun doublon de couture, maillage fermé).
 * Cannelures 12 et facettes sont celles du modèle autonome : même contact.
 */
function buildPartnerDrumGeometry(peakRadius, bore) {
  const segments = 96;
  const { halfLen, endBevel } = PARTNER_KIT;
  const body = halfLen - endBevel;
  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < segments; j++) {
      const phi = (j / segments) * Math.PI * 2;
      const r = Math.max(0.02, rFn(phi));
      ring.push(new Vector3(r * Math.cos(phi), y, -r * Math.sin(phi)));
    }
    return ring;
  };
  const outerAt = (y, phi) => {
    const fluteFade = Math.sin(Math.min(1, Math.abs(y) / body) * Math.PI);
    const flute = Math.cos(phi * 14) * 0.024 * fluteFade;
    const facets = Math.cos(phi * 6) * 0.05 * Math.exp(-Math.pow((Math.abs(y) - 0.56) / 0.16, 2));
    return Math.max(bore + 0.05, partnerDrumRadius(y, peakRadius) + flute + facets);
  };

  const rings = [makeRing(-halfLen, () => bore)];
  const steps = 180;
  for (let i = 0; i <= steps; i++) {
    const y = -halfLen + (2 * halfLen) * (i / steps);
    rings.push(makeRing(y, (phi) => outerAt(y, phi)));
  }
  rings.push(makeRing(halfLen, () => bore));
  return buildClosedTorusMeshGeometry(rings, segments);
}

/** Cadre : traverse, deux bras, deux paliers percés, deux poignées (1 pièce imprimée à plat). */
function addPartnerFrame({ addMesh, addPart, materials }) {
  const { pivotX, eyeZ, eyeHalf, armEnd, crossHalf } = PARTNER_KIT;

  const cross = createSculptedTube(
    [new Vector3(pivotX, 0, -crossHalf), new Vector3(pivotX, 0, crossHalf)],
    { radiusFn: () => 0.55, tubularSegments: 28, radialSegments: 32, chamfer: 0.03, flatBedY: -0.45 }
  );
  cross.userData.partGroup = 'main';
  addMesh(cross);

  for (const side of [-1, 1]) {
    const arm = createSculptedTube(
      [
        new Vector3(pivotX, 0, side * eyeZ),
        new Vector3(-2.0, 0, side * eyeZ),
        new Vector3(armEnd, 0, side * eyeZ)
      ],
      {
        radiusFn: () => 0.55,
        // Bossage d'extrémité : le bras s'épaissit et s'affine en largeur pour se
        // raccorder exactement au tourillon (0,95 de large, sommet à 0,60).
        topHeightFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 + 0.05 * f * f * (3 - 2 * f);
        },
        widthLeftFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 - 0.075 * f * f * (3 - 2 * f);
        },
        widthRightFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 - 0.075 * f * f * (3 - 2 * f);
        },
        tubularSegments: 40,
        radialSegments: 32,
        chamfer: 0.03,
        flatBedY: -0.45,
        flatEndCap: true
      }
    );
    arm.userData.partGroup = 'main';
    addMesh(arm);

    const eye = addPart(buildLegEyeGeometry({ halfThick: eyeHalf, boreR: 0.344 }), {
      partGroup: 'main',
      material: materials.rigid
    });
    eye.position.set(0, 0, side * eyeZ);

    const grip = addPart(buildLegGripGeometry(), { partGroup: 'main', material: materials.rigid });
    grip.position.set(pivotX, 0, side * eyeZ);
  }
}

/** Axe : tête Ø 16, tige Ø 12, filetage mâle — même famille que le kit jambes. */
function buildPartnerAxleGeometry(stud) {
  const { headSeat } = PARTNER_KIT;
  const rHead = 0.444;
  const rShaft = 0.333;
  const y0 = 0;
  const rings = [
    // Tête à fond plat dès la première couche : aucune collerette en surplomb.
    { y: y0, rFn: () => rHead },
    { y: y0 + 0.30, rFn: () => rHead },
    { y: y0 + 0.33, rFn: () => 0.36 },
    { y: y0 + 0.35, rFn: () => rShaft }
  ];
  const shaftSteps = 96;
  for (let i = 1; i <= shaftSteps; i++) {
    rings.push({ y: 0.35 + (headSeat - 0.35) * (i / shaftSteps), rFn: () => rShaft });
  }
  const rMid = stud.studMajor - stud.threadAmp;
  const rMinor = Math.max(0.1, stud.studMajor - 2 * stud.threadAmp);
  rings.push({ y: headSeat, rFn: () => 0.28 });
  rings.push({ y: headSeat + 0.006, rFn: () => rMinor });
  const ty0 = headSeat + 0.02;
  const ty1 = headSeat + Math.max(0.15, stud.studLength - 0.03);
  const threadSteps = 40;
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = ty0 + u * (ty1 - ty0);
    const env = threadEnvelope(u);
    rings.push({
      y,
      rFn: (phi) => rMid + stud.threadAmp * env * threadWave(y / stud.threadPitch - phi / (Math.PI * 2))
    });
  }
  const yEnd = headSeat + stud.studLength;
  rings.push({ y: yEnd, rFn: () => Math.max(0.04, rMinor * 0.72) });
  rings.push({ y: yEnd + 0.02, rFn: () => Math.max(0.02, rMinor * 0.32) });
  return createSculptedRevolutionGeometry(y0, rings, yEnd + 0.02, 48);
}

/**
 * Variante lumbar / partner — rouleau Peanut à cadre bi-poignée.
 *
 * Même empreinte de contact que la version autonome (gorge rachidienne + deux lobes),
 * mais rendue roulante et bi-manuelle : le tambour tourne libre sur un axe traversant
 * tenu par deux paliers. Kit 4 pièces, 100 % PETG, imprimé sans support ni collage.
 */
export function lumbarPartner(ctx) {
  const {
    pose,
    materials,
    addPart,
    addMesh,
    getThreadSpecs,
    quaternions: q,
    intensityNorm,
    scaleFactor,
    lumbarContact
  } = ctx;

  // Le cadre est déjà dans son orientation d'impression : bras à plat, poignées debout.
  pose.printQuaternion = q.qIdentity.clone();
  pose.mainUnitLabel = 'Cadre bi-poignée';
  pose.mainUnitSuffix = 'Cadre';

  const { eyeZ, eyeHalf } = PARTNER_KIT;
  const peakRadius = 1.80 + intensityNorm * 0.44;
  const stud = getThreadSpecs(0.28, scaleFactor);
  const contact = lumbarContact === 'tpu' ? 'tpu' : 'rigid';
  // Jeu radial : ~0,25 mm avec un tambour TPU, ~0,35 mm en rigide (le PETG ne se
  // comprime pas sur l'axe) — mêmes valeurs que le kit jambes.
  const drumBore = contact === 'tpu' ? 0.347 : PARTNER_KIT.bore;

  addPartnerFrame({ addMesh, addPart, materials });

  const drum = contact === 'tpu'
    ? addPart(buildPartnerDrumGeometry(peakRadius, drumBore), { role: 'pad', material: materials.tpu })
    : addPart(buildPartnerDrumGeometry(peakRadius, drumBore), { material: materials.rigid });
  // Anneaux construits autour de Y (pose d'impression) : on couche l'axe en Z pour
  // l'assemblage, sans tourner la géométrie exportée (Y -> Z, comme le kit jambes).
  drum.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
  if (contact === 'tpu') {
    drum.userData.unitLabel = 'Tambour TPU';
  } else {
    drum.userData.detachedRigid = true;
    drum.userData.unitLabel = 'Tambour rigide';
  }
  drum.userData.unitSuffix = 'Tambour';
  drum.userData.explodeOffset = new Vector3(3.6, 0, 0);

  const axle = addPart(buildPartnerAxleGeometry(stud), { material: materials.rigid });
  // Tête en appui sur la face externe du palier, tige vers +Z : Y local -> Z.
  axle.position.set(0, 0, -(eyeZ + eyeHalf + 0.30));
  axle.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
  axle.userData.detachedRigid = true;
  axle.userData.unitLabel = 'Axe';
  axle.userData.unitSuffix = 'Axe';
  axle.userData.explodeOffset = new Vector3(0, 0, 5.5);

  const cap = addPart(createThreadedCapGeometry({
    outerRadius: 0.444,
    capHeight: 0.60,
    studMajor: stud.studMajor,
    studLength: stud.studLength,
    threadPitch: stud.threadPitch,
    threadAmp: stud.threadAmp,
    clearance: stud.clearance,
    radialSegments: 48,
    knurlGrip: true
  }), { material: materials.rigid });
  cap.position.set(0, 0, eyeZ + eyeHalf);
  cap.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
  cap.userData.detachedRigid = true;
  cap.userData.unitLabel = 'Capuchon d’axe';
  cap.userData.unitSuffix = 'Capuchon';
  cap.userData.explodeOffset = new Vector3(0, 0, 6.5);
}

/** Variante foot / self. */
export function footSelf(ctx) {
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

  // 7. ROULEAU PLANTAIRE CONCAVE STABILISÉ — 1 pièce debout OU 2 demi-rouleaux + goupille centrale
  pose.printQuaternion = q.qUprightPosX.clone();
  const halfLen = 3.85;
  const bevel = 0.24;
  const flangeOuterR = 2.33;

  const archRadiusAt = (u) => {
    const archSwell = Math.sin(u * Math.PI) * (0.58 + intensityNorm * 0.36);
    return 1.12 + archSwell;
  };

  if (isScrewed) {
    const mmUnit = 18 * scaleFactor;
    const threadPitch = 2.6 / mmUnit;
    const clearance = (threadClearanceOption || 0.25) / mmUnit;
    const studMajor = 0.78;
    const threadAmp = Math.min(0.42 / mmUnit, studMajor * 0.13);
    const sleeveHalf = 2.95;

    const shaftEnd = sleeveHalf + 0.52;
    const coreGeo = createFootRigidCoreGeometry({
      flangeOuterR,
      flangeStart: -halfLen - bevel,
      flangeEnd: -sleeveHalf,
      shaftEnd,
      studMajor,
      threadPitch,
      threadAmp,
      radialSegments: 56
    });
    coreGeo.rotateZ(-Math.PI / 2);
    const coreMesh = addPart(coreGeo, { partGroup: 'main', material: materials.rigid });
    coreMesh.position.y = -2.0;

    const sleeveGeo = createThreadedSleeveGeometry({
      halfLen: sleeveHalf - 0.02,
      outerRadiusFn: archRadiusAt,
      studMajor,
      threadPitch,
      threadAmp,
      clearance,
      radialSegments: 56
    });
    const sleeveMesh = addPart(sleeveGeo, { role: 'pad', material: materials.tpu });
    const xQuat = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(1, 0, 0));
    sleeveMesh.quaternion.copy(xQuat);
    sleeveMesh.position.set(explodedViewOption ? 1.85 : 0, -2.0, 0);
    sleeveMesh.userData.assembledPosition = new Vector3(0, -2.0, 0);
    sleeveMesh.userData.assembledQuaternion = xQuat.clone();
    sleeveMesh.userData.flatLocalUp = new Vector3(0, 1, 0);

    const nutLen = (halfLen + bevel) - sleeveHalf;
    const nutGeo = createThreadedCapGeometry({
      outerRadius: flangeOuterR,
      capHeight: nutLen,
      studMajor,
      studLength: 0.52,
      threadPitch,
      threadAmp,
      clearance,
      radialSegments: 56,
      knurlGrip: false,
      outerProfileFn: (u, maxR, totalH) => {
        if (u < 0.24) {
          const f = u / 0.24;
          return { r: (maxR - bevel) * f, y: totalH };
        }
        if (u < 0.52) {
          const f = (u - 0.24) / 0.28;
          return { r: (maxR - bevel) + bevel * f, y: totalH - bevel * f };
        }
        const f = (u - 0.52) / 0.48;
        return { r: maxR, y: (totalH - bevel) * (1 - f) + 0.04 * f };
      }
    });
    const nutMesh = addPart(nutGeo, { material: materials.rigid });
    nutMesh.quaternion.copy(xQuat);
    nutMesh.position.set(sleeveHalf + (explodedViewOption ? 3.85 : 0), -2.0, 0);
    nutMesh.userData.detachedRigid = true;
    nutMesh.userData.assembledPosition = new Vector3(sleeveHalf, -2.0, 0);
    nutMesh.userData.assembledQuaternion = xQuat.clone();
    nutMesh.userData.flatLocalUp = new Vector3(0, 1, 0);
  } else if (isSplitTrans) {
    // 2 demi-rouleaux symétriques coupés au centre (x = 0) : hauteur divisée par 2 + goupille centrale 45° !
    pose.halfAPrintQuaternion = q.qUprightPosX.clone();
    pose.halfBPrintQuaternion = q.qUprightNegX.clone();
    pose.splitExplodeAxis = new Vector3(1, 0, 0);

    const yTop = halfLen + bevel;
    const rimLen = 0.62;
    const taperLen = 0.72;
    const yArchEnd = yTop - bevel - rimLen - taperLen;
    const rCut = archRadiusAt(0.5);
    const rArchEdge = archRadiusAt(0);
    const socketR = 0.44;
    // Logement de 11 mm (échelle 100 %) : la goupille fait 22 mm, le double exact.
    const socketDepth = 11 / (18 * scaleFactor);

    const footGeoArgs = { rCut, socketR, socketDepth, yArchEnd, taperLen, rimLen, rArchEdge, flangeOuterR, yTop, bevel, archRadiusAt };
    const geoRight = buildFootHalfGeometry({ keyAzimuth: KEY_AZIMUTH_HALF_A, ...footGeoArgs });
    geoRight.rotateZ(-Math.PI / 2);
    const meshA = addPart(geoRight, { partGroup: 'halfA', material: materials.rigid });
    meshA.position.y = -2.0;

    const geoLeft = buildFootHalfGeometry({ keyAzimuth: KEY_AZIMUTH_HALF_B, ...footGeoArgs });
    geoLeft.rotateZ(Math.PI / 2);
    const meshB = addPart(geoLeft, { partGroup: 'halfB', material: materials.rigid });
    meshB.position.y = -2.0;

    // Clé anti-rotation : le plat est miroir sur la moitié gauche (azimut π) car les
    // 2 moitiés sont pivotées de ±90° autour de Z.
    const dowel = createAlignmentDowelMesh(socketR, socketDepth, scaleFactor, 0.22, { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth: KEY_AZIMUTH_HALF_A });
    dowel.position.set(0, -2.0, 0);
    dowel.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2);
    addMesh(dowel);
  } else {
    const yBot = -halfLen - bevel;
    const yTop = halfLen + bevel;
    const rimLen = 0.62;
    const taperLen = 0.72;
    const rings = [];

    rings.push({ y: yBot, rFn: () => (flangeOuterR - bevel) * 0.48 });
    rings.push({ y: yBot, rFn: () => flangeOuterR - bevel });
    for (let k = 1; k <= 5; k++) {
      const f = k / 5;
      rings.push({ y: yBot + bevel * f, rFn: () => (flangeOuterR - bevel) + bevel * f });
    }
    for (let k = 1; k <= 5; k++) {
      const u = k / 5;
      const y = (yBot + bevel) + u * rimLen;
      const env = Math.sin(u * Math.PI);
      rings.push({ y, rFn: (phi) => flangeOuterR + env * Math.cos(phi * 20) * 0.035 });
    }

    const yArchStart = yBot + bevel + rimLen + taperLen;
    const yArchEnd = yTop - bevel - rimLen - taperLen;
    const rArchEdge = archRadiusAt(0);
    for (let k = 1; k <= 7; k++) {
      const u = k / 7;
      rings.push({ y: (yBot + bevel + rimLen) + u * taperLen, rFn: () => flangeOuterR * (1 - u) + rArchEdge * u });
    }

    const archSteps = 60;
    for (let i = 1; i < archSteps; i++) {
      const u = i / archSteps;
      const y = yArchStart + u * (yArchEnd - yArchStart);
      const rBase = archRadiusAt(u);
      const fade = Math.sin(Math.min(1, u * 5) * (Math.PI / 2)) * Math.sin(Math.min(1, (1 - u) * 5) * (Math.PI / 2));
      rings.push({
        y,
        rFn: (phi) => {
          const flute = Math.cos(phi * 14) * 0.028 * fade;
          const picot = Math.max(0, Math.sin(phi)) * Math.pow(Math.sin(u * Math.PI * 9), 2) * 0.06;
          return Math.max(0.60, rBase + flute + picot);
        }
      });
    }

    for (let k = 0; k <= 7; k++) {
      const u = k / 7;
      rings.push({ y: yArchEnd + u * taperLen, rFn: () => rArchEdge * (1 - u) + flangeOuterR * u });
    }
    for (let k = 1; k <= 5; k++) {
      const u = k / 5;
      const y = (yArchEnd + taperLen) + u * rimLen;
      const env = Math.sin(u * Math.PI);
      rings.push({ y, rFn: (phi) => flangeOuterR + env * Math.cos(phi * 20) * 0.035 });
    }
    for (let k = 1; k <= 5; k++) {
      const f = k / 5;
      rings.push({ y: (yTop - bevel) + bevel * f, rFn: () => flangeOuterR - bevel * f });
    }
    rings.push({ y: yTop, rFn: () => (flangeOuterR - bevel) * 0.48 });

    const footGeo = createSculptedRevolutionGeometry(yBot, rings, yTop, 64);
    footGeo.rotateZ(-Math.PI / 2);
    const footMesh = addPart(footGeo, { partGroup: 'main', material: materials.rigid });
    footMesh.position.y = -2.0;
  }

}

/** Variante foot / partner. */
export function footPartner(ctx) {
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

  // 8. STYLET BIEN-ÊTRE PLANTAIRE DOUBLE EMBOUT — 1 pièce à méplat OU 2 moitiés 360° + clavette 45°
  pose.printQuaternion = q.qFlatBack.clone();
  const heelR = 1.12;
  const archR = tipRadius * 0.86;
  const startStud = isScrewed ? getThreadSpecs(heelR, scaleFactor) : null;
  const endStud = isScrewed ? getThreadSpecs(archR, scaleFactor) : null;
  const flatZ = isScrewed ? -Math.min(0.38, endStud.studCore - 0.01) : -0.44;

  const wandPts = isScrewed
    ? [
        new Vector3(-2.95, -0.78, 0),
        new Vector3(-1.15, -0.18, 0),
        new Vector3(1.10, 0.22, 0),
        new Vector3(2.95, 0.72, 0)
      ]
    : [
        new Vector3(-3.90, -0.95, 0),
        new Vector3(-1.35, -0.18, 0),
        new Vector3(1.25, 0.24, 0),
        new Vector3(3.90, 0.88, 0)
      ];

  const wand = addPlanarPart(
    wandPts,
    {
      radiusFn: (t) => {
        if (t < 0.20) {
          const f = t / 0.20;
          return heelR * (1 - f) + 0.74 * f;
        }
        if (t > 0.80) {
          const f = (t - 0.80) / 0.20;
          return 0.74 * (1 - f) + archR * f;
        }
        const mid = (t - 0.20) / 0.60;
        const gripSwell = Math.sin(mid * Math.PI) * 0.26;
        const thumbRest = -Math.sin(mid * Math.PI * 2) * Math.sin(mid * Math.PI * 2) * 0.06;
        return 0.74 + gripSwell + thumbRest;
      },
      topHeightFn: (t) => 0.66 + 0.16 * Math.sin(t * Math.PI),
      collars: [
        { t: 0.22, width: 0.032, height: 0.11 },
        { t: 0.56, width: 0.05, height: 0.22 },
        { t: 0.78, width: 0.032, height: 0.10 }
      ],
      dorsalRib: 0.10,
      dorsalRibRange: [0.22, 0.78],
      flatZMin: flatZ,
      chamfer: 0.14,
      tubularSegments: 88,
      radialSegments: 52,
      startStud,
      endStud
    },
    { tPositions: [0.22, 0.5, 0.78] }
  );

  if (isScrewed) {
    addMesh(createScrewedTpuCapMesh(wand.userData.anchors.start, startStud, {
      outerRadius: heelR * 1.06,
      capHeight: Math.max(startStud.studLength + 0.50, heelR * 1.12)
    }));
    addMesh(createScrewedTpuCapMesh(wand.userData.anchors.end, endStud, {
      outerRadius: archR * 1.06,
      capHeight: Math.max(endStud.studLength + 0.46, archR * 1.18)
    }));
  }

}

export function buildLegHollowTubeGeometry({
  halfLen,
  outerR,
  boreR,
  flutes = 0,
  fluteCount = 10,
  barrel = 0,
  radialSegments = 48,
  steps = 24,
  chamfer = 0.03,
  bearingPocket = null
}) {
  const rings = [];
  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const phi = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.02, rFn(phi));
      ring.push(new Vector3(r * Math.cos(phi), y, -r * Math.sin(phi)));
    }
    return ring;
  };
  const outerAt = (u, phi) => {
    const base = outerR * (1 - barrel + barrel * Math.sin(Math.PI * u));
    if (flutes <= 0) return base;
    return base + flutes * Math.cos(phi * fluteCount) * Math.sin(Math.PI * u);
  };
  // Profil fermé : bord extérieur bas -> paroi -> face haute -> alésage -> face basse.
  rings.push(makeRing(-halfLen, (phi) => outerAt(0, phi)));
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    rings.push(makeRing(-halfLen + 2 * halfLen * u, (phi) => outerAt(u, phi)));
  }

  if (bearingPocket) {
    // Chambrage aux deux extrémités : Ø pocketR × depth, épaulement à boreR.
    const pocketR = bearingPocket.radius;
    const depth = bearingPocket.depth;
    const entry = 0.03;
    const wallSteps = 4;
    const boreSteps = Math.max(6, Math.round(steps / 2));
    // Face haute + chanfrein d'entrée.
    rings.push(makeRing(halfLen, () => pocketR + entry));
    rings.push(makeRing(halfLen - entry, () => pocketR));
    // Paroi du chambrage haut.
    for (let i = 1; i <= wallSteps; i++) {
      const y = halfLen - entry - (depth - entry) * (i / wallSteps);
      rings.push(makeRing(y, () => pocketR));
    }
    // Épaulement haut + alésage central.
    const boreTop = halfLen - depth;
    const boreBottom = -halfLen + depth;
    rings.push(makeRing(boreTop, () => boreR));
    for (let i = 1; i <= boreSteps; i++) {
      const y = boreTop - (boreTop - boreBottom) * (i / boreSteps);
      rings.push(makeRing(y, () => boreR));
    }
    // Épaulement bas + paroi du chambrage bas.
    rings.push(makeRing(boreBottom, () => pocketR));
    for (let i = 1; i <= wallSteps; i++) {
      const y = -halfLen + depth - (depth - entry) * (i / wallSteps);
      rings.push(makeRing(y, () => pocketR));
    }
    // Chanfrein d'entrée bas ; la face basse est fermée vers le premier anneau.
    rings.push(makeRing(-halfLen, () => pocketR + entry));
    return buildClosedTorusMeshGeometry(rings, radialSegments);
  }

  rings.push(makeRing(halfLen, () => boreR + chamfer));
  rings.push(makeRing(halfLen - chamfer, () => boreR));
  const boreSteps = Math.max(6, Math.round(steps / 2));
  for (let i = 1; i <= boreSteps; i++) {
    const y = (halfLen - chamfer) - (2 * (halfLen - chamfer)) * (i / boreSteps);
    rings.push(makeRing(y, () => boreR));
  }
  rings.push(makeRing(-halfLen, () => boreR + chamfer));
  return buildClosedTorusMeshGeometry(rings, radialSegments);
}

/** Tambour partagé : Ø 62 × 110 mm, alésage libre, 10 cannelures. */
function addLegDrum(ctx, { x = 0, y = 0, z = 0, axis = 'x', outerR = 1.72, contact = 'tpu', bearingPocket = null } = {}) {
  const { addPart, materials } = ctx;
  const rigid = contact === 'rigid';
  const geo = buildLegHollowTubeGeometry({
    halfLen: 3.055,
    outerR,
    // Jeu radial libre : ~0,25 mm avec un tambour TPU, ~0,35 mm en rigide
    // (le PETG ne se comprime pas sur l'axe).
    boreR: rigid ? 0.353 : 0.347,
    flutes: 0.035,
    fluteCount: 12,
    barrel: -0.45,
    radialSegments: 72,
    steps: 40,
    chamfer: 0.045,
    bearingPocket
  });
  const mesh = rigid
    ? addPart(geo, { material: materials.rigid })
    : addPart(geo, { role: 'pad', material: materials.tpu });
  mesh.position.set(x, y, z);
  if (axis === 'z') mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
  else mesh.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2);
  if (rigid) {
    mesh.userData.detachedRigid = true;
    mesh.userData.unitLabel = bearingPocket ? 'Tambour rigide (roulements)' : 'Tambour rigide';
  } else {
    mesh.userData.unitLabel = 'Tambour TPU';
  }
  mesh.userData.unitSuffix = 'Tambour';
  mesh.userData.explodeOffset = new Vector3(3.6, 0, 0);
  return mesh;
}

/** Poignée pistolet B : Ø 34 mm, 100 mm, quatre gorges, pied conique auto-portant. */
function legGripRadius(y) {
  // Pied en cône à ~42° depuis la traverse (r 0,55) : plus de disque en surplomb
  // au-dessus de la traverse, donc imprimable sans support.
  const baseTop = 0.43;
  const baseR = 0.55;
  const bodyR = 0.94;
  if (y < baseTop) {
    return baseR + (bodyR - baseR) * (y / baseTop);
  }
  let r = bodyR;
  for (const gy of [1.05, 1.95, 2.85, 3.75]) {
    r -= 0.075 * Math.exp(-Math.pow((y - gy) / 0.11, 2));
  }
  if (y > 4.7) {
    const t = Math.min(1, (y - 4.7) / 0.86);
    r = Math.max(0.1, bodyR * Math.cos(t * Math.PI * 0.5));
  }
  return r;
}

function buildLegGripGeometry() {
  const y0 = 0;
  const y1 = 5.56;
  const rings = [{ y: y0, rFn: () => 0.55 }];
  const steps = 84;
  for (let i = 0; i <= steps; i++) {
    const y = 0.02 + (5.54 - 0.02) * (i / steps);
    rings.push({ y, rFn: () => legGripRadius(y) });
  }
  rings.push({ y: y1, rFn: () => 0.1 });
  return createSculptedRevolutionGeometry(y0, rings, y1, 56);
}

/**
 * Tourillon d'extrémité du cadre, foré pour l'axe du tambour.
 *
 * Le contour extérieur (plan x-y) reprend la section du bras : fond plat sur le
 * plateau, parois verticales, sommet plat ; seuls les angles sont arrondis. Épaisseur
 * en z = largeur du bras, pour que le trou soit **dans** le bras et non collé après.
 * Le maillage est une extrusion à deux boucles (contour + alésage), refermée par
 * `buildClosedTorusMeshGeometry`.
 */
export function buildLegEyeGeometry({
  halfThick,
  boreR,
  halfWidth = 0.6,
  top = 0.6,
  bottom = -0.45,
  corner = 0.2,
  arcSteps = 6,
  samples = 96
}) {
  const x0 = -halfWidth;
  const x1 = halfWidth;
  const outline = [];
  const pushArc = (cx, cy, r, a0, a1) => {
    for (let k = 0; k <= arcSteps; k++) {
      const a = a0 + (a1 - a0) * (k / arcSteps);
      outline.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  // Sens direct : bas-droit, côté droit, haut-droit, haut-gauche, bas-gauche.
  pushArc(x1 - corner, bottom + corner, corner, -Math.PI / 2, 0);
  pushArc(x1 - corner, top - corner, corner, 0, Math.PI / 2);
  pushArc(x0 + corner, top - corner, corner, Math.PI / 2, Math.PI);
  pushArc(x0 + corner, bottom + corner, corner, Math.PI, Math.PI * 1.5);

  // Intersection du rayon issu du centre de l'alésage avec le contour (convexe).
  const rayOutline = (dx, dy) => {
    let best = Infinity;
    for (let i = 0; i < outline.length; i++) {
      const [ax, ay] = outline[i];
      const [bx, by] = outline[(i + 1) % outline.length];
      const ex = bx - ax;
      const ey = by - ay;
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = (ax * ey - ay * ex) / den;
      const s = (ax * dy - ay * dx) / den;
      if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) best = Math.min(best, t);
    }
    return best;
  };

  const outerNeg = [];
  const outerPos = [];
  const innerNeg = [];
  const innerPos = [];
  for (let i = 0; i < samples; i++) {
    const a = (i / samples) * Math.PI * 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const t = rayOutline(dx, dy);
    if (!Number.isFinite(t)) throw new Error('buildLegEyeGeometry : contour ouvert');
    outerNeg.push(new Vector3(dx * t, dy * t, -halfThick));
    outerPos.push(new Vector3(dx * t, dy * t, halfThick));
    innerNeg.push(new Vector3(dx * boreR, dy * boreR, -halfThick));
    innerPos.push(new Vector3(dx * boreR, dy * boreR, halfThick));
  }

  return buildClosedTorusMeshGeometry([outerNeg, outerPos, innerPos, innerNeg], samples);
}

/** Cadre pistolet B : poignée + traverse + deux bras + deux paliers d'axe. */
function addLegPistolFrame(ctx) {
  const { addMesh, addPart, materials } = ctx;
  const cross = createSculptedTube(
    [new Vector3(-2.6, 0, -2.9), new Vector3(-2.6, 0, 2.9)],
    {
      radiusFn: () => 0.55,
      tubularSegments: 28,
      radialSegments: 32,
      chamfer: 0.03,
      flatBedY: -0.45
    }
  );
  cross.userData.partGroup = 'main';
  addMesh(cross);

  for (const side of [-1, 1]) {
    const arm = createSculptedTube(
      [
        new Vector3(-2.6, 0, side * 2.9),
        new Vector3(0.2, 0, side * 3.62),
        // Le bras s'arrête avant l'axe (0,344 d'alésage) : le tourillon foré prend le
        // relais, sans que la masse du bras ne remplisse le trou.
        new Vector3(2.8, 0, side * 3.68)
      ],
      {
        radiusFn: () => 0.55,
        // Bossage d'extrémité : le bras s'épaissit et s'affine en largeur pour se
        // raccorder exactement au tourillon (0,95 de large, sommet à 0,60).
        topHeightFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 + 0.05 * f * f * (3 - 2 * f);
        },
        widthLeftFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 - 0.075 * f * f * (3 - 2 * f);
        },
        widthRightFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 - 0.075 * f * f * (3 - 2 * f);
        },
        tubularSegments: 40,
        radialSegments: 32,
        chamfer: 0.03,
        flatBedY: -0.45,
        flatEndCap: true
      }
    );
    arm.userData.partGroup = 'main';
    addMesh(arm);

    // Le bras se termine par un tourillon plein dont le contour reprend sa section :
    // même largeur, même fond plat, même sommet. L'alésage est foré dedans.
    const sleeveGeo = buildLegEyeGeometry({
      halfThick: 0.475,
      boreR: 0.344
    });
    const sleeve = addPart(sleeveGeo, { partGroup: 'main', material: materials.rigid });
    sleeve.position.set(3.2, 0, side * 3.68);
  }

  const grip = addPart(buildLegGripGeometry(), { partGroup: 'main', material: materials.rigid });
  grip.position.set(-2.6, 0, 0);
}

/** Axe B : tête Ø 16, tige Ø 12 (alésage tambour Ø 12,5), filetage mâle Ø ~10. */
function buildLegAxleGeometry(stud) {
  const y0 = 0;
  const ySeat = 8.6;
  const rings = [
    // Tête à fond plat dès la première couche : un amorçage en entonnoir (r 0,1 → 0,444
    // sur 0,5 mm) laissait toute la collerette en surplomb au-dessus du plateau.
    { y: y0, rFn: () => 0.444 },
    { y: y0 + 0.30, rFn: () => 0.444 },
    { y: y0 + 0.33, rFn: () => 0.36 },
    { y: y0 + 0.35, rFn: () => 0.333 }
  ];
  const shaftSteps = 36;
  for (let i = 1; i <= shaftSteps; i++) {
    const y = 0.36 + (ySeat - 0.36) * (i / shaftSteps);
    rings.push({ y, rFn: () => 0.333 });
  }
  const rMid = stud.studMajor - stud.threadAmp;
  const rMinor = Math.max(0.1, stud.studMajor - 2 * stud.threadAmp);
  rings.push({ y: ySeat, rFn: () => 0.28 });
  rings.push({ y: ySeat + 0.006, rFn: () => rMinor });
  const threadSteps = 40;
  const ty0 = ySeat + 0.02;
  const ty1 = ySeat + Math.max(0.15, stud.studLength - 0.03);
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = ty0 + u * (ty1 - ty0);
    const env = threadEnvelope(u);
    rings.push({
      y,
      rFn: (phi) => rMid + stud.threadAmp * env * threadWave(y / stud.threadPitch - phi / (Math.PI * 2))
    });
  }
  const yEnd = ySeat + stud.studLength;
  rings.push({ y: yEnd, rFn: () => Math.max(0.04, rMinor * 0.72) });
  rings.push({ y: yEnd + 0.02, rFn: () => Math.max(0.02, rMinor * 0.32) });
  return createSculptedRevolutionGeometry(y0, rings, yEnd + 0.02, 48);
}

function addLegAxlePin(ctx, stud) {
  const { addPart, materials } = ctx;
  const mesh = addPart(buildLegAxleGeometry(stud), { material: materials.rigid });
  mesh.position.set(3.2, 0, -4.485);
  mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2); // Y -> Z
  mesh.userData.detachedRigid = true;
  mesh.userData.unitLabel = 'Axe';
  mesh.userData.unitSuffix = 'Axe';
  mesh.userData.explodeOffset = new Vector3(0, 0, 4.5);
  return mesh;
}

function addLegAxleCap(ctx, stud) {
  const { addPart, materials } = ctx;
  const geo = createThreadedCapGeometry({
    outerRadius: 0.444,
    capHeight: 0.6,
    studMajor: stud.studMajor,
    studLength: stud.studLength,
    threadPitch: stud.threadPitch,
    threadAmp: stud.threadAmp,
    clearance: stud.clearance,
    radialSegments: 48,
    knurlGrip: true
  });
  const mesh = addPart(geo, { material: materials.rigid });
  mesh.position.set(3.2, 0, 4.155);
  mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2); // Y -> Z
  mesh.userData.detachedRigid = true;
  mesh.userData.unitLabel = "Capuchon d'axe";
  mesh.userData.unitSuffix = 'Capuchon';
  // L'axe glisse de 4,5 unité vers +Z (81 mm) : son filetage finit à 9,09. Le capuchon
  // doit aller au-delà, sinon il reste collé au bout de la tige dans la vue éclatée.
  mesh.userData.explodeOffset = new Vector3(0, 0, 5.75);
  return mesh;
}

/** Variante legs / self — rouleau à poignée pistolet, tambour libre. */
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
/** Variantes disponibles, indexées `zone/mode` comme l'état de l'application. */
export const VARIANTS = {
  'neck/self': neckSelf,
  'neck/partner': neckPartner,
  'shoulders/self': shouldersSelf,
  'shoulders/partner': shouldersPartner,
  'lumbar/self': lumbarSelf,
  'lumbar/partner': lumbarPartner,
  'foot/self': footSelf,
  'foot/partner': footPartner,
  'legs/self': legsSelf,
  'legs/partner': legsPartner
};