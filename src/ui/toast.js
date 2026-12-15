/**
 * Notifications, bandeau d'activité et pause de rendu avant export.
 */
import { t } from '../i18n/index.js';

export function showToast(title, message) {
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
 * Bandeau d'activité (`#activity-status`) : annoncé par les lecteurs d'écran pendant
 * un export. Le style masque la région quand elle est vide (`.activity-status:empty`)
 * tout en la gardant dans l'arbre d'accessibilité : on n'écrit que `textContent`.
 * Absent du DOM (autre build) → aucune erreur, aucune trace.
 */
export function setActivityStatus(text) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('activity-status');
  if (!el) return;
  el.textContent = text == null ? '' : text;
}

/**
 * Cède la main au navigateur jusqu'au prochain repaint : sans cette pause, le
 * bandeau d'export et le travail synchrone partagent la même tâche et le statut
 * n'est jamais peint avant d'être effacé. Repli neutre hors navigateur (Node).
 */
export function nextPaint() {
  if (typeof requestAnimationFrame !== 'function') return Promise.resolve();
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}
