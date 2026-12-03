/**
 * Internationalisation — socle sans dépendance.
 *
 * Principe : **le texte français sert de clé**. Aucune duplication de phrase dans le
 * balisage, aucun identifiant à inventer, et un repli évident : si une traduction
 * manque, le français reste affiché (aucun trou, aucune chaîne technique visible).
 *
 *   t('Soutenir le projet')                     → dictionnaire actif
 *   t(texte, { mat: 'PETG' })                   → substitution de paramètres
 *   translateTree(el)                           → traduit le DOM existant (texte + attributs)
 *   fmtNum(1.4, 1)                              → « 1,4 » en FR, « 1.4 » en EN
 *
 * Les dictionnaires (`en.js`, `es.js`, `de.js`) ne contiennent que les paires
 * `"Texte français": "Traduction"`. `fr.js` n'existe pas : la langue source est
 * l'identité.
 */
import en from './en.js';
import es from './es.js';
import de from './de.js';

export const LOCALES = {
  fr: { label: 'Français', intl: 'fr-FR', dict: null },
  en: { label: 'English', intl: 'en-GB', dict: en },
  es: { label: 'Español', intl: 'es-ES', dict: es },
  de: { label: 'Deutsch', intl: 'de-DE', dict: de },
};

export const DEFAULT_LOCALE = 'fr';
export const LOCALE_STORAGE_KEY = 'ergosculpt.locale';

// Balises dont le contenu ne doit jamais être traduit (code, styles, saisies libres).
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE']);
// Sous-arbre explicitement exclu (historique des versions : décision de le laisser en français).
const IGNORE_SELECTOR = '[data-i18n-ignore]';
const TRANSLATED_ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];

const isIgnored = (element) => Boolean(element && element.closest && element.closest(IGNORE_SELECTOR));

let activeLocale = DEFAULT_LOCALE;

/** Clé canonique : espaces multiples et indentation ramenés à une espace. */
export function normalizeKey(text) {
  return String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
}

export function isSupportedLocale(locale) {
  return Object.prototype.hasOwnProperty.call(LOCALES, locale);
}

export function getLocale() {
  return activeLocale;
}

/**
 * Active une langue. `persist` écrit le choix dans `localStorage` (ce n'est pas un
 * traceur : rien n'est envoyé, et le choix reste modifiable).
 */
export function setLocale(locale, { persist = true } = {}) {
  const next = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE;
  activeLocale = next;
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = next;
  }
  if (persist && typeof localStorage !== 'undefined') {
    try { localStorage.setItem(LOCALE_STORAGE_KEY, next); } catch { /* stockage refusé */ }
  }
  return next;
}

/**
 * Sonde de persistance : confirme que la langue est réellement relisible dans
 * `localStorage`. Sert à ne pas recharger la page quand l'écriture a été refusée
 * (elle reviendrait à l'ancienne langue au démarrage suivant).
 */
export function isLocalePersisted(locale) {
  if (typeof localStorage === 'undefined') return false;
  try { return localStorage.getItem(LOCALE_STORAGE_KEY) === locale; } catch { return false; }
}

/**
 * Détermine la langue au démarrage : réglage sauvegardé, puis préférence passée
 * (réglages), puis `navigator.languages`, repli français. La locale n'est jamais lue
 * depuis l'URL de la page.
 */
export function initLocale(preferred) {
  let saved = null;
  if (typeof localStorage !== 'undefined') {
    try { saved = localStorage.getItem(LOCALE_STORAGE_KEY); } catch { saved = null; }
  }
  const candidates = [saved, preferred];
  if (typeof navigator !== 'undefined' && Array.isArray(navigator.languages)) {
    candidates.push(...navigator.languages);
  } else if (typeof navigator !== 'undefined' && navigator.language) {
    candidates.push(navigator.language);
  }
  for (const candidate of candidates) {
    if (!candidate) continue;
    const base = String(candidate).toLowerCase().split(/[-_]/)[0];
    if (isSupportedLocale(base)) return setLocale(base, { persist: false });
  }
  return setLocale(DEFAULT_LOCALE, { persist: false });
}

