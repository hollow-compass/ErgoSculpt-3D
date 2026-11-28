import * as THREE from 'three';
import { initLocale, translateTree, watchTranslations, collectTranslatableStrings, findMissingTranslations, getLocale, isSupportedLocale, LOCALES, setLocale, t, fmtNum } from './i18n/index.js';
import { initUnitSystem, setUnitSystem, getUnitSystem, isSupportedUnitSystem, fmtLength, fmtPlateDims, displayFieldValue, parseLengthToMm, toDisplayLength, unitStep, unitLabel } from './i18n/units.js';
import { slug } from './i18n/slug.js';

/** Nom de fichier exporté : libellé localisé puis translittéré en ASCII. */
const fileSlug = (frText) => slug(t(frText));
import { ZONES, isScrewOnlyModel } from './data/zones.js';
import { validateTriangleMesh } from './export/mesh-validation.js';
import { buildBinaryStl } from './export/stl.js';
import { buildZip } from './export/zip.js';
import { build3mfObjectXml as build3mfMeshObjectXml, escapeXml as escapeXmlValue } from './export/three-mf.js';
import { DEFAULT_PLATE_MARGIN_MM, DEFAULT_ROW_WIDTH_MM, evaluatePlateFit, getUsablePlateArea, packUnitsOnPlate } from './export/plate.js';
import { attributionLine, licenseFileName, licenseLegalUrl, licenseMetadata, modelLicenseText, stlHeader } from './license/models.js';
import { threadWave, threadEnvelope, getThreadSpecs as buildThreadSpecs } from './geometry/threads.js';
import { createSculptedRevolutionGeometry, createSculptedBasePlate, createThreadedCapGeometry, createRigidThreadedBossGeometry, createThreadedSleeveGeometry } from './geometry/shells.js';
import { createSculptedTube } from './geometry/tube.js';
import { flatKeyProfileFn, createAlignmentDowelMesh, appendSocketRings, rayHitsSolid, findBlockedDowelsInPieces } from './geometry/dowels.js';
import { DOWEL_DIAMETER_MM, DOWEL_BORE_DEPTH_MM, DOWEL_CLEARANCE_MM, TRANSVERSE_KEY_FLAT_FRAC, KEY_AZIMUTH_HALF_A, KEY_AZIMUTH_HALF_B } from './geometry/dowel-specs.js';
import { createPeanutRigidCoreGeometry, createFootRigidCoreGeometry } from './geometry/cores.js';
import { setGeometryMaterial } from './geometry/material.js';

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
      texture: {
        stateKey: 'texture',
        values: [0, 100],
        displayLabels: ['Lisse', 'Texturée'],
        sliderId: 'slider-texture',
        valId: 'val-texture',
        labelsId: 'labels-texture',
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

    const state = {
      zoneId: 'neck',
      mode: 'self', // 'self' | 'partner'
      locale: 'fr', // langue de l'interface (fr | en | es | de)
      unitSystem: 'metric', // unités d'affichage (metric | imperial)
      intensity: 55, // 15 | 55 | 95 (3 crans)
      scale: 100,    // 80 | 100 | 120 (3 crans)
      texture: 0,    // 0 | 100 (2 crans)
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
        intensity: state.intensity,
        scale: state.scale,
        texture: state.texture,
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
      if (raw.intensity !== undefined) {
        const idx = nearestStepIndex(STEP_CONFIG.intensity.values, raw.intensity);
        state.intensity = STEP_CONFIG.intensity.values[idx];
      }
      if (raw.scale !== undefined) {
        const idx = nearestStepIndex(STEP_CONFIG.scale.values, raw.scale);
        state.scale = STEP_CONFIG.scale.values[idx];
      }
      if (raw.texture !== undefined) {
        const idx = nearestStepIndex(STEP_CONFIG.texture.values, raw.texture);
        state.texture = STEP_CONFIG.texture.values[idx];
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
          ? 'py-3 px-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 active:scale-[0.99] text-white shadow-lg shadow-brand-900/40 transition-all flex items-center justify-center gap-2.5 text-left cursor-pointer'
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
            ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-clay-400/20 text-clay-600 dark:text-clay-400 shrink-0">TPU 95A</span>'
            : `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0">${escapeXml(rigidMatLabel)}</span>`;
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
    let viewportResizeObserver = null;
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
      gridHelper = new THREE.GridHelper(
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

    function initThree() {
      const container = document.getElementById('viewport-container');
      if (!container) return;
      const width = Math.max(2, container.clientWidth || 600);
      const height = Math.max(2, container.clientHeight || 460);

      scene = new THREE.Scene();
      cameraTarget = new THREE.Vector3(0, -1.2, 0);

      camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
      updateCameraPosition();

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.domElement.style.position = 'absolute';
      renderer.domElement.style.inset = '0';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.zIndex = '0';
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      container.appendChild(renderer.domElement);

      // Studio Lighting
      hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.78);
      hemiLight.position.set(0, 30, 0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 0.9);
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

      rimLight = new THREE.DirectionalLight(0xe2e8f0, 0.45);
      rimLight.position.set(-16, 10, -14);
      scene.add(rimLight);

      // Shadow receiver plane
      const planeGeo = new THREE.PlaneGeometry(60, 60);
      const planeMat = new THREE.ShadowMaterial({ opacity: 0.12 });
      shadowPlane = new THREE.Mesh(planeGeo, planeMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -4.19;
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      // Build Plate Grid + Theme Lighting
      applyThreeTheme(state.theme === 'dark');

      // Filament Material (Rigid Structural Body: PLA+ / PETG)
      filamentMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(state.color),
        roughness: 0.40,
        metalness: 0.06,
        wireframe: state.wireframe
      });
      setGeometryMaterial(filamentMaterial);

      // Soft Contact Material (Flexible Screwed Pads/Sleeves: TPU 95A / 85A)
      tpuMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(getTpuDisplayColor(state.color)),
        roughness: 0.78,
        metalness: 0.02,
        wireframe: state.wireframe
      });

      toolGroup = new THREE.Group();
      scene.add(toolGroup);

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
        const p = toolGroup.localToWorld(new THREE.Vector3(x, y, z)).project(camera);
        return { x: (p.x * 0.5 + 0.5) * width, y: (-p.y * 0.5 + 0.5) * height };
      };
      const center3 = box.getCenter(new THREE.Vector3());
      const center = point(center3.x, center3.y, center3.z);
      const edges = [
        { axis: 'width', a: point(box.min.x, box.min.y, box.min.z), b: point(box.max.x, box.min.y, box.min.z) },
        { axis: 'depth', a: point(box.max.x, box.min.y, box.min.z), b: point(box.max.x, box.min.y, box.max.z) },
        { axis: 'height', a: point(box.max.x, box.min.y, box.max.z), b: point(box.max.x, box.max.y, box.max.z) },
      ];
      const dims = box.getSize(new THREE.Vector3());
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
        textureAmp: capOptions.textureAmp || 0,
        radialSegments: 52,
        outerProfileFn: capOptions.outerProfileFn || null,
        knurlGrip: capOptions.knurlGrip !== false
      });
      const mesh = new THREE.Mesh(geo, tpuMaterial);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const axis = anchor.axis.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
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
      mesh.userData.flatLocalUp = new THREE.Vector3(0, 1, 0);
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

    function rebuild3DModel() {
      if (!toolGroup) return;
      enforceAssemblyMode();
      clearToolGroup();

      const intensityNorm = (state.intensity - 15) / 80;
      const scaleFactor = state.scale / 100;
      const texAmp = (state.texture / 100) * 0.14;
      const isScrewed = state.assemblyMode === 'screw';
      const splitKind = state.splitMode === 'split' ? getEffectiveSplitKind() : 'none';
      const isSplitLong = splitKind === 'longitudinal';
      const isSplitTrans = splitKind === 'transverse';
      const tipRadius = 1.16 - intensityNorm * 0.48;

      // Pure right-handed rotations (det = +1) placing each part's flat print face straight DOWN (-Y)
      const qIdentity = new THREE.Quaternion();
      const qFlatBack = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);  // -Z -> -Y
      const qFlatFront = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);  // +Z -> -Y
      const qUpsideDown = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);     // +Y -> -Y
      const qUprightPosX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);  // -X -> -Y, +X -> +Y
      const qUprightNegX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2); // +X -> -Y, -X -> +Y

      let printQuaternion = qIdentity.clone();
      let halfAPrintQuaternion = qFlatBack.clone();
      let halfBPrintQuaternion = qFlatFront.clone();
      let splitExplodeAxis = new THREE.Vector3(0, 0, 1);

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
          const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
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

      if (state.zoneId === 'neck' && state.mode === 'self') {
        // 1. BERCEAU SOUS-OCCIPITAL AUTONOME — Déjà optimal en 1 pièce grâce à sa large semelle 100 % plate au sol
        printQuaternion = qIdentity.clone();
        const baseYMin = -2.85;
        // 1 unité = 18 mm au gabarit 100 % : les logements restent à Ø 12,6 mm réels.
        const mmPerUnit = 18 * (state.scale / 100);
        const padPockets = state.padPockets
          ? {
            radius: 6.3 / mmPerUnit,
            depth: 1.8 / mmPerUnit,
            chamfer: 0.4 / mmPerUnit,
            offsetX: 2.75,
            offsetZ: 0.55
          }
          : null;

        const baseGeo = createSculptedBasePlate({
          yMin: baseYMin,
          height: 0.98,
          halfW: 4.35,
          halfD: 1.88,
          sweepZ: 0.36,
          waistPinch: 0.22,
          bottomChamfer: 0.16,
          topBevel: 0.22,
          centerDip: 0.24,
          radialSegments: 72,
          padPockets
        });
        const baseMesh = new THREE.Mesh(baseGeo, filamentMaterial);
        baseMesh.castShadow = true;
        baseMesh.receiveShadow = true;
        baseMesh.userData.role = 'body';
        baseMesh.userData.partGroup = 'main';
        toolGroup.add(baseMesh);

        const bridgePts = [
          new THREE.Vector3(-1.82, -1.96, 0),
          new THREE.Vector3(-0.92, -1.72, 0),
          new THREE.Vector3(0, -1.90, 0),
          new THREE.Vector3(0.92, -1.72, 0),
          new THREE.Vector3(1.82, -1.96, 0)
        ];
        const bridge = createSculptedTube(bridgePts, {
          radiusFn: (t) => 0.48 - 0.08 * Math.sin(t * Math.PI),
          tubularSegments: 48,
          radialSegments: 40,
          flatBaseY: baseYMin,
          flatStartCap: true
        });
        {
          const bPos = bridge.geometry.attributes.position;
          for (let i = 0; i < bPos.count; i++) {
            if (bPos.getY(i) < -2.02) bPos.setY(i, baseYMin);
          }
          bPos.needsUpdate = true;
          bridge.geometry.computeVertexNormals();
        }
        bridge.userData.partGroup = 'main';
        toolGroup.add(bridge);

        [-1.82, 1.82].forEach((xSign) => {
          // Empreintes actives : le pied des piliers est remonté à 0,35 unité au-dessus
          // de la semelle (soit ~4,5 mm), pour ne pas traverser les logements de patins.
          const pillarBaseY = state.padPockets ? baseYMin + 0.35 : baseYMin;
          if (isScrewed) {
            const stud = getThreadSpecs(tipRadius, scaleFactor);
            const pillar = createSculptedTube(
              [
                new THREE.Vector3(xSign, baseYMin, 0.04),
                new THREE.Vector3(xSign * 0.96, -1.35, -0.05),
                new THREE.Vector3(xSign * 0.88, 0.52 + intensityNorm * 0.32, -0.22)
              ],
              {
                radiusFn: (t) => {
                  const baseFlare = Math.exp(-Math.pow((t - 0.14) / 0.20, 2)) * 0.24;
                  return (1.14 * (1 - t) + tipRadius * t) + baseFlare;
                },
                collars: [
                  { t: 0.32, width: 0.055, height: 0.09 },
                  { t: 0.88, width: 0.045, height: 0.07 }
                ],
                tubularSegments: 56,
                radialSegments: 52,
                flatBaseY: pillarBaseY,
                flatStartCap: true,
                endStud: stud
              }
            );
            pillar.userData.partGroup = 'main';
            toolGroup.add(pillar);

            const cap = createScrewedTpuCapMesh(pillar.userData.anchors.end, stud, {
              outerRadius: tipRadius * 1.05,
              capHeight: Math.max(stud.studLength + 0.52, tipRadius * 1.14),
              textureAmp: texAmp
            });
            toolGroup.add(cap);
          } else {
            const pillar = createSculptedTube(
              [
                new THREE.Vector3(xSign, baseYMin, 0.04),
                new THREE.Vector3(xSign * 0.96, -1.25, -0.05),
                new THREE.Vector3(xSign * 0.88, 1.08 + intensityNorm * 0.45, -0.24)
              ],
              {
                radiusFn: (t) => {
                  const baseFlare = Math.exp(-Math.pow((t - 0.14) / 0.20, 2)) * 0.24;
                  return (1.14 * (1 - t) + tipRadius * t) + baseFlare;
                },
                collars: [
                  { t: 0.30, width: 0.055, height: 0.09 },
                  { t: 0.74, width: 0.045, height: 0.07 }
                ],
                tubularSegments: 60,
                radialSegments: 52,
                textureAmp: texAmp,
                textureRange: [0.64, 0.98],
                flatBaseY: pillarBaseY,
                flatStartCap: true
              }
            );
            pillar.userData.partGroup = 'main';
            toolGroup.add(pillar);
          }
        });

      } else if (state.zoneId === 'neck' && state.mode === 'partner') {
        // 2. FOURCHE OCCIPITALE ERGONOMIQUE — 1 pièce dos plat OU 2 moitiés 360° arrondies + clavettes 45°
        printQuaternion = qFlatBack.clone();
        const tipR = tipRadius * 0.86;
        const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
        const flatZ = isScrewed ? -Math.min(0.42, stud.studCore - 0.01) : -0.48;

        const handlePts = [
          new THREE.Vector3(0, -3.55, 0),
          new THREE.Vector3(0, -1.75, 0),
          new THREE.Vector3(0, 0.12, 0)
        ];
        addPlanarPart(
          handlePts,
          {
            radiusFn: (t) => {
              const pommel = Math.exp(-Math.pow(t / 0.16, 2)) * 0.20;
              const fingerWaves = (t > 0.16 && t < 0.78)
                ? -Math.sin(((t - 0.16) / 0.62) * Math.PI * 3) * 0.095
                : 0;
              const guard = Math.exp(-Math.pow((t - 0.88) / 0.09, 2)) * 0.22;
              return 0.78 + 0.18 * Math.sin(t * Math.PI) + pommel + fingerWaves + guard;
            },
            topHeightFn: (t) => 0.66 + 0.14 * Math.sin(t * Math.PI),
            collars: [
              { t: 0.12, width: 0.04, height: 0.07 },
              { t: 0.88, width: 0.05, height: 0.09 }
            ],
            dorsalRib: 0.13,
            dorsalRibRange: [0.10, 0.94],
            flatZMin: flatZ,
            chamfer: 0.15,
            tubularSegments: 68,
            radialSegments: 52
          },
          // Les 3 logements du manche doivent rester HORS des embouts de fourche (dont la
          // base, large de 0,86, démarre à y = -0,04) : le 3e est donc remonté à t = 0,64.
          { tPositions: [0.22, 0.48, 0.64] }
        );

        [-1, 1].forEach((dir) => {
          const prongPts = isScrewed
            ? [
                new THREE.Vector3(0, -0.04, 0),
                new THREE.Vector3(dir * 1.15, 0.96, 0),
                new THREE.Vector3(dir * 1.58, 1.96 + intensityNorm * 0.24, 0)
              ]
            : [
                new THREE.Vector3(0, -0.04, 0),
                new THREE.Vector3(dir * 1.25, 1.08, 0),
                new THREE.Vector3(dir * 1.72, 2.38 + intensityNorm * 0.34, 0)
              ];

          const prong = addPlanarPart(
            prongPts,
            {
              radiusFn: (t) => 0.86 * (1 - t) + tipR * t,
              topHeightFn: (t) => 0.68 * (1 - t) + Math.min(0.76, tipR * 0.92) * t,
              collars: [
                { t: 0.18, width: 0.06, height: 0.08 },
                { t: 0.84, width: 0.05, height: 0.07 }
              ],
              dorsalRib: 0.11,
              dorsalRibRange: [0.06, 0.84],
              flatZMin: flatZ,
              chamfer: 0.14,
              textureAmp: isScrewed ? 0 : texAmp * 0.85,
              textureRange: [0.45, 0.95],
              tubularSegments: 56,
              radialSegments: 52,
              endStud: stud
            },
            // Le 1er logement de fourche doit rester hors du capuchon du manche (rayon 0,82
            // centré sur y = 0,12) : il est donc remonté à t = 0,36.
            dir === 1 ? { tPositions: [0.36, 0.58, 0.78] } : null
          );

          if (isScrewed) {
            const cap = createScrewedTpuCapMesh(prong.userData.anchors.end, stud, {
              outerRadius: tipR * 1.06,
              capHeight: Math.max(stud.studLength + 0.48, tipR * 1.16),
              textureAmp: texAmp * 0.9
            });
            toolGroup.add(cap);
          }
        });

      } else if (state.zoneId === 'shoulders' && state.mode === 'self') {
        // 3. CANNE DE LEVIER SCAPULAIRE J-HOOK (forme géométrique) — 2 moitiés 360° + 3 goupilles Ø 6 mm
        printQuaternion = qFlatBack.clone();
        const tipR = tipRadius * 0.90;
        const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
        const flatZ = isScrewed ? -Math.min(0.42, stud.studCore - 0.01) : -0.48;

        // --- Tracé géométrique : manche droit + demi-tour d'arc + pointe conique ---
        const CANE_R = 0.80;                 // rayon du tube (Ø 28,8 mm)
        const ARC_R = 2.40;                  // rayon de courbure du crochet (ouverture interne ~58 mm)
        const handleBottom = new THREE.Vector3(-1.95, -3.60, 0);
        const handleTop = new THREE.Vector3(-1.95, 1.00, 0);
        const arcCenter = new THREE.Vector3(handleTop.x + ARC_R, handleTop.y, 0);
        const canePts = [
          handleBottom,
          new THREE.Vector3(-1.95, -1.30, 0),
          handleTop
        ];
        for (let i = 1; i <= 18; i++) {                    // demi-tour d'arc (180°)
          const a = Math.PI - (i / 18) * Math.PI;
          canePts.push(new THREE.Vector3(
            arcCenter.x + Math.cos(a) * ARC_R,
            arcCenter.y + Math.sin(a) * ARC_R,
            0
          ));
        }
        canePts.push(new THREE.Vector3(arcCenter.x + ARC_R, arcCenter.y - 0.88, 0));  // pointe

        // --- Section : cylindre constant + galet sphérique de préhension + cône de pointe ---
        const baseWidth = (t) => {
          const grip = Math.exp(-Math.pow((t - 0.44) / 0.115, 2)) * 0.15;   // galet sphérique
          const cone = t > 0.90 ? ((t - 0.90) / 0.10) * 0.20 : 0;           // cône de pointe
          return CANE_R + grip - cone;
        };

        const cane = addPlanarPart(
          canePts,
          {
            radiusFn: baseWidth,
            topHeightFn: (t) => Math.min(0.86, baseWidth(t) * 0.94),
            collars: [
              { t: 0.44, width: 0.030, height: 0.05 }
            ],
            dorsalRib: 0.10,
            dorsalRibRange: [0.10, 0.86],
            flatZMin: flatZ,
            chamfer: 0.15,
            textureAmp: isScrewed ? 0 : texAmp * 0.55,
            textureRange: [0.36, 0.54],
            tubularSegments: 112,
            radialSegments: 52,
            endStud: stud
          },
          // 4 goupilles Ø 6 mm : la base du manche (là où la pièce est la plus longue),
          // le haut du manche, le crochet et la jonction manche/crochet.
          { tPositions: [0.10, 0.30, 0.50, 0.78] }
        );

        // Repose-doigts : barre droite (section plate) perpendiculaire au manche
        addPlanarPart(
          [
            new THREE.Vector3(-2.42, -1.12, 0),
            new THREE.Vector3(-1.45, -1.30, 0),
            new THREE.Vector3(-0.58, -1.06, 0)
          ],
          {
            radiusFn: (t) => 0.62 - 0.08 * t,
            topHeightFn: (t) => 0.54 - 0.06 * t,
            flatZMin: flatZ,
            chamfer: 0.14,
            tubularSegments: 36,
            radialSegments: 48
          },
          null
        );

        if (isScrewed) {
          const cap = createScrewedTpuCapMesh(cane.userData.anchors.end, stud, {
            outerRadius: tipR * 1.06,
            capHeight: Math.max(stud.studLength + 0.48, tipR * 1.16),
            textureAmp: texAmp * 0.85
          });
          toolGroup.add(cap);
        }

      } else if (state.zoneId === 'shoulders' && state.mode === 'partner') {
        // 4. DÔME « THUMB-SAVER » TRIPODE — 1 pièce inversée OU 2 moitiés (dôme palmaire 100 % sphérique + cône + goupille)
        printQuaternion = qUpsideDown.clone();
        const tipR = tipRadius * 0.88;
        const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
        const collarR = Math.max(tipR * 1.08, 0.98);

        if (isSplitTrans) {
          halfAPrintQuaternion = qIdentity.clone();
          halfBPrintQuaternion = qUpsideDown.clone();
          splitExplodeAxis = new THREE.Vector3(0, 1, 0);

          const yCut = 1.12;
          const domeH = 1.18;
          const socketR = 0.44;
          // Logement de 8 mm (échelle 100 %) : la goupille fait 16 mm, le double exact.
          const socketDepth = 8 / (18 * scaleFactor);
          // Clé anti-rotation : le dôme tri-lobe est le seul des 3 outils transversaux
          // où un vrillage se voit (le tri-lobe n'est pas de révolution).
          const keyCfg = { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth: KEY_AZIMUTH_HALF_A };

          // Moitié A : calotte palmaire 100 % sphérique bombée (y = 1.12 -> 2.30) + logement conique 45° dessous
          const ringsA = [];
          const domeSteps = 20;
          for (let i = 1; i <= domeSteps; i++) {
            const u = i / domeSteps; // 0 = sommet sphérique, 1 = équateur tri-lobe yCut
            const a = u * (Math.PI / 2);
            const y = yCut + domeH * Math.cos(a);
            const rBase = 2.12 * Math.sin(a);
            const lobeEnv = Math.pow(Math.sin(a), 3);
            ringsA.push({ y, rFn: (phi) => Math.max(0.03, rBase + lobeEnv * 0.18 * Math.cos(3 * phi)) });
          }
          const endSocketA = appendSocketRings(ringsA, yCut, 2.12, socketR, socketDepth, +1, keyCfg);
          const geoA = createSculptedRevolutionGeometry(yCut + domeH, ringsA, endSocketA, 64);
          const meshA = new THREE.Mesh(geoA, filamentMaterial);
          meshA.castShadow = true;
          meshA.receiveShadow = true;
          meshA.userData.role = 'body';
          meshA.userData.partGroup = 'halfA';
          toolGroup.add(meshA);

          // Moitié B : logement conique 45° au plan yCut + couronne tri-lobe + cône <= 40° + sonde ou vis mâle verticale
          const ringsB = [];
          const startSocketB = appendSocketRings(ringsB, yCut, 2.12, socketR, socketDepth, -1, keyCfg);
          // Reverse socket rings so ringsB starts at socket ceiling pole (startSocketB) and exits onto flat face yCut!
          ringsB.reverse();
          ringsB.push({ y: yCut, rFn: (phi) => 2.12 + 0.18 * Math.cos(3 * phi) });

          // Couronne inférieure + rainure + cône <= 40°
          const rimSteps = 6;
          for (let i = 1; i <= rimSteps; i++) {
            const u = i / rimSteps;
            const y = yCut - u * 0.30;
            const groove = Math.exp(-Math.pow((u - 0.5) / 0.25, 2)) * 0.05;
            ringsB.push({ y, rFn: (phi) => 2.12 + (1 - u * 0.15) * 0.18 * Math.cos(3 * phi) - groove });
          }
          const coneSteps = 16;
          for (let i = 1; i <= coneSteps; i++) {
            const u = i / coneSteps;
            const y = (yCut - 0.30) - u * 1.34;
            const lobeFade = Math.pow(1 - u, 1.5);
            const rBase = 2.10 * (1 - u) + collarR * u;
            ringsB.push({ y, rFn: (phi) => rBase + lobeFade * 0.14 * Math.cos(3 * phi) });
          }
          ringsB.push({ y: -0.60, rFn: () => collarR + 0.06 });
          ringsB.push({ y: -0.68, rFn: () => collarR - 0.04 });

          let endY;
          if (isScrewed) {
            const ySeat = -1.42 - intensityNorm * 0.25;
            for (let i = 1; i <= 10; i++) {
              const u = i / 10;
              ringsB.push({ y: -0.68 + u * (ySeat - (-0.68)), rFn: () => (collarR - 0.02) * (1 - u) + tipR * u });
            }
            const rMid = stud.studMajor - stud.threadAmp;
            const rMinor = Math.max(0.14, stud.studMajor - 2 * stud.threadAmp);
            ringsB.push({ y: ySeat, rFn: () => Math.max(rMinor + 0.02, tipR - 0.02) });
            ringsB.push({ y: ySeat - 0.03, rFn: () => rMinor });
            const dMin = 0.04;
            const dMax = Math.max(0.18, stud.studLength - 0.03);
            for (let i = 0; i <= 44; i++) {
              const u = i / 44;
              const dist = dMin + u * (dMax - dMin);
              const env = threadEnvelope(u);
              ringsB.push({
                y: ySeat - dist,
                rFn: (phi) => rMid + stud.threadAmp * env * threadWave(dist / stud.threadPitch + phi / (Math.PI * 2))
              });
            }
            ringsB.push({ y: ySeat - stud.studLength, rFn: () => Math.max(0.05, rMinor * 0.72) });
            ringsB.push({ y: ySeat - stud.studLength - 0.02, rFn: () => Math.max(0.025, rMinor * 0.34) });
            endY = ySeat - stud.studLength - 0.04;

            const tipCap = createScrewedTpuCapMesh(
              { point: new THREE.Vector3(0, ySeat, 0), axis: new THREE.Vector3(0, -1, 0), radius: tipR },
              stud,
              { outerRadius: tipR * 1.06, capHeight: Math.max(stud.studLength + 0.50, tipR * 1.18), textureAmp: texAmp, attachedTo: 'halfB' }
            );
            toolGroup.add(tipCap);
          } else {
            const yTipStart = -1.85 - intensityNorm * 0.42;
            for (let i = 1; i <= 14; i++) {
              const u = i / 14;
              const y = -0.68 + u * (yTipStart - (-0.68));
              const rBase = (collarR - 0.02) * (1 - u) + tipR * u;
              ringsB.push({
                y,
                rFn: (phi) => {
                  const rib = texAmp > 0 && u > 0.25
                    ? Math.sin(u * Math.PI * 10) * (0.55 + 0.45 * Math.cos(phi * 8)) * texAmp * 0.85
                    : 0;
                  return Math.max(0.08, rBase + rib);
                }
              });
            }
            const tipDomeH = tipR * 0.92;
            for (let i = 1; i < 12; i++) {
              const a = (i / 12) * (Math.PI / 2);
              ringsB.push({ y: yTipStart - tipDomeH * Math.sin(a), rFn: () => Math.max(0.02, tipR * Math.cos(a)) });
            }
            endY = yTipStart - tipDomeH;
          }

          const geoB = createSculptedRevolutionGeometry(startSocketB, ringsB, endY, 64);
          const meshB = new THREE.Mesh(geoB, filamentMaterial);
          meshB.castShadow = true;
          meshB.receiveShadow = true;
          meshB.userData.role = 'body';
          meshB.userData.partGroup = 'halfB';
          toolGroup.add(meshB);

          // Goupille centrale chanfreinée cannelée, à clé anti-rotation en D
          const dowel = createAlignmentDowelMesh(socketR, socketDepth, scaleFactor, 0.22, keyCfg);
          dowel.position.set(0, yCut, 0);
          toolGroup.add(dowel);
        } else {
          const rings = [];
          const yTop = 2.12;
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
          for (let i = 1; i <= 16; i++) {
            const u = i / 16;
            const y = 0.84 - u * 1.36;
            const lobeFade = Math.pow(1 - u, 1.5);
            const rBase = 2.10 * (1 - u) + collarR * u;
            rings.push({ y, rFn: (phi) => rBase + lobeFade * 0.14 * Math.cos(3 * phi) });
          }
          rings.push({ y: -0.60, rFn: () => collarR + 0.06 });
          rings.push({ y: -0.68, rFn: () => collarR - 0.04 });

          let endY;
          if (isScrewed) {
            const ySeat = -1.42 - intensityNorm * 0.25;
            for (let i = 1; i <= 10; i++) {
              const u = i / 10;
              rings.push({ y: -0.68 + u * (ySeat - (-0.68)), rFn: () => (collarR - 0.02) * (1 - u) + tipR * u });
            }
            const rMid = stud.studMajor - stud.threadAmp;
            const rMinor = Math.max(0.14, stud.studMajor - 2 * stud.threadAmp);
            const shoulderTaper = Math.min(0.18, Math.max(0.06, (tipR - rMinor) * 0.55));
            rings.push({ y: ySeat, rFn: () => Math.max(rMinor + 0.02, tipR - 0.02) });
            rings.push({ y: ySeat - shoulderTaper * 0.25, rFn: () => rMinor });

            const dMin = 0.04;
            const dMax = Math.max(0.18, stud.studLength - 0.03);
            for (let i = 0; i <= 44; i++) {
              const u = i / 44;
              const dist = dMin + u * (dMax - dMin);
              const env = threadEnvelope(u);
              rings.push({
                y: ySeat - dist,
                rFn: (phi) => rMid + stud.threadAmp * env * threadWave(dist / stud.threadPitch + phi / (Math.PI * 2))
              });
            }
            rings.push({ y: ySeat - stud.studLength, rFn: () => Math.max(0.05, rMinor * 0.72) });
            rings.push({ y: ySeat - stud.studLength - 0.02, rFn: () => Math.max(0.025, rMinor * 0.34) });
            endY = ySeat - stud.studLength - 0.04;

            const domeGeo = createSculptedRevolutionGeometry(yTop, rings, endY, 64);
            const domeMesh = new THREE.Mesh(domeGeo, filamentMaterial);
            domeMesh.castShadow = true;
            domeMesh.receiveShadow = true;
            domeMesh.userData.role = 'body';
            domeMesh.userData.partGroup = 'main';
            toolGroup.add(domeMesh);

            const tipCap = createScrewedTpuCapMesh(
              { point: new THREE.Vector3(0, ySeat, 0), axis: new THREE.Vector3(0, -1, 0), radius: tipR },
              stud,
              { outerRadius: tipR * 1.06, capHeight: Math.max(stud.studLength + 0.50, tipR * 1.18), textureAmp: texAmp }
            );
            toolGroup.add(tipCap);
          } else {
            const yTipStart = -1.85 - intensityNorm * 0.42;
            for (let i = 1; i <= 14; i++) {
              const u = i / 14;
              const y = -0.68 + u * (yTipStart - (-0.68));
              const rBase = (collarR - 0.02) * (1 - u) + tipR * u;
              rings.push({
                y,
                rFn: (phi) => {
                  const rib = texAmp > 0 && u > 0.25
                    ? Math.sin(u * Math.PI * 10) * (0.55 + 0.45 * Math.cos(phi * 8)) * texAmp * 0.85
                    : 0;
                  return Math.max(0.08, rBase + rib);
                }
              });
            }
            const tipDomeH = tipR * 0.92;
            for (let i = 1; i < 12; i++) {
              const a = (i / 12) * (Math.PI / 2);
              rings.push({ y: yTipStart - tipDomeH * Math.sin(a), rFn: () => Math.max(0.02, tipR * Math.cos(a)) });
            }
            endY = yTipStart - tipDomeH;

            const domeGeo = createSculptedRevolutionGeometry(yTop, rings, endY, 64);
            const domeMesh = new THREE.Mesh(domeGeo, filamentMaterial);
            domeMesh.castShadow = true;
            domeMesh.receiveShadow = true;
            domeMesh.userData.role = 'body';
            domeMesh.userData.partGroup = 'main';
            toolGroup.add(domeMesh);
          }
        }

      } else if (state.zoneId === 'lumbar' && state.mode === 'self') {
        // 5. DOUBLE ROULEAU « PEANUT » DÉCHARGÉ — Cylindrique roulant (1 pièce debout OU 2 moitiés sphériques + goupille)
        printQuaternion = qUprightPosX.clone();
        const spinalChannel = 0.78;
        const peakRadius = 1.66 + intensityNorm * 0.40;
        const halfLen = 4.25;

        if (isScrewed) {
          const mmUnit = 18 * scaleFactor;
          const threadPitch = 2.6 / mmUnit;
          const clearance = (state.threadClearance || 0.25) / mmUnit;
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
          const coreMesh = new THREE.Mesh(coreGeo, filamentMaterial);
          coreMesh.position.y = -1.6;
          coreMesh.castShadow = true;
          coreMesh.receiveShadow = true;
          coreMesh.userData.role = 'body';
          coreMesh.userData.partGroup = 'main';
          toolGroup.add(coreMesh);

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
              point: new THREE.Vector3(dir * seatOffset, -1.6, 0),
              axis: new THREE.Vector3(dir, 0, 0),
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
              textureAmp: texAmp,
              outerProfileFn: lobeOuterFn,
              knurlGrip: false
            });
            toolGroup.add(lobeMesh);
          });
        } else if (isSplitTrans) {
          // 2 moitiés identiques coupées en x = 0 : extrémités 100 % hémisphériques arrondies + goupille centrale 45° !
          halfAPrintQuaternion = qUprightPosX.clone(); // +X half: x = 0 face down
          halfBPrintQuaternion = qUprightNegX.clone(); // -X half: x = 0 face down
          splitExplodeAxis = new THREE.Vector3(1, 0, 0);

          const cutR = 0.88;
          const socketR = 0.36;
          // Logement de 10 mm (échelle 100 %) : la goupille fait 20 mm, le double exact.
          const socketDepth = 10 / (18 * scaleFactor);
          const lobePeakY = 2.45;
          const tipEndY = halfLen + 0.10;

          const buildPeanutHalfGeo = (keyAzimuth) => {
            const rings = [];
            const startSocket = appendSocketRings(rings, 0, cutR, socketR, socketDepth, +1, { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth });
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
                  const wave = texAmp > 0 ? Math.sin(u * Math.PI * 8) * (0.55 + 0.45 * Math.cos(phi * 8)) * texAmp * 0.80 * fade : 0;
                  return Math.max(0.45, rBase + collar + flute + wave);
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
                  const wave = texAmp > 0 && a < Math.PI * 0.38
                    ? Math.sin((a / (Math.PI * 0.38)) * Math.PI * 4) * (0.55 + 0.45 * Math.cos(phi * 8)) * texAmp * 0.72 * fade
                    : 0;
                  return Math.max(0.02, rBase + flute + wave);
                }
              });
            }
            return createSculptedRevolutionGeometry(startSocket, rings, tipEndY, 64);
          };

          const geoRight = buildPeanutHalfGeo(KEY_AZIMUTH_HALF_A);
          geoRight.rotateZ(-Math.PI / 2); // +Y -> +X
          const meshA = new THREE.Mesh(geoRight, filamentMaterial);
          meshA.position.y = -1.6;
          meshA.castShadow = true;
          meshA.receiveShadow = true;
          meshA.userData.role = 'body';
          meshA.userData.partGroup = 'halfA';
          toolGroup.add(meshA);

          const geoLeft = buildPeanutHalfGeo(KEY_AZIMUTH_HALF_B);
          geoLeft.rotateZ(Math.PI / 2); // +Y -> -X
          const meshB = new THREE.Mesh(geoLeft, filamentMaterial);
          meshB.position.y = -1.6;
          meshB.castShadow = true;
          meshB.receiveShadow = true;
          meshB.userData.role = 'body';
          meshB.userData.partGroup = 'halfB';
          toolGroup.add(meshB);

          // Les 2 moitiés sont pivotées de ±90° autour de Z : le plat de la clé est donc
          // miroir sur la moitié gauche (azimut π) pour que les 2 boss plats restent
          // coaxiaux et alignés sur le même côté une fois assemblés.
          const dowel = createAlignmentDowelMesh(socketR, socketDepth, scaleFactor, 0.22, { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth: KEY_AZIMUTH_HALF_A });
          dowel.position.set(0, -1.6, 0);
          dowel.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2);
          toolGroup.add(dowel);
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
            const collar = Math.exp(-Math.pow((Math.abs(y) - 0.56) / 0.14, 2)) * 0.038;
            const fluteFade = Math.sin(lobeDist * Math.PI);
            rings.push({
              y,
              rFn: (phi) => {
                const tractionFlute = Math.cos(phi * 14) * 0.024 * fluteFade;
                const wave = texAmp > 0
                  ? Math.sin(u * Math.PI * 16) * (0.55 + 0.45 * Math.cos(phi * 8)) * texAmp * 0.80 * fluteFade
                  : 0;
                return Math.max(0.45, rBase + collar + tractionFlute + wave);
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
          const peanutMesh = new THREE.Mesh(peanutGeo, filamentMaterial);
          peanutMesh.position.y = -1.6;
          peanutMesh.castShadow = true;
          peanutMesh.receiveShadow = true;
          peanutMesh.userData.role = 'body';
          peanutMesh.userData.partGroup = 'main';
          toolGroup.add(peanutMesh);
        }

      } else if (state.zoneId === 'lumbar' && state.mode === 'partner') {
        // 6. LAME DE MASSAGE AILÉE BI-MANUELLE — lame dorsale plate en 2 moitiés 360° + points d'appui galbés (monobloc) ou embouts TPU vissés
        printQuaternion = qFlatBack.clone();
        const padRadius = 0.84 + (1 - intensityNorm) * 0.26;
        const stud = getThreadSpecs(padRadius * 0.84, scaleFactor);
        const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;

        const bladePts = [
          new THREE.Vector3(-4.45, 0.92, 0),
          new THREE.Vector3(-2.45, -0.52, 0),
          new THREE.Vector3(0, -1.08, 0),
          new THREE.Vector3(2.45, -0.52, 0),
          new THREE.Vector3(4.45, 0.92, 0)
        ];
        const bladeCurve = new THREE.CatmullRomCurve3(bladePts, false, 'centripetal', 0.5);
        // Paramètre de la lame correspondant à une abscisse donnée.
        const tAtX = (xTarget) => {
          let bestT = 0.5;
          let bestD = Infinity;
          for (let i = 0; i <= 240; i++) {
            const t = i / 240;
            const d = Math.abs(bladeCurve.getPointAt(t).x - xTarget);
            if (d < bestD) { bestD = d; bestT = t; }
          }
          return bestT;
        };
        // Points d'appui galbés : le monobloc doit retrouver les 2 points arrondis vers
        // le bas de la version à embouts TPU vissés. La lame est élargie côté extérieur
        // (-S) aux 2 emplacements des pastilles (x = ±1,72) : le renflement suit la
        // courbe de la lame (flancs verticaux, sans porte-à-faux) et reste imprimable à plat.
        const PAD_X = [-1.72, 1.72];
        const lobeTs = PAD_X.map(tAtX);
        const LOBE_HALF_T = 0.115;
        // Longueur du galbe vers le bas : on reprend exactement le calcul de hauteur de
        // l'embout TPU (createThreadedCapGeometry) pour que la pointe du monobloc
        // affleure celle de la pastille vissée — les 2 versions se ressemblent.
        const capEffHeight = (() => {
          const minOuterR = stud.studMajor + stud.clearance + 0.19;
          const effOuterR = Math.max(padRadius, minOuterR);
          const boreDepth = stud.studLength + stud.clearance * 1.4 + 0.05;
          const rInnerMid = stud.studMajor - stud.threadAmp + stud.clearance;
          const ceilingConeH = rInnerMid * 1.02;
          const capHeight = Math.max(stud.studLength + 0.46, 0.94);
          return Math.max(capHeight, boreDepth + ceilingConeH + Math.max(0.22, effOuterR * 0.24));
        })();
        const lobeAmount = isScrewed ? 0 : capEffHeight;
        const lobeBump = (t) => {
          let env = 0;
          for (const t0 of lobeTs) {
            const d = Math.abs(t - t0) / LOBE_HALF_T;
            // Profil « galbe » : la pointe reste arrondie et le flanc se resserre
            // progressivement vers la lame (même silhouette que la pastille TPU).
            if (d < 1) env = Math.max(env, Math.pow(1 - d * d, 0.55));
          }
          return env;
        };
        const bladeRadiusFn = (t) => {
          const centerFactor = Math.sin(t * Math.PI);
          const handleGrip = (t < 0.22 || t > 0.78) ? 0.14 : 0;
          return (0.90 + handleGrip) - centerFactor * (0.18 + intensityNorm * 0.18);
        };
        addPlanarPart(
          bladePts,
          {
            radiusFn: bladeRadiusFn,
            widthLeftFn: isScrewed ? null : (t) => bladeRadiusFn(t) + lobeAmount * lobeBump(t),
            topHeightFn: (t) => 0.70 - 0.10 * Math.sin(t * Math.PI),
            collars: [
              { t: 0.20, width: 0.035, height: 0.09 },
              { t: 0.80, width: 0.035, height: 0.09 }
            ],
            dorsalRib: 0.13,
            dorsalRibRange: [0.06, 0.94],
            flatZMin: flatZ,
            chamfer: 0.15,
            textureAmp: isScrewed ? 0 : texAmp * 0.9,
            textureRange: [0.22, 0.78],
            tubularSegments: 96,
            radialSegments: 52
          },
          { tPositions: [0.16, 0.5, 0.84] }
        );

        addPlanarPart(
          [
            new THREE.Vector3(-3.85, 1.05, 0),
            new THREE.Vector3(-1.85, 1.38, 0),
            new THREE.Vector3(0, 1.48, 0),
            new THREE.Vector3(1.85, 1.38, 0),
            new THREE.Vector3(3.85, 1.05, 0)
          ],
          {
            radiusFn: (t) => {
              const fingerIndent = -Math.sin(t * Math.PI * 2) * Math.sin(t * Math.PI * 2) * 0.06;
              return 0.60 + 0.14 * Math.sin(t * Math.PI) + fingerIndent;
            },
            topHeightFn: (t) => 0.56 + 0.10 * Math.sin(t * Math.PI),
            dorsalRib: 0.10,
            dorsalRibRange: [0.12, 0.88],
            flatZMin: flatZ,
            chamfer: 0.14,
            tubularSegments: 64,
            radialSegments: 48
          },
          null
        );

        if (isScrewed) {
          // Les pastilles TPU doivent reposer SUR la face inférieure de la lame (et non
          // y être noyées) : on calcule l'ancrage sur la surface réelle de la lame.
          const bladeLowerY = (xTarget) => {
            const bestT = tAtX(xTarget);
            const hT = Math.max(0.10, 0.70 - 0.10 * Math.sin(bestT * Math.PI));
            return bladeCurve.getPointAt(bestT).y - hT;
          };
          [-1.72, 1.72].forEach((xPos) => {
            const anchorY = bladeLowerY(xPos);
            const bossHalves = isSplitLong ? ['top', 'bottom'] : [null];
            bossHalves.forEach((half) => {
              const bossGeo = createRigidThreadedBossGeometry({
                baseRadius: Math.min(0.68, padRadius * 0.76),
                baseEmbed: 0.48,
                studMajor: stud.studMajor,
                studLength: stud.studLength,
                threadPitch: stud.threadPitch,
                threadAmp: stud.threadAmp,
                radialSegments: 48,
                flatZMin: half ? null : flatZ,
                splitHalf: half
              });
              const bossMesh = new THREE.Mesh(bossGeo, filamentMaterial);
              bossMesh.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI);
              bossMesh.position.set(xPos, anchorY, 0);
              bossMesh.castShadow = true;
              bossMesh.receiveShadow = true;
              bossMesh.userData.role = 'body';
              bossMesh.userData.partGroup = half === 'top' ? 'halfA' : half === 'bottom' ? 'halfB' : 'main';
              toolGroup.add(bossMesh);
            });

            const padMesh = createScrewedTpuCapMesh(
              { point: new THREE.Vector3(xPos, anchorY, 0), axis: new THREE.Vector3(0, -1, 0), radius: padRadius },
              stud,
              { outerRadius: padRadius, capHeight: Math.max(stud.studLength + 0.46, 0.94), textureAmp: texAmp }
            );
            toolGroup.add(padMesh);
          });
        }

      } else if (state.zoneId === 'foot' && state.mode === 'self') {
        // 7. ROULEAU PLANTAIRE CONCAVE STABILISÉ — 1 pièce debout OU 2 demi-rouleaux + goupille centrale
        printQuaternion = qUprightPosX.clone();
        const halfLen = 3.85;
        const bevel = 0.24;
        const flangeOuterR = 1.98;

        const archRadiusAt = (u) => {
          const archSwell = Math.sin(u * Math.PI) * (0.58 + intensityNorm * 0.36);
          return 1.12 + archSwell;
        };

        if (isScrewed) {
          const mmUnit = 18 * scaleFactor;
          const threadPitch = 2.6 / mmUnit;
          const clearance = (state.threadClearance || 0.25) / mmUnit;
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
          const coreMesh = new THREE.Mesh(coreGeo, filamentMaterial);
          coreMesh.position.y = -2.0;
          coreMesh.castShadow = true;
          coreMesh.receiveShadow = true;
          coreMesh.userData.role = 'body';
          coreMesh.userData.partGroup = 'main';
          toolGroup.add(coreMesh);

          const sleeveGeo = createThreadedSleeveGeometry({
            halfLen: sleeveHalf - 0.02,
            outerRadiusFn: archRadiusAt,
            studMajor,
            threadPitch,
            threadAmp,
            clearance,
            textureAmp: texAmp,
            radialSegments: 56
          });
          const sleeveMesh = new THREE.Mesh(sleeveGeo, tpuMaterial);
          const xQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0));
          sleeveMesh.quaternion.copy(xQuat);
          sleeveMesh.position.set(state.explodedView ? 1.85 : 0, -2.0, 0);
          sleeveMesh.castShadow = true;
          sleeveMesh.receiveShadow = true;
          sleeveMesh.userData.role = 'pad';
          sleeveMesh.userData.assembledPosition = new THREE.Vector3(0, -2.0, 0);
          sleeveMesh.userData.assembledQuaternion = xQuat.clone();
          sleeveMesh.userData.flatLocalUp = new THREE.Vector3(0, 1, 0);
          toolGroup.add(sleeveMesh);

          const nutLen = (halfLen + bevel) - sleeveHalf;
          const nutGeo = createThreadedCapGeometry({
            outerRadius: flangeOuterR,
            capHeight: nutLen,
            studMajor,
            studLength: 0.52,
            threadPitch,
            threadAmp,
            clearance,
            textureAmp: 0,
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
          const nutMesh = new THREE.Mesh(nutGeo, filamentMaterial);
          nutMesh.quaternion.copy(xQuat);
          nutMesh.position.set(sleeveHalf + (state.explodedView ? 3.85 : 0), -2.0, 0);
          nutMesh.castShadow = true;
          nutMesh.receiveShadow = true;
          nutMesh.userData.role = 'body';
          nutMesh.userData.detachedRigid = true;
          nutMesh.userData.assembledPosition = new THREE.Vector3(sleeveHalf, -2.0, 0);
          nutMesh.userData.assembledQuaternion = xQuat.clone();
          nutMesh.userData.flatLocalUp = new THREE.Vector3(0, 1, 0);
          toolGroup.add(nutMesh);
        } else if (isSplitTrans) {
          // 2 demi-rouleaux symétriques coupés au centre (x = 0) : hauteur divisée par 2 + goupille centrale 45° !
          halfAPrintQuaternion = qUprightPosX.clone();
          halfBPrintQuaternion = qUprightNegX.clone();
          splitExplodeAxis = new THREE.Vector3(1, 0, 0);

          const yTop = halfLen + bevel;
          const rimLen = 0.62;
          const taperLen = 0.72;
          const yArchEnd = yTop - bevel - rimLen - taperLen;
          const rCut = archRadiusAt(0.5);
          const rArchEdge = archRadiusAt(0);
          const socketR = 0.44;
          // Logement de 11 mm (échelle 100 %) : la goupille fait 22 mm, le double exact.
          const socketDepth = 11 / (18 * scaleFactor);

          const buildFootHalfGeo = (keyAzimuth) => {
            const rings = [];
            const startSocket = appendSocketRings(rings, 0, rCut, socketR, socketDepth, +1, { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth });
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
                  const rib = texAmp > 0
                    ? Math.sin(u * Math.PI * 16) * (0.58 + 0.42 * Math.cos(phi * 7)) * texAmp * 0.92 * fade
                    : 0;
                  return Math.max(0.60, rBase + flute + rib);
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
            return createSculptedRevolutionGeometry(startSocket, rings, yTop, 64);
          };

          const geoRight = buildFootHalfGeo(KEY_AZIMUTH_HALF_A);
          geoRight.rotateZ(-Math.PI / 2);
          const meshA = new THREE.Mesh(geoRight, filamentMaterial);
          meshA.position.y = -2.0;
          meshA.castShadow = true;
          meshA.receiveShadow = true;
          meshA.userData.role = 'body';
          meshA.userData.partGroup = 'halfA';
          toolGroup.add(meshA);

          const geoLeft = buildFootHalfGeo(KEY_AZIMUTH_HALF_B);
          geoLeft.rotateZ(Math.PI / 2);
          const meshB = new THREE.Mesh(geoLeft, filamentMaterial);
          meshB.position.y = -2.0;
          meshB.castShadow = true;
          meshB.receiveShadow = true;
          meshB.userData.role = 'body';
          meshB.userData.partGroup = 'halfB';
          toolGroup.add(meshB);

          // Clé anti-rotation : le plat est miroir sur la moitié gauche (azimut π) car les
          // 2 moitiés sont pivotées de ±90° autour de Z.
          const dowel = createAlignmentDowelMesh(socketR, socketDepth, scaleFactor, 0.22, { flatFrac: TRANSVERSE_KEY_FLAT_FRAC, keyAzimuth: KEY_AZIMUTH_HALF_A });
          dowel.position.set(0, -2.0, 0);
          dowel.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2);
          toolGroup.add(dowel);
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
                const rib = texAmp > 0
                  ? Math.sin(u * Math.PI * 16) * (0.58 + 0.42 * Math.cos(phi * 7)) * texAmp * 0.92 * fade
                  : 0;
                return Math.max(0.60, rBase + flute + rib);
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
          const footMesh = new THREE.Mesh(footGeo, filamentMaterial);
          footMesh.position.y = -2.0;
          footMesh.castShadow = true;
          footMesh.receiveShadow = true;
          footMesh.userData.role = 'body';
          footMesh.userData.partGroup = 'main';
          toolGroup.add(footMesh);
        }

      } else if (state.zoneId === 'foot' && state.mode === 'partner') {
        // 8. STYLET BIEN-ÊTRE PLANTAIRE DOUBLE EMBOUT — 1 pièce à méplat OU 2 moitiés 360° + clavette 45°
        printQuaternion = qFlatBack.clone();
        const heelR = 0.98;
        const archR = tipRadius * 0.78;
        const startStud = isScrewed ? getThreadSpecs(heelR, scaleFactor) : null;
        const endStud = isScrewed ? getThreadSpecs(archR, scaleFactor) : null;
        const flatZ = isScrewed ? -Math.min(0.38, endStud.studCore - 0.01) : -0.44;

        const wandPts = isScrewed
          ? [
              new THREE.Vector3(-2.95, -0.78, 0),
              new THREE.Vector3(-1.15, -0.18, 0),
              new THREE.Vector3(1.10, 0.22, 0),
              new THREE.Vector3(2.95, 0.72, 0)
            ]
          : [
              new THREE.Vector3(-3.55, -0.95, 0),
              new THREE.Vector3(-1.35, -0.18, 0),
              new THREE.Vector3(1.25, 0.24, 0),
              new THREE.Vector3(3.55, 0.88, 0)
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
              { t: 0.50, width: 0.038, height: 0.07 },
              { t: 0.78, width: 0.032, height: 0.10 }
            ],
            dorsalRib: 0.10,
            dorsalRibRange: [0.22, 0.78],
            flatZMin: flatZ,
            chamfer: 0.14,
            textureAmp: isScrewed ? 0 : texAmp * 0.8,
            textureRange: [0.26, 0.74],
            tubularSegments: 88,
            radialSegments: 52,
            startStud,
            endStud
          },
          { tPositions: [0.22, 0.5, 0.78] }
        );

        if (isScrewed) {
          toolGroup.add(createScrewedTpuCapMesh(wand.userData.anchors.start, startStud, {
            outerRadius: heelR * 1.06,
            capHeight: Math.max(startStud.studLength + 0.50, heelR * 1.12),
            textureAmp: texAmp * 0.75
          }));
          toolGroup.add(createScrewedTpuCapMesh(wand.userData.anchors.end, endStud, {
            outerRadius: archR * 1.06,
            capHeight: Math.max(endStud.studLength + 0.46, archR * 1.18),
            textureAmp: texAmp * 0.75
          }));
        }

      } else if (state.zoneId === 'forearm' && state.mode === 'self') {
        // 9. PINCE DE DÉTENTE UNILATÉRALE EN C — 1 pièce flanc plat OU 2 moitiés 360° + clavette courbe en C
        printQuaternion = qFlatBack.clone();
        const cPts = [];
        const arcSteps = 44;
        const maxAngle = isScrewed ? Math.PI * 0.60 : Math.PI * 0.72;
        for (let i = 0; i <= arcSteps; i++) {
          const angle = -maxAngle + (i / arcSteps) * (maxAngle * 2);
          cPts.push(new THREE.Vector3(Math.cos(angle) * 2.55, Math.sin(angle) * 2.55 - 0.5, 0));
        }

        const tipR = 0.76 + intensityNorm * 0.14;
        const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
        const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;

        const baseWidth = (t) => {
          if (isScrewed) return 0.70 + ((t < 0.14 || t > 0.86) ? 0.06 : 0);
          const endNodule = (t < 0.16 || t > 0.84) ? (0.28 + intensityNorm * 0.18) * Math.pow(Math.cos(t * Math.PI), 4) : 0;
          return 0.68 + endNodule;
        };

        const cClamp = addPlanarPart(
          cPts,
          {
            radiusFn: baseWidth,
            widthRightFn: (t) => {
              const w = baseWidth(t);
              const spineRest = Math.exp(-Math.pow((t - 0.5) / 0.16, 2)) * 0.22;
              const gripNotches = (t > 0.25 && t < 0.75)
                ? Math.sin(((t - 0.25) / 0.50) * Math.PI * 6) * 0.045
                : 0;
              return w + spineRest + gripNotches;
            },
            widthLeftFn: (t) => baseWidth(t),
            topHeightFn: (t) => 0.62 + 0.12 * Math.sin(t * Math.PI),
            collars: [
              { t: 0.14, width: 0.035, height: 0.08 },
              { t: 0.86, width: 0.035, height: 0.08 }
            ],
            dorsalRib: 0.14,
            dorsalRibRange: [0.12, 0.88],
            flatZMin: flatZ,
            chamfer: 0.14,
            textureAmp: isScrewed ? 0 : texAmp * 0.8,
            textureRange: [0.18, 0.82],
            tubularSegments: 96,
            radialSegments: 52,
            startStud: stud,
            endStud: stud
          },
          { tPositions: [0.22, 0.5, 0.78] }
        );

        if (isScrewed) {
          const padRadius = 0.88 + intensityNorm * 0.16;
          toolGroup.add(createScrewedTpuCapMesh(cClamp.userData.anchors.start, stud, {
            outerRadius: padRadius,
            capHeight: Math.max(stud.studLength + 0.46, padRadius * 1.06),
            textureAmp: texAmp * 0.85
          }));
          toolGroup.add(createScrewedTpuCapMesh(cClamp.userData.anchors.end, stud, {
            outerRadius: padRadius,
            capHeight: Math.max(stud.studLength + 0.46, padRadius * 1.06),
            textureAmp: texAmp * 0.85
          }));
        }

      } else if (state.zoneId === 'forearm' && state.mode === 'partner') {
        // 10. SELLE DE MASSAGE AVANT-BRAS — 1 pièce flanc plat OU 2 moitiés 360° + clavette courbe en U
        printQuaternion = qFlatBack.clone();
        const tipR = tipRadius * 0.86;
        const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
        const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;

        const saddlePts = isScrewed
          ? [
              new THREE.Vector3(-2.45, -1.35, 0),
              new THREE.Vector3(-1.72, 0.46, 0),
              new THREE.Vector3(0, 1.48, 0),
              new THREE.Vector3(1.72, 0.46, 0),
              new THREE.Vector3(2.45, -1.35, 0)
            ]
          : [
              new THREE.Vector3(-2.60, -1.75, 0),
              new THREE.Vector3(-1.72, 0.46, 0),
              new THREE.Vector3(0, 1.48, 0),
              new THREE.Vector3(1.72, 0.46, 0),
              new THREE.Vector3(2.60, -1.75, 0)
            ];

        const baseWidth = (t) => {
          const endBlend = Math.pow(Math.cos(t * Math.PI), 4);
          const gripR = 0.74 + Math.sin(t * Math.PI) * 0.28;
          return tipR * endBlend + gripR * (1 - endBlend);
        };

        const saddle = addPlanarPart(
          saddlePts,
          {
            radiusFn: baseWidth,
            widthLeftFn: (t) => {
              const w = baseWidth(t);
              const palmIndents = (t > 0.28 && t < 0.72)
                ? -Math.sin(((t - 0.28) / 0.44) * Math.PI * 2) * Math.sin(((t - 0.28) / 0.44) * Math.PI * 2) * 0.075
                : 0;
              return Math.max(0.32, w + palmIndents);
            },
            widthRightFn: (t) => baseWidth(t),
            topHeightFn: (t) => 0.64 + 0.14 * Math.sin(t * Math.PI),
            collars: [
              { t: 0.16, width: 0.04, height: 0.08 },
              { t: 0.84, width: 0.04, height: 0.08 }
            ],
            dorsalRib: 0.13,
            dorsalRibRange: [0.14, 0.86],
            flatZMin: flatZ,
            chamfer: 0.14,
            textureAmp: isScrewed ? 0 : texAmp * 0.85,
            textureRange: [0.18, 0.82],
            tubularSegments: 88,
            radialSegments: 52,
            startStud: stud,
            endStud: stud
          },
          { tPositions: [0.22, 0.5, 0.78] }
        );

        if (isScrewed) {
          toolGroup.add(createScrewedTpuCapMesh(saddle.userData.anchors.start, stud, {
            outerRadius: tipR * 1.06,
            capHeight: Math.max(stud.studLength + 0.48, tipR * 1.14),
            textureAmp: texAmp
          }));
          toolGroup.add(createScrewedTpuCapMesh(saddle.userData.anchors.end, stud, {
            outerRadius: tipR * 1.06,
            capHeight: Math.max(stud.studLength + 0.48, tipR * 1.14),
            textureAmp: texAmp
          }));
        }

      } else if (state.zoneId === 'legs' && state.mode === 'self') {
        // BÂTON JAMBES — grips aux extrémités et contact central fixe, monobloc ou 2 moitiés longitudinales.
        printQuaternion = qFlatBack.clone();
        const contactR = 0.72 + intensityNorm * 0.18;
        const stud = isScrewed ? getThreadSpecs(contactR * 0.82, scaleFactor) : null;
        const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;
        const points = [
          new THREE.Vector3(-4.25, -0.18, 0),
          new THREE.Vector3(-3.52, 0.02, 0),
          new THREE.Vector3(-2.45, 0.05, 0),
          new THREE.Vector3(-1.25, -0.04, 0),
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(1.25, 0.04, 0),
          new THREE.Vector3(2.45, -0.05, 0),
          new THREE.Vector3(3.52, -0.02, 0),
          new THREE.Vector3(4.25, 0.18, 0)
        ];
        const stick = addPlanarPart(points, {
          radiusFn: (t) => {
            const centerContact = Math.exp(-Math.pow((t - 0.5) / 0.16, 2)) * contactR * 0.38;
            const gripL = Math.exp(-Math.pow((t - 0.12) / 0.065, 2)) * 0.16;
            const gripR = Math.exp(-Math.pow((t - 0.88) / 0.065, 2)) * 0.16;
            return (isScrewed ? 0.66 : 0.63) + centerContact + gripL + gripR;
          },
          widthLeftFn: (t) => 0.62 + Math.exp(-Math.pow((t - 0.5) / 0.19, 2)) * 0.24,
          widthRightFn: (t) => 0.62 + Math.exp(-Math.pow((t - 0.5) / 0.19, 2)) * 0.24,
          topHeightFn: (t) => 0.52 + Math.exp(-Math.pow((t - 0.5) / 0.18, 2)) * 0.18,
          collars: [
            { t: 0.13, width: 0.045, height: 0.07 },
            { t: 0.87, width: 0.045, height: 0.07 }
          ],
          dorsalRib: 0.10,
          dorsalRibRange: [0.20, 0.80],
          flatZMin: flatZ,
          chamfer: 0.14,
          textureAmp: isScrewed ? 0 : texAmp * 0.75,
          textureRange: [0.25, 0.75],
          tubularSegments: 112,
          radialSegments: 52,
          startStud: stud,
          endStud: stud
        }, { tPositions: [0.22, 0.5, 0.78] });

        if (isScrewed) {
          const capR = contactR * 0.92;
          toolGroup.add(createScrewedTpuCapMesh(stick.userData.anchors.start, stud, {
            outerRadius: capR,
            capHeight: Math.max(stud.studLength + 0.44, capR * 1.08),
            textureAmp: texAmp * 0.75
          }));
          toolGroup.add(createScrewedTpuCapMesh(stick.userData.anchors.end, stud, {
            outerRadius: capR,
            capHeight: Math.max(stud.studLength + 0.44, capR * 1.08),
            textureAmp: texAmp * 0.75
          }));
        }

      } else if (state.zoneId === 'legs' && state.mode === 'partner') {
        // Outil à manche avec tête double arrondie, dessiné comme un unique contour coplanaire fermé.
        printQuaternion = qFlatBack.clone();
        const tipR = tipRadius * 0.82;
        const stud = isScrewed ? getThreadSpecs(tipR, scaleFactor) : null;
        const flatZ = isScrewed ? -Math.min(0.40, stud.studCore - 0.01) : -0.46;
        const headTool = addPlanarPart([
          new THREE.Vector3(-3.35, -1.12, 0),
          new THREE.Vector3(-3.08, 0.02, 0),
          new THREE.Vector3(-2.20, 1.02, 0),
          new THREE.Vector3(-1.08, 1.54, 0),
          new THREE.Vector3(0, 1.70, 0),
          new THREE.Vector3(1.08, 1.54, 0),
          new THREE.Vector3(2.20, 1.02, 0),
          new THREE.Vector3(3.08, 0.02, 0),
          new THREE.Vector3(3.35, -1.12, 0)
        ], {
          radiusFn: (t) => {
            const endHead = Math.max(Math.exp(-Math.pow(t / 0.105, 2)), Math.exp(-Math.pow((1 - t) / 0.105, 2)));
            const palmGrip = Math.exp(-Math.pow((t - 0.5) / 0.15, 2));
            return (isScrewed ? 0.54 : 0.58) + endHead * (tipR * 0.42) + palmGrip * 0.14;
          },
          widthLeftFn: (t) => 0.52 + 0.10 * Math.sin(t * Math.PI),
          widthRightFn: (t) => 0.60 + 0.10 * Math.sin(t * Math.PI),
          topHeightFn: (t) => 0.58 + 0.08 * Math.sin(t * Math.PI),
          collars: [
            { t: 0.10, width: 0.04, height: 0.07 },
            { t: 0.90, width: 0.04, height: 0.07 }
          ],
          dorsalRib: 0.12,
          dorsalRibRange: [0.17, 0.83],
          flatZMin: flatZ,
          chamfer: 0.14,
          textureAmp: isScrewed ? 0 : texAmp * 0.8,
          textureRange: [0.16, 0.84],
          tubularSegments: 104,
          radialSegments: 52,
          startStud: stud,
          endStud: stud
        }, { tPositions: [0.22, 0.5, 0.78] });

        if (isScrewed) {
          toolGroup.add(createScrewedTpuCapMesh(headTool.userData.anchors.start, stud, {
            outerRadius: tipR * 1.05,
            capHeight: Math.max(stud.studLength + 0.46, tipR * 1.12),
            textureAmp: texAmp * 0.85
          }));
          toolGroup.add(createScrewedTpuCapMesh(headTool.userData.anchors.end, stud, {
            outerRadius: tipR * 1.05,
            capHeight: Math.max(stud.studLength + 0.46, tipR * 1.12),
            textureAmp: texAmp * 0.85
          }));
        }
      }

      // Enregistre les poses d'usage exactes (avant tout décalage éclaté ou plateau) pour l'export déterministe
      toolGroup.userData.splitKind = splitKind;
      toolGroup.userData.printQuaternion = printQuaternion.clone();
      toolGroup.userData.halfAPrintQuaternion = halfAPrintQuaternion.clone();
      toolGroup.userData.halfBPrintQuaternion = halfBPrintQuaternion.clone();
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
          const pivot = new THREE.Group();
          pivot.userData.isPrintPivot = true;
          meshes.forEach((m) => pivot.add(m));
          pivot.quaternion.copy(quat);
          pivot.updateMatrixWorld(true);
          const b = new THREE.Box3().setFromObject(pivot);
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

        // Disposition en grille 2D compacte sans chevauchement (adaptée aux plateaux 220×220 / 256×256 mm)
        const gap = 0.72;
        const maxRowW = 13.5; // ≈ 243 mm
        const rows = [];
        let currentRow = [];
        let currentRowW = 0;
        let currentRowD = 0;

        unitGroups.forEach((u) => {
          const addedW = currentRow.length > 0 ? (gap + u.width) : u.width;
          if (currentRow.length > 0 && (currentRowW + addedW) > maxRowW) {
            rows.push({ items: currentRow, width: currentRowW, depth: currentRowD });
            currentRow = [u];
            currentRowW = u.width;
            currentRowD = u.depth;
          } else {
            currentRow.push(u);
            currentRowW += addedW;
            currentRowD = Math.max(currentRowD, u.depth);
          }
        });
        if (currentRow.length) {
          rows.push({ items: currentRow, width: currentRowW, depth: currentRowD });
        }

        const totalD = rows.reduce((acc, r, idx) => acc + r.depth + (idx > 0 ? gap : 0), 0);
        let cursorZ = -totalD * 0.5;
        rows.forEach((row) => {
          let cursorX = -row.width * 0.5;
          const rowCenterZ = cursorZ + row.depth * 0.5;
          row.items.forEach((u) => {
            u.pivot.position.x += cursorX + u.width * 0.5;
            u.pivot.position.z += rowCenterZ;
            cursorX += u.width + gap;
          });
          cursorZ += row.depth + gap;
        });
      }

      toolGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);

      const savedRotation = toolGroup.rotation.clone();
      toolGroup.rotation.set(0, 0, 0);
      toolGroup.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(toolGroup);
      if (!box.isEmpty()) {
        const yOffset = -4.18 - box.min.y;
        toolGroup.position.y += yOffset;
        toolGroup.updateMatrixWorld(true);
        box.translate(new THREE.Vector3(0, yOffset, 0));

        dimensionBoundsLocal = new THREE.Box3();
        for (let i = 0; i < 8; i++) {
          const corner = new THREE.Vector3(
            (i & 1) ? box.max.x : box.min.x,
            (i & 2) ? box.max.y : box.min.y,
            (i & 4) ? box.max.z : box.min.z
          );
          dimensionBoundsLocal.expandByPoint(toolGroup.worldToLocal(corner));
        }

        const size = new THREE.Vector3();
        box.getSize(size);
        const mmX = Math.round(size.x * 18);
        const mmY = Math.round(size.y * 18);
        const mmZ = Math.round(size.z * 18);
        document.getElementById('dim-badge').textContent = `L × P × H : ${fmtPlateDims({ width: mmX, depth: mmZ, height: mmY })}`;
      }
      toolGroup.rotation.copy(savedRotation);
      toolGroup.updateMatrixWorld(true);
      updateDimensionsOverlay();

      updateRecommendedMaterialDisplay();
      syncAssemblyUI();
      schedulePlateFitRefresh();
    }

    function getGeneratedPieceMaterials() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];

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
        valueEl.textContent = formattedMaterials;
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
      syncStepSliderUI('texture');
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
                ? 'bg-brand-50 dark:bg-brand-900/50 border-brand-500 text-brand-900 dark:text-brand-100 shadow-sm'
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

      const btnSelf = document.getElementById('mode-self');
      const btnPartner = document.getElementById('mode-partner');
      const pillCanvas = document.getElementById('mode-pill-canvas');

      if (state.mode === 'self') {
        btnSelf.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-brand-500/40 cursor-pointer';
        btnPartner.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
        pillCanvas.textContent = 'Mode Auto-Massage';
        pillCanvas.className = 'px-2.5 py-1 rounded-lg bg-brand-600/90 backdrop-blur-sm text-[11px] font-semibold text-white shadow-sm';
      } else {
        btnPartner.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-clay-500/40 cursor-pointer';
        btnSelf.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
        pillCanvas.textContent = 'Mode Par un proche';
        pillCanvas.className = 'px-2.5 py-1 rounded-lg bg-clay-500/90 backdrop-blur-sm text-[11px] font-semibold text-white shadow-sm';
      }

      const activeMat = profile.materials[0];
      const densityFactor = activeMat.includes('PETG') ? 1.04 : activeMat.includes('ABS') ? 0.92 : 1.0;
      const scaleCube = Math.pow(state.scale / 100, 2.3);
      const grams = Math.round(profile.baseWeight * scaleCube * densityFactor);
      const mins = Math.round(profile.baseMinutes * scaleCube);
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
      const canExplode = state.assemblyMode === 'screw' || (state.splitMode === 'split' && getEffectiveSplitKind() !== 'none');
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
      const canExplode = state.assemblyMode === 'screw' || (state.splitMode === 'split' && getEffectiveSplitKind() !== 'none');
      state.explodedView = canExplode ? Boolean(exploded) : false;
      if (state.explodedView) {
        state.viewPose = 'usage';
      }
      syncAssemblyUI();
      rebuild3DModel();
    }

    function syncAssemblyUI() {
      const isScrewed = state.assemblyMode === 'screw';
      const screwOnly = isScrewOnlyModel(state.zoneId, state.mode);
      const isSplitRequested = state.splitMode === 'split';
      const splitKind = isSplitRequested ? getEffectiveSplitKind() : 'none';
      const isSplitActive = splitKind !== 'none';
      const canExplode = isScrewed || isSplitActive;
      const activeCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm cursor-pointer';
      const inactiveCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';

      const btnGroup = document.getElementById('assembly-mode-buttons');
      if (btnGroup) btnGroup.classList.toggle('hidden', screwOnly);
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
        modeBadge.textContent = isScrewed ? 'Corps dur + TPU vissé' : '1 pièce unique';
        modeBadge.className = isScrewed
          ? 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-clay-400/15 text-clay-600 dark:text-clay-400'
          : 'text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
      }

      const splitPanel = document.getElementById('split-options-panel');
      const splitDesc = document.getElementById('split-mode-desc');
      const splitGlue = document.getElementById('split-mode-glue');
      if (splitPanel) splitPanel.classList.toggle('hidden', !isSplitRequested);
      if (splitDesc && isSplitRequested) {
        if (splitKind === 'longitudinal') {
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
      if (screwPanel) screwPanel.classList.toggle('hidden', !isScrewed);

      const biBox = document.getElementById('bimaterial-specs-box');
      if (biBox) biBox.classList.toggle('hidden', !isScrewed);

      const explodedGroup = document.getElementById('exploded-toggle-group');
      if (explodedGroup) explodedGroup.classList.toggle('hidden', !canExplode);

      const legendPill = document.getElementById('material-legend-pill');
      if (legendPill) legendPill.classList.toggle('hidden', !isScrewed);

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

      const expActive = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm cursor-pointer';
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
      const activeCls = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm cursor-pointer';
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
      const box = new THREE.Box3().setFromObject(toolGroup);
      if (box.isEmpty()) return 22;
      const sphere = new THREE.Sphere();
      box.getBoundingSphere(sphere);
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const aspect = Math.max(0.4, camera.aspect || 1.5);
      const hFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * aspect);
      const minHalfFov = Math.min(vFovRad, hFovRad) * 0.5;
      const fitDist = (sphere.radius / Math.sin(minHalfFov)) * 1.18;
      return Math.max(12, Math.min(54, fitDist));
    }

    function fitCameraToScene(resetAngles = false) {
      if (!toolGroup || !camera) return;
      toolGroup.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(toolGroup);
      if (!box.isEmpty()) {
        const center = new THREE.Vector3();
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
      const activeTabCls = 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm';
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
              ? 'bg-brand-50/90 dark:bg-brand-900/40 border-brand-500 ring-1 ring-brand-500/30 shadow-sm'
              : 'bg-white dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
          }">
            <div class="w-10 h-10 rounded-xl ${s.accent} text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-sm">
              ${s.shortCode}
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1.5">
                <span class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">${t(s.name)}</span>
                <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 shrink-0">${t(s.badge)}</span>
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
    function collectExportUnits(roleFilter = 'all', mmScale = 18) {
      if (!toolGroup) return [];

      const scaleMm = (state.scale / 100) * mmScale;
      const qIdentity = new THREE.Quaternion();
      const printQuat = (toolGroup.userData && toolGroup.userData.printQuaternion)
        ? toolGroup.userData.printQuaternion.clone()
        : qIdentity.clone();
      const halfAQuat = (toolGroup.userData && toolGroup.userData.halfAPrintQuaternion)
        ? toolGroup.userData.halfAPrintQuaternion.clone()
        : printQuat.clone();
      const halfBQuat = (toolGroup.userData && toolGroup.userData.halfBPrintQuaternion)
        ? toolGroup.userData.halfBPrintQuaternion.clone()
        : printQuat.clone();
      const splitKind = (toolGroup.userData && toolGroup.userData.splitKind) || 'none';
      const unitScale = new THREE.Vector3(1, 1, 1);

      const makeBounds = () => ({ minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minZ: Infinity, maxZ: -Infinity });
      const addTriTo = (triangles, bounds, a, b, c) => {
        triangles.push([a, b, c]);
        for (const v of [a, b, c]) {
          if (v.x < bounds.minX) bounds.minX = v.x;
          if (v.x > bounds.maxX) bounds.maxX = v.x;
          if (v.y < bounds.minY) bounds.minY = v.y;
          if (v.y > bounds.maxY) bounds.maxY = v.y;
          if (v.z < bounds.minZ) bounds.minZ = v.z;
          if (v.z > bounds.maxZ) bounds.maxZ = v.z;
        }
      };

      const finalizeUnit = (id, nameSuffix, label, materialRole, triangles, bounds) => {
        if (!triangles.length || !Number.isFinite(bounds.minX)) return null;
        return {
          id,
          nameSuffix,
          label,
          materialRole,
          triangles,
          bounds,
          width: bounds.maxX - bounds.minX,
          depth: bounds.maxY - bounds.minY,
          height: bounds.maxZ - bounds.minZ
        };
      };

      const buildUsageGroupUnit = (id, nameSuffix, label, materialRole, meshes, groupQuat) => {
        if (!meshes.length) return null;
        const rotMat = new THREE.Matrix4().makeRotationFromQuaternion(groupQuat);
        const meshMatrices = meshes.map((child) => {
          const uPos = child.userData.usagePosition || child.position;
          const uQuat = child.userData.usageQuaternion || child.quaternion;
          const usageMat = new THREE.Matrix4().compose(uPos, uQuat, unitScale);
          return new THREE.Matrix4().multiplyMatrices(rotMat, usageMat);
        });

        let pMinX = Infinity, pMaxX = -Infinity, pMinY = Infinity, pMinZ = Infinity, pMaxZ = -Infinity;
        const tmpV = new THREE.Vector3();
        meshes.forEach((child, mIdx) => {
          const pos = child.geometry.attributes.position;
          if (!pos) return;
          const mat = meshMatrices[mIdx];
          for (let i = 0; i < pos.count; i++) {
            tmpV.fromBufferAttribute(pos, i).applyMatrix4(mat);
            if (tmpV.x < pMinX) pMinX = tmpV.x;
            if (tmpV.x > pMaxX) pMaxX = tmpV.x;
            if (tmpV.y < pMinY) pMinY = tmpV.y;
            if (tmpV.z < pMinZ) pMinZ = tmpV.z;
            if (tmpV.z > pMaxZ) pMaxZ = tmpV.z;
          }
        });
        if (!Number.isFinite(pMinX)) return null;

        const cx = (pMinX + pMaxX) * 0.5;
        const cz = (pMinZ + pMaxZ) * 0.5;
        const triangles = [];
        const bounds = makeBounds();

        const toPrintSlicer = (pos, idx, mat) => {
          const v = new THREE.Vector3().fromBufferAttribute(pos, idx).applyMatrix4(mat);
          return new THREE.Vector3(
            (v.x - cx) * scaleMm,
            -(v.z - cz) * scaleMm,
            (v.y - pMinY) * scaleMm
          );
        };

        meshes.forEach((child, mIdx) => {
          const geo = child.geometry;
          const pos = geo.attributes.position;
          if (!pos) return;
          const mat = meshMatrices[mIdx];
          const index = geo.index;
          if (index) {
            for (let i = 0; i < index.count; i += 3) {
              addTriTo(
                triangles, bounds,
                toPrintSlicer(pos, index.getX(i), mat),
                toPrintSlicer(pos, index.getX(i + 1), mat),
                toPrintSlicer(pos, index.getX(i + 2), mat)
              );
            }
          } else {
            for (let i = 0; i < pos.count; i += 3) {
              addTriTo(
                triangles, bounds,
                toPrintSlicer(pos, i, mat),
                toPrintSlicer(pos, i + 1, mat),
                toPrintSlicer(pos, i + 2, mat)
              );
            }
          }
        });

        return finalizeUnit(id, nameSuffix, label, materialRole, triangles, bounds);
      };

      const buildSingleLocalUnit = (id, nameSuffix, label, materialRole, mesh) => {
        if (!mesh || !mesh.geometry) return null;
        const geo = mesh.geometry;
        const pos = geo.attributes.position;
        if (!pos) return null;

        // Local print rotation: splines use rotateX(-90°); dowels, detached rigid nuts & TPU pads use Identity (+Y -> +Z)
        const localQuat = (mesh.userData.partGroup === 'pin' && mesh.userData.pinKind === 'spline' && mesh.userData.printQuaternion)
          ? mesh.userData.printQuaternion
          : qIdentity;
        const localRotMat = new THREE.Matrix4().makeRotationFromQuaternion(localQuat);
        const tmpV = new THREE.Vector3();

        let lMinX = Infinity, lMaxX = -Infinity, lMinY = Infinity, lMinZ = Infinity, lMaxZ = -Infinity;
        for (let i = 0; i < pos.count; i++) {
          tmpV.fromBufferAttribute(pos, i).applyMatrix4(localRotMat);
          if (tmpV.x < lMinX) lMinX = tmpV.x;
          if (tmpV.x > lMaxX) lMaxX = tmpV.x;
          if (tmpV.y < lMinY) lMinY = tmpV.y;
          if (tmpV.z < lMinZ) lMinZ = tmpV.z;
          if (tmpV.z > lMaxZ) lMaxZ = tmpV.z;
        }
        if (!Number.isFinite(lMinX)) return null;

        const cx = (lMinX + lMaxX) * 0.5;
        const cz = (lMinZ + lMaxZ) * 0.5;
        const triangles = [];
        const bounds = makeBounds();

        const toVec = (idx) => {
          const v = new THREE.Vector3().fromBufferAttribute(pos, idx).applyMatrix4(localRotMat);
          return new THREE.Vector3(
            (v.x - cx) * scaleMm,
            -(v.z - cz) * scaleMm,
            (v.y - lMinY) * scaleMm
          );
        };

        const index = geo.index;
        if (index) {
          for (let i = 0; i < index.count; i += 3) {
            addTriTo(triangles, bounds, toVec(index.getX(i)), toVec(index.getX(i + 1)), toVec(index.getX(i + 2)));
          }
        } else {
          for (let i = 0; i < pos.count; i += 3) {
            addTriTo(triangles, bounds, toVec(i), toVec(i + 1), toVec(i + 2));
          }
        }

        return finalizeUnit(id, nameSuffix, label, materialRole, triangles, bounds);
      };

      const groups = { main: [], halfA: [], halfB: [], pins: [], detached: [], pads: [] };
      toolGroup.traverse((child) => {
        if (!child.isMesh || !child.geometry) return;
        const role = child.userData.role || 'body';
        if (roleFilter === 'pad' && role !== 'pad') return;
        if (roleFilter === 'body' && role !== 'body') return;

        if (role === 'pad') groups.pads.push(child);
        else if (child.userData.detachedRigid) groups.detached.push(child);
        else if (child.userData.partGroup === 'halfA') groups.halfA.push(child);
        else if (child.userData.partGroup === 'halfB') groups.halfB.push(child);
        else if (child.userData.partGroup === 'pin') groups.pins.push(child);
        else groups.main.push(child);
      });

      const units = [];
      const isScrewed = state.assemblyMode === 'screw';

      const mainUnit = buildUsageGroupUnit(
        'main',
        isScrewed ? `_${fileSlug('Corps rigide')}` : '',
        isScrewed ? t('Corps rigide') : t('Pièce complète'),
        'rigid',
        groups.main,
        printQuat
      );
      if (mainUnit) units.push(mainUnit);

      const halfAUnit = buildUsageGroupUnit('halfA', `_${fileSlug('Moitié A')}`, t('Moitié A'), 'rigid', groups.halfA, halfAQuat);
      if (halfAUnit) units.push(halfAUnit);

      const halfBUnit = buildUsageGroupUnit('halfB', `_${fileSlug('Moitié B')}`, t('Moitié B'), 'rigid', groups.halfB, halfBQuat);
      if (halfBUnit) units.push(halfBUnit);

      groups.pins.forEach((pinMesh, idx) => {
        const isDowel = splitKind === 'transverse' || pinMesh.userData.pinKind === 'dowel';
        const multiPin = groups.pins.length > 1;
        const suffix = isDowel
          ? (multiPin ? `_${fileSlug('Goupille d’alignement')}_${idx + 1}` : `_${fileSlug('Goupille de centrage')}`)
          : (multiPin ? `_${fileSlug('Goupille')}_${idx + 1}` : `_${fileSlug('Goupille de centrage')}`);
        const label = isDowel
          ? (multiPin ? t('{name} {n}', { name: t('Goupille d’alignement'), n: idx + 1 }) : t('Goupille de centrage'))
          : (multiPin ? t('{name} {n}', { name: t('Goupille'), n: idx + 1 }) : t('Goupille de centrage'));
        const u = buildSingleLocalUnit(`pin_${idx + 1}`, suffix, label, 'rigid', pinMesh);
        if (u) units.push(u);
      });

      groups.detached.forEach((detMesh, idx) => {
        const multiDet = groups.detached.length > 1;
        const suffix = multiDet ? `_${fileSlug('Écrou rigide')}_${idx + 1}` : `_${fileSlug('Écrou rigide')}`;
        const label = multiDet ? t('{name} {n}', { name: t('Écrou rigide'), n: idx + 1 }) : t('Écrou rigide');
        const u = buildSingleLocalUnit(`detached_${idx + 1}`, suffix, label, 'rigid', detMesh);
        if (u) units.push(u);
      });

      groups.pads.forEach((padMesh, idx) => {
        const multiPad = groups.pads.length > 1;
        const suffix = multiPad ? `_${fileSlug('Appui TPU')}_${idx + 1}` : `_${fileSlug('Appui TPU')}`;
        const label = multiPad ? t('{name} {n}', { name: t('Appui TPU'), n: idx + 1 }) : t('Appui TPU');
        const u = buildSingleLocalUnit(`pad_${idx + 1}`, suffix, label, 'tpu', padMesh);
        if (u) units.push(u);
      });

      return units;
    }

    /**
     * ============================================================================
     * PRINT BED SIZE — « est-ce que le modèle rentre sur mon plateau ? »
     * ============================================================================
     */
    const PLATE_MIN_MM = 50;
    const PLATE_MAX_MM = 1000;
    let plateFitTimer = null;
    let platePreviewUnits = null;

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
    function packPlateUnits2D(units, gapMm = 12, maxRowWidthMm = DEFAULT_ROW_WIDTH_MM) {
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

      const placements = packPlateUnits2D(units, 10, getPlatePackingWidthMm());
      const triangles = [];
      const bounds = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minZ: Infinity, maxZ: -Infinity };

      placements.forEach(({ unit, tx, ty }) => {
        for (let i = 0; i < unit.triangles.length; i++) {
          const [a, b, c] = unit.triangles[i];
          const pa = new THREE.Vector3(a.x + tx, a.y + ty, a.z);
          const pb = new THREE.Vector3(b.x + tx, b.y + ty, b.z);
          const pc = new THREE.Vector3(c.x + tx, c.y + ty, c.z);
          triangles.push([pa, pb, pc]);
          for (const v of [pa, pb, pc]) {
            if (v.x < bounds.minX) bounds.minX = v.x;
            if (v.x > bounds.maxX) bounds.maxX = v.x;
            if (v.y < bounds.minY) bounds.minY = v.y;
            if (v.y > bounds.maxY) bounds.maxY = v.y;
            if (v.z < bounds.minZ) bounds.minZ = v.z;
            if (v.z > bounds.maxZ) bounds.maxZ = v.z;
          }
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
      const isScrewed = state.assemblyMode === 'screw';
      const splitKind = (toolGroup && toolGroup.userData && toolGroup.userData.splitKind) || 'none';
      const isSplitActive = splitKind !== 'none';
      const perimeters = profile.perimeters || 4;
      const activeMat = getGeneratedPieceMaterials().join(' + ');
      const infillPattern = /cubic/i.test(profile.infill) ? 'cubic' : 'gyroid';
      const clearText = `${fmtNum(state.threadClearance, 2)}mm`;

      const zoneSlug = zone.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9-]+/g, '_')
        .replace(/^_+|_+$/g, '');
      const baseName = `ErgoSculpt_3D_${zoneSlug}`;

      const objectsXml = [];
      const buildItemsXml = [];
      const partMeta = [];

      // Every single physical piece is its own independent centered <object> positioned via 3MF <item transform="...">
      const units = collectExportUnits('all');
      if (!validateExportUnits(units)) return null;
      const placements = packPlateUnits2D(units, 10, getPlatePackingWidthMm());

      placements.forEach(({ unit, tx, ty, placedBounds }, idx) => {
        const objId = idx + 1;
        const objName = `${baseName}${unit.nameSuffix}`;
        objectsXml.push(build3mfObjectXml(objId, objName, unit.triangles));
        const transformStr = `1 0 0 0 1 0 0 0 1 ${tx.toFixed(4)} ${ty.toFixed(4)} 0`;
        buildItemsXml.push(`    <item objectid="${objId}" transform="${transformStr}" />`);
        partMeta.push({
          id: unit.id,
          name: objName,
          label: unit.label,
          materialRole: unit.materialRole,
          tx: Number(tx.toFixed(3)),
          ty: Number(ty.toFixed(3)),
          localBounds: unit.bounds,
          bounds: placedBounds,
          triangles: unit.triangles.length
        });
      });

      const contentTypesXml = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml" />
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml" />
  <Default Extension="txt" ContentType="text/plain" />
</Types>`;

      const relsXml = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel" />
</Relationships>`;

      const splitMetaVal = isSplitActive
        ? (splitKind === 'transverse' ? '2_Moities_Transversal_Goupille' : '2_Moities_Longitudinal_Goupilles_Alignement')
        : '1_Piece_Direct';

      const licenseMetaXml = licenseMetadata()
        .map(({ name, value }) => `  <metadata name="${escapeXml(name)}">${escapeXml(value)}</metadata>`)
        .join('\n');

      const modelXml = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="${LOCALES[getLocale()].intl}" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
  <metadata name="Title">${escapeXml(baseName)}</metadata>
${licenseMetaXml}
  <metadata name="Description">${escapeXml(t(profile.title))} - ${escapeXml(t('Usage bien-etre non medical'))}</metadata>
  <metadata name="SelectedSlicerLabel">${escapeXml(slicer.name)}</metadata>
  <metadata name="AssemblyMode">${isScrewed ? `Embouts_Visses_TPU_Jeu_${clearText}` : 'Monobloc'}</metadata>
  <metadata name="SplitMode">${splitMetaVal}</metadata>
  <metadata name="SeparateObjects">${partMeta.length}</metadata>
  <metadata name="RecommendedMaterial">${escapeXml(activeMat)}</metadata>
  <metadata name="RecommendedInfill">${escapeXml(profile.infill)}</metadata>
  <metadata name="RecommendedPerimeters">${perimeters}</metadata>
  <resources>
${objectsXml.join('\n')}
  </resources>
  <build>
${buildItemsXml.join('\n')}
  </build>
</model>`;

      const recommendationsText = [
        t('ErgoSculpt 3D — recommandations indicatives pour {slicer}', { slicer: t(slicer.name) }),
        t('# Pièce : {title} ({zone})', { title: t(profile.title), zone: t(zone.name) }),
        t('# Objets séparés sur le plateau : {n} (déplaçables et réorganisables individuellement)', { n: partMeta.length }),
        t('# Assemblage : {mode}', {
          mode: isScrewed
            ? t('Corps rigide (vis mâle) + Appuis souples TPU vissés (jeu {clear})', { clear: clearText })
            : t('Monobloc'),
        }),
        t('# Découpe : {cut}', {
          cut: isSplitActive
            ? t('2 moitiés à coller ({kind})', {
              kind: splitKind === 'transverse'
                ? t('goupille centrale à clé anti-rotation')
                : t('3 goupilles d’alignement Ø 6 mm'),
            })
            : t('1 pièce directe'),
        }),
        t('Parois recommandées : {n}', { n: perimeters }),
        t('Remplissage recommandé : {infill}', { infill: t(profile.infill) }),
        t('Hauteur de couche indicative : 0,20 mm'),
        t('Motif de remplissage indicatif : {pattern}', { pattern: infillPattern }),
        t('Matériau recommandé : {material}', { material: activeMat }),
        t('Ces valeurs ne sont pas des réglages de slicer et doivent être confirmées manuellement.'),
        t('Supports : à vérifier dans le slicer selon l’orientation et la machine.'),
        '',
        attributionLine(getLocale(), baseName),
        t('Licence : partage et modification autorisés à des fins non commerciales, attribution requise. Voir {file}.', { file: licenseFileName(getLocale()) })
      ].join('\n');

      const splitTag = isSplitActive ? `${fileSlug('2 moitiés')}_` : '';
      const biTag = isScrewed ? `${fileSlug('Bi-matière')}_` : '';

      return {
        fileName: `${baseName}_${splitTag}${biTag}${slicer.fileTag}.3mf`,
        modelXml,
        partMeta,
        perimeters,
        profile,
        activeMat,
        splitKind,
        zipEntries: [
          { path: '[Content_Types].xml', content: contentTypesXml },
          { path: '_rels/.rels', content: relsXml },
          { path: '3D/3dmodel.model', content: modelXml },
          { path: 'Metadata/ErgoSculpt-Recommandations.txt', content: recommendationsText },
          { path: `Metadata/${licenseFileName(getLocale())}`, content: modelLicenseText(getLocale(), { title: baseName }) }
        ]
      };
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
        const matrix = new THREE.Matrix4().compose(uPos, uQuat, new THREE.Vector3(1, 1, 1));
        let halfLen = 0;
        let radius = 0;
        for (let i = 0; i < pos.count; i++) {
          const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
          halfLen = Math.max(halfLen, Math.abs(ly));
          radius = Math.max(radius, Math.hypot(lx, lz));
        }
        const verts = [];
        for (let i = 0; i < pos.count; i++) {
          verts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(matrix));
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
          axis: new THREE.Vector3(0, 1, 0).applyQuaternion(uQuat),
          side: new THREE.Vector3(1, 0, 0).applyQuaternion(uQuat),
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
      const failures = units
        .map((unit) => ({ label: unit.label, result: validateTriangleMesh(unit.triangles) }))
        .filter(({ result }) => !result.ok);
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

    function buildSeparatedStlZipData() {
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const profile = zone[state.mode];
      const isScrewed = state.assemblyMode === 'screw';
      const splitKind = (toolGroup && toolGroup.userData && toolGroup.userData.splitKind) || 'none';
      const isSplitActive = splitKind !== 'none';
      const perimeters = profile.perimeters || 4;
      const materials = getGeneratedPieceMaterials();
      const baseName = `ErgoSculpt_3D_${getZoneSlug()}`;
      const units = collectExportUnits('all');
      if (!validateExportUnits(units)) return null;
      const zipEntries = [];

      units.forEach((unit, idx) => {
        const prefix = String(idx + 1).padStart(2, '0');
        const solidName = `${baseName}${unit.nameSuffix}`;
        const stlPath = `${prefix}_${solidName}.stl`;
        zipEntries.push({
          path: stlPath,
          content: buildStlExport(solidName, unit.triangles)
        });
      });

      const readmeLines = [
        t('ErgoSculpt 3D — Fichiers .STL séparés ({n} objets indépendants)', { n: units.length }),
        t('Pièce : {title} ({zone})', { title: t(profile.title), zone: t(zone.name) }),
        t('Chaque fichier .STL est orienté selon la pose suggérée (Z = 0 mm). Vérifiez la position, les supports et le maillage dans votre slicer avant impression.'),
        ``,
        t('Réglages d’impression recommandés :'),
        t('- Corps rigide ({material}) : {p} parois minimum, remplissage {infill}, couches {layers}', {
          material: materials[0],
          p: perimeters,
          infill: t(profile.infill),
          layers: isScrewed || isSplitActive ? t('0,16–0,20 mm') : t('0,20 mm'),
        }),
        isScrewed ? t('- Appuis souples (TPU 95A/85A) : 3 parois, remplissage 15-20 % Gyroïde, couches 0,16-0,20 mm (jeu de filetage {clear} mm)', { clear: fmtNum(state.threadClearance, 2) }) : null,
        isSplitActive
          ? t('- Assemblage par collage : ponçage très léger des faces planes puis cyanoacrylate gel ou époxy 2K avec la {kind}.', {
            kind: splitKind === 'transverse'
              ? t('goupille centrale à clé anti-rotation (le plat de la goupille doit être engagé dans le boss plat du logement, dans le bon sens)')
              : t('goupille d’alignement Ø 6 mm (glisser les 3 goupilles dans les logements avant de coller)'),
          })
          : null,
        ``,
        t('Liste des fichiers inclus :'),
        ...units.map((u, idx) => `${String(idx + 1).padStart(2, '0')}_${baseName}${u.nameSuffix}.stl — ${u.label} (${u.materialRole === 'tpu' ? 'TPU 95A' : materials[0]})`)
      ].filter((line) => line !== null);

      const licenseName = licenseFileName(getLocale());
      readmeLines.push(
        '',
        attributionLine(getLocale(), baseName),
        t('Licence : partage et modification autorisés à des fins non commerciales, attribution requise. Voir {file}.', { file: licenseName })
      );

      const readmeContent = readmeLines.join('\n');

      zipEntries.push({ path: `${fileSlug(t('LISEZMOI Réglages impression'))}.txt`, content: readmeContent });
      zipEntries.push({ path: licenseName, content: modelLicenseText(getLocale(), { title: baseName }) });

      const splitTag = isSplitActive ? `_${fileSlug('2 moitiés')}` : '';
      const biTag = isScrewed ? `_${fileSlug('Bi-matière')}` : '';
      return {
        fileName: `${baseName}${splitTag}${biTag}_${fileSlug('STL séparés')}.zip`,
        unitCount: units.length,
        zipEntries
      };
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
        initLocale(state.locale);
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
        if (typeof THREE !== 'undefined') {
          initThree();
        } else {
          showToast(
            'Moteur 3D indisponible',
            'Impossible de charger la bibliothèque Three.js. Vérifiez votre connexion Internet.'
          );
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
export { createSculptedTube, createRigidThreadedBossGeometry, getThreadSpecs, createAlignmentDowelMesh, createSculptedRevolutionGeometry, appendSocketRings, flatKeyProfileFn, TRANSVERSE_KEY_FLAT_FRAC, KEY_AZIMUTH_HALF_A, KEY_AZIMUTH_HALF_B, findBlockedDowelsInPieces, rayHitsSolid };
