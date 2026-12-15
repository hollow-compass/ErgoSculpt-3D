/**
 * Variantes neck / self et neck / partner.
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`.
 */
import { Vector3 } from 'three';
import { createSculptedTube } from '../tube.js';
import { createSculptedBasePlate } from '../shells.js';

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
