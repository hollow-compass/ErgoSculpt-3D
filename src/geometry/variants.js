/**
 * Les 12 variantes de `rebuild3DModel()` (6 zones × 2 modes), sorties de `src/app.js`.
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
    centerDip: 0.24,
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
          new Vector3(xSign * 0.88, 0.52 + intensityNorm * 0.32, -0.22)
        ],
        {
          radiusFn: (t) => {
            const baseFlare = Math.exp(-Math.pow((t - 0.14) / 0.20, 2)) * 0.24;
            return (1.14 * (1 - t) + tipRadius * t) + baseFlare;
          },
          collars: [
            { t: 0.32, width: 0.055, height: 0.09 },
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
  const tipR = tipRadius * 0.86;
  const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
  const flatZ = isScrewed ? -Math.min(0.42, stud.studCore - 0.01) : -0.48;

  const handlePts = [
    new Vector3(0, -3.55, 0),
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
          { t: 0.84, width: 0.05, height: 0.07 }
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
  const ARC_R = 2.40;                  // rayon de courbure du crochet (ouverture interne ~58 mm)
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
  const collarR = Math.max(tipR * 1.08, 0.98);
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
    const yTop = 2.12;
    const rings = [];
    appendDomeCrownRings(rings, { yTop });
    appendDomeConeRings(rings, { yStart: 0.84, drop: 1.36, collarR });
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
  const peakRadius = 1.66 + intensityNorm * 0.40;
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
      const collar = Math.exp(-Math.pow((Math.abs(y) - 0.56) / 0.14, 2)) * 0.038;
      const fluteFade = Math.sin(lobeDist * Math.PI);
      rings.push({
        y,
        rFn: (phi) => {
          const tractionFlute = Math.cos(phi * 14) * 0.024 * fluteFade;
          return Math.max(0.45, rBase + collar + tractionFlute);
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

/** Variante lumbar / partner. */
export function lumbarPartner(ctx) {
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

  // 6. LAME DE MASSAGE AILÉE BI-MANUELLE — lame dorsale plate en 2 moitiés 360° + points d'appui galbés (monobloc) ou embouts TPU vissés
  pose.printQuaternion = q.qFlatBack.clone();
  const padRadius = 0.84 + (1 - intensityNorm) * 0.26;
  const stud = getThreadSpecs(padRadius * 0.84, scaleFactor);
  const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;

  const bladePts = [
    new Vector3(-4.45, 0.92, 0),
    new Vector3(-2.45, -0.52, 0),
    new Vector3(0, -1.08, 0),
    new Vector3(2.45, -0.52, 0),
    new Vector3(4.45, 0.92, 0)
  ];
  const bladeCurve = new CatmullRomCurve3(bladePts, false, 'centripetal', 0.5);
  // Paramètre de la lame correspondant à une abscisse donnée.
  const tAtX = (xTarget) => {
    let bestT = 0.5;
    let bestD = Infinity;
    for (let i = 0; i <= 240; i++) {
      const t = i / 240;
      const d = Math.abs(bladeCurve.getPointAt(t).x - xTarget);
      if (d < bestD) { bestD = d; bestT = t; }
    }
    return bestT;
  };
  // Points d'appui galbés : le monobloc doit retrouver les 2 points arrondis vers
  // le bas de la version à embouts TPU vissés. La lame est élargie côté extérieur
  // (-S) aux 2 emplacements des pastilles (x = ±1,72) : le renflement suit la
  // courbe de la lame (flancs verticaux, sans porte-à-faux) et reste imprimable à plat.
  const PAD_X = [-1.72, 1.72];
  const lobeTs = PAD_X.map(tAtX);
  const LOBE_HALF_T = 0.115;
  // Longueur du galbe vers le bas : on reprend exactement le calcul de hauteur de
  // l'embout TPU (createThreadedCapGeometry) pour que la pointe du monobloc
  // affleure celle de la pastille vissée — les 2 versions se ressemblent.
  const capEffHeight = (() => {
    const minOuterR = stud.studMajor + stud.clearance + 0.19;
    const effOuterR = Math.max(padRadius, minOuterR);
    const boreDepth = stud.studLength + stud.clearance * 1.4 + 0.05;
    const rInnerMid = stud.studMajor - stud.threadAmp + stud.clearance;
    const ceilingConeH = rInnerMid * 1.02;
    const capHeight = Math.max(stud.studLength + 0.46, 0.94);
    return Math.max(capHeight, boreDepth + ceilingConeH + Math.max(0.22, effOuterR * 0.24));
  })();
  const lobeAmount = isScrewed ? 0 : capEffHeight;
  const lobeBump = (t) => {
    let env = 0;
    for (const t0 of lobeTs) {
      const d = Math.abs(t - t0) / LOBE_HALF_T;
      // Profil « galbe » : la pointe reste arrondie et le flanc se resserre
      // progressivement vers la lame (même silhouette que la pastille TPU).
      if (d < 1) env = Math.max(env, Math.pow(1 - d * d, 0.55));
    }
    return env;
  };
  const bladeRadiusFn = (t) => {
    const centerFactor = Math.sin(t * Math.PI);
    const handleGrip = (t < 0.22 || t > 0.78) ? 0.14 : 0;
    return (0.90 + handleGrip) - centerFactor * (0.18 + intensityNorm * 0.18);
  };
  addPlanarPart(
    bladePts,
    {
      radiusFn: bladeRadiusFn,
      widthLeftFn: isScrewed ? null : (t) => bladeRadiusFn(t) + lobeAmount * lobeBump(t),
      topHeightFn: (t) => 0.70 - 0.10 * Math.sin(t * Math.PI),
      collars: [
        { t: 0.20, width: 0.035, height: 0.09 },
        { t: 0.80, width: 0.035, height: 0.09 }
      ],
      dorsalRib: 0.13,
      dorsalRibRange: [0.06, 0.94],
      flatZMin: flatZ,
      chamfer: 0.15,
      tubularSegments: 96,
      radialSegments: 52
    },
    { tPositions: [0.16, 0.5, 0.84] }
  );

  addPlanarPart(
    [
      new Vector3(-3.85, 1.05, 0),
      new Vector3(-1.85, 1.38, 0),
      new Vector3(0, 1.48, 0),
      new Vector3(1.85, 1.38, 0),
      new Vector3(3.85, 1.05, 0)
    ],
    {
      radiusFn: (t) => {
        const fingerIndent = -Math.sin(t * Math.PI * 2) * Math.sin(t * Math.PI * 2) * 0.06;
        return 0.60 + 0.14 * Math.sin(t * Math.PI) + fingerIndent;
      },
      topHeightFn: (t) => 0.56 + 0.10 * Math.sin(t * Math.PI),
      dorsalRib: 0.10,
      dorsalRibRange: [0.12, 0.88],
      flatZMin: flatZ,
      chamfer: 0.14,
      tubularSegments: 64,
      radialSegments: 48
    },
    null
  );

  if (isScrewed) {
    // Les pastilles TPU doivent reposer SUR la face inférieure de la lame (et non
    // y être noyées) : on calcule l'ancrage sur la surface réelle de la lame.
    const bladeLowerY = (xTarget) => {
      const bestT = tAtX(xTarget);
      const hT = Math.max(0.10, 0.70 - 0.10 * Math.sin(bestT * Math.PI));
      return bladeCurve.getPointAt(bestT).y - hT;
    };
    [-1.72, 1.72].forEach((xPos) => {
      const anchorY = bladeLowerY(xPos);
      const bossHalves = isSplitLong ? ['top', 'bottom'] : [null];
      bossHalves.forEach((half) => {
        const bossGeo = createRigidThreadedBossGeometry({
          baseRadius: Math.min(0.68, padRadius * 0.76),
          baseEmbed: 0.48,
          studMajor: stud.studMajor,
          studLength: stud.studLength,
          threadPitch: stud.threadPitch,
          threadAmp: stud.threadAmp,
          radialSegments: 48,
          flatZMin: half ? null : flatZ,
          splitHalf: half
        });
        const bossMesh = addPart(bossGeo, {
          partGroup: half === 'top' ? 'halfA' : half === 'bottom' ? 'halfB' : 'main',
          material: materials.rigid
        });
        bossMesh.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), Math.PI);
        bossMesh.position.set(xPos, anchorY, 0);
      });

      const padMesh = createScrewedTpuCapMesh(
        { point: new Vector3(xPos, anchorY, 0), axis: new Vector3(0, -1, 0), radius: padRadius },
        stud,
        { outerRadius: padRadius, capHeight: Math.max(stud.studLength + 0.46, 0.94)}
      );
      addMesh(padMesh);
    });
  }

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
  const flangeOuterR = 1.98;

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
          return Math.max(0.60, rBase + flute);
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
  const heelR = 0.98;
  const archR = tipRadius * 0.78;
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
        new Vector3(-3.55, -0.95, 0),
        new Vector3(-1.35, -0.18, 0),
        new Vector3(1.25, 0.24, 0),
        new Vector3(3.55, 0.88, 0)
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
        { t: 0.50, width: 0.038, height: 0.07 },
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

