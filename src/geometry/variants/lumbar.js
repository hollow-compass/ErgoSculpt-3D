/**
 * Variantes lumbar / self et lumbar / partner.
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`.
 */
import { Vector3 } from 'three';
import { createSculptedTube } from '../tube.js';
import { buildClosedTorusMeshGeometry } from '../mesh-builders.js';
import { threadEnvelope, threadWave } from '../threads.js';
import { buildPeanutHalfGeometry } from '../profiles.js';
import {
  createSculptedRevolutionGeometry,
  createThreadedCapGeometry
} from '../shells.js';
import { createAlignmentDowelMesh } from '../dowels.js';
import { createPeanutRigidCoreGeometry } from '../cores.js';
import {
  KEY_AZIMUTH_HALF_A,
  KEY_AZIMUTH_HALF_B,
  TRANSVERSE_KEY_FLAT_FRAC
} from '../dowel-specs.js';
import { buildLegEyeGeometry, buildLegGripGeometry } from './leg-parts.js';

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
