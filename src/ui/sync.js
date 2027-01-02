/**
 * Synchro UI : panneau de réglages, options de variante, vue éclatée et onglets.
 */
import { ZONES, isScrewOnlyModel, isKitModel, getPrintValidation } from '../data/zones.js';
import { t, fmtNum } from '../i18n/index.js';
import { scheduleSaveSettings } from '../state/persistence.js';
import { getTpuDisplayColor, getEffectiveSplitKind, getLongitudinalDowelCount, getGeneratedPieceMaterials } from '../state/selectors.js';
import { state, STEP_CONFIG, nearestStepIndex } from '../state/store.js';
import { rebuild3DModel } from '../scene/model-graph.js';
import { fitCameraToScene, onWindowResize } from '../scene/viewport.js';
import { sceneState } from '../scene/context.js';

const hooks = {
  enforceAssemblyMode: () => {},
  collectExportUnits: () => [],
};

/** Branche les fonctions de \`src/app.js\` (verrou d'assemblage et unités exportables). */
export function setSyncHooks(next) {
  Object.assign(hooks, next);
}

export function updateRecommendedMaterialDisplay() {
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
      ? ` ${t('+ 2 roulements 6901 (non imprimés)')}`
      : '';
    valueEl.textContent = `${formattedMaterials}${bearingsNote}`;
  }
}

/**
 * Récapitulatif du dock d'export : nombre de pièces réellement exportées, assemblage,
 * matières et estimation. L'estimation est lue sur l'élément déjà rempli par
 * `syncUI()` et les matières viennent de `getGeneratedPieceMaterials()` : une seule
 * source de vérité pour chacune. Le comptage décompose le groupe d'outils en
 * triangles, donc il est différé pour ne pas doubler le coût de chaque reconstruction.
 */
let exportRecapTimer = 0;

export function scheduleExportRecapUpdate() {
  if (exportRecapTimer) clearTimeout(exportRecapTimer);
  exportRecapTimer = setTimeout(() => {
    exportRecapTimer = 0;
    updateExportRecap();
  }, 120);
}

export function updateExportRecap() {
  const box = document.getElementById('export-recap');
  const partsEl = document.getElementById('recap-parts');
  const metaEl = document.getElementById('recap-meta');
  if (!box || !partsEl || !metaEl) return;
  if (!sceneState.toolGroup) {
    box.classList.add('hidden');
    return;
  }

  let units = [];
  try { units = hooks.collectExportUnits('all'); } catch { units = []; }
  if (units.length < 1) {
    box.classList.add('hidden');
    return;
  }

  // Le modèle coupé produit deux unités « moitié » plus les goupilles qui les
  // alignent : annoncer « 2 moitiés à coller » sans le total cacherait des pièces.
  const halves = units.filter((unit) => unit.id === 'halfA' || unit.id === 'halfB').length;
  const partsText = units.length === 1
    ? t('1 pièce')
    : t('{n} pièces', { n: fmtNum(units.length) });
  partsEl.textContent = halves === 2
    ? `${partsText} · ${t('2 moitiés à coller')}`
    : partsText;

  const estimateEl = document.getElementById('spec-estimate');
  const estimate = estimateEl ? estimateEl.textContent : '';
  metaEl.textContent = [getGeneratedPieceMaterials().join(' + '), estimate]
    .filter(Boolean)
    .join(' · ');
  box.classList.remove('hidden');
}

export function selectZone(zoneId) {
  state.zoneId = zoneId;
  hooks.enforceAssemblyMode();
  syncUI();
  rebuild3DModel();
  scheduleSaveSettings();
}

