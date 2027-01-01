// Fonctions pures de persistance des réglages : aucun require('electron') ici,
// pour que le module soit testable sous `node --test` hors application.
const pkg = require('../package.json');

const VALID_ZONES = new Set(['neck', 'shoulders', 'lumbar', 'foot', 'legs']);
const VALID_SLICERS = new Set(['bambu', 'orca', 'prusa', 'cura', 'creality', 'generic']);
const VALID_LOCALES = new Set(['fr', 'en', 'es', 'de']);
const VALID_UNIT_SYSTEMS = new Set(['metric', 'imperial']);
const INTENSITY_STEPS = [15, 55, 95];
const SCALE_STEPS = [80, 100, 120];
const CLEARANCE_STEPS = [0.15, 0.25, 0.40];

function snapStep(steps, raw, fallback) {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  let best = steps[0];
  let bestDist = Math.abs(steps[0] - num);
  for (let i = 1; i < steps.length; i++) {
    const d = Math.abs(steps[i] - num);
    if (d < bestDist) {
      bestDist = d;
      best = steps[i];
    }
  }
  return best;
}

function getDefaultSettings() {
  return {
    version: pkg.version || '1.3.1',
    theme: 'light',
    locale: 'fr',
    unitSystem: 'metric',
    zoneId: 'neck',
    mode: 'self',
    legsContact: 'rigid',
    legsBearings: false,
    lumbarContact: 'rigid',
    intensity: 55,
    scale: 100,
    assemblyMode: 'monobloc',
    // L'option « 1 pièce (direct) » a été retirée : les modèles sécables sont toujours
    // livrés en 2 moitiés à coller (getEffectiveSplitKind décide du type de coupe).
    // La découpe n'est plus une clé de fichier : elle est forcée côté renderer.
    threadClearance: 0.25,
    padPockets: false,
    dimensionsVisible: true,
    explodedView: false,
    color: '#3b4650',
    wireframe: false,
    autoRotate: true,
    selectedSlicer: 'bambu',
    // Les trois engagements de sécurité ne sont jamais restaurés : validation explicite
    // requise à chaque session (même règle que src/state/persistence.js).
    safetyAccepted: false,
  };
}

function sanitizeSettings(raw) {
  const defaults = getDefaultSettings();
  if (!raw || typeof raw !== 'object') return defaults;
  const legsContact = raw.legsContact === 'tpu' ? 'tpu' : defaults.legsContact;
  const color = typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color)
    ? (raw.color.toLowerCase() === '#517c6a' ? '#3b4650' : raw.color)
    : defaults.color;
  return {
    version: pkg.version || defaults.version,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    locale: typeof raw.locale === 'string' && VALID_LOCALES.has(raw.locale) ? raw.locale : defaults.locale,
    unitSystem: typeof raw.unitSystem === 'string' && VALID_UNIT_SYSTEMS.has(raw.unitSystem) ? raw.unitSystem : defaults.unitSystem,
    zoneId: typeof raw.zoneId === 'string' && VALID_ZONES.has(raw.zoneId) ? raw.zoneId : defaults.zoneId,
    mode: raw.mode === 'partner' ? 'partner' : 'self',
    legsContact,
    // Roulements 6901 réservés au tambour rigide : contact TPU ⇒ roulements désactivés.
    legsBearings: legsContact === 'rigid' && raw.legsBearings === true ? true : defaults.legsBearings,
    lumbarContact: raw.lumbarContact === 'tpu' ? 'tpu' : defaults.lumbarContact,
    intensity: snapStep(INTENSITY_STEPS, raw.intensity, defaults.intensity),
    scale: snapStep(SCALE_STEPS, raw.scale, defaults.scale),
    assemblyMode: raw.assemblyMode === 'screw' ? 'screw' : 'monobloc',
    threadClearance: snapStep(CLEARANCE_STEPS, raw.threadClearance, defaults.threadClearance),
    padPockets: raw.padPockets === true ? true : defaults.padPockets,
    dimensionsVisible: typeof raw.dimensionsVisible === 'boolean' ? raw.dimensionsVisible : defaults.dimensionsVisible,
    explodedView: typeof raw.explodedView === 'boolean' ? raw.explodedView : defaults.explodedView,
    color,
    wireframe: typeof raw.wireframe === 'boolean' ? raw.wireframe : defaults.wireframe,
    autoRotate: typeof raw.autoRotate === 'boolean' ? raw.autoRotate : defaults.autoRotate,
    selectedSlicer: typeof raw.selectedSlicer === 'string' && VALID_SLICERS.has(raw.selectedSlicer)
      ? raw.selectedSlicer
      : defaults.selectedSlicer,
    safetyAccepted: false,
  };
}

module.exports = { getDefaultSettings, sanitizeSettings, snapStep };
