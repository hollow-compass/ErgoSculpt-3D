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
