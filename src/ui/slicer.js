/**
 * Modale de sélection du slicer pour l'export .3MF.
 */
import { ZONES } from '../data/zones.js';
import { t } from '../i18n/index.js';
import { scheduleSaveSettings } from '../state/persistence.js';
import { state } from '../state/store.js';
import { openDialogById, onDialogClose } from './dialogs.js';

const hooks = {
  collectExportUnits: () => [],
};

/** Branche `collectExportUnits()` de `src/app.js`. */
export function setSlicerHooks(next) {
  Object.assign(hooks, next);
}

/**
 * ============================================================================
 * 3MF SLICER MODAL & STANDARD 3MF ARCHIVE GENERATOR
 * ============================================================================
 */
export const SLICERS = [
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

export function openSlicerModal() {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  const profile = zone[state.mode];
  const perimeters = profile.perimeters || 4;
  const specsEl = document.getElementById('slicer-embedded-specs');
  const units = hooks.collectExportUnits('all');
  if (specsEl) {
    if (units.length > 1) {
      specsEl.textContent = t('{n} objets séparés (à organiser dans le slicer) • {p} parois • mm', {
        n: units.length,
        p: perimeters,
      });
    } else {
      specsEl.textContent = t('{p} parois • {infill} • mm', { p: perimeters, infill: t(profile.infill) });
    }
  }
  renderSlicerGrid();
  openDialogById('slicer-modal');
}

export function closeSlicerModal() {
  const modal = document.getElementById('slicer-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  onDialogClose(modal);
}

export function selectSlicer(slicerId) {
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
