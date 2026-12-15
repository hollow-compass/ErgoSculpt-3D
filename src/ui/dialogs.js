/**
 * Modales, donate, licence, sélecteurs de langue/unités et changelog.
 */
import { ZONES } from '../data/zones.js';
import {
  LOCALES,
  getLocale,
  isLocalePersisted,
  isSupportedLocale,
  retranslateTree,
  setLocale,
  t,
  fmtNum,
  translateTree,
} from '../i18n/index.js';
import { getUnitSystem, isSupportedUnitSystem, setUnitSystem } from '../i18n/units.js';
import { flushSaveSettings } from '../state/persistence.js';
import { getEffectiveSplitKind, getGeneratedPieceMaterials } from '../state/selectors.js';
import { state } from '../state/store.js';
import { escapeXml, formatUnitSize } from '../export/names.js';
import { licenseLegalUrl, modelLicenseText } from '../license/models.js';
import { showToast } from './toast.js';

const hooks = {
  syncUI: () => {},
  collectExportUnits: () => [],
  closeSlicerModal: () => {},
};

/** Branche les fonctions de `src/app.js` (synchro UI et unités exportables). */
export function setDialogHooks(next) {
  Object.assign(hooks, next);
}

/**
 * ============================================================================
 * SOUTIEN DU PROJET (lien statique, aucun SDK, aucun cookie)
 * ============================================================================
 * Renseigner ici l'URL de don (Ko-fi, Stripe Payment Link ou PayPal) pour afficher
 * le bouton d'en-tête, la carte « Soutenir le projet » et la modal associée.
 * Laissée vide : aucune interface de don n'apparaît (aucun bouton mort).
 * Seules les URL `https://` sont acceptées — la valeur est une constante du bundle,
 * jamais lue depuis l'URL de la page (aucune injection possible).
 */
const DONATION_URL = 'https://ko-fi.com/hollowcompassdev';

export function initDonation() {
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

export function openDonateModal() {
  if (!DONATION_URL.trim()) return;
  openDialogById('donate-modal');
}

export function closeDonateModal() {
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

export function openLicenseModal() {
  renderLicenseModalText();
  openDialogById('license-modal');
}

export function closeLicenseModal() {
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
const DIALOG_IDS = ['slicer-modal', 'stl-params-modal', 'changelog-modal', 'donate-modal', 'license-modal'];
let dialogReturnFocus = null;

function dialogFocusables(modal) {
  return Array.from(modal.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter((el) => el.offsetParent !== null || el === document.activeElement);
}

export function openDialogById(id) {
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

export function onDialogClose(modal) {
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
 * Changement de langue manuel : on persiste le choix, puis on recharge seulement
 * s'il survivra au rechargement (sonde de lecture de `localStorage`). Si le stockage
 * refuse l'écriture, la langue est appliquée dans la session courante (le DOM est
 * retraduit depuis le français source) : aucun retour silencieux à l'ancienne langue.
 */
export function changeLocale(locale) {
  const next = isSupportedLocale(locale) ? locale : 'fr';
  const previous = getLocale();
  setLocale(next, { persist: true });
  state.locale = next;
  try { flushSaveSettings(); } catch { /* pas encore chargé : localStorage suffit */ }
  if (isLocalePersisted(next)) {
    if (typeof location !== 'undefined' && typeof location.reload === 'function') {
      location.reload();
    }
    return;
  }
  retranslateTree(document.body, previous);
  hooks.syncUI();
  updateLocaleSelector();
  translateTree(document.body);
}

/**
 * Changement d'unités d'affichage (mm / in) : persistance puis rechargement, comme
 * la langue — les cotes sont ensuite rendues dans la nouvelle unité.
 * Les fichiers exportés restent en millimètres.
 */
export function changeUnitSystem(unitSystem) {
  const next = isSupportedUnitSystem(unitSystem) ? unitSystem : 'metric';
  setUnitSystem(next, { persist: true });
  state.unitSystem = next;
  try { flushSaveSettings(); } catch { /* pas encore chargé */ }
  if (typeof location !== 'undefined' && typeof location.reload === 'function') {
    location.reload();
  }
}

export function updateUnitSelector() {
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
export function updateLocaleSelector() {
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
 * STL RECOMMENDED PRINT PARAMETERS MODAL
 * ============================================================================
 */
export function openStlParamsModal() {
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

  const units = hooks.collectExportUnits('all');
  const isMultiObject = units.length > 1;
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
      partsCountEl.textContent = t('{n} objets séparés — à organiser dans le slicer', { n: units.length });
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

export function closeStlParamsModal() {
  const modal = document.getElementById('stl-params-modal');
  if (modal) {
    modal.classList.add('hidden');
    onDialogClose(modal);
  }
}

export function copyStlSettingsToClipboard() {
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
 * CHANGELOG / RELEASE NOTES MODAL
 * ============================================================================
 */
export function renderChangelog() {
  const container = document.getElementById('changelog-content');
  const version = window.ERGO_APP_VERSION || '1.1.0';
  const badge = document.getElementById('btn-version-badge');
  const subtitle = document.getElementById('changelog-current-version');

  if (badge) badge.textContent = `v${version}`;
  if (subtitle) subtitle.textContent = t('Version actuelle : {version}', { version: `v${version}` });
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

export function openChangelogModal() {
  renderChangelog();
  openDialogById('changelog-modal');
}

export function closeChangelogModal() {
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
    hooks.closeSlicerModal();
    closeStlParamsModal();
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


