/**
 * Persistance portable des réglages (settings/settings.json + localStorage).
 */
import { ZONES } from '../data/zones.js';
import { isSupportedLocale } from '../i18n/index.js';
import { isSupportedUnitSystem } from '../i18n/units.js';
import { state, STEP_CONFIG, nearestStepIndex, viewState } from './store.js';

let persistedLocale = null;
let settingsAppliedHook = null;
let settingsLoaded = false;
let saveSettingsTimer = null;

/** Locale réellement enregistrée (réglages ou fichier), `null` si rien n'a été choisi. */
export function getPersistedLocale() {
  return persistedLocale;
}

/** Branche `enforceAssemblyMode()` (défini dans `src/app.js`) au chargement des réglages. */
export function setSettingsAppliedHook(hook) {
  settingsAppliedHook = hook;
}

/** Autorise les sauvegardes différées une fois l'initialisation terminée. */
export function markSettingsLoaded() {
  settingsLoaded = true;
}

const SETTINGS_STORAGE_KEY = 'ergosculpt-settings-v1';
const THEME_STORAGE_KEY = 'ergosculpt-theme';

function getSerializableSettings() {
  return {
    theme: state.theme,
    locale: state.locale,
    unitSystem: state.unitSystem,
    zoneId: state.zoneId,
    mode: state.mode,
    legsContact: state.legsContact,
    legsBearings: state.legsBearings,
    lumbarContact: state.lumbarContact,
    intensity: state.intensity,
    scale: state.scale,
    assemblyMode: state.assemblyMode,
    threadClearance: state.threadClearance,
    padPockets: state.padPockets,
    dimensionsVisible: viewState.dimensionsVisible,
    explodedView: state.explodedView,
    color: state.color,
    wireframe: state.wireframe,
    autoRotate: state.autoRotate,
    selectedSlicer: state.selectedSlicer
  };
}

function applyLoadedSettings(raw) {
  if (!raw || typeof raw !== 'object') return;
  if (raw.theme === 'dark' || raw.theme === 'light') {
    state.theme = raw.theme;
  }
  if (isSupportedLocale(raw.locale)) {
    state.locale = raw.locale;
    persistedLocale = raw.locale;
  }
  if (isSupportedUnitSystem(raw.unitSystem)) {
    state.unitSystem = raw.unitSystem;
  }
  if (typeof raw.zoneId === 'string' && ZONES.some((z) => z.id === raw.zoneId)) {
    state.zoneId = raw.zoneId;
  }
  if (raw.mode === 'self' || raw.mode === 'partner') {
    state.mode = raw.mode;
  }
  if (raw.legsContact === 'tpu' || raw.legsContact === 'rigid') {
    state.legsContact = raw.legsContact;
  }
  if (typeof raw.legsBearings === 'boolean') {
    state.legsBearings = raw.legsBearings;
  }
  if (raw.lumbarContact === 'tpu' || raw.lumbarContact === 'rigid') {
    state.lumbarContact = raw.lumbarContact;
  }
  if (state.legsContact !== 'rigid') {
    state.legsBearings = false;
  }
  if (raw.intensity !== undefined) {
    const idx = nearestStepIndex(STEP_CONFIG.intensity.values, raw.intensity);
    state.intensity = STEP_CONFIG.intensity.values[idx];
  }
  if (raw.scale !== undefined) {
    const idx = nearestStepIndex(STEP_CONFIG.scale.values, raw.scale);
    state.scale = STEP_CONFIG.scale.values[idx];
  }
  if (raw.assemblyMode === 'monobloc' || raw.assemblyMode === 'screw') {
    state.assemblyMode = raw.assemblyMode;
  }
  // Le mode 1 pièce n'existe plus : on restaure toujours la découpe en 2 moitiés
  // (les modèles qui ne peuvent pas être coupés restent en 1 pièce d'eux-mêmes).
  state.splitMode = 'split';
  if (typeof raw.threadClearance !== 'undefined') {
    const idx = nearestStepIndex(STEP_CONFIG.clearance.values, raw.threadClearance);
    state.threadClearance = STEP_CONFIG.clearance.values[idx];
  }
  if (typeof raw.padPockets === 'boolean') {
    state.padPockets = raw.padPockets;
  }
  if (typeof raw.dimensionsVisible === 'boolean') {
    viewState.dimensionsVisible = raw.dimensionsVisible;
  }
  if (typeof raw.explodedView === 'boolean') {
    state.explodedView = raw.explodedView;
  }
  if (settingsAppliedHook) settingsAppliedHook();
  if (typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color)) {
    state.color = raw.color.toLowerCase() === '#517c6a' ? '#3b4650' : raw.color;
  }
  if (typeof raw.wireframe === 'boolean') {
    state.wireframe = raw.wireframe;
  }
  if (typeof raw.autoRotate === 'boolean') {
    state.autoRotate = raw.autoRotate;
  }
  if (typeof raw.selectedSlicer === 'string' && ['bambu', 'orca', 'prusa', 'cura', 'creality', 'generic'].includes(raw.selectedSlicer)) {
    state.selectedSlicer = raw.selectedSlicer;
  }
  // Mentions & Sécurité ne sont jamais persistées (validation explicite requise à chaque session)
  state.safetyAccepted = false;
}

export function flushSaveSettings() {
  if (!settingsLoaded) return;
  const payload = getSerializableSettings();
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
    localStorage.setItem(THEME_STORAGE_KEY, payload.theme);
  } catch (_) {}
  if (window.ergoSculptStorage && typeof window.ergoSculptStorage.saveSettings === 'function') {
    window.ergoSculptStorage.saveSettings(payload).catch(() => {});
  }
}

export function scheduleSaveSettings() {
  if (!settingsLoaded) return;
  if (saveSettingsTimer) clearTimeout(saveSettingsTimer);
  saveSettingsTimer = setTimeout(() => {
    saveSettingsTimer = null;
    flushSaveSettings();
  }, 200);
}

export async function loadPersistedSettings() {
  let loaded = null;
  if (window.ergoSculptStorage && typeof window.ergoSculptStorage.loadSettings === 'function') {
    try {
      loaded = await window.ergoSculptStorage.loadSettings();
    } catch (_) {}
  }
  if (!loaded) {
    try {
      const rawJson = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (rawJson) loaded = JSON.parse(rawJson);
    } catch (_) {}
  }
  if (!loaded) {
    try {
      const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (storedTheme === 'dark' || storedTheme === 'light') {
        loaded = { theme: storedTheme };
      }
    } catch (_) {}
  }
  if (loaded) {
    applyLoadedSettings(loaded);
  }
}