/** Variante forearm / self. */
export function forearmSelf(ctx) {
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

  // 9. PINCE DE DÉTENTE UNILATÉRALE EN C — 1 pièce flanc plat OU 2 moitiés 360° + clavette courbe en C
  pose.printQuaternion = q.qFlatBack.clone();
  const cPts = [];
  const arcSteps = 44;
  const maxAngle = isScrewed ? Math.PI * 0.60 : Math.PI * 0.72;
  for (let i = 0; i <= arcSteps; i++) {
    const angle = -maxAngle + (i / arcSteps) * (maxAngle * 2);
    cPts.push(new Vector3(Math.cos(angle) * 2.55, Math.sin(angle) * 2.55 - 0.5, 0));
  }

  const tipR = 0.76 + intensityNorm * 0.14;
  const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
  const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;

  const baseWidth = (t) => {
    if (isScrewed) return 0.70 + ((t < 0.14 || t > 0.86) ? 0.06 : 0);
    const endNodule = (t < 0.16 || t > 0.84) ? (0.28 + intensityNorm * 0.18) * Math.pow(Math.cos(t * Math.PI), 4) : 0;
    return 0.68 + endNodule;
  };

  const cClamp = addPlanarPart(
    cPts,
    {
      radiusFn: baseWidth,
      widthRightFn: (t) => {
        const w = baseWidth(t);
        const spineRest = Math.exp(-Math.pow((t - 0.5) / 0.16, 2)) * 0.22;
        const gripNotches = (t > 0.25 && t < 0.75)
          ? Math.sin(((t - 0.25) / 0.50) * Math.PI * 6) * 0.045
          : 0;
        return w + spineRest + gripNotches;
      },
      widthLeftFn: (t) => baseWidth(t),
      topHeightFn: (t) => 0.62 + 0.12 * Math.sin(t * Math.PI),
      collars: [
        { t: 0.14, width: 0.035, height: 0.08 },
        { t: 0.86, width: 0.035, height: 0.08 }
      ],
      dorsalRib: 0.14,
      dorsalRibRange: [0.12, 0.88],
      flatZMin: flatZ,
      chamfer: 0.14,
      tubularSegments: 96,
      radialSegments: 52,
      startStud: stud,
      endStud: stud
    },
    { tPositions: [0.22, 0.5, 0.78] }
  );

  if (isScrewed) {
    const padRadius = 0.88 + intensityNorm * 0.16;
    addMesh(createScrewedTpuCapMesh(cClamp.userData.anchors.start, stud, {
      outerRadius: padRadius,
      capHeight: Math.max(stud.studLength + 0.46, padRadius * 1.06)
    }));
    addMesh(createScrewedTpuCapMesh(cClamp.userData.anchors.end, stud, {
      outerRadius: padRadius,
      capHeight: Math.max(stud.studLength + 0.46, padRadius * 1.06)
    }));
  }

}

