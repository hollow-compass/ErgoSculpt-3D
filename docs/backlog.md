# Backlog priorisé — ErgoSculpt 3D

**État :** v3.20.0 — 12 décembre 2026

Ce fichier est la file d'attente opérationnelle. La feuille de route
([`roadmap.md`](./roadmap.md)) raconte l'histoire et les décisions ; ici, seuls les
éléments **actionnables**, avec leur condition de démarrage.

**Légende** — `✅` fait · `🔜` prêt à démarrer · `⛔` bloqué par une dépendance ·
`💤` veille (pas avant un déclencheur) · effort `S` < 0,5 j · `M` 0,5–2 j · `L` > 2 j.

## P0 — À trancher maintenant

| ID | Élément | Pourquoi | État | Prêt quand / bloqué par | Effort |
|---|---|---|---|---|---|
| B1 | **Test d'impression du pont de 12,6 mm** (berceau + empreintes) | valide ou invalide la géométrie livrée | ✅ | test du 28/11 : emplacements conformes ; appui rigide mal toléré → TPU obligatoire (v3.2.0) | S |
| B27 | **Retester la nuque en 3.5.3** (embouts TPU, surface lisse) | valider que la gêne disparaît et que le confort est acceptable | ⛔ | **bloqué : aucun filament TPU en stock** ; il faut une bobine ou un échantillon (50–100 g) pour imprimer les embouts | S |
| B37 | **Recette d'usage du rouleau lombaire partenaire** (pression, écart des poignées 166 mm, jeux tambour/axe sur la durée) | fait passer la pastille de `partial` à `validated`, ou corrige les cotes | 🔜 | kit **imprimé en rigide** le 11/12 ; reste le retour d'usage en binôme | S |
| B3 | **Recette LAN TrueNAS** (`tank/AppData/ErgoSculpt3D`) | valide l'hébergement web réel | ✅ | **obsolète** : TrueNAS abandonné ; `scripts/check-lan.cjs` supprimé avec le bundle web (3.20.0) | S |
| B28 | **Page de présentation publique** (site statique + application en ligne) | expliquer l'objet avant d'ouvrir l'outil ; URL crédible | ❌ | retiré : bundle web supprimé définitivement (3.20.0) | M |
| B29 | **Héberger l'exécutable** (Windows maintenant, Linux ensuite) | canal de téléchargement de l'application | ✅ | **release GitHub `v3.17.2` publiée** (exe + `SHA256SUMS.txt` + licences) ; le bouton « Télécharger » vivait sur la présentation, retirée en 3.20.0 : la release GitHub reste le canal (`https://github.com/hollow-compass/ErgoSculpt-3D/releases/latest`) ; reste le build Linux | M |
| B4 | ~~**Contact pour autorisations commerciales**~~ | obsolète : les modèles sont sous CC BY 4.0, l'usage commercial est autorisé pour tous, sans autorisation préalable | ✅ | — | S |
| B5 | **URL de don** (`DONATION_URL`) | active le bouton de don, masqué jusqu'ici | ✅ | `https://ko-fi.com/hollowcompassdev` : bouton d'en-tête, carte « Soutenir le projet » et modal actifs, libellé « Soutenir via Ko-fi » ; le contrôle « Bundle application » autorise `ko-fi.com` | S |

## P1 — Mise en ligne publique

