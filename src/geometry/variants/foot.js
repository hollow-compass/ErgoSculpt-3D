/**
 * Variantes foot / self et foot / partner.
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`.
 */
import { Quaternion, Vector3 } from 'three';
import { buildFootHalfGeometry } from '../profiles.js';
import {
  createSculptedRevolutionGeometry,
  createThreadedCapGeometry,
  createThreadedSleeveGeometry
} from '../shells.js';
import { createAlignmentDowelMesh } from '../dowels.js';
import { createFootRigidCoreGeometry } from '../cores.js';
import {
  KEY_AZIMUTH_HALF_A,
  KEY_AZIMUTH_HALF_B,
  TRANSVERSE_KEY_FLAT_FRAC
} from '../dowel-specs.js';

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