/** Variante forearm / partner. */
export function forearmPartner(ctx) {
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

  // 10. SELLE DE MASSAGE AVANT-BRAS — 1 pièce flanc plat OU 2 moitiés 360° + clavette courbe en U
  pose.printQuaternion = q.qFlatBack.clone();
  const tipR = tipRadius * 0.86;
  const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
  const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;

  const saddlePts = isScrewed
    ? [
        new Vector3(-2.45, -1.35, 0),
        new Vector3(-1.72, 0.46, 0),
        new Vector3(0, 1.48, 0),
        new Vector3(1.72, 0.46, 0),
        new Vector3(2.45, -1.35, 0)
      ]
    : [
        new Vector3(-2.60, -1.75, 0),
        new Vector3(-1.72, 0.46, 0),
        new Vector3(0, 1.48, 0),
        new Vector3(1.72, 0.46, 0),
        new Vector3(2.60, -1.75, 0)
      ];

  const baseWidth = (t) => {
    const endBlend = Math.pow(Math.cos(t * Math.PI), 4);
    const gripR = 0.74 + Math.sin(t * Math.PI) * 0.28;
    return tipR * endBlend + gripR * (1 - endBlend);
  };

  const saddle = addPlanarPart(
    saddlePts,
    {
      radiusFn: baseWidth,
      widthLeftFn: (t) => {
        const w = baseWidth(t);
        const palmIndents = (t > 0.28 && t < 0.72)
          ? -Math.sin(((t - 0.28) / 0.44) * Math.PI * 2) * Math.sin(((t - 0.28) / 0.44) * Math.PI * 2) * 0.075
          : 0;
        return Math.max(0.32, w + palmIndents);
      },
      widthRightFn: (t) => baseWidth(t),
      topHeightFn: (t) => 0.64 + 0.14 * Math.sin(t * Math.PI),
      collars: [
        { t: 0.16, width: 0.04, height: 0.08 },
        { t: 0.84, width: 0.04, height: 0.08 }
      ],
      dorsalRib: 0.13,
      dorsalRibRange: [0.14, 0.86],
      flatZMin: flatZ,
      chamfer: 0.14,
      tubularSegments: 88,
      radialSegments: 52,
      startStud: stud,
      endStud: stud
    },
    { tPositions: [0.22, 0.5, 0.78] }
  );

  if (isScrewed) {
    addMesh(createScrewedTpuCapMesh(saddle.userData.anchors.start, stud, {
      outerRadius: tipR * 1.06,
      capHeight: Math.max(stud.studLength + 0.48, tipR * 1.14)
    }));
    addMesh(createScrewedTpuCapMesh(saddle.userData.anchors.end, stud, {
      outerRadius: tipR * 1.06,
      capHeight: Math.max(stud.studLength + 0.48, tipR * 1.14)
    }));
  }

}

