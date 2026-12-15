/**
 * Thème jour / nuit : bascule DOM et état, puis délègue la scène Three.js.
 */
import { state } from '../state/store.js';
import { scheduleSaveSettings } from '../state/persistence.js';

let threeThemeHandler = () => {};

/** Branche `applyThreeTheme()` (défini dans `src/app.js`). */
export function setThreeThemeHandler(handler) {
  threeThemeHandler = handler;
}

export function initTheme() {
  applyTheme(state.theme, false);
}

export function applyTheme(theme, persist = true) {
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

  threeThemeHandler(isDark);
}

export function toggleTheme() {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
}
