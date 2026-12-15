/**
 * État applicatif partagé et configuration des curseurs discrets.
 */

export const STEP_CONFIG = {
  intensity: {
    stateKey: 'intensity',
    values: [15, 55, 95],
    displayLabels: ['Large & Doux', 'Équilibré', 'Ciblé & Ferme'],
    sliderId: 'slider-intensity',
    labelsId: 'labels-intensity',
    activeClass: 'py-1.5 font-semibold text-brand-700 dark:text-brand-300',
    inactiveClass: 'py-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
  },
  scale: {
    stateKey: 'scale',
    values: [80, 100, 120],
    displayLabels: ['Compact (S)', 'Standard (M)', 'Large (L)'],
    sliderId: 'slider-scale',
    labelsId: 'labels-scale',
    activeClass: 'py-1.5 font-semibold text-brand-700 dark:text-brand-300',
    inactiveClass: 'py-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
  },
  clearance: {
    stateKey: 'threadClearance',
    values: [0.15, 0.25, 0.40],
    displayLabels: ['0,15 mm', '0,25 mm', '0,40 mm'],
    sliderId: 'slider-clearance',
    valId: 'val-clearance',
    labelsId: 'labels-clearance',
    activeClass: 'py-1.5 font-semibold text-clay-600 dark:text-clay-400',
    inactiveClass: 'py-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
  }
};

export function nearestStepIndex(values, raw) {
  const num = Number(raw);
  if (!Number.isFinite(num)) return 1;
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < values.length; i++) {
    const d = Math.abs(values[i] - num);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/** Indicateurs de vue mutables partagés hors de `state` (sérialisés explicitement). */
export const viewState = {
  dimensionsVisible: true
};

/** État unique de l'application, muté en place. */
export const state = {
  zoneId: 'neck',
  mode: 'self', // 'self' | 'partner'
  legsContact: 'rigid', // 'tpu' | 'rigid' — matière du tambour des jambes
  legsBearings: false, // roulements 6901 dans le tambour rigide
  lumbarContact: 'rigid', // 'tpu' | 'rigid' — matière du tambour lombaire partenaire
  locale: 'fr', // langue de l'interface (fr | en | es | de)
  unitSystem: 'metric', // unités d'affichage (metric | imperial)
  intensity: 55, // 15 | 55 | 95 (3 crans)
  scale: 100,    // 80 | 100 | 120 (3 crans)
  assemblyMode: 'monobloc', // 'monobloc' | 'screw'
  splitMode: 'split',      // toujours 2 moitiés à coller (l'option 1 pièce a été retirée)
  threadClearance: 0.25,    // 0.15 | 0.25 | 0.40 mm (3 crans)
  padPockets: false,        // empreintes antidérapantes (berceau sous-occipital uniquement)
  explodedView: false,
  color: '#3b4650',
  wireframe: false,
  autoRotate: true,
  safetyAccepted: false,
  selectedSlicer: 'bambu',
  theme: 'light' // 'light' | 'dark'
};

