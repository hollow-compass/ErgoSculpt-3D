/**
 * Profils de révolution des demi-pièces coupées dans l'axe transverse (x = 0).
 *
 * Module pur : aucune dépendance `state`, `document` ou `window`. Chaque fonction
 * reçoit ses cotes en argument et rend une `BufferGeometry` fermée, prête à être
 * orientée par l'appelant. Les paramètres sont ceux des branches `lumbar/self` et
 * `foot/self` de `src/app.js` — la cote reste dans l'appelant, la math du profil ici.
 */

import { appendSocketRings } from './dowels.js';
import { TRANSVERSE_KEY_FLAT_FRAC } from './dowel-specs.js';
import { createSculptedRevolutionGeometry } from './shells.js';
import { appendThreadedStudRings } from './threads.js';

/**
 * Demi-rouleau « peanut » : gorge centrale, montée C1 vers le sommet du lobe (avec
 * cannelures qui s'estompent), extrémité hémisphérique, logement de goupille à clé.
 */
export function buildPeanutHalfGeometry({
  keyAzimuth,
  cutR,
  socketR,
  socketDepth,
  lobePeakY,
  peakRadius,
  tipEndY,
  radialSegments = 64
}) {
  const rings = [];
  const startSocket = appendSocketRings(rings, 0, cutR, socketR, socketDepth, +1, {
    flatFrac: TRANSVERSE_KEY_FLAT_FRAC,
    keyAzimuth
  });
  rings.reverse();
  rings.push({ y: 0, rFn: () => cutR });

  // Montée C1 douce (<= 41°) de la gorge centrale (y = 0, r = 0.88) jusqu'au sommet du lobe (y = lobePeakY)
  const riseSteps = 32;
  for (let i = 1; i <= riseSteps; i++) {
    const u = i / riseSteps;
    const y = u * lobePeakY;
    const rBase = cutR + (peakRadius - cutR) * 0.5 * (1 - Math.cos(u * Math.PI));
    const collar = Math.exp(-Math.pow((y - 0.52) / 0.14, 2)) * 0.036;
    const fade = Math.sin(u * Math.PI);
    rings.push({
      y,
      rFn: (phi) => {
        const flute = Math.cos(phi * 14) * 0.024 * fade;
        return Math.max(0.45, rBase + collar + flute);
      }
    });
  }

  // Extrémité externe 100 % hémisphérique arrondie (zéro méplat car imprimée en haut !)
  const domeH = tipEndY - lobePeakY;
  const domeSteps = 22;
  for (let i = 1; i < domeSteps; i++) {
    const a = (i / domeSteps) * (Math.PI / 2);
    const y = lobePeakY + domeH * Math.sin(a);
    const rBase = Math.max(0.02, peakRadius * Math.cos(a));
    const fade = Math.sin(Math.cos(a) * Math.PI);
    rings.push({
      y,
      rFn: (phi) => {
        const flute = Math.cos(phi * 14) * 0.020 * fade;
        return Math.max(0.02, rBase + flute);
      }
    });
  }
  return createSculptedRevolutionGeometry(startSocket, rings, tipEndY, radialSegments);
}

/**
 * Demi-rouleau plantaire : voûte (profil fourni par `archRadiusAt`), collerette
 * cannelée, congé de bord et logement de goupille à clé.
 */
