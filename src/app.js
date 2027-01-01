import { initLocale, translateTree, watchTranslations, collectTranslatableStrings, findMissingTranslations, getLocale, t } from './i18n/index.js';
import { initUnitSystem } from './i18n/units.js';
import { isScrewOnlyModel, isKitModel } from './data/zones.js';
import { getThreadSpecs as buildThreadSpecs } from './geometry/threads.js';
import { createSculptedRevolutionGeometry, createRigidThreadedBossGeometry } from './geometry/shells.js';
import { createSculptedTube } from './geometry/tube.js';
import { flatKeyProfileFn, createAlignmentDowelMesh, appendSocketRings, rayHitsSolid, findBlockedDowelsInPieces } from './geometry/dowels.js';
import { TRANSVERSE_KEY_FLAT_FRAC, KEY_AZIMUTH_HALF_A, KEY_AZIMUTH_HALF_B } from './geometry/dowel-specs.js';
import { state } from './state/store.js';
import { scheduleSaveSettings, loadPersistedSettings, getPersistedLocale, setSettingsAppliedHook, markSettingsLoaded } from './state/persistence.js';
import { initTheme, toggleTheme, setThreeThemeHandler } from './ui/theme.js';
import { isSafetyValid, validateSafetyCheckboxes, scrollToSafetySection, setSafetyHooks } from './ui/safety.js';
import { showToast } from './ui/toast.js';
import { validateExportUnits as validateUnitsWithToolGroup } from './export/assembly.js';
import { collectExportUnits, build3MFArchiveData, build3mfArchiveForTest, buildSeparatedZipForTest, buildStlExport, buildSeparatedStlZipData } from './export/archive-data.js';
import { export3MF, exportSeparatedStlZip, exportSingleUnitSTL, exportSTL, setDownloadHooks } from './export/downloads.js';
import { initDonation, openDonateModal, closeDonateModal, openLicenseModal, closeLicenseModal, changeLocale, changeUnitSystem, updateUnitSelector, updateLocaleSelector, openStlParamsModal, closeStlParamsModal, copyStlSettingsToClipboard, renderChangelog, openChangelogModal, closeChangelogModal, setDialogHooks } from './ui/dialogs.js';
import { SLICERS, openSlicerModal, closeSlicerModal, selectSlicer, setSlicerHooks } from './ui/slicer.js';
import { getEffectiveSplitKind } from './state/selectors.js';
import { sceneState } from './scene/context.js';
import { applyThreeTheme, ensureModelGraph, initThree, showViewportFallback, isWebGLContextError, reportPreviewFailure, syncDimensionsButton, toggleDimensions, toggleViewportExpand, resetCamera, setViewportHooks } from './scene/viewport.js';
import { rebuild3DModel, buildVariantScene, buildExportUnits, setModelHooks } from './scene/model-graph.js';
import { updateRecommendedMaterialDisplay, scheduleExportRecapUpdate, selectZone, setStepParam, syncUI, setPadPockets, setLegsContact, setLumbarContact, setLegsBearings, setUsageMode, setExplodedView, syncAssemblyUI, setFilamentColor, setWireframe, syncAutoRotateUI, toggleAutoRotate, switchTab, setSyncHooks } from './ui/sync.js';

    /** Filetage : le module de géométrie reçoit le jeu choisi dans l'interface. */
    function getThreadSpecs(baseRadius, scaleFactor) {
      return buildThreadSpecs(baseRadius, scaleFactor, state.threadClearance || 0.25);
    }

    /**
     * ============================================================================
     * CONSIGNE DE STOCKAGE (application Electron uniquement)
     * ============================================================================
     * Le bundle web a été retiré en 3.20.0 : les réglages vivent toujours dans
     * `settings/settings.json`, à côté de l'exécutable.
     */
    function initRuntimeChrome() {
      if (typeof document === 'undefined') return;
      const hint = document.getElementById('settings-storage-hint');
      if (hint) {
        hint.textContent = t('Vos réglages sont enregistrés dans le fichier settings/settings.json, à côté de l’application.');
      }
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


    /**
     * Le berceau sous-occipital (nuque, auto-massage) n'existe qu'avec des embouts
     * TPU vissés : un appui rigide direct sur cette zone est mal toléré (vertiges,
     * nausées). Le mode monobloc y est donc interdit, quel que soit le réglage
     * persisté ou un ancien état restauré. Le choix précédent est rendu en quittant
     * ce modèle.
     */
    function enforceAssemblyMode() {
      if (isScrewOnlyModel(state.zoneId, state.mode)) {
        if (sceneState.assemblyModeBeforeScrewOnly === null) sceneState.assemblyModeBeforeScrewOnly = state.assemblyMode;
        state.assemblyMode = 'screw';
      } else if (sceneState.assemblyModeBeforeScrewOnly !== null) {
        state.assemblyMode = sceneState.assemblyModeBeforeScrewOnly;
        sceneState.assemblyModeBeforeScrewOnly = null;
      }
    }

    // Recette hors navigateur : `true` pendant qu'un test Node construit une variante.
    // Les mises à jour d'interface en fin de reconstruction sont alors sautées, la
    // géométrie produite reste identique.



    function setAssemblyMode(mode) {
      if (isScrewOnlyModel(state.zoneId, state.mode) && mode !== 'screw') return;
      state.assemblyMode = mode === 'screw' ? 'screw' : 'monobloc';
      const kit = isKitModel(state.zoneId, state.mode);
      const canExplode = kit || state.assemblyMode === 'screw' || (state.splitMode === 'split' && getEffectiveSplitKind() !== 'none');
      if (!canExplode) {
        state.explodedView = false;
      }
      syncAssemblyUI();
      syncUI();
      rebuild3DModel();
      scheduleSaveSettings();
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


    function validateExportUnits(units, toolGroup = sceneState.toolGroup) {
      return validateUnitsWithToolGroup(units, toolGroup);
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('DOMContentLoaded', async () => {
        initRuntimeChrome();
        await loadPersistedSettings();
        // Aucune préférence enregistrée → `navigator.languages` décide (le français
        // reste le repli). Le choix effectif est ensuite recopié dans l'état pour
        // que la prochaine sauvegarde des réglages le conserve.
        initLocale(getPersistedLocale());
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
        markSettingsLoaded();
        // Restaure l'état des cotes et recale la vue éclatée avec le même verrou que
        // le setter (zone/mode/assemblage), avant l'unique reconstruction du démarrage.
        syncDimensionsButton();
        setExplodedView(state.explodedView, { rebuild: false });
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
const UI_ACTIONS = {
  changeLocale,
  changeUnitSystem,
  closeChangelogModal,
  closeDonateModal,
  closeLicenseModal,
  closeSlicerModal,
  closeStlParamsModal,
  confirmSingleUnitStlExport,
  confirmSlicerExport,
  confirmStlExport,
  confirmStlZipExport,
  copyStlSettingsToClipboard,
  handleExportClick,
  openChangelogModal,
  openDonateModal,
  openLicenseModal,
  resetCamera,
  scrollToSafetySection,
  selectSlicer,
  selectZone,
  setAssemblyMode,
  setPadPockets,
  setExplodedView,
  setFilamentColor,
  setLegsBearings,
  setLegsContact,
  setLumbarContact,
  setStepParam,
  setUsageMode,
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

// Branchements des modules déplacés (état, thème, sécurité) vers leurs hooks locaux.
setSettingsAppliedHook(enforceAssemblyMode);
setThreeThemeHandler(applyThreeTheme);
setViewportHooks({ rebuild3DModel, syncAssemblyUI });
setModelHooks({ enforceAssemblyMode, updateRecommendedMaterialDisplay, syncAssemblyUI, scheduleExportRecapUpdate, collectExportUnits, getThreadSpecs });
setSafetyHooks({
  closeExportModals: () => {
    closeSlicerModal();
    closeStlParamsModal();
  },
  switchTab
});
setDialogHooks({ syncUI, collectExportUnits, closeSlicerModal });
setSlicerHooks({ collectExportUnits });
setSyncHooks({ enforceAssemblyMode, collectExportUnits });
setDownloadHooks({ getToolGroup: () => sceneState.toolGroup, build3MFArchiveData, buildSeparatedStlZipData, collectExportUnits, buildStlExport, validateExportUnits });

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
// `UI_ACTIONS`, `runUiAction`, `coerceUiArg` et `isSafetyValid` sont exposés en lecture
// seule pour le test du dispatcher `data-action` (tests/app-dispatch.test.js) : ajouter
// un nom à cette liste ne change pas le comportement de l'application.
export { UI_ACTIONS, runUiAction, coerceUiArg, isSafetyValid, createSculptedTube, createRigidThreadedBossGeometry, getThreadSpecs, createAlignmentDowelMesh, createSculptedRevolutionGeometry, appendSocketRings, flatKeyProfileFn, TRANSVERSE_KEY_FLAT_FRAC, KEY_AZIMUTH_HALF_A, KEY_AZIMUTH_HALF_B, findBlockedDowelsInPieces, rayHitsSolid, buildVariantScene, buildExportUnits, build3mfArchiveForTest, buildSeparatedZipForTest };
