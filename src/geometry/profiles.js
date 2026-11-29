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