export function buildFootHalfGeometry({
  keyAzimuth,
  rCut,
  socketR,
  socketDepth,
  yArchEnd,
  taperLen,
  rimLen,
  rArchEdge,
  flangeOuterR,
  yTop,
  bevel,
  archRadiusAt,
  radialSegments = 64
}) {
  const rings = [];
  const startSocket = appendSocketRings(rings, 0, rCut, socketR, socketDepth, +1, {
    flatFrac: TRANSVERSE_KEY_FLAT_FRAC,
    keyAzimuth
  });
  rings.reverse();
  rings.push({ y: 0, rFn: () => rCut });

  const archSteps = 32;
  for (let i = 1; i < archSteps; i++) {
    const frac = i / archSteps; // 0 (center x=0) -> 1 (yArchEnd)
    const u = 0.5 + frac * 0.5;
    const y = frac * yArchEnd;
    const rBase = archRadiusAt(u);
    const fade = Math.sin(Math.min(1, (1 - frac) * 5) * (Math.PI / 2)) * Math.sin(Math.min(1, frac * 6) * (Math.PI / 2));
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
  return createSculptedRevolutionGeometry(startSocket, rings, yTop, radialSegments);
}

/**
 * Dôme « thumb-saver » tri-lobe : calotte palmaire 100 % sphérique bombée et son
 * logement conique 45° sous le plan de coupe (moitié A).
 */
export function buildDomeHalfGeometry({ yCut, domeH, socketR, socketDepth, keyAzimuth, radialSegments = 64 }) {
  const rings = [];
  const domeSteps = 20;
  for (let i = 1; i <= domeSteps; i++) {
    const u = i / domeSteps; // 0 = sommet sphérique, 1 = équateur tri-lobe yCut
    const a = u * (Math.PI / 2);
    const y = yCut + domeH * Math.cos(a);
    const rBase = 2.12 * Math.sin(a);
    const lobeEnv = Math.pow(Math.sin(a), 3);
    rings.push({ y, rFn: (phi) => Math.max(0.03, rBase + lobeEnv * 0.18 * Math.cos(3 * phi)) });
  }
  const endSocket = appendSocketRings(rings, yCut, 2.12, socketR, socketDepth, +1, {
    flatFrac: TRANSVERSE_KEY_FLAT_FRAC,
    keyAzimuth
  });
  return createSculptedRevolutionGeometry(yCut + domeH, rings, endSocket, radialSegments);
}

/**
 * Sortie de logement de la moitié B : anneaux de percement inversés puis face plane
 * tri-lobe au plan de coupe. Renvoie le pôle de départ du profil.
 */
export function appendDomeHalfSocketRings(rings, { yCut, socketR, socketDepth, keyAzimuth }) {
  const startSocket = appendSocketRings(rings, yCut, 2.12, socketR, socketDepth, -1, {
    flatFrac: TRANSVERSE_KEY_FLAT_FRAC,
    keyAzimuth
  });
  rings.reverse();
  rings.push({ y: yCut, rFn: (phi) => 2.12 + 0.18 * Math.cos(3 * phi) });
  return startSocket;
}

/** Couronne inférieure de la moitié B : rainure d'appui sous le plan de coupe. */
export function appendDomeRimRings(rings, { yCut, steps = 6 }) {
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const y = yCut - u * 0.30;
    const groove = Math.exp(-Math.pow((u - 0.5) / 0.25, 2)) * 0.05;
    rings.push({ y, rFn: (phi) => 2.12 + (1 - u * 0.15) * 0.18 * Math.cos(3 * phi) - groove });
  }
}

/** Sommet d'une pièce d'un seul tenant : méplat, épaulement et couronne tri-lobe. */
export function appendDomeCrownRings(rings, { yTop }) {
  rings.push({ y: yTop, rFn: () => 0.65 });
  rings.push({ y: yTop, rFn: () => 1.38 });
  for (let i = 1; i <= 10; i++) {
    const u = i / 10;
    rings.push({ y: yTop - u * 0.72, rFn: () => 1.38 + Math.pow(u, 0.92) * 0.72 });
  }
  for (let i = 1; i <= 12; i++) {
    const u = i / 12;
    const y = 1.40 - u * 0.56;
    const lobeEnv = Math.sin(u * Math.PI);
    const groove = Math.exp(-Math.pow((u - 0.5) / 0.16, 2)) * 0.06;
    rings.push({ y, rFn: (phi) => 2.10 + lobeEnv * 0.24 * Math.cos(3 * phi) - groove });
  }
}

/** Cône de raccord tri-lobe (<= 40°) entre la couronne et la collerette. */
export function appendDomeConeRings(rings, { yStart, drop, collarR, steps = 16 }) {
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const y = yStart - u * drop;
    const lobeFade = Math.pow(1 - u, 1.5);
    const rBase = 2.10 * (1 - u) + collarR * u;
    rings.push({ y, rFn: (phi) => rBase + lobeFade * 0.14 * Math.cos(3 * phi) });
  }
}

/** Deux bagues de collerette en bas de cône. */
export function appendDomeCollarRings(rings, { collarR }) {
  rings.push({ y: -0.60, rFn: () => collarR + 0.06 });
  rings.push({ y: -0.68, rFn: () => collarR - 0.04 });
}

/**
 * Extrémité du dôme : tige filetée mâle pour embout TPU vissé, ou cône de pointe
 * imprimable. Renvoie l'ordonnée de fin de profil.
 *
 * `shoulderGap` n'est utile qu'en tige filetée : les moitiés collées gardent l'écart
 * fixe de 0,03, la pièce d'un seul tenant l'élargit avec le raccord.
 */
export function appendDomeTipRings(rings, {
  screwed,
  stud,
  collarR,
  tipR,
  tipStartY,
  ySeat,
  shoulderGap
}) {
  if (screwed) {
    return appendThreadedStudRings(rings, {
      ySeat,
      collarR,
      tipR,
      stud,
      ...(shoulderGap ? { shoulderGap } : {})
    });
  }
  for (let i = 1; i <= 14; i++) {
    const u = i / 14;
    const y = -0.68 + u * (tipStartY - (-0.68));
    const rBase = (collarR - 0.02) * (1 - u) + tipR * u;
    rings.push({ y, rFn: () => Math.max(0.08, rBase) });
  }
  const tipDomeH = tipR * 0.92;
  for (let i = 1; i < 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    rings.push({ y: tipStartY - tipDomeH * Math.sin(a), rFn: () => Math.max(0.02, tipR * Math.cos(a)) });
  }
  return tipStartY - tipDomeH;
}
