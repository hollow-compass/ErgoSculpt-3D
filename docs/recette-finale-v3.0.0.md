# Recette finale — v3.0.0

> Exécutée sur la machine de développement (Windows). Chaque case indique la preuve :
> commande, score, ou navigateur réellement utilisé. Les points non testables ici sont
> marqués explicitement — aucun « testé » de complaisance.

## D1. Lighthouse et SEO — ✅

Bundle de production servi par `vite preview` (port 4182), Lighthouse de l'application
de bureau sur la page réelle.

| Catégorie | Avant | Après |
| --- | --- | --- |
| Accessibilité | 0,82 | **1,00** |
| Bonnes pratiques | 1,00 | **1,00** |
| SEO | 0,80 | **1,00** |

**Correctifs appliqués**

| Constat | Correctif |
| --- | --- |
| `aria-pressed` interdit sur `role="switch"` | attribut retiré de l'interrupteur d'empreintes (HTML + `syncPadPocketsUI`) |
| `role="tablist"` avec des `button` sans `role="tab"` | rôle de tablist retiré de la navigation d'onglets |
| Contraste 4,34 sur le sous-titre de carte de mode | `text-slate-500` → `text-slate-600` |
| Contraste 2,56 sur les libellés inactifs des curseurs | `text-slate-400` → `text-slate-500` (+ `py-1.5`) |
| Contraste 4,08 sur l'aide de persistance | `text-amber-700/90` → `text-amber-800` |
| Cibles < 24 px : curseurs (18 px), libellés (15 px), pastilles filament (16 px) | hauteur des curseurs 24 px, libellés `py-1.5`, pastilles `w-6 h-6` |
| SEO : pas de description, pas de `robots.txt` | `<meta name="description">` et `public/robots.txt` |

**Performance** (Lighthouse performance non disponible hors ligne : aucun CLI installé)

| Mesure | Valeur |
| --- | --- |
| TTFB local | 8 ms |
| `loadEventEnd` | 106 ms |
| LCP local (PerformanceObserver) | 48 ms |
| Ressources | 8 requêtes, **356 Ko transférés** |
| Trace Chromium | 2 tâches longues (> 50 ms), 60 ms de blocage cumulé |

## D2. Clavier et accessibilité — ✅

| Contrôle | Résultat |
| --- | --- |
| Rôles des modales | `role="dialog"`, `aria-modal="true"` et libellé sur les 5 modales |
| Focus à l'ouverture | premier contrôle focusable de la modale (vérifié sur la modale `.STL`) |
| Piège de tabulation | dernier → premier avec `Tab`, premier → dernier avec `Maj+Tab` (vérifié) |
| `Échap` | ferme la modale et **rend le focus au bouton déclencheur** (vérifié) |
| Interrupteur d'empreintes | `role="switch"` + `aria-checked`, sans `aria-pressed` |
| Curseurs | `input[type=range]` natifs, hauteur 24 px, libellés cliquables à 24 px |
| Contraste thème clair | Lighthouse accessibilité **1,00** |
| Contraste thème sombre | Lighthouse accessibilité **1,00** |
| Console | 0 message (erreur ou avertissement) pendant les parcours |

Implémentation : `openDialogById()` / `onDialogClose()` (mémorisation du déclencheur) et un
gestionnaire `Tab` global dans `src/app.js` ; aucun changement de comportement à la souris.

## D3. Matrice navigateurs × langues — à faire

## D4. Clôture — à faire