/* ──────────────────────────────────────────────────────────────────────────
 * Jambes / auto-massage — deux prototypes comparables.
 * A) Bâton à double poignée : deux poignées fixes + tambour libre.
 * B) Poignée pistolet : cadre une main + tambour libre.
 * Principe commun : le contact est un tambour TPU creux qui tourne librement
 * autour d'un axe ; la main ne porte que le guidage (plus de rotation solidaire).
 * ────────────────────────────────────────────────────────────────────────── */

/** Tube creux de révolution : paroi extérieure (cannelures optionnelles), faces, alésage. */
function buildLegHollowTubeGeometry({
  halfLen,
  outerR,
  boreR,
  flutes = 0,
  fluteCount = 10,
  barrel = 0,
  radialSegments = 48,
  steps = 24,
  chamfer = 0.03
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
function addLegDrum(ctx, { x = 0, y = 0, z = 0, axis = 'x', outerR = 1.72, contact = 'tpu' } = {}) {
  const { addPart, materials } = ctx;
  const rigid = contact === 'rigid';
  const geo = buildLegHollowTubeGeometry({
    halfLen: 3.055,
    outerR,
    // Jeu radial libre : ~0,25 mm avec un tambour TPU, ~0,35 mm en rigide
    // (le PETG ne se comprime pas sur l'axe).
    boreR: rigid ? 0.353 : 0.347,
    flutes: 0.035,
    fluteCount: 10,
    barrel: 0.06,
    radialSegments: 72,
    steps: 40,
    chamfer: 0.045
  });
  const mesh = rigid
    ? addPart(geo, { material: materials.rigid })
    : addPart(geo, { role: 'pad', material: materials.tpu });
  mesh.position.set(x, y, z);
  if (axis === 'z') mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
  else mesh.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2);
  if (rigid) {
    mesh.userData.detachedRigid = true;
    mesh.userData.unitLabel = 'Tambour rigide';
  } else {
    mesh.userData.unitLabel = 'Tambour TPU';
  }
  mesh.userData.unitSuffix = 'Tambour';
  mesh.userData.explodeOffset = new Vector3(0, 2.2, 0);
  return mesh;
}

/** Poignée A : Ø 34 mm, collerette Ø 46, tourillon Ø 12 / Ø 8,8 (133 mm). */
function legHandleRadius(y) {
  const handleEnd = 4.44;
  const step = 4.50;
  const stubEnd = 6.83;
  if (y >= stubEnd) return 0.244;
  if (y >= step) return 0.333;
  if (y >= handleEnd) return 0.333;
  let r = 0.94;
  if (y < 0.22) r += 0.12 * (1 - y / 0.22);
  r += 0.34 * Math.exp(-Math.pow((y - handleEnd) / 0.16, 2));
  for (const gy of [1.25, 2.05, 2.85, 3.6]) {
    r -= 0.075 * Math.exp(-Math.pow((y - gy) / 0.10, 2));
  }
  return r;
}

function buildLegHandleGeometry() {
  const y0 = 0;
  const y1 = 7.39;
  const rings = [{ y: y0, rFn: () => 0.5 }];
  const steps = 92;
  for (let i = 0; i <= steps; i++) {
    const y = 0.02 + (7.37 - 0.02) * (i / steps);
    rings.push({ y, rFn: () => legHandleRadius(y) });
  }
  rings.push({ y: y1, rFn: () => 0.244 });
  return createSculptedRevolutionGeometry(y0, rings, y1, 56);
}

function addLegStickHandle(ctx, side) {
  const { addPart, materials } = ctx;
  const mesh = addPart(buildLegHandleGeometry(), { material: materials.rigid });
  const left = side === 'left';
  mesh.position.set(left ? -7.66 : 7.66, 0, 0);
  mesh.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), left ? -Math.PI / 2 : Math.PI / 2);
  mesh.userData.detachedRigid = true;
  mesh.userData.unitLabel = left ? 'Poignée gauche' : 'Poignée droite';
  mesh.userData.unitSuffix = left ? 'Poignée gauche' : 'Poignée droite';
  mesh.userData.explodeOffset = new Vector3(left ? -2.0 : 2.0, 0, 0);
  return mesh;
}