/** Traduit une chaîne ; les paramètres `{nom}` sont substitués. */
export function t(text, params) {
  const key = normalizeKey(text);
  const dict = LOCALES[activeLocale].dict;
  let out = dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : text;
  if (params) {
    out = String(out).replace(/\{(\w+)\}/g, (match, name) =>
      Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match);
  }
  return out;
}

/** Nombre formaté selon la langue : `1,4` en FR, `1.4` en EN, `1,234.5` en EN-US. */
export function fmtNum(value, digits = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const locale = LOCALES[activeLocale].intl;
  try {
    return new Intl.NumberFormat(locale, Number.isInteger(digits)
      ? { minimumFractionDigits: digits, maximumFractionDigits: digits }
      : {}).format(num);
  } catch {
    return Number.isInteger(digits) ? num.toFixed(digits) : String(num);
  }
}

const dictFor = () => LOCALES[activeLocale].dict;

/**
 * Traduit, sur place, les textes et attributs déjà présents dans `root`.
 * Idempotent : une chaîne déjà traduite ne correspond plus à une clé française.
 * Retourne le nombre de remplacements (utile aux tests et à la recette).
 */
export function translateTree(root) {
  if (typeof document === 'undefined' || !root) return 0;
  const dict = dictFor();
  if (!dict) return 0;
  let changed = 0;

  // 1. Clés explicites : `data-t` sur un élément traduit son texte complet d'un bloc.
  if (typeof root.querySelectorAll === 'function') {
    for (const el of root.querySelectorAll('[data-t]')) {
      const key = normalizeKey(el.textContent);
      if (!Object.prototype.hasOwnProperty.call(dict, key)) continue;
      el.textContent = dict[key];
      changed++;
    }
  }

  if (typeof document.createTreeWalker === 'function') {
    const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || SKIP_TAGS.has(parent.tagName) || isIgnored(parent)) return 2; /* REJECT */
        return Object.prototype.hasOwnProperty.call(dict, normalizeKey(node.nodeValue)) ? 1 : 2;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const raw = node.nodeValue || '';
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      let next = `${lead}${dict[normalizeKey(raw)]}${trail}`;
      // Typographie : le français met une espace avant « : ; ! ? », l'anglais non.
      if (activeLocale !== 'fr') next = next.replace(/\s+([:;!?])/g, '$1');
      // Ne réécrire que si la valeur change : sinon l'observateur DOM se réveille pour
      // rien et une traduction identique au français (ex. « Usage ») boucle sans fin.
      if (next !== raw) {
        node.nodeValue = next;
        changed++;
      }
    }
  }

  if (typeof root.querySelectorAll === 'function') {
    const selector = TRANSLATED_ATTRS.map((a) => `[${a}]`).join(',');
    for (const el of root.querySelectorAll(selector)) {
      if (isIgnored(el)) continue;
      for (const attr of TRANSLATED_ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const key = normalizeKey(el.getAttribute(attr));
        if (Object.prototype.hasOwnProperty.call(dict, key) && el.getAttribute(attr) !== dict[key]) {
          el.setAttribute(attr, dict[key]);
          changed++;
        }
      }
    }
  }
  return changed;
}

/**
 * Repasse le DOM par le français source, puis dans la langue active.
 *
 * `translateTree` ne traduit qu'un texte français ; changer de langue sans recharger
 * laisserait l'ancienne traduction en place. On inverse d'abord le dictionnaire de
 * départ (valeur traduite → clé française), puis on applique la nouvelle langue.
 */
