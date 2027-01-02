/**
 * Verrou de sécurité et responsabilité : les trois engagements obligatoires.
 */
import { state } from '../state/store.js';
import { t } from '../i18n/index.js';

const hooks = {
  closeExportModals: () => {},
  switchTab: () => {},
};

/** Branche les actions UI de `src/app.js` (fermeture des modales, onglets). */
export function setSafetyHooks(next) {
  Object.assign(hooks, next);
}

export function isSafetyValid() {
  const c1 = Boolean(document.getElementById('chk-medical')?.checked);
  const c2 = Boolean(document.getElementById('chk-anatomy')?.checked);
  const c3 = Boolean(document.getElementById('chk-print')?.checked);
  return c1 && c2 && c3;
}

export function validateSafetyCheckboxes() {
  const c1 = Boolean(document.getElementById('chk-medical')?.checked);
  const c2 = Boolean(document.getElementById('chk-anatomy')?.checked);
  const c3 = Boolean(document.getElementById('chk-print')?.checked);
  const count = (c1 ? 1 : 0) + (c2 ? 1 : 0) + (c3 ? 1 : 0);
  const allValid = count === 3;

  state.safetyAccepted = allValid;

  const badge = document.getElementById('safety-progress-badge');
  if (badge) {
    const label = allValid ? '3 / 3 validés ✓' : `${count} / 3 validés`;
    badge.textContent = t(label);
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
    hooks.closeExportModals();
  }
}

export function scrollToSafetySection() {
  hooks.switchTab('studio');
  const section = document.getElementById('safety-section');
  if (!section) return;
  section.scrollIntoView({ behavior: 'smooth', block: 'center' });
  section.classList.add('ring-2', 'ring-amber-400', 'ring-offset-2', 'dark:ring-offset-slate-950');
  setTimeout(() => {
    section.classList.remove('ring-2', 'ring-amber-400', 'ring-offset-2', 'dark:ring-offset-slate-950');
  }, 1500);
}
