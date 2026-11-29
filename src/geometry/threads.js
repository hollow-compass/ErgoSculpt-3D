/**
 * Filetage hélicoïdal imprimable (profil, enveloppe, jeu réglable).
 * Module pur : aucune dépendance Three.js ni DOM.
 */

// Smooth 45-degree printable coarse thread wave in [-1, +1]
export function threadWave(phase) {
  const s = Math.sin(phase * Math.PI * 2) * 1.18;
  return Math.max(-0.86, Math.min(0.86, s)) / 0.86;
}

export function threadEnvelope(u) {
  if (u <= 0 || u >= 1) return 0;
  if (u < 0.12) return u / 0.12;
  if (u > 0.88) return (1 - u) / 0.12;
  return 1;
}

export function getThreadSpecs(baseRadius, scaleFactor, clearanceMm = 0.25) {
  const mmUnit = 18 * scaleFactor;
  const threadPitch = 2.4 / mmUnit; // Pas imprimable ~2,4 mm
  const clearance = (clearanceMm || 0.25) / mmUnit; // Jeu radial exact en mm
  const studMajor = Math.max(0.28, Math.min(0.62, baseRadius * 0.56));
  const threadAmp = Math.min(0.42 / mmUnit, studMajor * 0.15);
  const studLength = Math.max(0.46, Math.min(0.76, baseRadius * 0.72));
  return {
    studMajor,
    studCore: studMajor - 2 * threadAmp,
    threadPitch,
    threadAmp,
    studLength,
    clearance
  };
}

/**
 * Anneaux d'une tige filetée mâle en bout de profil : raccord conique, assise, bague
 * de racine, pas hélicoïdal et amorces de pointe. Pousse dans `rings` et renvoie
 * l'ordonnée de fin de profil.
 *
 * `shoulderGap` est l'écart entre l'assise et la bague de racine : fixe (0,03) pour
 * les moitiés collées, proportionnel au raccord pour les pièces d'un seul tenant.
 * Il est reçu comme fonction de `rMinor` pour que la racine ne soit calculée qu'ici.
 */
export function appendThreadedStudRings(rings, {
  ySeat,
  collarStartY = -0.68,
  collarR,
  tipR,
  stud,
  shoulderGap = () => 0.03,
  taperSteps = 10,
  threadSteps = 44
}) {
  for (let i = 1; i <= taperSteps; i++) {
    const u = i / taperSteps;
    rings.push({ y: collarStartY + u * (ySeat - collarStartY), rFn: () => (collarR - 0.02) * (1 - u) + tipR * u });
  }
  const rMid = stud.studMajor - stud.threadAmp;
  const rMinor = Math.max(0.14, stud.studMajor - 2 * stud.threadAmp);
  rings.push({ y: ySeat, rFn: () => Math.max(rMinor + 0.02, tipR - 0.02) });
  rings.push({ y: ySeat - shoulderGap(rMinor), rFn: () => rMinor });

  const dMin = 0.04;
  const dMax = Math.max(0.18, stud.studLength - 0.03);
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const dist = dMin + u * (dMax - dMin);
    const env = threadEnvelope(u);
    rings.push({
      y: ySeat - dist,
      rFn: (phi) => rMid + stud.threadAmp * env * threadWave(dist / stud.threadPitch + phi / (Math.PI * 2))
    });
  }
  rings.push({ y: ySeat - stud.studLength, rFn: () => Math.max(0.05, rMinor * 0.72) });
  rings.push({ y: ySeat - stud.studLength - 0.02, rFn: () => Math.max(0.025, rMinor * 0.34) });
  return ySeat - stud.studLength - 0.04;
}
