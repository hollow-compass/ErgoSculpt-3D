/**
 * English dictionary — `"Texte français": "English text"`.
 *
 * À remplir au lot I2 (v2.10.0) : tant que ce dictionnaire est vide, le sélecteur de
 * langue reste masqué et l'interface s'affiche en français.
 *
 * Méthode :
 *   1. ouvrir l'application, puis `window.__i18nMissing()` dans la console ;
 *   2. traduire les chaînes listées (texte français exact, espaces normalisées) ;
 *   3. rebuild → `__i18nMissing()` doit revenir à zéro (hors `data-i18n-ignore`).
 *
 * Une phrase contenant du balisage est découpée dans le DOM : poser `data-t` sur son
 * conteneur pour que le texte complet serve de clé (voir `docs/plan-i18n.md` §2.5).
 * L'historique des versions (`#changelog-content`) est exclu : il reste en français.
 */
export default {};