| ID | Élément | Pourquoi | État | Prêt quand / bloqué par | Effort |
|---|---|---|---|---|---|
| B7 | **Mentions légales + confidentialité** | obligation légale, éditeur particulier | ✅ | page [`/mentions-legales`](https://hollowcompass.dev/mentions-legales) publiée ; contact `contact@hollowcompass.dev` | M |
| B8 | **Mesure d'audience + bandeau RGPD** | pages vues sans traceur tiers | ✅ | décision : **aucune mesure d'audience**, aucun traqueur (déclaré sur le site) | M |

## P1 — Dette technique

| ID | Élément | Pourquoi | État | Prêt quand / bloqué par | Effort |
|---|---|---|---|---|---|
| B11 | **Migration `three` 0.128 → r18x** | version de 2021 ; bloque les évolutions 3D | ✅ | fait : three 0.187.0, exposition recalibrée (1,08 → 4), captures avant/après | L |
| B12 | **Budget bundle** (1,21 Mo → 800 Ko) | temps de chargement web | ✅ | 1,19 Mo au total à la clôture (**1,27 Mo** à la 3.17.2) : imports nommés, polices réduites à 5 woff2 (270 → 118 Ko), présentation séparée (20 Ko CSS). Cible 800 Ko inatteignable sans retirer des fonctionnalités | M |
| B13 | **Lighthouse performance** | mesurer la performance perçue des deux pages | ✅ | 29/11, Lighthouse 12.8 + Edge headless, mobile simulé, serveur local : présentation **99**, application **64** (LCP 3,7 s, CLS 0,33) ; à revérifier après mise en ligne | S |
| B14 | **Runbook incident + rollback** | release reproductible sans improvisation | ✅ | rédigé : [`runbook.md`](./runbook.md) (release, vérification, rollback, incidents) | S |
| B15 | **Veille dépendances trimestrielle** | `release-check --deps` (obsolescence + CVE) | ✅ | revue du 28/11 : aucun CVE de production ; patches appliqués (`autoprefixer` retiré avec Tailwind 4, `postcss` 8.5.34), majeures traitées (`tailwindcss` 4.3, `vite` 8.4) | S |
| B30 | **Parité des traductions de la présentation** | `src/landing/main.js` portait 76 clés × EN/ES/DE sans contrôle automatique ; une clé oubliée laissait du français | ❌ | retiré : bundle web supprimé définitivement (3.20.0) | S |
| B31 | **Parité `CHANGELOG.md` ↔ `src/changelog.js`** | `release-check` ne comparait que la dernière version ; les 49 entrées pouvaient diverger sans alerte | ✅ | contrôle `Changelog applicatif ↔ CHANGELOG` ajouté au passage par défaut (49 = 49 à l'ajout ; 77 à la 3.17.2) ; version manquante vérifiée en négatif | S |
| B32 | **Découpage résiduel de `src/app.js`** | terminé : seul le téléchargement reste dans le fichier | ✅ | recette des 12 combinaisons, `addPart()`, filetage → `appendThreadedStudRings()`, profils → `src/geometry/profiles.js`, 12 variantes → `src/geometry/variants.js` (127 empreintes identiques), pose plateau alignée, collecte → `src/export/units.js` (24 digestes), contrôle → `src/export/validation.js`, assembleurs 3MF/ZIP → `src/export/pipeline.js` et `zip-pipeline.js` (6 + 4 archives identiques). `app.js` : 4 920 → 3 231 lignes à la 3.14.0, **3 196** à la 3.17.2 | L |
| B33 | **Garde-fou de fumée sur les actions UI** | deux régressions du même type ont été livrées (3.5.7 sur un minuteur déplacé, 3.6.2 sur des constantes de plateau) : un identifiant libre passe `node --test` et la fumée de chargement | ✅ | `scripts/smoke-bundle.cjs` clique le thème, change de zone et de mode, ouvre puis ferme les modales changelog et licence ; échec si le titre ne suit pas, si le thème ne bascule pas ou si une exception survient | S |
| B35 | **CI GitHub Actions** | aucun contrôle automatique à la publication ; le dépôt est public | ✅ | `.github/workflows/ci.yml` : Node 26.15.1, `npm ci --ignore-scripts`, lint, `node --test`, build, `generate-codemap`, `release-check --i18n --strict --no-smoke --no-tests` | S |
| B36 | **Linter minimal** | la régression 3.5.7 (`plateFitTimer` non déclaré) serait tombée à l'édition | ✅ | `eslint.config.js` : `no-undef` + `no-unused-vars` ; 8 imports morts et 4 variables inutilisées retirés, aucun changement de comportement | S |
| B38 | **Couverture des traductions de l'application** | `translateTree` ne traduit qu'un texte exact : une chaîne composée par interpolation restait en français sans qu'aucun contrôle ne le voie | ✅ | sonde Electron EN/ES/DE sur les 10 combinaisons zone × mode : 20 libellés français trouvés, 19 clés ajoutées, chaînes passées par `t()` avec paramètres ; gardes dans `tests/i18n-parity.test.js` (clé dupliquée, couverture de `zones.js`) | M |
| B39 | **Bundle web supprimé définitivement** | deux builds, deux chemins de publication et un site à maintenir pour un canal non utilisé | ✅ | `index.html` + `src/landing/*` + `scripts/check-lan.cjs` supprimés, `release-check --web` retiré, build Vite à une entrée, 3.20.0 | S |

## P2 — Produit

| ID | Élément | Pourquoi | État | Prêt quand / bloqué par | Effort |
|---|---|---|---|---|---|
| B16 | **Body map cliquable** | choisir la zone sans lire 12 cartes ; montrer les zones à éviter | 🔜 | maquette validée | M |
| B17 | **Assistant 3 questions** | sensibilité, huile/à sec, gabarit → réglages | ⛔ | B16 (parcours d'entrée) | M |
| B18 | **Gravure de traçabilité** sous la base | usage bien-être visible sur l'objet imprimé | 💤 | décision de marquage | M |
| B19 | **Lestage sable + cavité chaud/froid** | stabilité au sol, récupération | 💤 | demande utilisateur | L |
| B34 | ~~**Poignée articulée à 3 positions** (jambes / auto)~~ | écartée : une articulation ajoute des zones de rupture (joues chargées en travers des couches, alésage servant d'axe de flexion, denture qui fluage) et 30 mm de levier, pour un réglage de morphologie fait une fois ; le cintre monobloc restait possible mais imposait de réimprimer le cadre | ✅ | décision du 3 décembre 2026 : poignée **fixe et verticale** conservée | S |
| B21 | **PWA** (manifest + service worker) | installation mobile, hors-ligne | 💤 | trafic mobile significatif | M |
| B22 | **Liberapay** | second canal de don | ⛔ | B5 (Ko-fi) livré, puis compte Liberapay | S |

## P3 — Long terme

| ID | Élément | Pourquoi | État | Prêt quand / bloqué par | Effort |
|---|---|---|---|---|---|
| B24 | **Click & Print** (réseau de makers) | usage sans imprimante | 💤 | modèle économique + B7 | L |
| B25 | **Partenariats B2B** (sport, spas, coachs) | diffusion hors médical | 💤 | B7 + plaquette | M |
| B26 | **SEO multilingue** (`/en/`, `hreflang`) + RTL | visibilité internationale | 💤 | traductions des docs | M |

## Explicitement hors périmètre

Comptes utilisateurs, paiement in-app, backend de partage de modèles, Google Analytics,
pixels sociaux, tag manager. Ces éléments ne sont pas « en attente » : ils sont écartés.

## Ordre recommandé

1. **B37** (recette d'usage du rouleau lombaire partenaire) — immédiat : le kit est imprimé. Pression, écart des poignées 166 mm, jeux tambour/axe après quelques séances.
2. **B27** (retest nuque TPU/lisse) — **bloqué faute de filament TPU** ; dès qu'un échantillon est disponible, quelques sessions de 1–2 min, arrêt au moindre vertige. Si la gêne persiste, arrêter ce modèle.
3. ~~**B5** (don Ko-fi)~~ — livré et publié dans la **v3.19.1** (11/12) : `https://ko-fi.com/hollowcompassdev`, bouton, carte et modal actifs.
4. **B16/B17** (body map, assistant) si l'usage grand public devient l'objectif.
5. Le **build Linux** reste ouvert (pas d'identifiant dédié) ; HSTS, `security.txt` et la recette Firefox/Safari ne sont plus suivis au backlog.