export function retranslateTree(root, fromLocale = activeLocale) {
  if (typeof document === 'undefined' || !root) return 0;
  const source = LOCALES[fromLocale] && LOCALES[fromLocale].dict;
  if (!source) return translateTree(root);
  const inverse = new Map();
  for (const [key, value] of Object.entries(source)) {
    const normalized = normalizeKey(value);
    if (normalized && normalized !== normalizeKey(key) && !inverse.has(normalized)) {
      inverse.set(normalized, key);
    }
  }
  if (!inverse.size) return translateTree(root);

  if (typeof root.querySelectorAll === 'function') {
    for (const el of root.querySelectorAll('[data-t]')) {
      const key = inverse.get(normalizeKey(el.textContent));
      if (key) el.textContent = key;
    }
  }

  if (typeof document.createTreeWalker === 'function') {
    const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || SKIP_TAGS.has(parent.tagName) || isIgnored(parent)) return 2;
        return inverse.has(normalizeKey(node.nodeValue)) ? 1 : 2;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const raw = node.nodeValue || '';
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      node.nodeValue = `${lead}${inverse.get(normalizeKey(raw))}${trail}`;
    }
  }

  if (typeof root.querySelectorAll === 'function') {
    const selector = TRANSLATED_ATTRS.map((a) => `[${a}]`).join(',');
    for (const el of root.querySelectorAll(selector)) {
      if (isIgnored(el)) continue;
      for (const attr of TRANSLATED_ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const key = inverse.get(normalizeKey(el.getAttribute(attr)));
        if (key) el.setAttribute(attr, key);
      }
    }
  }

  return translateTree(root);
}

/**
 * Traduit automatiquement tout ce qui apparaît ensuite dans le DOM.
 *
 * Un seul point de branchement : les rendus dynamiques (`innerHTML` des cartes de
 * zones, grille de slicers, historique, rapport de plateau, toasts) n'ont pas besoin
 * d'appeler `translateTree` eux-mêmes. Les substitutions sont ciblées (sous-arbre
 * ajouté) et idempotentes : une chaîne déjà traduite ne correspond plus à une clé.
 */
export function watchTranslations(root) {
  if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return false;
  const target = root || document.body;
  if (!target) return false;
  const pending = new Set();
  let scheduled = false;

  const flush = () => {
    scheduled = false;
    const nodes = [...pending];
    pending.clear();
    for (const node of nodes) {
      if (!node || !node.isConnected) continue;
      const el = node.nodeType === 1 ? node : node.parentElement;
      translateTree(el);
      // Une phrase à balisage peut être remplacée au niveau du parent (bloc complet).
      if (el && el.parentElement) translateTree(el.parentElement);
    }
  };

  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        for (const node of mutation.addedNodes) pending.add(node);
      } else if (mutation.type === 'characterData' && mutation.target.parentElement) {
        pending.add(mutation.target.parentElement);
      }
    }
    if (!pending.size || scheduled) return;
    scheduled = true;
    Promise.resolve().then(flush);
  }).observe(target, { childList: true, subtree: true, characterData: true });

  return true;
}

/**
 * Inventaire des chaînes traduisibles d'une page — sert à générer les dictionnaires
 * (outil de développement, exposé sur `window` sous `__i18nStrings`).
 */
export function collectTranslatableStrings(root) {
  if (typeof document === 'undefined' || !root) return [];
  const out = new Set();
  const add = (raw) => {
    const key = normalizeKey(raw);
    if (key.length > 1 && /[A-Za-zÀ-ÿ]/.test(key)) out.add(key);
  };
  if (typeof document.createTreeWalker === 'function') {
    const walker = document.createTreeWalker(root, 4, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || SKIP_TAGS.has(parent.tagName) || isIgnored(parent)) return 2;
        return 1;
      },
    });
    while (walker.nextNode()) add(walker.currentNode.nodeValue);
  }
  if (typeof root.querySelectorAll === 'function') {
    for (const el of root.querySelectorAll(TRANSLATED_ATTRS.map((a) => `[${a}]`).join(','))) {
      if (isIgnored(el)) continue;
      for (const attr of TRANSLATED_ATTRS) {
        if (el.hasAttribute(attr)) add(el.getAttribute(attr));
      }
    }
  }
  return [...out].sort((a, b) => a.localeCompare(b, 'fr'));
}

/**
 * Chaînes encore affichées en français alors que la langue active n'est pas le français :
 * c'est la boucle de travail des dictionnaires (exposée sous `window.__i18nMissing`).
 */
export function findMissingTranslations(root, locale = activeLocale) {
  const meta = LOCALES[locale];
  const dict = meta && meta.dict;
  if (!dict) return [];
  return collectTranslatableStrings(root)
    .filter((key) => !Object.prototype.hasOwnProperty.call(dict, key));
}
