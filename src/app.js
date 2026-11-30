import {
  ACESFilmicToneMapping,
  Box3,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  GridHelper,
  Group,
  HemisphereLight,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PCFShadowMap,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShadowMaterial,
  Sphere,
  Vector3,
  WebGLRenderer,
} from 'three';
import { initLocale, translateTree, watchTranslations, collectTranslatableStrings, findMissingTranslations, getLocale, isSupportedLocale, LOCALES, setLocale, t, fmtNum } from './i18n/index.js';
import { initUnitSystem, setUnitSystem, getUnitSystem, isSupportedUnitSystem, fmtLength, fmtPlateDims, displayFieldValue, parseLengthToMm, unitStep, unitLabel } from './i18n/units.js';
import { slug } from './i18n/slug.js';

/** Nom de fichier exporté : libellé localisé puis translittéré en ASCII. */
const fileSlug = (frText) => slug(t(frText));
import { ZONES, isScrewOnlyModel } from './data/zones.js';
import { buildBinaryStl } from './export/stl.js';
import { buildZip } from './export/zip.js';
import { build3mfObjectXml as build3mfMeshObjectXml, escapeXml as escapeXmlValue } from './export/three-mf.js';
import { DEFAULT_PLATE_MARGIN_MM, DEFAULT_ROW_WIDTH_MM, DEFAULT_UNIT_GAP_MM, evaluatePlateFit, getUsablePlateArea, packUnitsOnPlate } from './export/plate.js';
import { attributionLine, licenseFileName, licenseLegalUrl, licenseMetadata, modelLicenseText, stlHeader } from './license/models.js';
import { getThreadSpecs as buildThreadSpecs } from './geometry/threads.js';
import { createSculptedRevolutionGeometry, createThreadedCapGeometry, createRigidThreadedBossGeometry } from './geometry/shells.js';
import { VARIANTS } from './geometry/variants.js';
import { createSculptedTube } from './geometry/tube.js';
import { flatKeyProfileFn, createAlignmentDowelMesh, appendSocketRings, rayHitsSolid, findBlockedDowelsInPieces } from './geometry/dowels.js';
import { DOWEL_DIAMETER_MM, DOWEL_BORE_DEPTH_MM, DOWEL_CLEARANCE_MM, TRANSVERSE_KEY_FLAT_FRAC, KEY_AZIMUTH_HALF_A, KEY_AZIMUTH_HALF_B } from './geometry/dowel-specs.js';
import { setGeometryMaterial } from './geometry/material.js';
import { collectExportUnits as collectNamedUnits, addTriTo, makeBounds } from './export/units.js';
import { findInvalidUnits } from './export/validation.js';
import { build3mfArchive } from './export/pipeline.js';
import { buildSeparatedZipArchive } from './export/zip-pipeline.js';

    /**
     * ============================================================================
     * DATA & BIOMECHANICAL RULESET (WELLNESS & RELAXATION POSITIONING)
     * ============================================================================
     */


    /**
     * ============================================================================
     * APPLICATION STATE & 3-STEP DISCRETE SLIDER CONFIGURATION
     * ============================================================================
     */
    const STEP_CONFIG = {
      intensity: {
        stateKey: 'intensity',
        values: [15, 55, 95],
        displayLabels: ['Large & Doux', 'Équilibré', 'Ciblé & Ferme'],
        sliderId: 'slider-intensity',
        valId: 'val-intensity',
        labelsId: 'labels-intensity',
        activeClass: 'py-1.5 font-semibold text-brand-700 dark:text-brand-300',
        inactiveClass: 'py-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
      },
      scale: {
        stateKey: 'scale',
        values: [80, 100, 120],
        displayLabels: ['Compact (S)', 'Standard (M)', 'Large (L)'],
        sliderId: 'slider-scale',
        valId: 'val-scale',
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

    function nearestStepIndex(values, raw) {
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

    // Locale réellement enregistrée (réglages ou fichier) : `null` tant que rien
    // n'a été choisi, pour laisser `initLocale` suivre `navigator.languages`.
    let persistedLocale = null;

    const state = {
      zoneId: 'neck',
      mode: 'self', // 'self' | 'partner'
      legsContact: 'tpu', // 'tpu' | 'rigid' — matière du tambour des jambes
      legsBearings: false, // roulements 6901 dans le tambour rigide
      locale: 'fr', // langue de l'interface (fr | en | es | de)
      unitSystem: 'metric', // unités d'affichage (metric | imperial)
      intensity: 55, // 15 | 55 | 95 (3 crans)
      scale: 100,    // 80 | 100 | 120 (3 crans)
      assemblyMode: 'monobloc', // 'monobloc' | 'screw'
      splitMode: 'split',      // toujours 2 moitiés à coller (l'option 1 pièce a été retirée)
      threadClearance: 0.25,    // 0.15 | 0.25 | 0.40 mm (3 crans)
      padPockets: false,        // empreintes antidérapantes (berceau sous-occipital uniquement)
      viewPose: 'usage',        // 'usage' | 'print'
      explodedView: false,
      color: '#517c6a',
      wireframe: false,
      autoRotate: true,
      safetyAccepted: false,
      selectedSlicer: 'bambu',
      theme: 'light', // 'light' | 'dark'
      plateWidth: 0,  // 0 = automatique (225 mm) — sinon cotes du plateau en mm
      plateDepth: 0,
      plateHeight: 0
    };

    /** Filetage : le module de géométrie reçoit le jeu choisi dans l'interface. */
    function getThreadSpecs(baseRadius, scaleFactor) {
      return buildThreadSpecs(baseRadius, scaleFactor, state.threadClearance || 0.25);
    }

    /**
     * ============================================================================
     * PORTABLE SETTINGS PERSISTENCE (settings/settings.json + localStorage fallback)
     * ============================================================================
     */
    const SETTINGS_STORAGE_KEY = 'ergosculpt-settings-v1';
    const THEME_STORAGE_KEY = 'ergosculpt-theme';
    let settingsLoaded = false;
    let saveSettingsTimer = null;

    function getSerializableSettings() {
      return {
        theme: state.theme,
        locale: state.locale,
        unitSystem: state.unitSystem,
        zoneId: state.zoneId,
        mode: state.mode,
        legsContact: state.legsContact,
        legsBearings: state.legsBearings,
        intensity: state.intensity,
        scale: state.scale,
        assemblyMode: state.assemblyMode,
        splitMode: state.splitMode,
        threadClearance: state.threadClearance,
        padPockets: state.padPockets,
        color: state.color,
        wireframe: state.wireframe,
        autoRotate: state.autoRotate,
        selectedSlicer: state.selectedSlicer,
        plateWidth: state.plateWidth,
        plateDepth: state.plateDepth,
        plateHeight: state.plateHeight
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
      enforceAssemblyMode();
      if (typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color)) {
        state.color = raw.color;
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
      const plateDims = [raw.plateWidth, raw.plateDepth, raw.plateHeight];
      if (plateDims.every((v) => Number.isFinite(v) && v >= 50 && v <= 1000)) {
        state.plateWidth = Math.round(raw.plateWidth);
        state.plateDepth = Math.round(raw.plateDepth);
        state.plateHeight = Math.round(raw.plateHeight);
      } else {
        state.plateWidth = 0;
        state.plateDepth = 0;
        state.plateHeight = 0;
      }
      // Mentions & Sécurité ne sont jamais persistées (validation explicite requise à chaque session)
      state.safetyAccepted = false;
    }

    function flushSaveSettings() {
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

    function scheduleSaveSettings() {
      if (!settingsLoaded) return;
      if (saveSettingsTimer) clearTimeout(saveSettingsTimer);
      saveSettingsTimer = setTimeout(() => {
        saveSettingsTimer = null;
        flushSaveSettings();
      }, 200);
    }

    async function loadPersistedSettings() {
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

    /**
     * ============================================================================
     * RUNTIME TARGET (desktop Electron vs navigateur)
     * ============================================================================
     * Une seule détection, un seul attribut : `data-runtime` sur <html>. Le préload
     * Electron expose `window.ergoSculptStorage` ; son absence signifie « version web ».
     */
    const IS_DESKTOP_RUNTIME = typeof window !== 'undefined' && !!window.ergoSculptStorage;
    const WEB_PILL_STORAGE_KEY = 'ergosculpt.webPillDismissed';

    function initRuntimeChrome() {
      if (typeof document === 'undefined') return;
      document.documentElement.dataset.runtime = IS_DESKTOP_RUNTIME ? 'desktop' : 'web';

      const hint = document.getElementById('settings-storage-hint');
      if (hint) {
        hint.textContent = IS_DESKTOP_RUNTIME
          ? 'Vos réglages sont enregistrés dans le fichier settings/settings.json, à côté de l’application.'
          : 'Version web : vos réglages sont conservés dans ce navigateur (stockage local) et ne quittent pas votre appareil.';
      }

      const pill = document.getElementById('web-pill');
      if (pill) {
        let dismissed = false;
        try { dismissed = localStorage.getItem(WEB_PILL_STORAGE_KEY) === '1'; } catch { dismissed = false; }
        const show = !IS_DESKTOP_RUNTIME && !dismissed;
        pill.classList.toggle('hidden', !show);
        pill.classList.toggle('flex', show);
      }
    }

    function dismissWebPill() {
      try { localStorage.setItem(WEB_PILL_STORAGE_KEY, '1'); } catch { /* stockage refusé : masquage visuel seul */ }
      const pill = document.getElementById('web-pill');
      if (pill) {
        pill.classList.add('hidden');
        pill.classList.remove('flex');
      }
    }

    /**
     * ============================================================================
     * SOUTIEN DU PROJET (lien statique, aucun SDK, aucun cookie)
     * ============================================================================
     * Renseigner ici l'URL PayPal hébergée (ou `paypal.me/<compte>`) pour afficher le
     * bouton d'en-tête, la carte « Soutenir le projet » et la modal associée.
     * Laissée vide : aucune interface de don n'apparaît (aucun bouton mort).
     * Seules les URL `https://` sont acceptées — la valeur est une constante du bundle,
     * jamais lue depuis l'URL de la page (aucune injection possible).
     */
    const DONATION_URL = '';

    function initDonation() {
      if (typeof document === 'undefined') return;
      const url = DONATION_URL.trim();
      if (!url) return;
      if (!/^https:\/\/[^\s"'<>]+$/i.test(url)) {
        console.warn('[Don] URL ignorée : seules les URL https:// sont acceptées.');
        return;
      }
      const btn = document.getElementById('btn-donate');
      if (btn) {
        btn.href = url;
        btn.classList.remove('hidden');
        btn.classList.add('inline-flex');
      }
      const modalLink = document.getElementById('donate-modal-link');
      if (modalLink) modalLink.href = url;
      const section = document.getElementById('donate-section');
      if (section) {
        section.classList.remove('hidden');
        section.classList.add('flex');
      }
    }

    function openDonateModal() {
      if (!DONATION_URL.trim()) return;
      openDialogById('donate-modal');
    }

    function closeDonateModal() {
      const modal = document.getElementById('donate-modal');
      if (modal) {
        modal.classList.add('hidden');
        onDialogClose(modal);
      }
    }

    /**
     * Licence des modèles exportés (CC BY-SA 4.0). Le texte vient de
     * `src/license/models.js`, seule source de vérité — jamais dupliqué en HTML.
     */
    function renderLicenseModalText() {
      const el = document.getElementById('license-modal-text');
      if (el) {
        const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
        const profile = zone[state.mode];
        el.textContent = modelLicenseText(getLocale(), { title: t(profile.title) });
      }
      const link = document.getElementById('license-modal-link');
      if (link) link.href = licenseLegalUrl(getLocale());
    }

    function openLicenseModal() {
      renderLicenseModalText();
      openDialogById('license-modal');
    }

    function closeLicenseModal() {
      const modal = document.getElementById('license-modal');
      if (modal) {
        modal.classList.add('hidden');
        onDialogClose(modal);
      }
    }

    /**
     * Accessibilité des modales : focus déplacé à l'ouverture, piège de tabulation,
     * retour du focus sur l'élément déclencheur à la fermeture.
     */
    const DIALOG_IDS = ['slicer-modal', 'stl-params-modal', 'changelog-modal', 'donate-modal', 'plate-modal', 'license-modal'];
    let dialogReturnFocus = null;

    function dialogFocusables(modal) {
      return Array.from(modal.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((el) => el.offsetParent !== null || el === document.activeElement);
    }

    function openDialogById(id) {
      const modal = document.getElementById(id);
      if (!modal) return null;
      const anotherOpen = DIALOG_IDS.some((other) => {
        const el = document.getElementById(other);
        return el && el !== modal && !el.classList.contains('hidden');
      });
      if (!anotherOpen) dialogReturnFocus = document.activeElement;
      modal.classList.remove('hidden');
      const focusables = dialogFocusables(modal);
      if (focusables.length) {
        const target = focusables[0];
        target.focus({ preventScroll: true });
        // Repli si le navigateur n'a pas encore recalculé la mise en page (ou si
        // requestAnimationFrame est suspendu dans un onglet en arrière-plan).
        if (document.activeElement !== target) {
          requestAnimationFrame(() => target.focus({ preventScroll: true }));
        }
      }
      return modal;
    }

    function onDialogClose(modal) {
      if (!modal) return;
      const anotherOpen = DIALOG_IDS.some((other) => {
        const el = document.getElementById(other);
        return el && el !== modal && !el.classList.contains('hidden');
      });
      if (anotherOpen) return;
      const target = dialogReturnFocus;
      dialogReturnFocus = null;
      if (target && typeof target.focus === 'function' && document.contains(target)) {
        target.focus({ preventScroll: true });
      }
    }

    /**
     * Changement de langue manuel : on persiste le choix (localStorage + réglages) puis
     * on recharge. Le DOM courant est déjà dans l'ancienne langue et le texte français
     * sert de clé : recharger repart d'une page propre, sans mélange de langues.
     */
    function changeLocale(locale) {
      const next = isSupportedLocale(locale) ? locale : 'fr';
      setLocale(next, { persist: true });
      state.locale = next;
      try { flushSaveSettings(); } catch { /* pas encore chargé : localStorage suffit */ }
      if (typeof location !== 'undefined' && typeof location.reload === 'function') {
        location.reload();
      }
    }

    /**
     * Changement d'unités d'affichage (mm / in) : persistance puis rechargement, comme
     * la langue — les cotes et le plateau sont ensuite rendus dans la nouvelle unité.
     * Les fichiers exportés restent en millimètres.
     */
    function changeUnitSystem(unitSystem) {
      const next = isSupportedUnitSystem(unitSystem) ? unitSystem : 'metric';
      setUnitSystem(next, { persist: true });
      state.unitSystem = next;
      try { flushSaveSettings(); } catch { /* pas encore chargé */ }
      if (typeof location !== 'undefined' && typeof location.reload === 'function') {
        location.reload();
      }
    }

    function updateUnitSelector() {
      const select = document.getElementById('unit-select');
      if (!select) return;
      // Les libellés (`mm` / `in`) et les valeurs (`metric` / `imperial`) sont déjà
      // posés dans le DOM : ne pas les réécrire, sous peine de perdre l'association.
      select.value = getUnitSystem();
    }

    /**
     * Le sélecteur n'apparaît qu'à partir de DEUX langues réellement disponibles.
     * Ajouter un dictionnaire (en/es/de) l'affiche sans autre modification.
     */
    function updateLocaleSelector() {
      const select = document.getElementById('locale-select');
      if (!select) return;
      const available = Object.entries(LOCALES)
        .filter(([code, meta]) => code === 'fr' || (meta.dict && Object.keys(meta.dict).length > 0))
        .map(([code]) => code);
      select.value = getLocale();
      select.classList.toggle('hidden', available.length < 2);
      select.classList.toggle('inline-flex', available.length >= 2);
      for (const option of select.options) {
        option.hidden = !available.includes(option.value);
      }
    }

    /**
     * ============================================================================
     * DAY / NIGHT THEME CONTROLLER
     * ============================================================================
     */
    function initTheme() {
      applyTheme(state.theme, false);
    }

    function applyTheme(theme, persist = true) {
      const isDark = theme === 'dark';
      state.theme = isDark ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', isDark);

      const moonIcon = document.getElementById('theme-icon-moon');
      const sunIcon = document.getElementById('theme-icon-sun');
      const label = document.getElementById('theme-label');
      const btn = document.getElementById('btn-theme-toggle');

      if (moonIcon) moonIcon.classList.toggle('hidden', isDark);
      if (sunIcon) sunIcon.classList.toggle('hidden', !isDark);
      if (label) label.textContent = isDark ? 'Mode jour' : 'Mode nuit';
      if (btn) btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');

      if (persist) {
        scheduleSaveSettings();
      }

      applyThreeTheme(isDark);
    }

    function toggleTheme() {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
    }

    /**
     * ============================================================================
     * INLINE SAFETY & RESPONSIBILITY LOCK LOGIC
     * ============================================================================
     */
    function isSafetyValid() {
      const c1 = Boolean(document.getElementById('chk-medical')?.checked);
      const c2 = Boolean(document.getElementById('chk-anatomy')?.checked);
      const c3 = Boolean(document.getElementById('chk-print')?.checked);
      return c1 && c2 && c3;
    }

    function validateSafetyCheckboxes() {
      const c1 = Boolean(document.getElementById('chk-medical')?.checked);
      const c2 = Boolean(document.getElementById('chk-anatomy')?.checked);
      const c3 = Boolean(document.getElementById('chk-print')?.checked);
      const count = (c1 ? 1 : 0) + (c2 ? 1 : 0) + (c3 ? 1 : 0);
      const allValid = count === 3;

      state.safetyAccepted = allValid;

      const badge = document.getElementById('safety-progress-badge');
      if (badge) {
        badge.textContent = allValid ? '3 / 3 validés ✓' : `${count} / 3 validés`;
        badge.className = allValid
          ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200'
          : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-200/80 dark:bg-amber-900/70 text-amber-900 dark:text-amber-200';
      }

      const lockBanner = document.getElementById('export-lock-banner');
      if (lockBanner) {
        lockBanner.classList.toggle('hidden', allValid);
      }

      const btnStl = document.getElementById('btn-export-stl');
      const btn3mf = document.getElementById('btn-export-3mf');

      if (btnStl) {
        btnStl.disabled = !allValid;
        btnStl.className = allValid
          ? 'py-3 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.99] text-white border border-slate-600/90 transition-all flex items-center justify-center gap-2.5 text-left cursor-pointer'
          : 'py-3 px-3.5 rounded-xl bg-slate-800/60 text-slate-400 border border-slate-700/80 opacity-60 cursor-not-allowed transition-all flex items-center justify-center gap-2.5 text-left';
      }

      if (btn3mf) {
        btn3mf.disabled = !allValid;
        btn3mf.className = allValid
          ? 'py-3 px-3.5 rounded-xl bg-linear-to-r from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 active:scale-[0.99] text-white shadow-lg shadow-brand-900/40 transition-all flex items-center justify-center gap-2.5 text-left cursor-pointer'
          : 'py-3 px-3.5 rounded-xl bg-slate-800/60 text-slate-400 border border-slate-700/80 opacity-60 cursor-not-allowed transition-all flex items-center justify-center gap-2.5 text-left';
      }

      // Si une case vient d'être décochée, ferme aussi toute modale d'export ouverte
      if (!allValid) {
        closeSlicerModal();
        closeStlParamsModal();
      }
    }

    function scrollToSafetySection() {
      switchTab('studio');
      const section = document.getElementById('safety-section');
      if (!section) return;
      section.scrollIntoView({ behavior: 'smooth', block: 'center' });
      section.classList.add('ring-2', 'ring-amber-400', 'ring-offset-2', 'dark:ring-offset-slate-950');
      setTimeout(() => {
        section.classList.remove('ring-2', 'ring-amber-400', 'ring-offset-2', 'dark:ring-offset-slate-950');
      }, 1500);
    }

    function handleExportClick(format = 'stl') {
      validateSafetyCheckboxes();
      if (!isSafetyValid()) {
        scrollToSafetySection();
        showToast(
          t('Validation requise'),
          t('Veuillez cocher les 3 engagements « Mentions & Sécurité » avant de télécharger le fichier 3D.')
        );
        return;
      }

      if (format === '3mf') {
        openSlicerModal();
      } else {
        openStlParamsModal();
      }
    }

    /**
     * ============================================================================
     * STL RECOMMENDED PRINT PARAMETERS MODAL
     * ============================================================================
     */
    function openStlParamsModal() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const isScrewed = state.assemblyMode === 'screw';
      const splitKind = state.splitMode === 'split' ? getEffectiveSplitKind() : 'none';
      const isSplitActive = splitKind !== 'none';
      const materials = getGeneratedPieceMaterials();
      const hasMultipleMaterials = materials.length > 1;
      const formattedRecommended = materials.join(' + ');
      const activeMat = formattedRecommended;

      const perimeters = profile.perimeters || 4;
      const wallThickness = fmtNum(perimeters * 0.4, 1);
      const clearText = `${fmtNum(state.threadClearance, 2)} mm`;
      const alignLabel = splitKind === 'transverse' ? t('goupille centrale à clé') : t('3 goupilles Ø6 mm');

      document.getElementById('stl-param-infill').textContent = isScrewed
        ? t('{infill} (corps) • 15–20% Gyroïde (TPU)', { infill: t(profile.infill) })
        : t(profile.infill);
      document.getElementById('stl-param-perimeters').textContent = isScrewed
        ? t('{n} parois corps (≈ {wall} mm) • 3 parois TPU', { n: perimeters, wall: wallThickness })
        : t('{n} périmètres min. (≈ {wall} mm)', { n: perimeters, wall: wallThickness });
      document.getElementById('stl-param-layer').textContent = isScrewed
        ? t('0,16–0,20 mm (filetage 45°, jeu {clear})', { clear: clearText })
        : isSplitActive
          ? t('0,16–0,20 mm (2 moitiés + collage cyano/époxy)')
          : t('0,20 mm (buse 0,4 mm)');
      document.getElementById('stl-param-supports-val').textContent = isSplitActive
        ? (isScrewed
          ? t('Aucun support — 2 moitiés à plat + {align} • Appuis TPU à plat', { align: alignLabel })
          : t('Aucun support — 2 moitiés à plat + {align}', { align: alignLabel }))
        : isScrewed
          ? t('{supports} • Appuis TPU à plat (sans support)', { supports: t(profile.supports || 'Aucun support') })
          : t(profile.supports || 'Aucun support requis');
      document.getElementById('stl-param-material-label').textContent = hasMultipleMaterials
        ? t('Matériaux recommandés')
        : t('Matériau recommandé');
      document.getElementById('stl-param-material').textContent = activeMat;

      const units = collectExportUnits('all');
      const isMultiObject = units.length > 1;
      renderPlateWarning('stl-plate-warning', units);
      const rigidMatLabel = materials[0] || 'PETG';

      const partsBox = document.getElementById('stl-parts-list-box');
      const partsCountEl = document.getElementById('stl-parts-count-label');
      const partsListEl = document.getElementById('stl-parts-list');
      const btnMono = document.getElementById('stl-btn-monobloc');
      const btnZip = document.getElementById('stl-btn-zip-separated');
      const btnZipLabel = document.getElementById('stl-btn-zip-label');

      if (partsBox) partsBox.classList.toggle('hidden', !isMultiObject);
      if (btnMono) btnMono.classList.toggle('hidden', isMultiObject);
      if (btnZip) btnZip.classList.toggle('hidden', !isMultiObject);

      if (isMultiObject && partsListEl) {
        if (partsCountEl) {
          partsCountEl.textContent = t('{n} objets séparés — réorganisables librement sur le plateau', { n: units.length });
        }
        if (btnZipLabel) {
          btnZipLabel.textContent = t('Télécharger les {n} .STL séparés (.ZIP)', { n: units.length });
        }
        partsListEl.innerHTML = units.map((u, idx) => {
          const isTpu = u.materialRole === 'tpu';
          const dims = formatUnitSize(u);
          const matTag = isTpu
            ? '<span class="px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-clay-400/20 text-clay-600 dark:text-clay-400 shrink-0">TPU 95A</span>'
            : `<span class="px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0">${escapeXml(rigidMatLabel)}</span>`;
          return `
            <button type="button" data-action="confirmSingleUnitStlExport" data-value="${idx}" class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 hover:border-brand-400 dark:hover:border-brand-500 text-left transition-colors cursor-pointer group">
              <div class="min-w-0">
                <div class="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-700 dark:group-hover:text-brand-300">${escapeXml(u.label)}</div>
                <div class="text-[10px] font-mono text-slate-500 dark:text-slate-400">${dims}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                ${matTag}
                <svg class="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-600 dark:group-hover:text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
            </button>
          `;
        }).join('');
      }

      openDialogById('stl-params-modal');
    }

    function closeStlParamsModal() {
      const modal = document.getElementById('stl-params-modal');
      if (modal) {
        modal.classList.add('hidden');
        onDialogClose(modal);
      }
    }

    function confirmStlExport(roleFilter = 'all') {
      if (!isSafetyValid()) {
        closeStlParamsModal();
        scrollToSafetySection();
        return;
      }
      closeStlParamsModal();
      exportSTL(roleFilter);
    }

    function confirmStlZipExport() {
      if (!isSafetyValid()) {
        closeStlParamsModal();
        scrollToSafetySection();
        return;
      }
      closeStlParamsModal();
      exportSeparatedStlZip();
    }

    function confirmSingleUnitStlExport(unitIndex) {
      if (!isSafetyValid()) {
        closeStlParamsModal();
        scrollToSafetySection();
        return;
      }
      exportSingleUnitSTL(unitIndex);
    }

    function copyStlSettingsToClipboard() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const isScrewed = state.assemblyMode === 'screw';
      const splitKind = state.splitMode === 'split' ? getEffectiveSplitKind() : 'none';
      const isSplitActive = splitKind !== 'none';
      const materials = getGeneratedPieceMaterials().join(' + ');
      const perimeters = profile.perimeters || 4;
      const clearText = `${fmtNum(state.threadClearance, 2)} mm`;
      const splitLine = isSplitActive
        ? t('Impression : 2 moitiés à coller ({kind}, cyanoacrylate gel ou époxy 2K)', {
          kind: splitKind === 'transverse'
            ? t('coupe transversale + goupille à clé anti-rotation')
            : t('coupe longitudinale 360° + 3 goupilles d’alignement Ø 6 mm'),
        })
        : t('Impression : 1 pièce directe (sans collage)');

      const summaryText = [
        t('ErgoSculpt 3D — Paramètres d’impression (.STL)'),
        t('Pièce : {title} ({zone})', { title: t(profile.title), zone: t(zone.name) }),
        t('Assemblage : {mode}', {
          mode: isScrewed
            ? t('Embouts vissés TPU (vis mâle rigide, jeu {clear})', { clear: clearText })
            : t('Monobloc'),
        }),
        splitLine,
        t('Remplissage : {value}', {
          value: isScrewed
            ? t('{infill} (corps) / 15-20% Gyroïde (TPU)', { infill: t(profile.infill) })
            : t(profile.infill),
        }),
        t('Périmètres / Parois : {value}', {
          value: isScrewed
            ? t('{n} parois (corps) / 3 parois (TPU)', { n: perimeters })
            : t('{n} minimum', { n: perimeters }),
        }),
        t('Hauteur de couche : {value}', {
          value: isScrewed || isSplitActive ? t('0,16-0,20 mm') : t('0,20 mm'),
        }),
        t('Supports : {value}', {
          value: isSplitActive ? t('Aucun (plan de coupe à plat sur Z = 0)') : t(profile.supports || 'Aucun'),
        }),
        t('Matériau(x) recommandé(s) : {materials}', { materials })
      ].join('\n');

      const tempArea = document.createElement('textarea');
      tempArea.value = summaryText;
      tempArea.setAttribute('readonly', '');
      tempArea.style.position = 'fixed';
      tempArea.style.opacity = '0';
      document.body.appendChild(tempArea);
      tempArea.select();
      try {
        document.execCommand('copy');
        showToast(
          t('Réglages copiés !'),
          t('Remplissage ({infill}) et {n} périmètres copiés dans le presse-papiers.', {
            infill: t(profile.infill),
            n: perimeters,
          })
        );
      } catch (err) {
        showToast(
          t('Copie impossible'),
          t('Veuillez relever manuellement les paramètres affichés ci-dessus.')
        );
      }
      document.body.removeChild(tempArea);
    }

    /**
     * ============================================================================
     * THREE.JS SCENE SETUP & PARAMETRIC GEOMETRY ENGINE
     * ============================================================================
     */
    let scene, camera, renderer, toolGroup, filamentMaterial, tpuMaterial, gridHelper, hemiLight, rimLight, shadowPlane;
    // Vrai quand le contexte WebGL a été refusé : le modèle reste utilisable, l'aperçu non.
    let viewportUnavailable = false;
    let viewportResizeObserver = null;
    // Anti-rebond du rafraîchissement « le modèle rentre-t-il sur le plateau ? ».
    let plateFitTimer = null;
    // Bornes de saisie du plateau (mm) : le clamp est appliqué par `readPlateForm()`.
    const PLATE_MIN_MM = 50;
    const PLATE_MAX_MM = 1000;
    // Unités de la dernière collecte, pour estimer le remplissage du plateau dans la modale.
    let platePreviewUnits = null;
    let dimensionBoundsLocal = null;
    let dimensionsVisible = true;
    let isViewportExpanded = false;
    let isDragging = false;
    let prevPointer = { x: 0, y: 0 };
    let spherical = { radius: 22, theta: 0.65, phi: 1.05 };
    let cameraTarget = { x: 0, y: -1.2, z: 0 };

    function applyThreeTheme(isDark) {
      if (!scene) return;
      if (hemiLight) {
        hemiLight.color.setHex(isDark ? 0xe2e8f0 : 0xffffff);
        hemiLight.groundColor.setHex(isDark ? 0x334155 : 0xcbd5e1);
        hemiLight.intensity = isDark ? 0.92 : 0.78;
      }
      if (rimLight) {
        rimLight.color.setHex(isDark ? 0x94a3b8 : 0xe2e8f0);
        rimLight.intensity = isDark ? 0.75 : 0.45;
      }
      if (shadowPlane && shadowPlane.material) {
        shadowPlane.material.opacity = isDark ? 0.34 : 0.12;
      }
      if (gridHelper) {
        scene.remove(gridHelper);
        if (gridHelper.geometry) gridHelper.geometry.dispose();
        if (Array.isArray(gridHelper.material)) {
          gridHelper.material.forEach((m) => m.dispose());
        } else if (gridHelper.material) {
          gridHelper.material.dispose();
        }
      }
      gridHelper = new GridHelper(
        36,
        36,
        isDark ? 0x64748b : 0x94a3b8,
        isDark ? 0x334155 : 0xcbd5e1
      );
      gridHelper.position.y = -4.2;
      gridHelper.material.opacity = isDark ? 0.65 : 0.45;
      gridHelper.material.transparent = true;
      scene.add(gridHelper);
    }

    /**
     * Scène logique, matériaux et groupe d'outils : créés **sans** WebGL, pour que
     * le modèle se règle et s'exporte même quand l'aperçu 3D n'est pas disponible
     * (contexte refusé, pilote absent). `initThree()` se contente d'ajouter le
     * renderer, les lumières et les contrôles par-dessus.
     */
    function ensureModelGraph() {
      if (!scene) scene = new Scene();
      if (!filamentMaterial) {
        filamentMaterial = new MeshStandardMaterial({
          color: new Color(state.color),
          roughness: 0.40,
          metalness: 0.06,
          wireframe: state.wireframe
        });
        setGeometryMaterial(filamentMaterial);
      }
      if (!tpuMaterial) {
        tpuMaterial = new MeshStandardMaterial({
          color: new Color(getTpuDisplayColor(state.color)),
          roughness: 0.78,
          metalness: 0.02,
          wireframe: state.wireframe
        });
      }
      if (!toolGroup) {
        toolGroup = new Group();
        scene.add(toolGroup);
      }
    }

    function initThree() {
      const container = document.getElementById('viewport-container');
      if (!container) return;
      const width = Math.max(2, container.clientWidth || 600);
      const height = Math.max(2, container.clientHeight || 460);

      ensureModelGraph();
      cameraTarget = new Vector3(0, -1.2, 0);

      camera = new PerspectiveCamera(40, width / height, 0.1, 1000);
      updateCameraPosition();

      renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.domElement.style.position = 'absolute';
      renderer.domElement.style.inset = '0';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.zIndex = '0';
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = PCFShadowMap;
      renderer.toneMapping = ACESFilmicToneMapping;
      renderer.toneMappingExposure = 4;

      container.appendChild(renderer.domElement);

      // Studio Lighting
      hemiLight = new HemisphereLight(0xffffff, 0xcbd5e1, 0.78);
      hemiLight.position.set(0, 30, 0);
      scene.add(hemiLight);

      const keyLight = new DirectionalLight(0xffffff, 0.9);
      keyLight.position.set(16, 28, 20);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 75;
      const d = 20;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      scene.add(keyLight);

      rimLight = new DirectionalLight(0xe2e8f0, 0.45);
      rimLight.position.set(-16, 10, -14);
      scene.add(rimLight);

      // Shadow receiver plane
      const planeGeo = new PlaneGeometry(60, 60);
      const planeMat = new ShadowMaterial({ opacity: 0.12 });
      shadowPlane = new Mesh(planeGeo, planeMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -4.19;
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      // Build Plate Grid + Theme Lighting
      applyThreeTheme(state.theme === 'dark');

      setupViewportControls(renderer.domElement);

      window.addEventListener('resize', onWindowResize);
      if (typeof ResizeObserver !== 'undefined') {
        viewportResizeObserver = new ResizeObserver(() => {
          onWindowResize();
        });
        viewportResizeObserver.observe(container);
      }
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isViewportExpanded) {
          toggleViewportExpand(false);
        }
      });

      rebuild3DModel();
      resetCamera();
      animate();
    }

    /**
     * WebGL refusé : l'aperçu est remplacé par un message, la scène logique et les
     * matériaux sont créés quand même pour que le réglage et l'export continuent.
     */
    function showViewportFallback() {
      viewportUnavailable = true;
      const fallback = document.getElementById('viewport-fallback');
      if (fallback) {
        fallback.classList.remove('hidden');
        fallback.classList.add('flex');
      }
    }

    /**
     * three lève « Error creating WebGL context. » quand le contexte est refusé. Toute
     * autre exception survenue dans `initThree()` est un défaut de l'application et ne
     * doit pas prendre le message du repli WebGL : c'est ce qui a masqué la régression
     * 3.5.7 (`ReferenceError` sur `plateFitTimer`).
     */
    function isWebGLContextError(error) {
      const message = String((error && (error.message || error.name)) || error || '');
      return /webgl|graphics context/i.test(message);
    }

    /**
     * Expose l'échec pour le contrôle de fumée (`scripts/smoke-bundle.cjs`), qui charge
     * le bundle dans Electron et refuse un aperçu absent pour une autre raison que WebGL.
     */
    function reportPreviewFailure(error) {
      if (typeof window === 'undefined') return;
      window.__ergosculptPreviewError = String((error && (error.stack || error.message)) || error || '');
    }

    function updateCameraPosition() {
      const sinPhi = Math.sin(spherical.phi);
      camera.position.x = cameraTarget.x + spherical.radius * sinPhi * Math.sin(spherical.theta);
      camera.position.y = cameraTarget.y + spherical.radius * Math.cos(spherical.phi);
      camera.position.z = cameraTarget.z + spherical.radius * sinPhi * Math.cos(spherical.theta);
      camera.lookAt(cameraTarget);
    }

    function setupViewportControls(domElement) {
      domElement.addEventListener('mousedown', (e) => {
        isDragging = true;
        prevPointer = { x: e.clientX, y: e.clientY };
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        prevPointer = { x: e.clientX, y: e.clientY };

        spherical.theta -= dx * 0.008;
        spherical.phi = Math.max(0.25, Math.min(Math.PI - 0.25, spherical.phi - dy * 0.008));
        updateCameraPosition();
      });

      window.addEventListener('mouseup', () => {
        isDragging = false;
      });

      domElement.addEventListener('wheel', (e) => {
        e.preventDefault();
        spherical.radius = Math.max(9, Math.min(64, spherical.radius + e.deltaY * 0.015));
        updateCameraPosition();
      }, { passive: false });

      let initialPinchDist = null;
      domElement.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          isDragging = true;
          prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        } else if (e.touches.length === 2) {
          isDragging = false;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          initialPinchDist = Math.hypot(dx, dy);
        }
      }, { passive: true });

      domElement.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && isDragging) {
          const dx = e.touches[0].clientX - prevPointer.x;
          const dy = e.touches[0].clientY - prevPointer.y;
          prevPointer = { x: e.touches[0].clientX, y: e.touches[0].clientY };

          spherical.theta -= dx * 0.009;
          spherical.phi = Math.max(0.25, Math.min(Math.PI - 0.25, spherical.phi - dy * 0.009));
          updateCameraPosition();
        } else if (e.touches.length === 2 && initialPinchDist) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          const delta = initialPinchDist - dist;
          spherical.radius = Math.max(9, Math.min(64, spherical.radius + delta * 0.04));
          initialPinchDist = dist;
          updateCameraPosition();
        }
      }, { passive: true });

      domElement.addEventListener('touchend', () => {
        isDragging = false;
        initialPinchDist = null;
      });
    }

    function onWindowResize() {
      const container = document.getElementById('viewport-container');
      if (!container || !renderer || !camera) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width < 2 || height < 2) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
    }

    function toggleDimensions() {
      dimensionsVisible = !dimensionsVisible;
      const button = document.getElementById('btn-dimensions');
      if (button) {
        button.textContent = dimensionsVisible ? 'Cotes ✓' : 'Cotes';
        button.setAttribute('aria-pressed', String(dimensionsVisible));
      }
      updateDimensionsOverlay();
    }

    function updateDimensionsOverlay() {
      if (viewportUnavailable) return;
      const svg = document.getElementById('dimensions-overlay');
      const container = document.getElementById('viewport-container');
      if (!svg || !container || !camera || !toolGroup || !dimensionBoundsLocal) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      const hidden = !dimensionsVisible || state.explodedView || width < 420 || height < 300;
      svg.classList.toggle('hidden', hidden);
      if (hidden) return;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      camera.updateMatrixWorld();

      const box = dimensionBoundsLocal;
      const point = (x, y, z) => {
        const p = toolGroup.localToWorld(new Vector3(x, y, z)).project(camera);
        return { x: (p.x * 0.5 + 0.5) * width, y: (-p.y * 0.5 + 0.5) * height };
      };
      const center3 = box.getCenter(new Vector3());
      const center = point(center3.x, center3.y, center3.z);
      const edges = [
        { axis: 'width', a: point(box.min.x, box.min.y, box.min.z), b: point(box.max.x, box.min.y, box.min.z) },
        { axis: 'depth', a: point(box.max.x, box.min.y, box.min.z), b: point(box.max.x, box.min.y, box.max.z) },
        { axis: 'height', a: point(box.max.x, box.min.y, box.max.z), b: point(box.max.x, box.max.y, box.max.z) },
      ];
      const dims = box.getSize(new Vector3());
      const mmPerLocalUnit = (state.scale / 100) * 18;
      const labels = {
        width: `L ${fmtLength(dims.x * mmPerLocalUnit)}`,
        depth: `P ${fmtLength(dims.z * mmPerLocalUnit)}`,
        height: `H ${fmtLength(dims.y * mmPerLocalUnit)}`,
      };
      for (const edge of edges) {
        const dx = edge.b.x - edge.a.x;
        const dy = edge.b.y - edge.a.y;
        const length = Math.hypot(dx, dy) || 1;
        let nx = -dy / length;
        let ny = dx / length;
        const mx = (edge.a.x + edge.b.x) * 0.5;
        const my = (edge.a.y + edge.b.y) * 0.5;
        if ((mx - center.x) * nx + (my - center.y) * ny < 0) { nx = -nx; ny = -ny; }
        const offset = 16;
        const line = document.getElementById(`dimension-line-${edge.axis}`);
        const label = document.getElementById(`dimension-label-${edge.axis}`);
        line.setAttribute('x1', String(edge.a.x + nx * offset));
        line.setAttribute('y1', String(edge.a.y + ny * offset));
        line.setAttribute('x2', String(edge.b.x + nx * offset));
        line.setAttribute('y2', String(edge.b.y + ny * offset));
        label.textContent = labels[edge.axis];
        label.setAttribute('x', String(mx + nx * (offset + 10)));
        label.setAttribute('y', String(my + ny * (offset + 10)));
      }
    }

    function toggleViewportExpand(forceState) {
      const next = typeof forceState === 'boolean' ? forceState : !isViewportExpanded;
      isViewportExpanded = next;

      const col = document.getElementById('studio-viewport-col');
      const card = document.getElementById('viewport-card');
      const backdrop = document.getElementById('viewport-expand-backdrop');
      const btn = document.getElementById('btn-expand-3d');
      const iconExp = document.getElementById('icon-expand-3d');
      const iconComp = document.getElementById('icon-compress-3d');
      const label = document.getElementById('label-expand-3d');

      if (col) {
        col.style.zIndex = isViewportExpanded ? '45' : '';
      }
      if (card) {
        card.classList.toggle('viewport-expanded', isViewportExpanded);
        card.classList.toggle('flex-1', !isViewportExpanded);
        card.classList.toggle('min-h-0', !isViewportExpanded);
      }
      if (backdrop) backdrop.classList.toggle('hidden', !isViewportExpanded);
      if (btn) btn.setAttribute('aria-pressed', isViewportExpanded ? 'true' : 'false');
      if (iconExp) iconExp.classList.toggle('hidden', isViewportExpanded);
      if (iconComp) iconComp.classList.toggle('hidden', !isViewportExpanded);
      if (label) label.textContent = isViewportExpanded ? 'Réduire' : 'Agrandir';
      document.body.classList.toggle('overflow-hidden', isViewportExpanded);

      requestAnimationFrame(() => {
        onWindowResize();
        if (renderer && scene && camera) renderer.render(scene, camera);
      });
    }


    function getTpuDisplayColor(bodyHex) {
      const hex = String(bodyHex || '').toLowerCase();
      // Contraste toujours l'embout souple TPU avec le corps rigide
      if (hex === '#d16042') return '#475569'; // Corps terracotta -> TPU anthracite doux
      return '#e07a5f'; // Corps sauge / cobalt / anthracite -> TPU terracotta doux
    }


    function getEffectiveSplitKind(zoneId = state.zoneId, mode = state.mode, assemblyMode = state.assemblyMode) {      if (zoneId === 'neck' && mode === 'self') return 'none';
      // Jambes / auto-massage : le prototype est un kit multi-pièces (tambour libre,
      // poignées/axe), pas un corps coupé en deux moitiés.
      if (zoneId === 'legs' && mode === 'self') return 'none';
      if (zoneId === 'lumbar' && mode === 'self') return assemblyMode === 'monobloc' ? 'transverse' : 'none';
      if (zoneId === 'foot' && mode === 'self') return assemblyMode === 'monobloc' ? 'transverse' : 'none';
      if (zoneId === 'shoulders' && mode === 'partner') return 'transverse';
      if (zoneId === 'legs') return 'longitudinal';
      return 'longitudinal';
    }

    /**
     * Nombre de goupilles d'alignement des outils coupés en longueur. La Canne J-Hook
     * en porte une 4ᵉ dans la base (le manche y est long et libre) pour parfaire
     * l'alignement des 2 moitiés ; les autres outils coplanaires en ont 3.
     */
    function getLongitudinalDowelCount(zoneId = state.zoneId, mode = state.mode) {
      if (zoneId === 'shoulders' && mode === 'self') return 4;
      return 3;
    }

    function createScrewedTpuCapMesh(anchor, studSpecs, capOptions = {}) {
      const capRadius = capOptions.outerRadius || Math.max(anchor.radius * 1.04, studSpecs.studMajor + studSpecs.clearance + 0.22);
      const capHeight = capOptions.capHeight || Math.max(studSpecs.studLength + 0.42, capRadius * 1.15);
      const geo = createThreadedCapGeometry({
        outerRadius: capRadius,
        capHeight,
        studMajor: studSpecs.studMajor,
        studLength: studSpecs.studLength,
        threadPitch: studSpecs.threadPitch,
        threadAmp: studSpecs.threadAmp,
        clearance: studSpecs.clearance,
        radialSegments: 52,
        outerProfileFn: capOptions.outerProfileFn || null,
        knurlGrip: capOptions.knurlGrip !== false
      });
      const mesh = new Mesh(geo, tpuMaterial);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const axis = anchor.axis.clone().normalize();
      const quat = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis);
      mesh.quaternion.copy(quat);

      const explodeOffset = state.explodedView ? (studSpecs.studLength + 0.68) : 0;
      mesh.position.copy(anchor.point).addScaledVector(axis, explodeOffset);
      mesh.userData.role = 'pad';
      // Moitié porteuse (outils en coupe transversale) : en vue éclatée, l'embout doit
      // s'écarter AVEC cette moitié, sinon le décalage axial se contente de suivre la
      // moitié et l'embout reste visuellement collé au modèle.
      if (capOptions.attachedTo) mesh.userData.attachedTo = capOptions.attachedTo;
      mesh.userData.assembledPosition = anchor.point.clone();
      mesh.userData.assembledQuaternion = quat.clone();
      mesh.userData.flatLocalUp = new Vector3(0, 1, 0);
      return mesh;
    }

    function clearToolGroup() {
      if (!toolGroup) return;
      while (toolGroup.children.length > 0) {
        const obj = toolGroup.children[0];
        obj.traverse((child) => {
          if (child.isMesh && child.geometry) {
            child.geometry.dispose();
          }
        });
        toolGroup.remove(obj);
      }
    }


    /**
     * Le berceau sous-occipital (nuque, auto-massage) n'existe qu'avec des embouts
     * TPU vissés : un appui rigide direct sur cette zone est mal toléré (vertiges,
     * nausées). Le mode monobloc y est donc interdit, quel que soit le réglage
     * persisté ou un ancien état restauré. Le choix précédent est rendu en quittant
     * ce modèle.
     */
    let assemblyModeBeforeScrewOnly = null;
    function enforceAssemblyMode() {
      if (isScrewOnlyModel(state.zoneId, state.mode)) {
        if (assemblyModeBeforeScrewOnly === null) assemblyModeBeforeScrewOnly = state.assemblyMode;
        state.assemblyMode = 'screw';
      } else if (assemblyModeBeforeScrewOnly !== null) {
        state.assemblyMode = assemblyModeBeforeScrewOnly;
        assemblyModeBeforeScrewOnly = null;
      }
    }

    // Recette hors navigateur : `true` pendant qu'un test Node construit une variante.
    // Les mises à jour d'interface en fin de reconstruction sont alors sautées, la
    // géométrie produite reste identique.
    let headlessBuild = false;

    /**
     * Ajoute une pièce au groupe d'outils : ombres, rôle matière et groupe d'assemblage.
     * Accepte un `BufferGeometry` (enveloppé dans un `Mesh` avec le matériau fourni) ou un
     * `Mesh` déjà construit par `src/geometry/*`.
     */
    const addPart = (geometryOrMesh, { role = 'body', partGroup = null, material = null } = {}) => {
      const mesh = geometryOrMesh.isMesh ? geometryOrMesh : new Mesh(geometryOrMesh, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.role = role;
      if (partGroup !== null) mesh.userData.partGroup = partGroup;
      toolGroup.add(mesh);
      return mesh;
    };

    function rebuild3DModel() {
      if (!toolGroup) return;
      enforceAssemblyMode();
      clearToolGroup();

      const intensityNorm = (state.intensity - 15) / 80;
      const scaleFactor = state.scale / 100;
      const isScrewed = state.assemblyMode === 'screw';
      const splitKind = state.splitMode === 'split' ? getEffectiveSplitKind() : 'none';
      const isSplitLong = splitKind === 'longitudinal';
      const isSplitTrans = splitKind === 'transverse';
      const tipRadius = 1.16 - intensityNorm * 0.48;

      // Pure right-handed rotations (det = +1) placing each part's flat print face straight DOWN (-Y)
      const qIdentity = new Quaternion();
      const qFlatBack = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);  // -Z -> -Y
      const qFlatFront = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);  // +Z -> -Y
      const qUpsideDown = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI);     // +Y -> -Y
      const qUprightPosX = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2);  // -X -> -Y, +X -> +Y
      const qUprightNegX = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2); // +X -> -Y, -X -> +Y

      let printQuaternion = qIdentity.clone();
      let halfAPrintQuaternion = qFlatBack.clone();
      let halfBPrintQuaternion = qFlatFront.clone();
      let splitExplodeAxis = new Vector3(0, 0, 1);

      // Helper for all 6 planar XY hand tools: builds 1 flat-backed piece OR 2 symmetric 360° halves
      // aligned by cylindrical dowels (one socket pair at each end + one in the middle).
      const addPlanarPart = (pts, opts, dowelOpts = null) => {
        if (!isSplitLong) {
          const mesh = createSculptedTube(pts, opts);
          mesh.userData.partGroup = 'main';
          toolGroup.add(mesh);
          return mesh;
        }
        const halfOpts = { ...opts, flatZMin: null };
        // Alignment sockets: drilled in the joint face of BOTH halves (coaxial along Z),
        // so a loose Ø6 mm dowel locks the two halves together. A cylinder has no
        // orientation: the parts can no longer be assembled the wrong way round.
        const sockets = [];
        if (dowelOpts) {
          const curve = new CatmullRomCurve3(pts, false, 'centripetal', 0.5);
          const positions = dowelOpts.tPositions || [0.22, 0.5, 0.78];
          const mmUnit = 18 * scaleFactor;
          const socketRadius = (DOWEL_DIAMETER_MM * 0.5 + DOWEL_CLEARANCE_MM) / mmUnit;
          const socketDepth = DOWEL_BORE_DEPTH_MM / mmUnit;
          for (const t of positions) {
            const p = curve.getPointAt(t);
            sockets.push({ x: p.x, y: p.y, radius: socketRadius, depth: socketDepth, t });
          }
        }
        const topMesh = createSculptedTube(pts, { ...halfOpts, splitHalf: 'top', sockets });
        const botMesh = createSculptedTube(pts, { ...halfOpts, splitHalf: 'bottom', sockets });
        toolGroup.add(topMesh);
        toolGroup.add(botMesh);
        if (dowelOpts) {
          for (const s of sockets) {
            const dowel = createAlignmentDowelMesh(s.radius, s.depth, scaleFactor, DOWEL_CLEARANCE_MM);
            // Assembly pose: dowel axis along the split axis (Z), centred on the joint plane.
            dowel.quaternion.copy(qFlatFront);
            dowel.position.set(s.x, s.y, 0);
            toolGroup.add(dowel);
          }
        }
        return topMesh;
      };

      const pose = {
        printQuaternion: qIdentity.clone(),
        halfAPrintQuaternion: qFlatBack.clone(),
        halfBPrintQuaternion: qFlatFront.clone(),
        splitExplodeAxis: new Vector3(0, 0, 1)
      };
      const variant = VARIANTS[`${state.zoneId}/${state.mode}`];
      if (!variant) return;
      variant({
        pose,
        materials: { rigid: filamentMaterial, tpu: tpuMaterial },
        addPart,
        addMesh: (mesh) => toolGroup.add(mesh),
        addPlanarPart,
        createScrewedTpuCapMesh,
        getThreadSpecs,
        quaternions: { qIdentity, qFlatBack, qFlatFront, qUpsideDown, qUprightPosX, qUprightNegX },
        intensityNorm,
        scaleFactor,
        tipRadius,
        isScrewed,
        splitKind,
        isSplitLong,
        isSplitTrans,
        legsContact: state.legsContact,
        legsBearings: state.legsBearings,
        explodedView: state.explodedView,
        padPockets: state.padPockets,
        scalePercent: state.scale,
        threadClearance: state.threadClearance
      });
      printQuaternion = pose.printQuaternion;
      halfAPrintQuaternion = pose.halfAPrintQuaternion;
      halfBPrintQuaternion = pose.halfBPrintQuaternion;
      splitExplodeAxis = pose.splitExplodeAxis;

      // Enregistre les poses d'usage exactes (avant tout décalage éclaté ou plateau) pour l'export déterministe
      toolGroup.userData.splitKind = splitKind;
      toolGroup.userData.printQuaternion = printQuaternion.clone();
      toolGroup.userData.halfAPrintQuaternion = halfAPrintQuaternion.clone();
      toolGroup.userData.halfBPrintQuaternion = halfBPrintQuaternion.clone();
      toolGroup.userData.mainUnitLabel = pose.mainUnitLabel || null;
      toolGroup.userData.mainUnitSuffix = pose.mainUnitSuffix || null;
      toolGroup.children.forEach((child) => {
        if (!child.isMesh) return;
        child.userData.usagePosition = child.position.clone();
        child.userData.usageQuaternion = child.quaternion.clone();
      });

      // Mode Vue Usage + Éclaté en mode 2 moitiés : écarte Moitié A et Moitié B pour révéler la clavette / goupille
      if (state.viewPose !== 'print' && state.explodedView && splitKind !== 'none') {
        const sepDist = 1.25;
        toolGroup.children.forEach((child) => {
          if (!child.isMesh) return;
          if (child.userData.partGroup === 'halfA') {
            child.position.addScaledVector(splitExplodeAxis, sepDist);
          } else if (child.userData.partGroup === 'halfB') {
            child.position.addScaledVector(splitExplodeAxis, -sepDist);
          } else if (child.userData.attachedTo === 'halfA') {
            // Embout TPU vissé sur la moitié A : il s'écarte avec elle (puis son propre
            // décalage axial, déjà appliqué à la construction, le détache de la vis). Le
            // double de la distance est nécessaire pour que l'embout (qui recouvre la
            // vis) sorte complètement de la pièce au lieu de rester « collé » dessus.
            child.position.addScaledVector(splitExplodeAxis, sepDist * 2);
          } else if (child.userData.attachedTo === 'halfB') {
            child.position.addScaledVector(splitExplodeAxis, -sepDist * 2);
          }
        });
      }

      // Kit jambes : chaque pièce porte son propre vecteur d'éclatement (tambour,
      // axe, capuchon, poignées, manchon). Les autres variantes n'en définissent pas.
      if (state.viewPose !== 'print' && state.explodedView) {
        toolGroup.children.forEach((child) => {
          if (!child.isMesh) return;
          const offset = child.userData.explodeOffset;
          if (offset) child.position.add(offset);
        });
      }

      // Mode Aperçu « Pose plateau » : dispose toutes les unités indépendantes à plat sur la grille d'impression
      if (state.viewPose === 'print') {
        const unitGroups = [];
        const byGroup = { main: [], halfA: [], halfB: [], pins: [], detached: [], pads: [] };

        toolGroup.children.forEach((child) => {
          if (!child.isMesh) return;
          if (child.userData.role === 'pad') byGroup.pads.push(child);
          else if (child.userData.detachedRigid) byGroup.detached.push(child);
          else if (child.userData.partGroup === 'halfA') byGroup.halfA.push(child);
          else if (child.userData.partGroup === 'halfB') byGroup.halfB.push(child);
          else if (child.userData.partGroup === 'pin') byGroup.pins.push(child);
          else byGroup.main.push(child);
        });

        const addPlateUnit = (meshes, quat) => {
          if (!meshes.length) return;
          const pivot = new Group();
          pivot.userData.isPrintPivot = true;
          meshes.forEach((m) => pivot.add(m));
          pivot.quaternion.copy(quat);
          pivot.updateMatrixWorld(true);
          const b = new Box3().setFromObject(pivot);
          if (!b.isEmpty()) {
            const cx = (b.min.x + b.max.x) * 0.5;
            const cz = (b.min.z + b.max.z) * 0.5;
            pivot.position.set(-cx, -b.min.y, -cz);
            unitGroups.push({ pivot, width: b.max.x - b.min.x, depth: b.max.z - b.min.z });
          }
          toolGroup.add(pivot);
        };

        if (byGroup.main.length) addPlateUnit(byGroup.main, printQuaternion);
        if (byGroup.halfA.length) addPlateUnit(byGroup.halfA, halfAPrintQuaternion);
        if (byGroup.halfB.length) addPlateUnit(byGroup.halfB, halfBPrintQuaternion);
        byGroup.pins.forEach((p) => {
          const pQuat = p.userData.printQuaternion ? p.userData.printQuaternion.clone() : qIdentity.clone();
          // Reset usage rotation before applying local printQuaternion for upright dowels
          if (p.userData.pinKind === 'dowel') {
            p.position.set(0, 0, 0);
            p.quaternion.identity();
          }
          addPlateUnit([p], pQuat);
        });
        byGroup.detached.forEach((d) => {
          d.position.set(0, 0, 0);
          d.quaternion.identity();
          addPlateUnit([d], qIdentity);
        });
        byGroup.pads.forEach((p) => {
          p.position.set(0, 0, 0);
          p.quaternion.identity();
          addPlateUnit([p], qIdentity);
        });

        // Même rangement que l'export `.3MF` : une seule règle pour l'aperçu et le
        // fichier livré (`packUnitsOnPlate`). Frontière d'unités : la scène travaille en
        // unités (1 = 18 mm au gabarit 100 %), le planificateur en millimètres.
        const mmUnit = 18 * scaleFactor;
        const placements = packUnitsOnPlate(
          unitGroups.map((u) => ({
            width: u.width * mmUnit,
            depth: u.depth * mmUnit,
            bounds: {
              minX: (-u.width / 2) * mmUnit,
              maxX: (u.width / 2) * mmUnit,
              minY: (-u.depth / 2) * mmUnit,
              maxY: (u.depth / 2) * mmUnit,
              minZ: 0,
              maxZ: 0
            },
            pivot: u.pivot
          })),
          { gapMm: DEFAULT_UNIT_GAP_MM, maxRowWidthMm: getPlatePackingWidthMm() }
        );
        placements.forEach(({ unit, tx, ty }) => {
          unit.pivot.position.x += tx / mmUnit;
          unit.pivot.position.z += ty / mmUnit;
        });
      }

      toolGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);

      const savedRotation = toolGroup.rotation.clone();
      toolGroup.rotation.set(0, 0, 0);
      toolGroup.updateMatrixWorld(true);
      const box = new Box3().setFromObject(toolGroup);
      if (!box.isEmpty()) {
        const yOffset = -4.18 - box.min.y;
        toolGroup.position.y += yOffset;
        toolGroup.updateMatrixWorld(true);
        box.translate(new Vector3(0, yOffset, 0));

        dimensionBoundsLocal = new Box3();
        for (let i = 0; i < 8; i++) {
          const corner = new Vector3(
            (i & 1) ? box.max.x : box.min.x,
            (i & 2) ? box.max.y : box.min.y,
            (i & 4) ? box.max.z : box.min.z
          );
          dimensionBoundsLocal.expandByPoint(toolGroup.worldToLocal(corner));
        }

        const size = new Vector3();
        box.getSize(size);
        const mmX = Math.round(size.x * 18);
        const mmY = Math.round(size.y * 18);
        const mmZ = Math.round(size.z * 18);
        if (!headlessBuild) {
          document.getElementById('dim-badge').textContent = `L × P × H : ${fmtPlateDims({ width: mmX, depth: mmZ, height: mmY })}`;
        }
      }
      toolGroup.rotation.copy(savedRotation);
      toolGroup.updateMatrixWorld(true);

      if (!headlessBuild) {
        updateDimensionsOverlay();
        updateRecommendedMaterialDisplay();
        syncAssemblyUI();
        schedulePlateFitRefresh();
      }
    }

    /**
     * Construit la variante `zoneId` × `mode` demandée sans navigateur ni WebGL et
     * renvoie ses maillages, pour les tests de non-régression des 12 combinaisons.
     * La scène n'est pas modifiée durablement : l'état et le groupe d'outils sont
     * rétablis avant de rendre la main.
     */
    function buildVariantScene(overrides = {}) {
      const previous = { ...state };
      const previousAssemblyMemory = assemblyModeBeforeScrewOnly;
      const createdGroup = !toolGroup;
      Object.assign(state, overrides);
      // Même chemin que l'application quand WebGL n'est pas disponible : la scène
      // logique et les matériaux sont créés sans renderer.
      if (createdGroup) ensureModelGraph();
      // Chaque combinaison repart d'une mémoire d'assemblage vide : le verrou nuque
      // ne doit pas restaurer le mode d'une variante précédente.
      assemblyModeBeforeScrewOnly = null;
      headlessBuild = true;
      try {
        rebuild3DModel();
        const meshes = [];
        toolGroup.traverse((object) => {
          if (object.isMesh && object.geometry) meshes.push(object);
        });
        return meshes;
      } finally {
        headlessBuild = false;
        // En test, le groupe est jeté en bloc : les maillages rendus restent lisibles
        // (pas de `dispose()` sur des géométries encore en cours d'inspection).
        if (createdGroup) toolGroup = undefined;
        else clearToolGroup();
        assemblyModeBeforeScrewOnly = previousAssemblyMemory;
        Object.assign(state, previous);
      }
    }

    /**
     * Recette : unités exportables de la variante demandée, sans navigateur.
     * Emprunte exactement le chemin de l'export réel (`collectExportUnits`).
     */
    function buildExportUnits(overrides = {}) {
      const previous = { ...state };
      const previousAssemblyMemory = assemblyModeBeforeScrewOnly;
      const createdGroup = !toolGroup;
      Object.assign(state, overrides);
      if (createdGroup) ensureModelGraph();
      assemblyModeBeforeScrewOnly = null;
      headlessBuild = true;
      try {
        rebuild3DModel();
        return collectExportUnits('all', 18);
      } finally {
        headlessBuild = false;
        if (createdGroup) toolGroup = undefined;
        else clearToolGroup();
        assemblyModeBeforeScrewOnly = previousAssemblyMemory;
        Object.assign(state, previous);
      }
    }

    function getGeneratedPieceMaterials() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];

      // Jambes / auto-massage : le tambour est le seul élément souple.
      if (state.zoneId === 'legs' && state.mode === 'self') {
        return state.legsContact === 'rigid' ? ['PETG'] : ['PETG', 'TPU 95A'];
      }

      if (state.assemblyMode === 'screw') {
        const rigidMat = profile.materials.find((m) => m !== 'TPU 95A') || 'PETG';
        return [rigidMat, 'TPU 95A'];
      }

      const mats = [...profile.materials];
      // Si l'utilisateur demande un contact très doux (<= 30%) sur une pièce rigide monobloc,
      // la recommandation suggère un embout souple TPU 95A
      if (mats.length === 1 && mats[0] !== 'TPU 95A' && state.intensity <= 30) {
        mats.push('TPU 95A');
      }
      return mats;
    }

    function updateRecommendedMaterialDisplay() {
      const materials = getGeneratedPieceMaterials();
      const hasMultipleMaterials = materials.length > 1;
      const formattedMaterials = materials.join(' + ');

      const labelEl = document.getElementById('spec-material-label');
      const valueEl = document.getElementById('spec-material');
      if (labelEl) {
        labelEl.textContent = hasMultipleMaterials ? 'Matériaux recommandés' : 'Matériau recommandé';
      }
      if (valueEl) {
        const bearingsNote = state.zoneId === 'legs' && state.mode === 'self' && state.legsBearings && state.legsContact === 'rigid'
          ? ' + 2 roulements 6901 (non imprimés)'
          : '';
        valueEl.textContent = `${formattedMaterials}${bearingsNote}`;
      }
    }

    function selectZone(zoneId) {
      state.zoneId = zoneId;
      enforceAssemblyMode();
      syncUI();
      rebuild3DModel();
      scheduleSaveSettings();
    }

    function syncStepSliderUI(key) {
      const cfg = STEP_CONFIG[key];
      if (!cfg) return;
      const idx = nearestStepIndex(cfg.values, state[cfg.stateKey]);
      state[cfg.stateKey] = cfg.values[idx];

      const slider = document.getElementById(cfg.sliderId);
      if (slider) slider.value = String(idx);

      const valEl = document.getElementById(cfg.valId);
      if (valEl) valEl.textContent = cfg.displayLabels[idx];

      const labelsEl = document.getElementById(cfg.labelsId);
      if (labelsEl) {
        const buttons = labelsEl.querySelectorAll('[data-step-idx]');
        buttons.forEach((btn) => {
          const bIdx = Number(btn.dataset.stepIdx);
          const isActive = bIdx === idx;
          const alignCls = bIdx === 0
            ? 'text-left'
            : (bIdx === buttons.length - 1 ? 'text-right' : 'text-center');
          btn.className = `${alignCls} ${isActive ? cfg.activeClass : cfg.inactiveClass} transition-colors cursor-pointer`;
          btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
      }
    }

    function syncAllStepSlidersUI() {
      syncStepSliderUI('intensity');
      syncStepSliderUI('scale');
      syncStepSliderUI('clearance');
    }

    function setStepParam(key, rawIndex) {
      const cfg = STEP_CONFIG[key];
      if (!cfg) return;
      const idx = Math.max(0, Math.min(cfg.values.length - 1, Math.round(Number(rawIndex))));
      state[cfg.stateKey] = cfg.values[idx];
      syncStepSliderUI(key);

      if (key === 'scale' || key === 'intensity') {
        syncUI();
      } else if (key === 'clearance') {
        syncAssemblyUI();
      }

      if (key !== 'clearance' || state.assemblyMode === 'screw') {
        rebuild3DModel();
      }
      scheduleSaveSettings();
    }

    function syncUI() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];

      const zoneGrid = document.getElementById('zone-grid');
      if (zoneGrid) {
        zoneGrid.innerHTML = ZONES.map((z) => {
          const active = z.id === state.zoneId;
          return `
            <button type="button" data-action="selectZone" data-value="${z.id}" class="flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              active
                ? 'bg-brand-50 dark:bg-brand-900/50 border-brand-500 text-brand-900 dark:text-brand-100 shadow-xs'
                : 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
            }">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                active ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">${z.icon}</svg>
              </div>
              <span class="text-xs font-semibold leading-tight">${z.name}</span>
            </button>
          `;
        }).join('');
      }

      document.getElementById('model-title').textContent = profile.title;
      document.getElementById('model-subtitle').textContent = profile.subtitle;
      // Nuque / auto-massage : l'explication change selon le support (patins ou tapis).
      const instructionsText = (state.zoneId === 'neck' && state.mode === 'self' && state.padPockets && profile.instructionsWithPads)
        ? profile.instructionsWithPads
        : profile.instructions;
      document.getElementById('usage-instructions').textContent = instructionsText;

      // Jambes / auto-massage : deux prototypes comparables (A bâton, B pistolet).
      const legsSelfActive = state.zoneId === 'legs' && state.mode === 'self';
      if (legsSelfActive) {
        const rigid = state.legsContact === 'rigid';
        document.getElementById('model-title').textContent = 'Rouleau de Jambe à Poignée Pistolet';
        document.getElementById('model-subtitle').textContent = `Une main • Tambour ${rigid ? 'rigide' : 'TPU'} libre Ø 62 mm • Axe Ø 12 mm${state.legsBearings && rigid ? ' • roulements 6901' : ''}`;
        document.getElementById('usage-instructions').textContent = rigid
          ? "Tenez la poignée, posez le tambour rigide sur la cuisse ou le mollet et faites-le rouler lentement. Le contact est plus ferme : commencez par le cran « Large & Doux », lubrifiez sec l'axe si le tambour tourne mal. Évitez les genoux et les os."
          : "Tenez la poignée, posez le tambour TPU sur la cuisse ou le mollet et faites-le rouler lentement. L'autre main stabilise la jambe. Évitez les genoux et les os ; pression légère et progressive.";
      }

      const btnSelf = document.getElementById('mode-self');
      const btnPartner = document.getElementById('mode-partner');
      const pillCanvas = document.getElementById('mode-pill-canvas');

      if (state.mode === 'self') {
        btnSelf.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs border border-brand-500/40 cursor-pointer';
        btnPartner.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
        pillCanvas.textContent = 'Mode Auto-Massage';
        pillCanvas.className = 'px-2.5 py-1 rounded-lg bg-brand-600/90 backdrop-blur-xs text-[11px] font-semibold text-white shadow-xs';
      } else {
        btnPartner.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs border border-clay-500/40 cursor-pointer';
        btnSelf.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
        pillCanvas.textContent = 'Mode Par un proche';
        pillCanvas.className = 'px-2.5 py-1 rounded-lg bg-clay-500/90 backdrop-blur-xs text-[11px] font-semibold text-white shadow-xs';
      }

      const activeMat = profile.materials[0];
      const densityFactor = activeMat.includes('PETG') ? 1.04 : activeMat.includes('ABS') ? 0.92 : 1.0;
      const scaleCube = Math.pow(state.scale / 100, 2.3);
      const grams = legsSelfActive
        ? Math.round((205 - (state.legsContact === 'rigid' ? 8 : 0) - (state.legsBearings ? 3 : 0)) * scaleCube * densityFactor)
        : Math.round(profile.baseWeight * scaleCube * densityFactor);
      const mins = legsSelfActive
        ? Math.round((310 - (state.legsContact === 'rigid' ? 10 : 0) - (state.legsBearings ? 5 : 0)) * scaleCube)
        : Math.round(profile.baseMinutes * scaleCube);
      const h = Math.floor(mins / 60);
      const m = String(mins % 60).padStart(2, '0');
      const perimeters = profile.perimeters || 4;

      document.getElementById('spec-infill').textContent = profile.infill;
      document.getElementById('spec-perimeters').textContent = `${perimeters} parois min.`;
      document.getElementById('spec-estimate').textContent = `~${grams}g • ${h}h${m}`;
      const inlineHintEl = document.getElementById('stl-inline-hint');
      if (inlineHintEl) {
        inlineHintEl.textContent = `${perimeters} périmètres et ${profile.infill}`;
      }

      syncAllStepSlidersUI();
      updateRecommendedMaterialDisplay();
      syncAssemblyUI();
      syncPadPocketsUI();
      syncLegsContactUI();
      syncLegsBearingsUI();
    }

    /**
     * Empreintes antidérapantes : le berceau sous-occipital est le seul modèle posé
     * au sol, et donc le seul à proposer des logements pour patins adhésifs.
     */
    function syncPadPocketsUI() {
      const row = document.getElementById('pad-pockets-row');
      const btn = document.getElementById('btn-pad-pockets');
      const knob = document.getElementById('pad-pockets-knob');
      if (!row || !btn) return;
      const available = state.zoneId === 'neck' && state.mode === 'self';
      row.classList.toggle('hidden', !available);
      const on = available && state.padPockets;
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      btn.className = `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        on ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'
      }`;
      if (knob) {
        knob.className = `inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          on ? 'translate-x-5' : 'translate-x-0.5'
        }`;
      }
    }

    function setPadPockets() {
      if (!(state.zoneId === 'neck' && state.mode === 'self')) return;
      state.padPockets = !state.padPockets;
      syncPadPocketsUI();
      syncUI();
      rebuild3DModel();
      scheduleSaveSettings();
    }

    /**
     * Contact du tambour : TPU souple (jeu 0,25 mm) ou rigide PETG (jeu 0,35 mm,
     * sans TPU). La forme est identique ; seule la matière change.
     */
    function syncLegsContactUI() {
      const optionsRow = document.getElementById('legs-options-row');
      if (optionsRow) {
        optionsRow.classList.toggle('hidden', !(state.zoneId === 'legs' && state.mode === 'self'));
      }
      const row = document.getElementById('legs-contact-row');
      if (!row) return;
      const available = state.zoneId === 'legs' && state.mode === 'self';
      row.classList.toggle('hidden', !available);
      const rigid = state.legsContact === 'rigid';
      const badge = document.getElementById('legs-contact-badge');
      if (badge) badge.textContent = rigid ? 'Rigide (sans TPU)' : 'TPU souple';
      const activeCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs cursor-pointer';
      const inactiveCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
      const tpuBtn = document.getElementById('btn-legs-contact-tpu');
      const rigidBtn = document.getElementById('btn-legs-contact-rigid');
      if (tpuBtn) {
        tpuBtn.className = rigid ? inactiveCls : activeCls;
        tpuBtn.setAttribute('aria-pressed', rigid ? 'false' : 'true');
      }
      if (rigidBtn) {
        rigidBtn.className = rigid ? activeCls : inactiveCls;
        rigidBtn.setAttribute('aria-pressed', rigid ? 'true' : 'false');
      }
    }

    function setLegsContact(contact) {
      if (contact !== 'tpu' && contact !== 'rigid') return;
      if (!(state.zoneId === 'legs' && state.mode === 'self')) return;
      state.legsContact = contact;
      if (contact === 'tpu') state.legsBearings = false;
      syncUI();
      rebuild3DModel();
      scheduleSaveSettings();
    }

    /** Roulements 6901 : réservés au tambour rigide (le TPU flue sous la bague). */
    function syncLegsBearingsUI() {
      const row = document.getElementById('legs-bearings-row');
      if (!row) return;
      const available = state.zoneId === 'legs' && state.mode === 'self';
      row.classList.toggle('hidden', !available);
      const rigid = state.legsContact === 'rigid';
      const on = available && rigid && state.legsBearings;
      const btn = document.getElementById('btn-legs-bearings');
      const knob = document.getElementById('legs-bearings-knob');
      const note = document.getElementById('legs-bearings-note');
      if (btn) {
        btn.disabled = !rigid;
        btn.setAttribute('aria-checked', on ? 'true' : 'false');
        btn.className = `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${rigid ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'} ${on ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'}`;
      }
      if (knob) {
        knob.className = `inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`;
      }
      if (note) note.classList.toggle('hidden', rigid);
    }

    function setLegsBearings() {
      if (!(state.zoneId === 'legs' && state.mode === 'self')) return;
      if (state.legsContact !== 'rigid') return;
      state.legsBearings = !state.legsBearings;
      syncUI();
      rebuild3DModel();
      scheduleSaveSettings();
    }

    function setUsageMode(mode) {
      state.mode = mode;
      enforceAssemblyMode();
      syncUI();
      rebuild3DModel();
      scheduleSaveSettings();
    }

    function setAssemblyMode(mode) {
      if (isScrewOnlyModel(state.zoneId, state.mode) && mode !== 'screw') return;
      state.assemblyMode = mode === 'screw' ? 'screw' : 'monobloc';
      const kit = state.zoneId === 'legs' && state.mode === 'self';
      const canExplode = kit || state.assemblyMode === 'screw' || (state.splitMode === 'split' && getEffectiveSplitKind() !== 'none');
      if (!canExplode) {
        state.explodedView = false;
      }
      syncAssemblyUI();
      syncUI();
      rebuild3DModel();
      scheduleSaveSettings();
    }

    function setViewPose(pose) {
      state.viewPose = pose === 'print' ? 'print' : 'usage';
      if (state.viewPose === 'print') {
        state.explodedView = false;
      }
      syncAssemblyUI();
      rebuild3DModel();
      fitCameraToScene(false);
    }

    function setExplodedView(exploded) {
      const kit = state.zoneId === 'legs' && state.mode === 'self';
      const canExplode = kit || state.assemblyMode === 'screw' || (state.splitMode === 'split' && getEffectiveSplitKind() !== 'none');
      state.explodedView = canExplode ? Boolean(exploded) : false;
      if (state.explodedView) {
        state.viewPose = 'usage';
      }
      syncAssemblyUI();
      rebuild3DModel();
      if (state.explodedView) fitCameraToScene(false);
    }

    function syncAssemblyUI() {
      const isScrewed = state.assemblyMode === 'screw';
      const screwOnly = isScrewOnlyModel(state.zoneId, state.mode);
      const kit = state.zoneId === 'legs' && state.mode === 'self';
      const isSplitRequested = state.splitMode === 'split';
      const splitKind = isSplitRequested ? getEffectiveSplitKind() : 'none';
      const isSplitActive = splitKind !== 'none';
      const canExplode = kit || isScrewed || isSplitActive;
      const activeCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs cursor-pointer';
      const inactiveCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';

      const btnGroup = document.getElementById('assembly-mode-buttons');
      if (btnGroup) btnGroup.classList.toggle('hidden', screwOnly || kit);
      const lockedNote = document.getElementById('assembly-locked-note');
      if (lockedNote) lockedNote.classList.toggle('hidden', !screwOnly);

      const btnMono = document.getElementById('btn-assembly-monobloc');
      const btnScrew = document.getElementById('btn-assembly-screw');
      if (btnMono) {
        btnMono.className = isScrewed ? inactiveCls : activeCls;
        btnMono.setAttribute('aria-pressed', isScrewed ? 'false' : 'true');
      }
      if (btnScrew) {
        btnScrew.className = isScrewed ? activeCls : inactiveCls;
        btnScrew.setAttribute('aria-pressed', isScrewed ? 'true' : 'false');
      }

      const modeBadge = document.getElementById('assembly-mode-badge');
      if (modeBadge) {
        modeBadge.textContent = kit ? 'Kit multi-pièces' : (isScrewed ? 'Corps dur + TPU vissé' : '1 pièce unique');
        modeBadge.className = (isScrewed || kit)
          ? 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-clay-400/15 text-clay-600 dark:text-clay-400'
          : 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
      }

      const splitPanel = document.getElementById('split-options-panel');
      const splitDesc = document.getElementById('split-mode-desc');
      const splitGlue = document.getElementById('split-mode-glue');
      if (splitPanel) splitPanel.classList.toggle('hidden', !isSplitRequested);
      if (splitDesc && isSplitRequested) {
        if (kit) {
          splitDesc.innerHTML = '<strong class="text-brand-800 dark:text-brand-200">Kit multi-pièces imprimé à plat :</strong> tambour TPU libre + poignées/axe + manchon. Chaque pièce se pose debout ou à plat, sans support ni collage.';
          if (splitGlue) splitGlue.classList.add('hidden');
        } else if (splitKind === 'longitudinal') {
          const dowelCount = getLongitudinalDowelCount();
          splitDesc.innerHTML = `<strong class="text-brand-800 dark:text-brand-200">Coupe longitudinale 360° + ${dowelCount} goupilles d’alignement Ø 6 mm :</strong> Les 2 moitiés reposent à plat sur leur plan de coupe (0 support) et retrouvent une forme parfaitement arrondie des deux côtés après collage. Chaque moitié est percée de ${dowelCount} logements cylindriques répartis sur toute la longueur (base, milieu et extrémités), traversés par une goupille Ø 6 mm : un cylindre n’a aucun sens de montage, impossible de se tromper.`;
          if (splitGlue) splitGlue.classList.remove('hidden');
        } else if (splitKind === 'transverse') {
          splitDesc.innerHTML = '<strong class="text-brand-800 dark:text-brand-200">Coupe transversale + goupille centrale à clé anti-rotation :</strong> 2 moitiés posées sur leur grande section centrale plate (extrémités 100 % sphériques, 0 support) centrées par une goupille cannelée. La goupille et le logement portent un plat (section en D) : les 2 moitiés ne peuvent plus être collées de travers, le vrillage est impossible.';
          if (splitGlue) splitGlue.classList.remove('hidden');
        } else {
          splitDesc.innerHTML = '<strong class="text-emerald-800 dark:text-emerald-200">Déjà optimal sans collage :</strong> Ce modèle repose déjà sur une base 100 % plate (ou est déjà modulaire en 3 pièces vissées) sans aucun support.';
          if (splitGlue) splitGlue.classList.add('hidden');
        }
      }

      const screwPanel = document.getElementById('screw-options-panel');
      if (screwPanel) screwPanel.classList.toggle('hidden', !isScrewed || kit);

      const biBox = document.getElementById('bimaterial-specs-box');
      if (biBox) biBox.classList.toggle('hidden', !isScrewed || kit);

      const explodedGroup = document.getElementById('exploded-toggle-group');
      if (explodedGroup) explodedGroup.classList.toggle('hidden', !canExplode);

      const legendPill = document.getElementById('material-legend-pill');
      if (legendPill) legendPill.classList.toggle('hidden', !isScrewed || kit);

      const clearText = `${fmtNum(state.threadClearance, 2)} mm`;
      const valClear = document.getElementById('val-clearance');
      if (valClear) valClear.textContent = clearText;
      const pillClear = document.getElementById('bimaterial-clearance-pill');
      if (pillClear) pillClear.textContent = `Jeu ${clearText}`;

      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const rigidMat = profile.materials.find((m) => m !== 'TPU 95A') || 'PETG';
      const rigidSpecEl = document.getElementById('bimaterial-rigid-spec');
      if (rigidSpecEl) {
        rigidSpecEl.textContent = `${rigidMat} • ${profile.perimeters || 4} parois • 0,16–0,20 mm`;
      }

      const expActive = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs cursor-pointer';
      const expInactive = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer';
      const btnPoseUsage = document.getElementById('btn-pose-usage');
      const btnPosePrint = document.getElementById('btn-pose-print');
      if (btnPoseUsage) {
        btnPoseUsage.className = state.viewPose === 'print' ? expInactive : expActive;
        btnPoseUsage.setAttribute('aria-pressed', state.viewPose === 'print' ? 'false' : 'true');
      }
      if (btnPosePrint) {
        btnPosePrint.className = state.viewPose === 'print' ? expActive : expInactive;
        btnPosePrint.setAttribute('aria-pressed', state.viewPose === 'print' ? 'true' : 'false');
      }
      const btnAssem = document.getElementById('btn-view-assembled');
      const btnExpl = document.getElementById('btn-view-exploded');
      if (btnAssem) {
        btnAssem.className = state.explodedView ? expInactive : expActive;
        btnAssem.setAttribute('aria-pressed', state.explodedView ? 'false' : 'true');
      }
      if (btnExpl) {
        btnExpl.className = state.explodedView ? expActive : expInactive;
        btnExpl.setAttribute('aria-pressed', state.explodedView ? 'true' : 'false');
      }

      const bodyDot = document.getElementById('legend-body-dot');
      const tpuDot = document.getElementById('legend-tpu-dot');
      if (bodyDot) bodyDot.style.backgroundColor = state.color;
      if (tpuDot) tpuDot.style.backgroundColor = getTpuDisplayColor(state.color);
    }

    function setFilamentColor(hex) {
      state.color = hex;
      if (filamentMaterial) {
        filamentMaterial.color.set(hex);
      }
      const tpuColor = getTpuDisplayColor(hex);
      if (tpuMaterial) {
        tpuMaterial.color.set(tpuColor);
      }
      const bodyDot = document.getElementById('legend-body-dot');
      const tpuDot = document.getElementById('legend-tpu-dot');
      if (bodyDot) bodyDot.style.backgroundColor = hex;
      if (tpuDot) tpuDot.style.backgroundColor = tpuColor;

      const swatches = document.querySelectorAll('#filament-swatches [data-color]');
      swatches.forEach((btn) => {
        const active = btn.dataset.color.toLowerCase() === hex.toLowerCase();
        btn.classList.toggle('ring-2', active);
        btn.classList.toggle('ring-offset-1', active);
        btn.classList.toggle('ring-slate-400', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      scheduleSaveSettings();
    }

    function setWireframe(enabled) {
      state.wireframe = Boolean(enabled);
      if (filamentMaterial) {
        filamentMaterial.wireframe = state.wireframe;
      }
      if (tpuMaterial) {
        tpuMaterial.wireframe = state.wireframe;
      }
      const btnSolid = document.getElementById('btn-view-solid');
      const btnWire = document.getElementById('btn-view-wireframe');
      const activeCls = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs cursor-pointer';
      const inactiveCls = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer';

      if (btnSolid) {
        btnSolid.className = state.wireframe ? inactiveCls : activeCls;
        btnSolid.setAttribute('aria-pressed', state.wireframe ? 'false' : 'true');
      }
      if (btnWire) {
        btnWire.className = state.wireframe ? activeCls : inactiveCls;
        btnWire.setAttribute('aria-pressed', state.wireframe ? 'true' : 'false');
      }
      scheduleSaveSettings();
    }

    function syncAutoRotateUI() {
      const btn = document.getElementById('btn-autorotate');
      if (!btn) return;
      btn.className = state.autoRotate
        ? 'p-2 rounded-lg bg-brand-50 dark:bg-brand-900/50 border border-brand-200 dark:border-brand-700 text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/80 transition-colors cursor-pointer'
        : 'p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer';
    }

    function toggleAutoRotate() {
      state.autoRotate = !state.autoRotate;
      syncAutoRotateUI();
      scheduleSaveSettings();
    }

    function computeFitCameraRadius() {
      if (!toolGroup || !camera) return 22;
      toolGroup.updateMatrixWorld(true);
      const box = new Box3().setFromObject(toolGroup);
      if (box.isEmpty()) return 22;
      const sphere = new Sphere();
      box.getBoundingSphere(sphere);
      const vFovRad = MathUtils.degToRad(camera.fov);
      const aspect = Math.max(0.4, camera.aspect || 1.5);
      const hFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * aspect);
      const minHalfFov = Math.min(vFovRad, hFovRad) * 0.5;
      const fitDist = (sphere.radius / Math.sin(minHalfFov)) * 1.18;
      return Math.max(12, Math.min(54, fitDist));
    }

    function fitCameraToScene(resetAngles = false) {
      if (!toolGroup || !camera) return;
      toolGroup.updateMatrixWorld(true);
      const box = new Box3().setFromObject(toolGroup);
      if (!box.isEmpty()) {
        const center = new Vector3();
        box.getCenter(center);
        cameraTarget.set(0, center.y, 0);
      } else {
        cameraTarget.set(0, -1.2, 0);
      }
      if (resetAngles) {
        spherical.theta = 0.65;
        spherical.phi = state.viewPose === 'print' ? 0.92 : 1.05;
        if (toolGroup) toolGroup.rotation.y = 0;
      }
      spherical.radius = computeFitCameraRadius();
      updateCameraPosition();
    }

    function resetCamera() {
      fitCameraToScene(true);
    }

    function switchTab(tab) {
      const viewStudio = document.getElementById('view-studio');
      const viewConcept = document.getElementById('view-concept');
      const tabStudio = document.getElementById('tab-studio');
      const tabConcept = document.getElementById('tab-concept');
      const activeTabCls = 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs';
      const inactiveTabCls = 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';

      if (tab === 'studio') {
        viewStudio.classList.remove('hidden');
        viewConcept.classList.add('hidden');
        tabStudio.className = activeTabCls;
        tabConcept.className = inactiveTabCls;
        setTimeout(onWindowResize, 20);
      } else {
        viewStudio.classList.add('hidden');
        viewConcept.classList.remove('hidden');
        tabConcept.className = activeTabCls;
        tabStudio.className = inactiveTabCls;
      }
    }

    function showToast(title, message) {
      // Les textes passent par le dictionnaire : aucun appelant à modifier.
      const toastTitle = t(title);
      const toastMessage = message ? t(message) : '';
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      toast.className = 'pointer-events-auto bg-slate-900 text-white rounded-2xl p-4 shadow-xl border border-slate-700/80 flex items-start gap-3 transition-all duration-300 transform translate-y-2 opacity-0';
      toast.innerHTML = `
        <div class="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center shrink-0 mt-0.5">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-white">${toastTitle}</p>
          <p class="text-xs text-slate-300 mt-0.5 leading-relaxed">${toastMessage}</p>
        </div>
      `;
      container.appendChild(toast);

      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
      });

      setTimeout(() => {
        toast.classList.add('translate-y-2', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
      }, 4500);
    }

    /**
     * ============================================================================
     * 3MF SLICER MODAL & STANDARD 3MF ARCHIVE GENERATOR
     * ============================================================================
     */
    const SLICERS = [
      {
        id: 'bambu',
        name: 'Bambu Studio',
        fileTag: 'BambuStudio',
        printers: 'Bambu Lab X1, P1, A1',
        badge: 'Populaire',
        accent: 'bg-emerald-600',
        shortCode: 'BS',
        note: 'Modèle 3D en millimètres. Les réglages d’impression sont à saisir dans le slicer.'
      },
      {
        id: 'orca',
        name: 'OrcaSlicer',
        fileTag: 'OrcaSlicer',
        printers: 'Multi-marques & Klipper',
        badge: 'Open Source',
        accent: 'bg-sky-600',
        shortCode: 'OS',
        note: 'Modèle 3D en millimètres. Les réglages d’impression sont à saisir dans le slicer.'
      },
      {
        id: 'prusa',
        name: 'PrusaSlicer',
        fileTag: 'PrusaSlicer',
        printers: 'Prusa MK4, XL, Mini',
        badge: 'Natif 3MF',
        accent: 'bg-orange-600',
        shortCode: 'PS',
        note: 'Modèle 3D en millimètres. Les réglages d’impression sont à saisir dans le slicer.'
      },
      {
        id: 'cura',
        name: 'UltiMaker Cura',
        fileTag: 'Cura',
        printers: 'UltiMaker, Creality, Anycubic',
        badge: 'Cura 5+',
        accent: 'bg-blue-600',
        shortCode: 'CU',
        note: 'Modèle 3D standard en millimètres. Vérifiez les réglages après import.'
      },
      {
        id: 'creality',
        name: 'Creality Print',
        fileTag: 'CrealityPrint',
        printers: 'Série K1, Ender-3 V3',
        badge: 'Creality',
        accent: 'bg-teal-600',
        shortCode: 'CP',
        note: 'Modèle 3D standard en millimètres. Vérifiez les réglages après import.'
      },
      {
        id: 'generic',
        name: '3MF Universel',
        fileTag: 'Standard',
        printers: 'Tout logiciel compatible 3MF',
        badge: 'Standard ISO',
        accent: 'bg-slate-700',
        shortCode: '3MF',
        note: 'Modèle 3D en millimètres; la prise en charge dépend du logiciel utilisé.'
      }
    ];

    function openSlicerModal() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const perimeters = profile.perimeters || 4;
      const specsEl = document.getElementById('slicer-embedded-specs');
      const units = collectExportUnits('all');
      if (specsEl) {
        if (units.length > 1) {
          specsEl.textContent = t('{n} objets séparés (réorganisables sur le plateau) • {p} parois • mm', {
            n: units.length,
            p: perimeters,
          });
        } else {
          specsEl.textContent = t('{p} parois • {infill} • mm', { p: perimeters, infill: t(profile.infill) });
        }
      }
      renderSlicerGrid();
      renderPlateWarning('slicer-plate-warning', units);
      openDialogById('slicer-modal');
    }

    function closeSlicerModal() {
      const modal = document.getElementById('slicer-modal');
      if (!modal) return;
      modal.classList.add('hidden');
      onDialogClose(modal);
    }

    function selectSlicer(slicerId) {
      state.selectedSlicer = slicerId;
      renderSlicerGrid();
      scheduleSaveSettings();
    }

    function renderSlicerGrid() {
      const grid = document.getElementById('slicer-grid');
      if (!grid) return;

      grid.innerHTML = SLICERS.map((s) => {
        const active = s.id === state.selectedSlicer;
        return `
          <button type="button" data-action="selectSlicer" data-value="${s.id}" class="flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
            active
              ? 'bg-brand-50/90 dark:bg-brand-900/40 border-brand-500 ring-1 ring-brand-500/30 shadow-xs'
              : 'bg-white dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
          }">
            <div class="w-10 h-10 rounded-xl ${s.accent} text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
              ${s.shortCode}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1.5">
                <span class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">${t(s.name)}</span>
                <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 shrink-0">${t(s.badge)}</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">${t(s.printers)}</p>
            </div>
          </button>
        `;
      }).join('');

      const currentSlicer = SLICERS.find((s) => s.id === state.selectedSlicer) || SLICERS[0];
      const btnLabel = document.getElementById('btn-download-3mf-label');
      if (btnLabel) {
        btnLabel.textContent = t('Télécharger pour {slicer}', { slicer: t(currentSlicer.name) });
      }
      const hintEl = document.getElementById('slicer-hint');
      if (hintEl) {
        hintEl.textContent = t(currentSlicer.note);
      }
    }

    function confirmSlicerExport() {
      if (!isSafetyValid()) {
        closeSlicerModal();
        scrollToSafetySection();
        return;
      }
      const slicer = SLICERS.find((s) => s.id === state.selectedSlicer) || SLICERS[0];
      closeSlicerModal();
      export3MF(slicer);
    }

    function escapeXml(str) {
      return escapeXmlValue(str);
    }

    function buildZipArchive(entries, mimeType = 'application/zip') {
      return buildZip(entries, mimeType);
    }

    /**
     * Collects atomic independent build-plate export units for a role filter ('all' | 'body' | 'pad').
     * Every single physical piece is returned as its OWN independent unit centered locally at (0, 0, minZ = 0 mm)
     * so slicers treat each piece as a separate movable / rotatable / arrangeable object on the build plate:
     * - 'main': rigid monobloc / single body rotated by toolGroup.userData.printQuaternion
     * - 'halfA' / 'halfB': split halves rotated by halfAPrintQuaternion / halfBPrintQuaternion (cut plane on Z = 0)
     * - 'pin_1', 'pin_2', ...: each alignment spline (flat on -Z -> Z = 0) or dowel pin (upright) individually
     * - 'detached_1', ...: each detached rigid part (e.g. flange nut) individually
     * - 'pad_1', 'pad_2', ...: each TPU cap / sleeve seated flat on Z = 0 individually
     */
    /** Unités exportables de la scène courante (cotes et libellés de l'application). */
    function collectExportUnits(roleFilter = 'all', mmScale = 18) {
      return collectNamedUnits(toolGroup, {
        scalePercent: state.scale,
        assemblyMode: state.assemblyMode,
        mmScale,
        roleFilter,
        t,
        fileSlug
      });
    }
    function getPlateConfig() {
      const { plateWidth, plateDepth, plateHeight } = state;
      if (!(plateWidth > 0 && plateDepth > 0 && plateHeight > 0)) return null;
      return { width: plateWidth, depth: plateDepth, height: plateHeight };
    }

    /** Largeur de rangée réellement utilisée par les exports (.STL groupé et .3MF). */
    function getPlatePackingWidthMm() {
      const plate = getPlateConfig();
      if (!plate) return DEFAULT_ROW_WIDTH_MM;
      const usable = getUsablePlateArea(plate, DEFAULT_PLATE_MARGIN_MM);
      return usable && usable.width > 0 ? usable.width : DEFAULT_ROW_WIDTH_MM;
    }

    function formatPlateSize(plate) {
      return fmtPlateDims(plate);
    }

    function formatUnitSize(dims) {
      return fmtPlateDims(dims);
    }

    function capitalizeSentence(text) {
      return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
    }

    function schedulePlateFitRefresh() {
      if (typeof window === 'undefined') return;
      if (plateFitTimer) clearTimeout(plateFitTimer);
      plateFitTimer = setTimeout(() => {
        plateFitTimer = null;
        refreshPlateFit();
      }, 250);
    }

    function refreshPlateFit() {
      let fit = null;
      const plate = getPlateConfig();
      if (toolGroup && plate) {
        try {
          fit = evaluatePlateFit(collectExportUnits('all'), plate);
        } catch (_) {
          fit = null;
        }
      }
      updatePlateUI(fit);
      return fit;
    }

    function updatePlateUI(fit) {
      const plate = getPlateConfig();
      const label = document.getElementById('plate-label');
      if (label) {
        label.textContent = plate ? `${t('Plateau')} ${formatPlateSize(plate)}` : 'Taille du plateau';
      }
      const btn = document.getElementById('btn-plate');
      if (btn) {
        btn.title = plate
          ? `Plateau d'impression : ${formatPlateSize(plate)} — cliquer pour modifier`
          : "Définir la taille du plateau (largeur × profondeur × hauteur en mm)";
      }
      const dot = document.getElementById('plate-status-dot');
      if (dot) {
        const level = !fit ? 'none' : fit.fits ? 'ok' : (fit.largest.fits ? 'grouped' : 'piece');
        dot.classList.toggle('hidden', level === 'none');
        dot.classList.toggle('bg-emerald-500', level === 'ok');
        dot.classList.toggle('bg-amber-500', level === 'grouped');
        dot.classList.toggle('bg-rose-500', level === 'piece');
        dot.title = level === 'ok'
          ? 'Le modèle rentre sur le plateau'
          : level === 'grouped'
            ? 'Chaque pièce tient seule, mais l’export groupé dépasse le plateau'
            : level === 'piece'
              ? 'Au moins une pièce dépasse le plateau'
              : '';
      }
    }

    function plateOverflowText(overflow) {
      const parts = [];
      if (overflow.width > 0) parts.push(t('largeur +{n} mm', { n: Math.ceil(overflow.width) }));
      if (overflow.depth > 0) parts.push(t('profondeur +{n} mm', { n: Math.ceil(overflow.depth) }));
      if (overflow.height > 0) parts.push(t('hauteur +{n} mm', { n: Math.ceil(overflow.height) }));
      return parts.join(', ');
    }

    function getPlateFitReportHtml(fit, plate) {
      if (!plate) {
        return `
          <div class="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            ${t('Aucune cote renseignée : les exports groupent les pièces sur')} <strong>${t('{n} mm de large', { n: Math.round(DEFAULT_ROW_WIDTH_MM) })}</strong>, ${t('comme avant. Saisissez les cotes de votre imprimante pour vérifier le modèle en cours.')}
          </div>`;
      }
      const usableText = t('zone utile {dims} (marge de sécurité de {margin} mm par bord).', {
        dims: formatUnitSize(fit.usable),
        margin: DEFAULT_PLATE_MARGIN_MM,
      });
      const block = (title, detail, fits, extra) => `
        <div class="p-3 rounded-xl border text-xs leading-relaxed ${
          fits
            ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
            : 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60 text-amber-950 dark:text-amber-100'
        }">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">${title}</span>
            <span class="font-bold shrink-0">${fits ? t('✓ Tient') : t('⚠ Dépasse')}</span>
          </div>
          <div class="mt-1 font-mono text-[11px] opacity-80">${detail}</div>
          ${extra ? `<div class="mt-1 text-[11px]">${extra}</div>` : ''}
        </div>`;

      const groupedExtra = fit.packed.fits
        ? ''
        : t('Il manque {overflow}.', { overflow: plateOverflowText(fit.packed.overflow) });
      const singleExtra = fit.largest.fits
        ? t('Chaque pièce tient seule sur le plateau.')
        : t('{n} pièce(s) trop grande(s) pour le plateau, même isolée(s) et tournée(s).', { n: fit.largest.oversizedCount });

      return `
        ${block(t('Export groupé (.3MF / .STL)'), formatUnitSize(fit.packed), fit.packed.fits, groupedExtra)}
        ${block(t('Export .STL séparés (.ZIP)'), formatUnitSize(fit.largest), fit.largest.fits, singleExtra)}
        <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          ${usableText}
          ${t('Contrôle indicatif sur l’enveloppe des pièces : brim, jupe, ligne de purge et supports ne sont pas comptés.')}
        </p>`;
    }

    function renderPlateReport(fit, plate) {
      const reportEl = document.getElementById('plate-fit-report');
      if (!reportEl) return;
      if (plate && !fit) {
        reportEl.innerHTML = '<p class="text-xs text-slate-500 dark:text-slate-400">' + t('Calcul du modèle en cours…') + '</p>';
        return;
      }
      reportEl.innerHTML = getPlateFitReportHtml(fit, plate);
    }

    function readPlateForm() {
      const read = (id) => {
        const el = document.getElementById(id);
        if (!el) return 0;
        const value = parseLengthToMm(el.value); // saisie dans l'unité affichée (mm ou in)
        if (!value) return 0;
        return Math.min(PLATE_MAX_MM, Math.max(PLATE_MIN_MM, Math.round(value)));
      };
      const width = read('plate-width');
      const depth = read('plate-depth');
      const height = read('plate-height');
      if (!(width && depth && height)) return null;
      return { width, depth, height };
    }

    function refreshPlateReportFromInputs() {
      const plate = readPlateForm();
      const fit = plate && platePreviewUnits ? evaluatePlateFit(platePreviewUnits, plate) : null;
      renderPlateReport(fit, plate);
    }

    function openPlateModal() {
      const modal = document.getElementById('plate-modal');
      if (!modal) return;
      const plate = getPlateConfig();
      const widthEl = document.getElementById('plate-width');
      const depthEl = document.getElementById('plate-depth');
      const heightEl = document.getElementById('plate-height');
      if (widthEl) widthEl.value = plate ? displayFieldValue(plate.width) : '';
      if (depthEl) depthEl.value = plate ? displayFieldValue(plate.depth) : '';
      if (heightEl) heightEl.value = plate ? displayFieldValue(plate.height) : '';
      // Champs et suffixes suivent l'unité d'affichage active (les valeurs restent en mm).
      for (const el of [widthEl, depthEl, heightEl]) {
        if (el) el.step = String(unitStep());
      }
      for (const suffix of document.querySelectorAll('.plate-unit')) {
        suffix.textContent = unitLabel();
      }

      platePreviewUnits = toolGroup ? collectExportUnits('all') : null;
      openDialogById('plate-modal');
      refreshPlateReportFromInputs();
    }

    function closePlateModal() {
      const modal = document.getElementById('plate-modal');
      if (modal) {
        modal.classList.add('hidden');
        onDialogClose(modal);
      }
      platePreviewUnits = null;
    }

    function applyPlateSize() {
      const plate = readPlateForm();
      if (!plate) {
        showToast(
          t('Plateau incomplet'),
          t('Renseignez les trois cotes (largeur, profondeur, hauteur) dans l’unité affichée, ou choisissez « Automatique ».')
        );
        return;
      }
      state.plateWidth = plate.width;
      state.plateDepth = plate.depth;
      state.plateHeight = plate.height;
      scheduleSaveSettings();
      closePlateModal();
      refreshPlateFit();
      showToast(
        t('Plateau enregistré'),
        t('{dims} : les exports .STL et .3MF placent désormais les pièces dans la zone utile (marge {margin} mm).', {
          dims: formatPlateSize(plate),
          margin: DEFAULT_PLATE_MARGIN_MM,
        })
      );
    }

    function resetPlateSize() {
      state.plateWidth = 0;
      state.plateDepth = 0;
      state.plateHeight = 0;
      scheduleSaveSettings();
      ['plate-width', 'plate-depth', 'plate-height'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      closePlateModal();
      refreshPlateFit();
      showToast(t('Plateau automatique'), t('Retour au placement historique sur {n} mm de large.', { n: DEFAULT_ROW_WIDTH_MM }));
    }

    /** Encart d'alerte affiché dans les modals d'export quand le modèle ne rentre pas. */
    function getPlateWarningHtml(units) {
      const plate = getPlateConfig();
      if (!plate || !units || !units.length) return '';
      const fit = evaluatePlateFit(units, plate);
      if (!fit || fit.fits) return '';

      const issues = [];
      if (!fit.packed.fits) {
        issues.push(
          t('l’ensemble compacté ({dims}) dépasse le plateau {plate} — {overflow}.', {
            dims: formatUnitSize(fit.packed),
            plate: formatPlateSize(plate),
            overflow: plateOverflowText(fit.packed.overflow),
          })
        );
      }
      if (!fit.largest.fits) {
        issues.push(t('{n} pièce(s) dépassent le plateau même isolée(s) et tournée(s).', { n: fit.largest.oversizedCount }));
      }
      return `
        <div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/80 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-100 leading-relaxed flex items-start gap-2.5">
          <svg class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>
            <strong>${t('Ce modèle ne rentre pas sur le plateau déclaré.')}</strong>
            ${capitalizeSentence(issues.join(' '))}
            <span class="block mt-1.5">${t('Modifiez le plateau dans l’en-tête ou réduisez l’échelle avant d’exporter.')}</span>
          </span>
        </div>`;
    }

    function renderPlateWarning(elId, units) {
      const el = document.getElementById(elId);
      if (!el) return;
      const html = getPlateWarningHtml(units);
      el.innerHTML = html;
      el.classList.toggle('hidden', !html);
    }

    /**
     * Packs locally-centered export units into a compact 2D multi-row build-plate layout
     * with guaranteed gapMm clearance and zero 2D AABB overlap.
     * Delegates to `src/export/plate.js` (same planner used by the on-screen footprint check).
     */
    function packPlateUnits2D(units, gapMm = DEFAULT_UNIT_GAP_MM, maxRowWidthMm = DEFAULT_ROW_WIDTH_MM) {
      return packUnitsOnPlate(units, { gapMm, maxRowWidthMm });
    }

    /**
     * Collects triangles in print-bed mm coordinates (Z = 0 grounded) filtered by role:
     * 'all' | 'body' | 'pad', packed in 2D with zero overlap.
     */
    function collectRoleTriangles(roleFilter = 'all', mmScale = 18) {
      const units = collectExportUnits(roleFilter, mmScale);
      if (!units.length) {
        return { triangles: [], bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 } };
      }

      const placements = packPlateUnits2D(units, DEFAULT_UNIT_GAP_MM, getPlatePackingWidthMm());
      const triangles = [];
      const bounds = makeBounds();

      placements.forEach(({ unit, tx, ty }) => {
        for (let i = 0; i < unit.triangles.length; i++) {
          const [a, b, c] = unit.triangles[i];
          addTriTo(
            triangles,
            bounds,
            new Vector3(a.x + tx, a.y + ty, a.z),
            new Vector3(b.x + tx, b.y + ty, b.z),
            new Vector3(c.x + tx, c.y + ty, c.z)
          );
        }
      });

      if (!Number.isFinite(bounds.minX)) {
        return { triangles: [], bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 } };
      }
      return { triangles, bounds };
    }

    function build3mfObjectXml(objectId, objectName, triangles) {
      return build3mfMeshObjectXml(objectId, objectName, triangles);
    }

    function build3MFArchiveData(slicer) {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const zoneSlug = zoneNameSlug(zone);
      return build3mfArchive({
        slicer,
        zone,
        profile,
        isScrewed: state.assemblyMode === 'screw',
        splitKind: (toolGroup && toolGroup.userData && toolGroup.userData.splitKind) || 'none',
        perimeters: profile.perimeters || 4,
        activeMat: getGeneratedPieceMaterials().join(' + '),
        clearText: `${fmtNum(state.threadClearance, 2)}mm`,
        baseName: `ErgoSculpt_3D_${zoneSlug}`,
        locale: getLocale(),
        locales: LOCALES,
        t,
        fileSlug,
        escapeXml,
        buildObjectXml: build3mfObjectXml,
        licenseMetadata,
        attributionLine,
        licenseFileName,
        modelLicenseText,
        collectUnits: () => collectExportUnits('all'),
        validate: validateExportUnits,
        packUnits: (units) => packPlateUnits2D(units, DEFAULT_UNIT_GAP_MM, getPlatePackingWidthMm())
      });
    }

    /**
     * Recette : données d'archive 3MF de la variante demandée (même chemin que l'export).
     * Sert à comparer les empreintes avant/après un déplacement de code.
     */
    function build3mfArchiveForTest(overrides = {}) {
      const previous = { ...state };
      const previousAssemblyMemory = assemblyModeBeforeScrewOnly;
      const createdGroup = !toolGroup;
      Object.assign(state, overrides);
      if (createdGroup) ensureModelGraph();
      assemblyModeBeforeScrewOnly = null;
      headlessBuild = true;
      try {
        rebuild3DModel();
        return build3MFArchiveData(SLICERS[0]);
      } finally {
        headlessBuild = false;
        if (createdGroup) toolGroup = undefined;
        else clearToolGroup();
        assemblyModeBeforeScrewOnly = previousAssemblyMemory;
        Object.assign(state, previous);
      }
    }

    /**
     * Recette : données d'archive `.ZIP` (STL séparés) de la variante demandée.
     * Même chemin que l'export réel, sans navigateur.
     */
    function buildSeparatedZipForTest(overrides = {}) {
      const previous = { ...state };
      const previousAssemblyMemory = assemblyModeBeforeScrewOnly;
      const createdGroup = !toolGroup;
      Object.assign(state, overrides);
      if (createdGroup) ensureModelGraph();
      assemblyModeBeforeScrewOnly = null;
      headlessBuild = true;
      try {
        rebuild3DModel();
        return buildSeparatedStlZipData();
      } finally {
        headlessBuild = false;
        if (createdGroup) toolGroup = undefined;
        else clearToolGroup();
        assemblyModeBeforeScrewOnly = previousAssemblyMemory;
        Object.assign(state, previous);
      }
    }

    function export3MF(slicer) {
      if (!toolGroup) return;
      const data = build3MFArchiveData(slicer);
      if (!data) return;
      const blob = buildZipArchive(data.zipEntries);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = data.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Libération différée : Safari abandonne un téléchargement dont l'URL blob
      // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      const multiNote = data.partMeta.length > 1
        ? t('{n} objets indépendants à plat sur le plateau (réorganisables librement)', { n: data.partMeta.length })
        : t('{p} parois, {infill}', { p: data.perimeters, infill: t(data.profile.infill) });
      showToast(
        t('Export .3MF ({slicer}) prêt !', { slicer: t(slicer.name) }),
        t('Fichier « {file} » généré ({details}, matériau : {material}).', {
          file: data.fileName,
          details: multiNote,
          material: data.activeMat,
        })
      );
    }

    function buildStlExport(solidName, triangles) {
      return buildBinaryStl(stlHeader(solidName), triangles);
    }


    /**
     * Contrôle « goupille bloquée » : une goupille d'alignement ne doit pas traverser la
     * matière d'une AUTRE pièce (embout de fourche, capuchon de manche...). On échantillonne
     * l'axe de chaque goupille et, pour chaque autre pièce, on compte les croisements d'un
     * rayon avec sa surface : un nombre impair signifie que le point est DANS la matière de
     * cette pièce, donc que la goupille est bloquée au collage.
     * Les poses d'usage (assemblage) sont utilisées, pas la vue éclatée.
     */
    function collectAssemblyPieces() {
      const pieces = [];
      if (!toolGroup) return pieces;
      toolGroup.children.forEach((child) => {
        if (!child.isMesh || !child.geometry || !child.geometry.attributes.position) return;
        const group = child.userData && child.userData.partGroup;
        if (!group) return;
        const pos = child.geometry.attributes.position;
        const index = child.geometry.index;
        const count = index ? index.count : pos.count;
        const uPos = child.userData.usagePosition || child.position;
        const uQuat = child.userData.usageQuaternion || child.quaternion;
        const matrix = new Matrix4().compose(uPos, uQuat, new Vector3(1, 1, 1));
        let halfLen = 0;
        let radius = 0;
        for (let i = 0; i < pos.count; i++) {
          const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
          halfLen = Math.max(halfLen, Math.abs(ly));
          radius = Math.max(radius, Math.hypot(lx, lz));
        }
        const verts = [];
        for (let i = 0; i < pos.count; i++) {
          verts.push(new Vector3().fromBufferAttribute(pos, i).applyMatrix4(matrix));
        }
        const triangles = [];
        for (let i = 0; i < count; i += 3) {
          const a = index ? index.getX(i) : i;
          const b = index ? index.getX(i + 1) : i + 1;
          const c = index ? index.getX(i + 2) : i + 2;
          triangles.push([verts[a], verts[b], verts[c]]);
        }
        pieces.push({
          group,
          triangles,
          origin: uPos.clone(),
          axis: new Vector3(0, 1, 0).applyQuaternion(uQuat),
          side: new Vector3(1, 0, 0).applyQuaternion(uQuat),
          halfLen,
          radius
        });
      });
      return pieces;
    }


    function findBlockedDowels() {
      return findBlockedDowelsInPieces(collectAssemblyPieces());
    }

    function validateExportUnits(units) {
      const failures = findInvalidUnits(units);
      if (failures.length) {
        const summary = failures.slice(0, 3).map(({ label, result }) =>
          t('{label} : {open} arêtes ouvertes, {nonManifold} arêtes non-manifold, {degenerate} triangles dégénérés', {
            label,
            open: result.boundaryEdges,
            nonManifold: result.nonManifoldEdges,
            degenerate: result.degenerateTriangles,
          })
        ).join(' ; ');
        showToast(t('Export interrompu — maillage à vérifier'), t('{details}. Aucun fichier n’a été produit.', { details: summary }));
        return false;
      }
      const blocked = findBlockedDowels();
      if (blocked.length) {
        showToast(
          t('Export interrompu — goupille bloquée'),
          t('Une goupille d’alignement traverse la matière d’une autre pièce : elle ne peut pas être mise en place. {n} goupille(s) concernée(s). Aucun fichier n’a été produit.', { n: blocked.length })
        );
        return false;
      }
      return true;
    }

    function getZoneSlug() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      return fileSlug(zone.name);
    }

    /**
     * Slug ASCII du nom **français** de la zone, sans localisation ni plafond de longueur :
     * base des noms d'objets `.3MF` et des entrées `.ZIP`. Volontairement distinct de
     * `getZoneSlug()` (qui traduit via `fileSlug`) — ne pas les fusionner, cela renommerait
     * les fichiers exportés.
     */
    function zoneNameSlug(zone) {
      return zone.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9-]+/g, '_')
        .replace(/^_+|_+$/g, '');
    }

    function buildSeparatedStlZipData() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const zoneSlug = zoneNameSlug(zone);
      return buildSeparatedZipArchive({
        zone,
        profile,
        isScrewed: state.assemblyMode === 'screw',
        splitKind: (toolGroup && toolGroup.userData && toolGroup.userData.splitKind) || 'none',
        zoneSlug,
        materials: getGeneratedPieceMaterials(),
        locale: getLocale(),
        t,
        fileSlug,
        attributionLine,
        licenseFileName,
        modelLicenseText,
        buildStlExport,
        fmtNum,
        threadClearance: state.threadClearance,
        collectUnits: () => collectExportUnits('all'),
        validate: validateExportUnits
      });
    }

    function exportSeparatedStlZip() {
      if (!toolGroup) return;
      const data = buildSeparatedStlZipData();
      if (!data) return;
      if (!data.unitCount) return;
      const blob = buildZipArchive(data.zipEntries, 'application/zip');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = data.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Libération différée : Safari abandonne un téléchargement dont l'URL blob
      // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      showToast(
        t('{n} fichiers .STL séparés prêts !', { n: data.unitCount }),
        t('Archive « {file} » téléchargée : chaque pièce est indépendante à Z = 0 mm pour la placer librement sur votre plateau.', {
          file: data.fileName,
        })
      );
    }

    function exportSingleUnitSTL(unitIndex) {
      if (!toolGroup) return;
      const units = collectExportUnits('all');
      const unit = units[unitIndex];
      if (!unit) return;
      if (!validateExportUnits([unit])) return;
      const solidName = `ErgoSculpt_3D_${getZoneSlug()}${unit.nameSuffix}`;
      const stlContent = buildStlExport(solidName, unit.triangles);
      const blob = new Blob([stlContent], { type: 'model/stl' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const fileName = `${solidName}.stl`;
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Libération différée : Safari abandonne un téléchargement dont l'URL blob
      // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      const matTip = unit.materialRole === 'tpu'
        ? t('Pièce souple TPU 95A/85A posée à plat sur Z = 0 mm (3 parois, 15–20 % Gyroïde).')
        : t('Pièce rigide ({material}) posée à plat sur Z = 0 mm — réorganisable librement sur le plateau.', {
          material: getGeneratedPieceMaterials()[0],
        });
      showToast(t('Fichier {file} téléchargé', { file: fileName }), matTip);
    }

    function exportSTL(roleFilter = 'all') {
      if (!toolGroup) return;

      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const perimeters = profile.perimeters || 4;
      const activeMat = getGeneratedPieceMaterials().join(' + ');
      const splitKind = (toolGroup.userData && toolGroup.userData.splitKind) || 'none';
      const isSplitActive = splitKind !== 'none';
      const zoneSlug = getZoneSlug();

      const splitSuffix = (isSplitActive && roleFilter !== 'pad') ? `_${fileSlug('2 moitiés')}` : '';
      const suffix = roleFilter === 'body'
        ? `${splitSuffix}_${fileSlug('Corps rigide')}`
        : roleFilter === 'pad'
          ? `_${fileSlug('Appuis TPU')}`
          : splitSuffix;
      const solidName = `ErgoSculpt_3D_${zoneSlug}${suffix}`;
      const { triangles } = collectRoleTriangles(roleFilter);
      if (triangles.length === 0) return;
      if (!validateExportUnits([{ label: profile.title, triangles }])) return;

      const blob = new Blob([buildStlExport(solidName, triangles)], { type: 'model/stl' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const fileName = `${solidName}.stl`;
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Libération différée : Safari abandonne un téléchargement dont l'URL blob
      // est révoquée dans le même tick que le clic (fichiers .3MF / .ZIP volumineux).
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      showToast(
        t('Fichier {file} téléchargé', { file: fileName }),
        t('Pensez à régler votre slicer : {p} périmètres, remplissage {infill}, couches 0,20 mm ({material}).', {
          p: perimeters,
          infill: t(profile.infill),
          material: activeMat,
        })
      );
    }

    /**
     * ============================================================================
     * CHANGELOG / RELEASE NOTES MODAL
     * ============================================================================
     */
    function renderChangelog() {
      const container = document.getElementById('changelog-content');
      const version = window.ERGO_APP_VERSION || '1.1.0';
      const badge = document.getElementById('btn-version-badge');
      const subtitle = document.getElementById('changelog-current-version');

      if (badge) badge.textContent = `v${version}`;
      if (subtitle) subtitle.textContent = `${t('Version actuelle')} : v${version}`;
      document.title = `ErgoSculpt 3D v${version} — ${t("Générateur d'Accessoires de Bien-être & Massage 3D")}`;

      if (!container) return;
      const entries = Array.isArray(window.ERGO_CHANGELOG) ? window.ERGO_CHANGELOG : [];

      container.innerHTML = entries.map((entry, idx) => {
        const isCurrent = idx === 0;
        const sectionsHtml = (entry.sections || []).map((sec) => `
          <div class="mt-3">
            <h5 class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">${escapeXml(sec.heading)}</h5>
            <ul class="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              ${(sec.items || []).map((item) => `<li>${escapeXml(item)}</li>`).join('')}
            </ul>
          </div>
        `).join('');

        return `
          <article class="p-4 rounded-2xl border ${isCurrent ? 'bg-brand-50/40 dark:bg-brand-900/30 border-brand-200/90 dark:border-brand-700/70' : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700'}">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-lg font-mono text-xs font-bold ${isCurrent ? 'bg-brand-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}">v${escapeXml(entry.version)}</span>
                <h4 class="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">${escapeXml(entry.title)}</h4>
              </div>
              <span class="text-[11px] text-slate-500 dark:text-slate-400">${escapeXml(entry.date)}</span>
            </div>
            ${sectionsHtml}
          </article>
        `;
      }).join('');
    }

    function openChangelogModal() {
      renderChangelog();
      openDialogById('changelog-modal');
    }

    function closeChangelogModal() {
      const modal = document.getElementById('changelog-modal');
      if (modal) {
        modal.classList.add('hidden');
        onDialogClose(modal);
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        closeChangelogModal();
        closeSlicerModal();
        closeStlParamsModal();
        closePlateModal();
        closeDonateModal();
        closeLicenseModal();
      });

      // Piège de tabulation : le focus reste dans la modale ouverte.
      window.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;
        const modal = DIALOG_IDS
          .map((id) => document.getElementById(id))
          .find((el) => el && !el.classList.contains('hidden'));
        if (!modal) return;
        const focusables = dialogFocusables(modal);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!modal.contains(document.activeElement)) {
          event.preventDefault();
          first.focus({ preventScroll: true });
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      });
    }

    /**
     * ============================================================================
     * RENDER LOOP & INITIALIZATION
     * ============================================================================
     */
    function animate() {
      requestAnimationFrame(animate);
      if (state.autoRotate && !isDragging && toolGroup) {
        toolGroup.rotation.y += 0.004;
      }
      if (renderer && scene && camera) {
        renderer.render(scene, camera);
        updateDimensionsOverlay();
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('DOMContentLoaded', async () => {
        initRuntimeChrome();
        await loadPersistedSettings();
        // Aucune préférence enregistrée → `navigator.languages` décide (le français
        // reste le repli). Le choix effectif est ensuite recopié dans l'état pour
        // que la prochaine sauvegarde des réglages le conserve.
        initLocale(persistedLocale);
        state.locale = getLocale();
        initUnitSystem(state.unitSystem);
        watchTranslations();
        initDonation();
        updateLocaleSelector();
        updateUnitSelector();
        initTheme();
        renderChangelog();
        validateSafetyCheckboxes();
        setFilamentColor(state.color);
        setWireframe(state.wireframe);
        syncAutoRotateUI();
        syncUI();
        updatePlateUI(null);
        settingsLoaded = true;
        // Première passe de traduction sur le DOM statique (sans effet en français).
        translateTree(document.body);
        // three est une dépendance statique (bundlée) : seul un refus de contexte WebGL
        // justifie le repli. Le modèle est construit sans renderer, donc réglable et
        // exportable. Toute autre exception est un défaut de l'application : elle ne doit
        // pas être déguisée en « WebGL refusé » (régression 3.5.7, un ReferenceError est
        // resté invisible pendant une release).
        try {
          initThree();
        } catch (error) {
          console.error(error);
          const webglRefused = isWebGLContextError(error);
          showViewportFallback();
          ensureModelGraph();
          rebuild3DModel();
          showToast(
            t('Aperçu 3D indisponible'),
            webglRefused
              ? t('Le contexte graphique WebGL n’a pas pu être créé sur cet appareil. Le modèle se règle et s’exporte normalement ; seul l’aperçu est masqué.')
              : t('L’aperçu n’a pas pu démarrer ; les détails sont dans la console. Le modèle se règle et s’exporte normalement.')
          );
          if (!webglRefused) {
            // Rien à masquer : le défaut doit rester visible pour l'équipe, pas seulement
            // dans une console que personne n'ouvre sur un exécutable portable.
            reportPreviewFailure(error);
          }
        }
      });
    }

// --- Actions UI déléguées ---------------------------------------------------
// Chaque contrôle déclare son action dans le HTML (`data-action`), jamais dans un
// attribut `on*=` : un attribut inline est du script inline, donc incompatible avec
// une CSP `script-src 'self'` (sans `'unsafe-inline'`).
//   data-action="setUsageMode" data-value="self"      -> setUsageMode('self')
//   data-action="setStepParam" data-value="scale" data-value2="2"
//   data-action="setStepParam" data-value="scale" data-event="input" data-with-value
//   data-action="closeChangelogModal" data-backdrop    -> ferme au clic sur le fond
//   data-enter-action="applyPlateSize"                 -> touche Entrée
const UI_ACTIONS = {
  applyPlateSize,
  changeLocale,
  changeUnitSystem,
  closeChangelogModal,
  closeDonateModal,
  closeLicenseModal,
  closePlateModal,
  closeSlicerModal,
  closeStlParamsModal,
  confirmSingleUnitStlExport,
  confirmSlicerExport,
  confirmStlExport,
  confirmStlZipExport,
  copyStlSettingsToClipboard,
  dismissWebPill,
  handleExportClick,
  openChangelogModal,
  openDonateModal,
  openLicenseModal,
  openPlateModal,
  refreshPlateReportFromInputs,
  resetCamera,
  resetPlateSize,
  scrollToSafetySection,
  selectSlicer,
  selectZone,
  setAssemblyMode,
  setPadPockets,
  setExplodedView,
  setFilamentColor,
  setLegsBearings,
  setLegsContact,
  setStepParam,
  setUsageMode,
  setViewPose,
  setWireframe,
  switchTab,
  toggleAutoRotate,
  toggleDimensions,
  toggleTheme,
  toggleViewportExpand,
  validateSafetyCheckboxes
};

// `data-value` est une chaîne : on rétablit le type des littéraux d'origine
// (nombres, booléens) pour ne pas modifier les signatures des actions.
const coerceUiArg = (raw) => {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (raw !== '' && /^-?\d+(?:\.\d+)?$/.test(raw)) return Number(raw);
  return raw;
};

const findUiActionElement = (target, eventName) => {
  if (!target || typeof target.closest !== 'function') return null;
  if (eventName === 'keydown') return target.closest('[data-enter-action]');
  const el = target.closest('[data-action]');
  if (!el) return null;
  return (el.dataset.event || 'click') === eventName ? el : null;
};

const runUiAction = (el, eventName, event) => {
  if (el.hasAttribute('data-backdrop') && event.target !== el) return;
  const name = eventName === 'keydown' ? el.dataset.enterAction : el.dataset.action;
  const fn = UI_ACTIONS[name];
  if (typeof fn !== 'function') {
    console.warn(`[UI] action inconnue : ${name}`);
    return;
  }
  const args = [];
  if (el.dataset.value !== undefined) args.push(coerceUiArg(el.dataset.value));
  if (el.dataset.value2 !== undefined) args.push(coerceUiArg(el.dataset.value2));
  if (el.hasAttribute('data-with-value')) args.push(el.value);
  fn(...args);
};

function installUiActions() {
  // Capture : les contrôles restent réactifs même si un gestionnaire local
  // interrompt la propagation (glisser-déposer du viewport, modals...).
  for (const eventName of ['click', 'input', 'change', 'keydown']) {
    document.addEventListener(eventName, (event) => {
      if (eventName === 'keydown' && event.key !== 'Enter') return;
      const el = findUiActionElement(event.target, eventName);
      if (!el) return;
      if (eventName === 'keydown') event.preventDefault();
      runUiAction(el, eventName, event);
    }, true);
  }
}

if (typeof document !== 'undefined') {
  installUiActions();
}

// API conservée sur `window` pour l'outillage de recette navigateur : c'est la même
// table que celle du dispatcher, donc aucun nom ne peut manquer d'un côté.
if (typeof window !== 'undefined') {
  Object.assign(window, UI_ACTIONS, {
    // Outils de développement : inventaire et manques de traduction de la page.
    __i18nStrings: () => collectTranslatableStrings(document.body),
    // Compare l'inventaire courant (à faire en français) au dictionnaire visé.
    __i18nMissing: (locale = 'en') => findMissingTranslations(document.body, locale),
  });
}

// Geometry generators exported for the Node regression tests (tests/export.test.js).
export { createSculptedTube, createRigidThreadedBossGeometry, getThreadSpecs, createAlignmentDowelMesh, createSculptedRevolutionGeometry, appendSocketRings, flatKeyProfileFn, TRANSVERSE_KEY_FLAT_FRAC, KEY_AZIMUTH_HALF_A, KEY_AZIMUTH_HALF_B, findBlockedDowelsInPieces, rayHitsSolid, buildVariantScene, buildExportUnits, build3mfArchiveForTest, buildSeparatedZipForTest };