export function syncStepSliderUI(key) {
  const cfg = STEP_CONFIG[key];
  if (!cfg) return;
  const idx = nearestStepIndex(cfg.values, state[cfg.stateKey]);
  state[cfg.stateKey] = cfg.values[idx];

  const slider = document.getElementById(cfg.sliderId);
  if (slider) slider.value = String(idx);

  const valEl = cfg.valId ? document.getElementById(cfg.valId) : null;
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

export function syncAllStepSlidersUI() {
  syncStepSliderUI('intensity');
  syncStepSliderUI('scale');
  syncStepSliderUI('clearance');
}

export function setStepParam(key, rawIndex) {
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

/**
 * Pastille de validation physique : elle lit la même source (`zones.js`) que la
 * fiche d'export. Aucune variante n'est annoncée validée sans trace d'essai.
 */
export function updatePrintValidation() {
  const el = document.getElementById('model-validation');
  if (!el) return;
  const validation = getPrintValidation(state.zoneId, state.mode);
  el.textContent = t(validation.note);
  const validated = validation.status !== 'none';
  el.classList.toggle('text-slate-500', validated);
  el.classList.toggle('dark:text-slate-400', validated);
  el.classList.toggle('text-amber-700', !validated);
  el.classList.toggle('dark:text-amber-400', !validated);
}

export function syncUI() {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  const profile = zone[state.mode];

  const zoneGrid = document.getElementById('zone-grid');
  if (zoneGrid) {
    zoneGrid.innerHTML = ZONES.map((z) => {
      const active = z.id === state.zoneId;
      return `
        <button type="button" data-action="selectZone" data-value="${z.id}" aria-pressed="${active}" class="flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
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

  // Jambes / auto-massage : deux contacts comparables, textes portés par `zones.js`.
  const legsSelfActive = state.zoneId === 'legs' && state.mode === 'self';
  if (legsSelfActive) {
    const rigid = state.legsContact === 'rigid';
    const bearings = state.legsBearings && rigid;
    document.getElementById('model-subtitle').textContent =
      `${t(rigid ? profile.subtitleRigid : profile.subtitleTpu)}${bearings ? ` • ${t('roulements 6901')}` : ''}`;
    document.getElementById('usage-instructions').textContent =
      t(rigid ? profile.instructionsRigid : profile.instructionsTpu);
  }
  updatePrintValidation();

  const btnSelf = document.getElementById('mode-self');
  const btnPartner = document.getElementById('mode-partner');
  const pillCanvas = document.getElementById('mode-pill-canvas');

  if (state.mode === 'self') {
    btnSelf.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs border border-brand-500/40 cursor-pointer';
    btnPartner.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
    btnSelf.setAttribute('aria-pressed', 'true');
    btnPartner.setAttribute('aria-pressed', 'false');
    pillCanvas.textContent = 'Mode Auto-Massage';
    pillCanvas.className = 'px-2.5 py-1 rounded-lg bg-brand-600/90 backdrop-blur-xs text-[11px] font-semibold text-white shadow-xs';
  } else {
    btnPartner.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs border border-clay-500/40 cursor-pointer';
    btnSelf.className = 'flex flex-col items-center justify-center text-center p-3 rounded-lg transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
    btnPartner.setAttribute('aria-pressed', 'true');
    btnSelf.setAttribute('aria-pressed', 'false');
    pillCanvas.textContent = 'Mode Par un proche';
    pillCanvas.className = 'px-2.5 py-1 rounded-lg bg-clay-500/90 backdrop-blur-xs text-[11px] font-semibold text-white shadow-xs';
  }

  // Estimation indicative : l'exposant 2,3 approche la croissance masse/temps avec
  // l'échelle (compromis surface/volume). Ce n'est pas un calcul de slicer.
  const activeMat = profile.materials[0];
  const densityFactor = activeMat.includes('PETG') ? 1.04 : 1.0;
  const scaleCube = Math.pow(state.scale / 100, 2.3);
  // Jambes / auto-massage : le tambour rigide et les roulements allègent le kit.
  const legsRigid = legsSelfActive && state.legsContact === 'rigid';
  const legsGramsSaved = legsSelfActive ? (legsRigid ? 8 : 0) + (state.legsBearings ? 3 : 0) : 0;
  const legsMinutesSaved = legsSelfActive ? (legsRigid ? 10 : 0) + (state.legsBearings ? 5 : 0) : 0;
  const grams = Math.round((profile.baseWeight - legsGramsSaved) * scaleCube * densityFactor);
  const mins = Math.round((profile.baseMinutes - legsMinutesSaved) * scaleCube);
  const h = Math.floor(mins / 60);
  const m = String(mins % 60).padStart(2, '0');
  const perimeters = profile.perimeters || 4;

  document.getElementById('spec-infill').textContent = profile.infill;
  document.getElementById('spec-perimeters').textContent = t('{n} parois min.', { n: perimeters });
  document.getElementById('spec-estimate').textContent = `~${grams}g • ${h}h${m}`;
  const inlineHintEl = document.getElementById('stl-inline-hint');
  if (inlineHintEl) {
    inlineHintEl.textContent = t('{n} périmètres et {infill}', { n: perimeters, infill: t(profile.infill) });
  }

  syncAllStepSlidersUI();
  updateRecommendedMaterialDisplay();
  syncAssemblyUI();
  syncPadPocketsUI();
  syncLegsContactUI();
  syncLegsBearingsUI();
  syncLumbarContactUI();
  scheduleExportRecapUpdate();
}

/**
 * Empreintes antidérapantes : le berceau sous-occipital est le seul modèle posé
 * au sol, et donc le seul à proposer des logements pour patins adhésifs.
 */
export function syncPadPocketsUI() {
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

export function setPadPockets() {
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
export function syncLegsContactUI() {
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
  if (badge) badge.textContent = rigid ? t('Tambour monobloc') : t('Tambour TPU');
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

export function setLegsContact(contact) {
  if (contact !== 'tpu' && contact !== 'rigid') return;
  if (!(state.zoneId === 'legs' && state.mode === 'self')) return;
  state.legsContact = contact;
  if (contact === 'tpu') state.legsBearings = false;
  syncUI();
  rebuild3DModel();
  scheduleSaveSettings();
}

/**
 * Contact du tambour du rouleau lombaire partenaire : TPU souple (jeu 0,25 mm)
 * ou rigide PETG (jeu 0,35 mm). Même tambour, même axe, même cadre : seule la
 * matière du tambour change, la forme et le nombre de pièces sont identiques.
 */
export function syncLumbarContactUI() {
  const optionsRow = document.getElementById('lumbar-options-row');
  if (optionsRow) {
    optionsRow.classList.toggle('hidden', !(state.zoneId === 'lumbar' && state.mode === 'partner'));
  }
  const row = document.getElementById('lumbar-contact-row');
  if (!row) return;
  const available = state.zoneId === 'lumbar' && state.mode === 'partner';
  row.classList.toggle('hidden', !available);
  const rigid = state.lumbarContact === 'rigid';
  const badge = document.getElementById('lumbar-contact-badge');
  if (badge) badge.textContent = rigid ? t('Tambour monobloc') : t('Tambour TPU');
  const activeCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs cursor-pointer';
  const inactiveCls = 'px-3 py-2 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer';
  const tpuBtn = document.getElementById('btn-lumbar-contact-tpu');
  const rigidBtn = document.getElementById('btn-lumbar-contact-rigid');
  if (tpuBtn) {
    tpuBtn.className = rigid ? inactiveCls : activeCls;
    tpuBtn.setAttribute('aria-pressed', rigid ? 'false' : 'true');
  }
  if (rigidBtn) {
    rigidBtn.className = rigid ? activeCls : inactiveCls;
    rigidBtn.setAttribute('aria-pressed', rigid ? 'true' : 'false');
  }
}

export function setLumbarContact(contact) {
  if (contact !== 'tpu' && contact !== 'rigid') return;
  if (!(state.zoneId === 'lumbar' && state.mode === 'partner')) return;
  state.lumbarContact = contact;
  syncUI();
  rebuild3DModel();
  scheduleSaveSettings();
}

/** Roulements 6901 : réservés au tambour rigide (le TPU flue sous la bague). */
export function syncLegsBearingsUI() {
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

export function setLegsBearings() {
  if (!(state.zoneId === 'legs' && state.mode === 'self')) return;
  if (state.legsContact !== 'rigid') return;
  state.legsBearings = !state.legsBearings;
  syncUI();
  rebuild3DModel();
  scheduleSaveSettings();
}

export function setUsageMode(mode) {
  state.mode = mode;
  hooks.enforceAssemblyMode();
  syncUI();
  rebuild3DModel();
  scheduleSaveSettings();
}

/**
 * Vue assemblée / éclatée. Le paramètre `rebuild` sert à l'hydratation : l'état
 * est recalé (avec le même verrou `canExplode`) avant la construction initiale,
 * sans déclencher une seconde reconstruction pendant le démarrage.
 */
export function setExplodedView(exploded, { rebuild = true } = {}) {
  if (sceneState.viewportUnavailable) return;
  const kit = isKitModel(state.zoneId, state.mode);
  const canExplode = kit || state.assemblyMode === 'screw' || (state.splitMode === 'split' && getEffectiveSplitKind() !== 'none');
  state.explodedView = canExplode ? Boolean(exploded) : false;
  syncAssemblyUI();
  if (rebuild) {
    rebuild3DModel();
    if (state.explodedView) fitCameraToScene(false);
  }
  scheduleSaveSettings();
}

export function syncAssemblyUI() {
  const isScrewed = state.assemblyMode === 'screw';
  const screwOnly = isScrewOnlyModel(state.zoneId, state.mode);
  const kit = isKitModel(state.zoneId, state.mode);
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
    modeBadge.textContent = kit ? t('Kit multi-pièces') : t(isScrewed ? 'Corps dur + TPU vissé' : '1 pièce unique');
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
      const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
      const kitDesc = (zone[state.mode] && zone[state.mode].kitSplitDesc) || 'tambour libre + axe.';
      splitDesc.innerHTML = `<strong class="text-brand-800 dark:text-brand-200">${t('Kit multi-pièces imprimé à plat :')}</strong> ${t(kitDesc)}`;
      if (splitGlue) splitGlue.classList.add('hidden');
    } else if (splitKind === 'longitudinal') {
      const dowelCount = getLongitudinalDowelCount();
      splitDesc.innerHTML = `<strong class="text-brand-800 dark:text-brand-200">${t('Coupe longitudinale 360° + {n} goupilles d’alignement Ø 6 mm :', { n: dowelCount })}</strong> ${t('Les 2 moitiés reposent à plat sur leur plan de coupe (0 support) et retrouvent une forme parfaitement arrondie des deux côtés après collage. Chaque moitié est percée de {n} logements cylindriques répartis sur toute la longueur (base, milieu et extrémités), traversés par une goupille Ø 6 mm : un cylindre n’a aucun sens de montage, impossible de se tromper.', { n: dowelCount })}`;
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
  if (pillClear) pillClear.textContent = t('Jeu {clear}', { clear: clearText });

  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  const profile = zone[state.mode];
  const rigidMat = profile.materials.find((m) => m !== 'TPU 95A') || 'PETG';
  const rigidSpecEl = document.getElementById('bimaterial-rigid-spec');
  if (rigidSpecEl) {
    rigidSpecEl.textContent = t('{mat} • {n} parois • 0,16–0,20 mm', { mat: rigidMat, n: profile.perimeters || 4 });
  }

  const expActive = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs cursor-pointer';
  const expInactive = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer';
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

export function setFilamentColor(hex) {
  state.color = hex;
  if (sceneState.filamentMaterial) {
    sceneState.filamentMaterial.color.set(hex);
  }
  const tpuColor = getTpuDisplayColor(hex);
  if (sceneState.tpuMaterial) {
    sceneState.tpuMaterial.color.set(tpuColor);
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

export function setWireframe(enabled) {
  state.wireframe = Boolean(enabled);
  if (sceneState.filamentMaterial) {
    sceneState.filamentMaterial.wireframe = state.wireframe;
  }
  if (sceneState.tpuMaterial) {
    sceneState.tpuMaterial.wireframe = state.wireframe;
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

export function syncAutoRotateUI() {
  const btn = document.getElementById('btn-autorotate');
  if (!btn) return;
  btn.className = state.autoRotate
    ? 'p-2 rounded-lg bg-brand-50 dark:bg-brand-900/50 border border-brand-200 dark:border-brand-700 text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/80 transition-colors cursor-pointer'
    : 'p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer';
}

export function toggleAutoRotate() {
  if (sceneState.viewportUnavailable) return;
  state.autoRotate = !state.autoRotate;
  syncAutoRotateUI();
  scheduleSaveSettings();
}


export function switchTab(tab) {
  const viewStudio = document.getElementById('view-studio');
  const viewConcept = document.getElementById('view-concept');
  const tabStudio = document.getElementById('tab-studio');
  const tabConcept = document.getElementById('tab-concept');
  const activeTabCls = 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs';
  const inactiveTabCls = 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
  const isStudio = tab === 'studio';

  // Contrat `role="tablist"` : l'onglet actif seul est sélectionné et tabbable.
  if (tabStudio) {
    tabStudio.setAttribute('aria-selected', isStudio ? 'true' : 'false');
    tabStudio.setAttribute('tabindex', isStudio ? '0' : '-1');
  }
  if (tabConcept) {
    tabConcept.setAttribute('aria-selected', isStudio ? 'false' : 'true');
    tabConcept.setAttribute('tabindex', isStudio ? '-1' : '0');
  }

  if (isStudio) {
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