/** Manchon de liaison A : Ø 12 / alésage Ø 9, 30 mm. */
function addLegCoupler(ctx) {
  const { addPart, materials } = ctx;
  const geo = buildLegHollowTubeGeometry({
    halfLen: 0.833,
    outerR: 0.333,
    boreR: 0.240,
    radialSegments: 40,
    steps: 6,
    chamfer: 0.02
  });
  const mesh = addPart(geo, { material: materials.rigid });
  mesh.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2);
  mesh.userData.detachedRigid = true;
  mesh.userData.unitLabel = 'Manchon de liaison';
  mesh.userData.unitSuffix = 'Manchon';
  mesh.userData.explodeOffset = new Vector3(0, -1.2, 0);
  return mesh;
}

/** Poignée pistolet B : Ø 34 mm, 100 mm, quatre gorges. */
function legGripRadius(y) {
  let r = 0.94;
  r += 0.10 * Math.exp(-Math.pow((y - 0.12) / 0.12, 2));
  for (const gy of [1.05, 1.95, 2.85, 3.75]) {
    r -= 0.075 * Math.exp(-Math.pow((y - gy) / 0.11, 2));
  }
  if (y > 4.7) {
    const t = Math.min(1, (y - 4.7) / 0.86);
    r = Math.max(0.1, 0.94 * Math.cos(t * Math.PI * 0.5));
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

/** Cadre pistolet B : poignée + traverse + deux bras + deux paliers d'axe. */
function addLegPistolFrame(ctx) {
  const { addMesh, addPart, materials } = ctx;
  const cross = createSculptedTube(
    [new Vector3(-2.6, 0, -2.9), new Vector3(-2.6, 0, 2.9)],
    { radiusFn: () => 0.55, tubularSegments: 28, radialSegments: 32 }
  );
  cross.userData.partGroup = 'main';
  addMesh(cross);

  for (const side of [-1, 1]) {
    const arm = createSculptedTube(
      [
        new Vector3(-2.6, 0, side * 2.9),
        new Vector3(-0.6, 0.16, side * 3.12),
        new Vector3(3.2, 0, side * 3.2)
      ],
      { radiusFn: () => 0.55, tubularSegments: 36, radialSegments: 32 }
    );
    arm.userData.partGroup = 'main';
    addMesh(arm);

    const sleeveGeo = buildLegHollowTubeGeometry({
      halfLen: 0.375,
      outerR: 0.56,
      boreR: 0.344,
      radialSegments: 36,
      steps: 6,
      chamfer: 0.03
    });
    sleeveGeo.rotateX(Math.PI / 2); // Y -> Z (axe du tambour)
    const sleeve = addPart(sleeveGeo, { partGroup: 'main', material: materials.rigid });
    sleeve.position.set(3.2, 0, side * 3.525);
  }

  const grip = addPart(buildLegGripGeometry(), { partGroup: 'main', material: materials.rigid });
  grip.position.set(-2.6, 0, 0);
}

/** Axe B : tête Ø 16, tige Ø 12 (alésage tambour Ø 12,5), filetage mâle Ø ~10. */
function buildLegAxleGeometry(stud) {
  const y0 = 0;
  const ySeat = 7.98;
  const rings = [
    { y: y0, rFn: () => 0.1 },
    { y: y0 + 0.03, rFn: () => 0.444 },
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
  mesh.position.set(3.2, 0, -4.23);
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
  mesh.position.set(3.2, 0, 3.9);
  mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2); // Y -> Z
  mesh.userData.detachedRigid = true;
  mesh.userData.unitLabel = "Capuchon d'axe";
  mesh.userData.unitSuffix = 'Capuchon';
  mesh.userData.explodeOffset = new Vector3(0, 0, 4.8);
  return mesh;
}

/** Variante A — bâton à double poignée et tambour libre. */
export function legsSelfStick(ctx) {
  const { pose, quaternions: q, intensityNorm, legsContact } = ctx;
  const contact = legsContact === 'rigid' ? 'rigid' : 'tpu';
  // « Large & doux » = tambour plus gros ; « ciblé & ferme » = tambour plus petit.
  const outerR = 1.80 - 0.20 * intensityNorm;
  // Aucune pièce `main` : chaque pièce est une unité séparée, déjà orientée pour
  // l'impression (poignées debout, tambour debout, manchon debout).
  pose.printQuaternion = q.qIdentity.clone();
  addLegDrum(ctx, { axis: 'x', outerR, contact });
  addLegStickHandle(ctx, 'left');
  addLegStickHandle(ctx, 'right');
  addLegCoupler(ctx);
}

/** Variante B — poignée pistolet une main et tambour libre. */
export function legsSelfPistol(ctx) {
  const { pose, quaternions: q, getThreadSpecs, scaleFactor, intensityNorm, legsContact } = ctx;
  const contact = legsContact === 'rigid' ? 'rigid' : 'tpu';
  const outerR = 1.80 - 0.20 * intensityNorm;
  // Le cadre est déjà dans son orientation d'impression : U horizontal à plat,
  // poignée verticale. Aucune rotation de pose n'est nécessaire.
  pose.printQuaternion = q.qIdentity.clone();
  pose.mainUnitLabel = 'Cadre pistolet';
  pose.mainUnitSuffix = 'Cadre';
  addLegPistolFrame(ctx);
  addLegDrum(ctx, { x: 3.2, axis: 'z', outerR, contact });
  const stud = getThreadSpecs(0.28, scaleFactor);
  addLegAxlePin(ctx, stud);
  addLegAxleCap(ctx, stud);
}

/** Variante legs / self : aiguille vers le prototype choisi dans l'interface. */
export function legsSelf(ctx) {
  if (ctx.legsShape === 'pistol') legsSelfPistol(ctx);
  else legsSelfStick(ctx);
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
    widthLeftFn: (t) => 0.52 + 0.10 * Math.sin(t * Math.PI),
    widthRightFn: (t) => 0.60 + 0.10 * Math.sin(t * Math.PI),
    topHeightFn: (t) => 0.58 + 0.08 * Math.sin(t * Math.PI),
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
  'forearm/self': forearmSelf,
  'forearm/partner': forearmPartner,
  'legs/self': legsSelf,
  'legs/partner': legsPartner
};