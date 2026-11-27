/**
 * English dictionary — `"Texte français": "English text"`.
 *
 * Rempli au lot I2 (v2.10.0). Les clés sont le texte français exactement tel qu'il
 * apparaît dans l'interface (espaces normalisées). Toute clé absente laisse le
 * français affiché : aucun trou, aucune chaîne technique.
 *
 * Pour générer l'inventaire : ouvrir l'application, puis
 * `window.__i18nStrings()` dans la console — la liste est triée et dédupliquée.
 * Pour une phrase contenant du balisage (découpée en fragments dans le DOM),
 * ajouter `data-t` sur son conteneur : le texte complet devient la clé.
 */
export default {};
