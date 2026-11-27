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

## D3. Matrice navigateurs × langues — ✅ (avec limites documentées)

| Navigateur | Périmètre réellement testé | Résultat |
| --- | --- | --- |
| **Chromium** (navigateur de l'application) | 4 langues × 6 zones × 2 modes = **48 états**, thème clair ; exports `.STL`, `.ZIP`, `.3MF` (FR/EN/ES/DE) | 48/48 états rendus, dimensions renseignées, **0 message console** ; exports validés |
| **Edge** (`msedge --headless=new`, capture 1400×1000) | rendu complet d'une page réelle | interface, CSS et **modèle 3D WebGL rendus** |
| **Firefox** (`firefox --headless --screenshot`, profil temporaire) | rendu complet d'une page réelle | interface et CSS rendus ; **canvas WebGL vide en headless** (limite du navigateur sans GPU, pas une erreur de l'application) |
| **Safari** | — | **non testable sous Windows** ; risque résiduel assumé (téléchargements `blob:` déjà éprouvés sur WebKit lors du lot v2.7.0, pas sur cette version) |

Aucune erreur console n'a été relevée sur Chromium. Les parcours Firefox/Edge n'ont pas permis de
tester les téléchargements (headless sans interactions) : ce point reste couvert par les exports
Chromium et par les tests unitaires.

## D4. Clôture — ✅

| Contrôle | Valeur |
| --- | --- |
| `dist/` | **1,20 Mo** (budget 1,25 Mo), 15 fichiers |
| Transfert initial mesuré | **356 Ko**, 8 requêtes |
| Tests | `node --test` **56/56** |
| Contrôles | `release-check --release --web --i18n --strict` **25/25** |
| Audit dépôt | `audit-final` **0 erreur / 0 avertissement** |
| Livrable | `release/ErgoSculpt-3D-v3.0.0-Portable.exe` + `SHA256SUMS.txt` |
| Propriété du dépôt | `git status` vide, tag annoté `v3.0.0` |

