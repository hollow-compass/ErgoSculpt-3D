# Roadmap Produit & Cadre Réglementaire — ErgoSculpt 3D

Ce document suit les évolutions d'**ErgoSculpt 3D** jusqu'à la version **v3.17.2**
(les versions **v3.18.0 à v3.20.1** sont résumées au §15 ; détail dans
[`CHANGELOG.md`](../CHANGELOG.md) et [`RELEASE_NOTES.md`](../RELEASE_NOTES.md)), dans le
respect du positionnement bien-être et des précautions de fabrication.

> File d'attente opérationnelle, priorités et conditions de démarrage :
> [`docs/backlog.md`](./backlog.md).
>
> Les cases des phases closes sont conservées telles qu'elles étaient à leur date :
> l'état courant est décrit par [`docs/etat-session.md`](./etat-session.md) et
> [`docs/backlog.md`](./backlog.md), les décisions plus récentes pouvant clore un
> élément laissé ouvert plus haut.

---

## 0. Socle Réglementaire Non Négociable

* **Marque neutre (`ErgoSculpt 3D`) :** Exclusion stricte des termes protégés (*« kiné »*, *« kinésithérapie »* — Code de la santé publique, art. L. 4321-1).
* **Positionnement « Bien-être & Récupération sportive » :** Aucune allégation médicale, diagnostique ou curative afin de rester hors du champ des dispositifs médicaux (Règlement UE MDR 2017/745).
* **Rôle des professionnels de santé :** Rappel explicite que les soins thérapeutiques relèvent exclusivement de professionnels qualifiés (masseurs-kinésithérapeutes, médecins) et que les fichiers/objets générés ne constituent pas du matériel médical.
* **Transfert de responsabilité 3D :** L'utilisateur télécharge un fichier numérique et assume la responsabilité de la fabrication (solidité, remplissage, matériau, hygiène).

---

## 1. Déjà Implémenté (v1.0 — MVP Actuel)

- [x] **Identité & Sécurité juridique :** Nom `ErgoSculpt 3D`, bandeau permanent bien-être, encart de précautions et modale de validation obligatoire (3 engagements) avant tout téléchargement.
- [x] **Moteur 3D paramétrique temps réel :** 12 morphologies distinctes (6 zones × 2 modes : *Auto-massage* vs *Par un proche / Détente à deux*).
- [x] **Personnalisation en direct :** Arrondi des points de contact, gabarit anatomique (S / M / L) et aperçu couleur de filament. *(La texture de surface a été retirée en v3.3.0 : lisse uniquement.)*
- [x] **Recommandation dynamique de matériaux :** Bascule automatique singulier/pluriel (*« Matériau recommandé »* vs *« Matériaux recommandés »*) après génération + libre choix du filament par l'utilisateur.
- [x] **Export `.STL` universel :** Convention de nommage `ErgoSculpt_3D_<Zone>.stl` + modale récapitulative des paramètres manuels à saisir dans le slicer (taux/motif de remplissage, nombre de périmètres, hauteur de couche, supports) avec bouton de copie en 1 clic.
- [x] **Export `.3MF` :** Modale de sélection et archive avec géométrie millimétrique et mémo indicatif. Aucun réglage de slicer n’est annoncé comme appliqué automatiquement.

## 1.1 Contrôles qualité ajoutés

- [x] Contrôle à l’export des triangles invalides/dégénérés, des arêtes ouvertes, non-manifold et de l’orientation des arêtes.
- [x] Tests Node.js pour maillage fermé/ouvert, STL binaire, déduplication de sommets 3MF et structure ZIP.
- [x] Modules d’export séparés dans `src/export/`; moteur et interactions dans `src/app.js`.
- [x] v2.5.1 — analyseur d'auto-intersection indépendant (`src/export/self-intersection.js`) appliqué aux générateurs réels (tube coupé et à plat, boss vissé, logement percé), verrouillé par 8 tests.
- [ ] Passage de l'analyseur sur toutes les variantes (**12 au MVP, 10 depuis la 3.8.0** : zone Avant-bras retirée) et dans chaque slicer cible (nécessite un harnais hors DOM pour `rebuild3DModel()`).
- [ ] Import et vérification manuels dans chaque slicer nommé; les recommandations restent à recopier.
- [ ] Essais mécaniques et validation des matériaux / consignes selon l’imprimante, le filament et l’usage visé.

## 1.2 Zone Jambes (v1.7.0)

- [x] Ajout du choix **Jambes (cuisses & mollets)** avec deux variantes paramétriques : bâton manuel à deux poignées et contact central fixe arrondi; outil à manche avec tête double arrondie pour un proche.
- [x] Compatibilité des deux formes avec les réglages de gabarit et d'arrondi, les embouts TPU vissés et la coupe longitudinale à clavette.
- [x] Instructions limitées aux muscles des cuisses et mollets, avec genoux exclus et recommandations de fabrication non certifiées.

---

## 1.3 Alignement des 2 moitiés (v1.9.0 → v2.3.0)

- [x] v1.9.0 — section des clavettes en crête triangulaire 90° (pointe 2,75 mm, base plate 2,4 mm) au lieu du losange tronqué, avec rainure en V en haut et logement à fond plat en bas : montage à l’envers impossible.
- [x] v2.0.0 — **goupilles d’alignement Ø 6 mm** à la place de la clavette : 3 logements cylindriques coaxiaux percés dans le plan de joint de chaque moitié (2 extrémités + milieu), traversés par 3 goupilles libres imprimées debout. Un cylindre n’a aucun sens de montage.
- [x] v2.0.0 — percement des logements dans le tube balayé : morphologie continue entre plan plein et logement complet, anneaux replacés sur des angles réguliers du cercle du percement (bord de trou rond, pas angulaire 28° → 4,7°), fond plat avec amorce conique (auto-centrage, 0 support).
- [x] v2.0.0 — correction du bug graphique sur les courbes fermées (J-Hook, pince en C, avant-bras) : le percement pouvait être reporté hors du plan de joint.
- [x] v2.1.0 — **clé anti-rotation en D sur la goupille centrale des 3 outils en coupe transversale** (bas du dos / auto-massage, voûte plantaire / auto-massage, trapèzes & épaules / par un proche) : plat sur la goupille + boss plat dans le logement, une seule position d’assemblage possible (vrillage impossible). Plat vertical (0 support), plan du boss à 38,7° et cône de fond raccourci à 32° (auto-supportant).
- [x] Test de non-régression : demi-pièce percée validée sans triangle dégénéré ni arête ouverte, axe du logement creux, goupille conforme, bord du logement réparti régulièrement.
- [x] Test de non-régression : goupille à clé étanche et au bon jeu radial (0,22 mm), boss plat vertical, fond conique sous 45°, 2 moitiés pivotées de ∓90° alignées sur le même boss plat.
- [x] v2.1.1 — **longueur de goupille = exactement 2 × la profondeur du logement** : logement de 5 mm (Ø 6 mm) → goupille de 10 mm, profondeurs exprimées en millimètres entiers ; logements transversaux de 8 / 10 / 11 mm → goupilles de 16 / 20 / 22 mm. *(Goupilles Ø 6 mm ramenées à 9 mm en v2.3.0 : 1 mm de jeu axial.)*
- [x] v2.1.1 — **garantie « 2 moitiés = miroir exact »** vérifiée sur le modèle réel des 8 outils coplanaires (0 sommet non apparié) et verrouillée par un test de non-régression (J-Hook, options réelles).
- [x] v2.2.0 — **aucune goupille bloquée par une autre pièce** : les 2 goupilles incriminées de la fourche occipitale (nuque / par un proche) repositionnées (manche t = 0,64, fourche t = 0,36) ; audit des 11 variantes : 0 conflit.
- [x] v2.2.0 — **contrôle automatique à l’export** : l’axe de chaque goupille est échantillonné et testé par rayon contre la matière de chaque autre pièce (parité des croisements) ; l’export refuse un modèle dont une goupille est bloquée. 198 combinaisons de réglages vérifiées, aucun faux positif.
- [x] v2.3.0 — **goupilles sans jour** : les goupilles Ø 6 mm font 2 × la profondeur du logement − 1 mm (9 mm pour un logement de 5 mm, jeu axial physique indépendant du gabarit) ; les faces de collage se plaquent enfin (plus de jour constaté à l’impression). Goupilles transversales à clé inchangées.
- [x] v2.3.0 — **Canne J-Hook : 4ᵉ goupille dans la base du manche** (t = 0,10), en plus des 3 existantes ; le panneau « 2 moitiés » affiche le nombre réel de goupilles du modèle.
- [x] v2.3.0 — **vue éclatée** : l’embout TPU du dôme tri-lobe (trapèzes & épaules / par un proche) est solidaire de sa moitié dans l’éclaté puis écarté assez loin pour sortir complètement de la pièce.
- [x] Impression test (27/11) — **Canne J-Hook** : les 2 moitiés se collent **parfaitement, aucun jour** entre elles (goupilles de 9 mm, 4 points d’alignement). *Dôme tri-lobe* : alignement correct, léger jeu dans le logement, sans conséquence sur l’usage.

---

## 2. Phase 2 — Architecture & Expérience Utilisateur (Court terme)

### 2.1 Refactorisation modulaire (Antigravity / Vite)
- [x] Extraire le moteur d’interaction, les modules d’export et le catalogue de profils (`src/app.js`, `src/export/`, `src/data/zones.js`) avec Vite et Three.js local.
- [x] Ajouter des tests unitaires pour le validateur topologique et les exportateurs STL / 3MF / ZIP.
- [ ] Vérifier toutes les géométries avec un analyseur indépendant et dans chaque slicer cible.

### 2.2 Carte anatomique interactive (Body Map)
- [ ] Remplacer ou compléter la liste des boutons par une silhouette humaine cliquable (vue de face, de dos et de profil).
- [ ] Mettre en évidence visuellement les **zones anatomiques à éviter** (colonne vertébrale, avant du cou, saillies osseuses).

### 2.3 Assistant de confort guidé (3 questions)
- [ ] Proposer un parcours rapide avant la génération :
  1. *Sensibilité souhaitée* (détente douce vs pression ferme post-sport).
  2. *Usage avec huile de massage ou à sec* (conseille le PETG lavable et une finition lisse).
  3. *Gabarit utilisateur* (ajuste l'échelle et les rayons de courbure minimaux).

---

## 3. Phase 3 — Impression 3D Avancée (Moyen terme)

### 3.1 Export Bi-Matière emboîtable (Rigide + Souple)
- [x] Générer deux maillages distincts (ou multi-corps dans un même `.3MF`) avec jeu d'assemblage réglable :
  * **Corps structurel** en `PLA+` ou `PETG` pour la rigidité et l'effet de levier.
  * **Embouts de contact** en `TPU 85A/95A` pour un contact cutané doux et amorti.

### 3.2 Gravure de sécurité & d'entretien dans le maillage
- [ ] Intégrer automatiquement un texte discret en creux sous la base de l'objet (ex. *« ErgoSculpt 3D — Usage bien-être »*) pour garantir la traçabilité de l'usage même une fois imprimé.

### 3.3 Cavités fonctionnelles (Lestage & Thermothérapie)
- [ ] **Option Lestage :** Logement interne avec bouchon fileté permettant de remplir la base de sable fin pour stabiliser les outils utilisés au sol (berceau nuque, rouleau plantaire).
- [ ] **Option Chaud / Froid :** Cavité calibrée pour insérer une mini-poche de gel réfrigérant ou une bille chauffante.

### 3.4 Contrôle du plateau d'impression (v2.5.0)
- [x] Bouton **« Plateau »** dans l'en-tête : largeur × profondeur × hauteur en millimètres, retour au mode automatique, cotes persistées dans `settings/settings.json`.
- [x] Diagnostic en direct séparant l'**export groupé** (`.3MF` / `.STL`) de la **plus grande pièce** (`.ZIP`), marge de sécurité de 5 mm par bord, dépassement chiffré et pastille verte / ambre / rouge.
- [x] Alerte dans les deux modals d'export et **placement des fichiers réellement contraint** par la zone utile du plateau (planificateur unique dans `src/export/plate.js`, 11 tests dédiés).
- ~~Calibration fine par modèle d'imprimante (plateau utile réel, zone d'amorçage et de purge, clips)~~ : **retiré du backlog en v3.5.2** — la saisie manuelle du plateau suffit et le slicer reste l'autorité.

---

## 4. Phase 4 — Morphologie & Écosystème (Long terme)

### 4.1 Calibrage morphologique par photo — **retiré (v3.5.2)**
Aucune méthode fiable ni cadre de confidentialité : abandonné, conservé ici comme trace.
- ~~Utiliser la caméra du smartphone avec une référence d'échelle standard (carte bancaire ou feuille A4) :~~
  * ~~*Mode Détente à deux :* mesure de la largeur de paume pour ajuster la poignée.~~
  * ~~*Mode Auto-massage :* estimation de la courbe de la nuque ou de la voûte plantaire.~~

### 4.2 Écosystème Sport, Bien-être & Fabrication à la demande
- [ ] **Passerelle Click & Print :** Permettre aux utilisateurs sans imprimante 3D de commander l'impression auprès d'un réseau de makers locaux ou de services d'impression à la demande.
- [ ] **Partenariats B2B hors secteur médical :** Salles de sport, clubs de course à pied, coachs sportifs, spas et centres de bien-être.

---

## 5. Phase 5 — Version web, dons & sécurité ✅ (hors hébergement)

> Plan détaillé, décisions à prendre et séquence : [`docs/archive/plan-web-dons-securite.md`](./archive/plan-web-dons-securite.md).
> Livré en v2.6.0 → v2.8.0 ; restent les en-têtes TLS, le bandeau RGPD et les mentions légales,
> qui dépendent de l'hébergeur, du domaine et du nom de l'éditeur.

### 5.1 Version web hébergeable
- [x] v2.7.0 — le **même `dist/`** est servable en HTTPS (racine ou sous-dossier) : exports `.STL` / `.3MF` / `.ZIP` et réglages (`localStorage`) fonctionnent sans Electron.
- [x] v2.7.0 — **détection de cible unique** (`data-runtime`), textes de persistance adaptés (« réglages dans ce navigateur ») et pastille « Version web » masquable et mémorisée.
- [x] v2.7.0 — **libération différée des URL `blob:`** (4 s) : Safari n'abandonne plus les archives de plus de 3 Mo.
- [x] v2.7.0 — recette **en sous-dossier** (`/app/`) : style, modèle, changement de zone, export `.STL`, 0 violation CSP.
- [x] v3.1.1 — procédure d'hébergement **local TrueNAS SCALE** (aujourd'hui `docs/archive/truenas/` : nginx, cache, en-têtes, mise à jour) pour un test LAN sans TLS.
- [ ] Recette Chrome / Firefox / Safari sur le domaine définitif (dépend de l'hébergement).
- [x] **Prérequis avant toute PWA** : n'embarquer que le sous-ensemble de police **latin** (v2.7.1 : `dist/` 1,95 Mo → 0,98 Mo, ~118 Ko de polices téléchargées au lieu de 1,1 Mo).
- [ ] **PWA (backlog, sous condition)** : manifest + service worker *cache-first* du shell + toast de mise à jour. À déclencher seulement si les visites mobiles/tablette deviennent significatives ou si l'installation est demandée — sinon la version web suffit. À faire après C.2 (en-têtes) pour ne pas mêler cache et certificats dans les tests.

### 5.2 Bouton « Dons »
- [x] v2.8.0 — **trois points d’entrée** (icône ♥ dans l’en-tête, carte « Soutenir le projet », modal) vers **un seul lien statique `https://`** : aucun SDK, aucun cookie, aucun script tiers ; masqués tant qu’aucune URL n’est configurée (`DONATION_URL`).
- [x] v2.8.0 — modal de cadrage : don libre **sans contrepartie**, aucun reçu fiscal (éditeur particulier), paiement hors application, aucune donnée collectée.
- [x] Fourni : **URL de don** `https://ko-fi.com/hollowcompassdev` (`DONATION_URL`) → bouton d'en-tête, carte et modal actifs, libellé « Soutenir via Ko-fi ».
- [x] Backlog : Liberapay en second canal (B22) ; Ko-fi est le canal principal (B5).

### 5.3 Durcissement sécurité
- [x] v2.6.0 — **CSP stricte** injectée au build (`script-src 'self'`, `connect-src 'self'`, `object-src 'none'`) : les 71 gestionnaires inline remplacés par un dispatcher `data-action` (32 actions à l'époque, 36 aujourd'hui), condition d'une politique sans `'unsafe-inline'`.
- [x] v2.6.0 — **Electron verrouillé** : sandbox globale, permissions refusées par défaut, `webview` désactivée, contenu mixte interdit, liens sortants limités à `https:`, aucune requête réseau hors `file:`/`blob:`/`data:`.
- [x] v2.6.0 — contrôle `release-check --web` (CSP, zéro `on*=`, chemins relatifs, aucun `eval`, aucune URL externe).
- [ ] En-têtes HTTP : HSTS, CSP côté serveur, `nosniff`, `no-referrer`, `Permissions-Policy`, `frame-ancestors 'none'`.
- [ ] TLS : Let's Encrypt (ou TLS managé), redirection 301 http → https, renouvellement surveillé, objectif A+ SSL Labs.
- [x] v3.4.0 — dépendances : `three` 0.187 (exposition recalibrée 1,08 → 4, captures avant/après), Vite 8, Tailwind 4 ; veille trimestrielle via `release-check --deps`.
- [ ] Publication : `npm.cmd ci` (jamais `npm.ps1`), SHA-256 de l’exe, tag Git par version, monitoring disponibilité + certificat.

### 5.4 Légal
- [ ] Mentions légales, politique de confidentialité (seuls cookies : mesure d’audience après consentement), CGU courte, page « Soutenir le projet ».

### 5.5 Mesure d’audience & bandeau RGPD
- [ ] Statistiques de **visites uniquement** (pages vues, source, appareil), outil **auto-hébergé** (Umami / Matomo) ou service UE ; aucun Google Analytics, aucun tag manager, aucune revente.
- [ ] **Bandeau de consentement** : « Accepter » et « Refuser » de même poids, aucune case pré-cochée, aucun cookie ni script avant le choix, choix modifiable via le pied de page « Cookies ».
- [ ] Durées conformes : choix conservé 6 mois, cookie analytics ≤ 13 mois, données ≤ 25 mois, IP tronquée, pas de cross-site, aucun transfert hors UE.
- [ ] Politique de confidentialité alignée (finalité, base légale, durées, destinataires, droits, tableau des cookies).
- [ ] Aucune mesure dans l’application Electron (hors-ligne, sans traceur).

---

## 6. Phase 6 — Internationalisation (v2.9.0 → v2.13.2) ✅

> Plan détaillé, décisions et pièges : [`docs/archive/plan-i18n.md`](./archive/plan-i18n.md).

### 6.1 Socle i18n (v2.9.0)
- [x] v2.9.0 — `src/i18n/` sans dépendance : `t()`, `translateTree()` (texte **et** attributs), `watchTranslations()` (rendus dynamiques), `fmtNum`, `setLocale`, persistance (`localStorage`).
- [x] v2.9.0 — **aucune modification du balisage** : le texte français sert de clé, repli automatique sur le français ; `window.__i18nStrings()` inventorie **530 chaînes**.
- [x] v2.9.0 — `release-check --i18n` : dictionnaires valides, `<html lang>` supporté, locale jamais lue depuis l’URL, aucun séparateur décimal codé en dur.

### 6.2 Anglais (v2.10.0)
- [x] v2.10.0 — **sélecteur de langue manuel** dans l’en-tête (`<select>` natif FR/EN/ES/DE), masqué tant qu’une seule langue est disponible ; changement = persistance + rechargement propre.
- [x] v2.10.0 — `en.js` : ~230 clés (interface, 12 variantes de zones, modales, sécurité, dons), historique exclu.
- [x] v2.10.0 — boucle de couverture : **0 fragment français** restant en anglais ; balisage conservé (fragments, pas de blocs).
- [x] v2.10.0 — recette FR/EN : 12 variantes, modales, exports, 0 violation CSP, aucun débordement d’en-tête.

### 6.3 Espagnol & allemand (v2.11.0)
- [x] v2.11.0 — `es.js` et `de.js` (~270 clés chacun), même inventaire que l’anglais : aucun oubli de phrase.
- [x] v2.11.0 — sélecteur `FR / EN / ES / DE` complet, typographie et nombres par langue (`Intl`).
- [x] v2.11.0 — recette de longueur : l’allemand (+15 %) ne provoque aucun débordement ; recette ES/DE des zones et modales.

### 6.4 Hors périmètre
- [ ] Historique des versions (`src/changelog.js`) conservé en français, avec mention explicite dans le modal.
- [ ] Textes légaux : version française **faisant foi**, traductions informatives.
- [ ] Langues RTL, unités impériales dans les fichiers exportés, documentation produit (README / notes / roadmap), SEO multilingue (`/en/`, `hreflang` — lot optionnel).

### 6.5 Unités de mesure (v2.12.0)
- [x] v2.12.0 — `src/i18n/units.js` : `fmtLength`, `parseLengthToMm`, `fmtPlateDims` ; sélecteur `mm` / `in` persistant (`settings.unitSystem`).
- [x] v2.12.0 — **cotes du modèle, badge L×P×H et taille de plateau** convertis (saisie en pouces convertie en mm à la validation ; état interne en mm).
- [x] v2.12.0 — **exports, buse/couche/parois, filetage, goupilles, jeux : inchangés en mm** ; note « les fichiers exportés restent en millimètres » dans la fenêtre du plateau.
- [x] v2.12.0 — recette : **export identique** (2 511 684 octets) en mm et en pouces ; 5 tests unitaires dédiés (48/48).

---

## 7. Phase 7 — Audit final complet (v3.0.0 « stabilisation ») ✅

> Plan détaillé, arborescence cible et runbook : [`docs/archive/plan-audit-final.md`](./archive/plan-audit-final.md).
> Livré en v3.0.0 ; les points non testables ici sont listés en 7.5.

### 7.1 Arborescence & noms de fichiers
- [x] `git ls-files` contrôlé par `audit-final` : aucun nom temporaire ou non ASCII, aucun fichier > 1 Mo.
- [x] Conventions vérifiées : `kebab-case`, `*.test.js`, `RELEASE_NOTES.md` unique (sections `## v<semver>`), `plan-<sujet>.md`, scripts en `.cjs`.
- [x] Aucun reste d'artefact (`.bak`, `.old`, `.tmp`, `~`, `TEMP-DEBUG`, `console.log`, `TODO`) — contrôlé par `audit-final`.

### 7.2 Documentation
- [x] `CHANGELOG.md` ↔ `src/changelog.js` alignés (version, date) ; `release-check` vérifie la suite des versions.
- [x] `README` à jour (fonctionnalités, version, commandes, bundle, liens résolus) ; `roadmap` sans case fantôme.
- [x] `docs/architecture.md` (1 page : modules, flux d'export, invariants, ajouter une zone).
- [x] Les 4 fichiers d'instructions (`AGENTS`, `CLAUDE`, `GEMINI`, `copilot-instructions`) alignés.

### 7.3 Scripts
- [x] Scripts relus : idempotence, `__dirname`, écritures limitées, code retour fiable, documentés dans `AGENTS.md` + `package.json`.
- [x] Encodage UTF-8 sans BOM sur le dépôt (contrôlé par `audit-final`).

### 7.4 Version, publication, commits
- [x] Version en lockstep + Electron épinglé + `package-lock` cohérent.
- [x] Tags Git annotés pour toutes les versions publiées ; `SHA256SUMS.txt` à côté de l'exe.
- [x] Historique lisible (`release:` / `fix:` / `docs:` / `build:`), aucun fichier lourd.
- [x] Commit de release + rapport d'audit daté, tag `v3.0.0`.

### 7.5 Sécurité, qualité, exploitation
- [x] CSP stricte + `release-check --web` (aucun `on*=`, aucun `eval`, aucune URL externe hors licence/don).
- [x] Lighthouse accessibilité **1,00**, bonnes pratiques **1,00**, SEO **1,00** (clair et sombre).
- [x] Matrice Chromium **48 états** (4 langues × 6 zones × 2 modes), 0 erreur console ; Edge rend le modèle.
- [ ] HSTS / TLS / SSL Labs A+ : dépend de l'hébergeur et du domaine.
- [x] Lighthouse performance : mesuré le 29/11 (Lighthouse 12.8, Edge headless, mobile simulé) — présentation **99**, application **64** ; bundle à **1,19 Mo** en 3.5.x (three.js 0,187 + polices réduites), cible 800 Ko abandonnée.
- [ ] Firefox bureau et Safari : Firefox headless sans WebGL, Safari non testable sous Windows.
- [x] Runbook d'incident et procédure de rollback écrits ([`runbook.md`](./runbook.md)).

### 7.6 Livrable
- [x] `scripts/audit-final.cjs` → `docs/audit-final-<version>.md` : rapport **v3.8.3** sans erreur à cette version ; dernier rapport **v3.17.2**, 0 erreur, 1 avertissement (taille du bundle).

---

## 8. Améliorations produit hors feuille de route

### 8.1 Berceau sous-occipital : antidérapant
> Plan détaillé : [`docs/archive/plan-nuque-antiderapant.md`](./archive/plan-nuque-antiderapant.md).

- [x] **Avertissement (immédiat)** — zone *Nuque / Auto-massage* : « poser sur une surface non glissante (tapis, serviette) », dans les quatre langues (v2.12.0).
- [x] **Empreintes (v2.14.0)** — interrupteur propre au berceau, **désactivé par défaut** : 4 logements Ø 12,6 × 1,8 mm sous la semelle pour patins adhésifs Ø 12 mm. Fond triangulé avec trous (pas de heightfield), maillage fermé, +534 triangles.
- [x] **Dégagement des piliers (v2.14.1)** — quand l'option est active, le pied des deux piliers est remonté de 4,5 mm dans la semelle pour ne pas traverser les logements.
- [x] **Test d'impression (v3.2.0)** — emplacements des quatre logements validés, pont conforme. En revanche, l'appui rigide direct est **mal toléré (nausées)** : le berceau sous-occipital n'existe plus qu'en **embouts TPU vissés**, option monobloc supprimée.

### 8.2 Libellé ambigu : « Par un proche → utilisé par une autre personne » ✅
Le sous-titre décrivait **qui tient l'objet**, pas **sur qui il est appliqué** — d'où la confusion.

| Emplacement | Avant | Après |
| --- | --- | --- |
| Carte *Auto-massage* | « Utilisé par moi-même » | **« Utilisé sur moi-même »** |
| Carte *Par un proche* | « Utilisé par une autre personne » | **« Utilisé sur moi par un proche »** |

Les titres de mode (*Auto-massage* / *Par un proche*), la pastille « Mode Par un proche » et les
identifiants internes (`self` / `partner`) sont inchangés. Les clés du dictionnaire anglais ont été
renommées en conséquence (« Used on myself » / « Used on me by someone else »).

**Vérifié** : deux lignes maximum, cartes de 178 × 88 px sans débordement, aucune occurrence restante
de « une autre personne » dans l'interface.

### 8.3 Anglais : finitions avant livraison (v2.10.0)

Deux défauts constatés sur la version anglaise :

| # | Défaut | Cause | Correction |
| --- | --- | --- | --- |
| 1 | « Vis mâle en plastique dur sur le corps **(PLA+/PETG)** » | mention de matériau redondante (déjà affichée dans « Matériaux recommandés ») | **retirer « (PLA+/PETG) »** de la phrase source FR (et de la clé EN) |
| 2 | « **Taraudage femelle** » en rouge/gras en FR, **sans style** en EN | la traduction de bloc (phrase entière) remplace le contenu de l'élément et **supprime le `<strong class="text-clay-600">`** | **abandonner la traduction de bloc automatique** : traduire les **fragments** (titre en gras + suite), ce qui préserve le balisage |

**Décision** : la traduction de bloc ne reste que pour les cas **explicitement marqués** (`data-t`), là où
la composition de fragments est grammaticalement impossible. Partout ailleurs, on fournit une clé par
fragment (titre et phrase), ce qui conserve gras, couleurs et `<code>`.

**Travail**
- Retirer la passe « bloc » de `translateTree` (garder `data-t`).
- Remplacer les ~20 clés de phrase complète par des clés de fragments (ex. « Vis mâle en plastique dur »,
  « Taraudage femelle », « sur le corps »…), pour les 3 cases de sécurité, la bannière, la modal de don,
  les avertissements d'export, la modal de confidentialité, l'intro de l'onglet *À propos*, la carte 03.
- Mettre à jour la clé EN de la phrase « vis mâle » sans `(PLA+/PETG)`.

**Recette**
- FR : rendu **strictement identique** (gras/couleurs inchangés).
- EN : « Female thread » **en rouge et gras** comme en français ; titres des 3 cases de sécurité en gras ;
  aucun fragment français restant (scan des mots-outils) ; 0 erreur console.
- Comparaison visuelle FR/EN du panneau « Points d'appui » et de la section « Mentions & Sécurité ».

---

## 9. Licence, dépôt et hébergement (v3.1.x) ✅

### 9.1 Licence des modèles (v3.1.0)
- [x] Modèles exportés sous **CC BY 4.0** : partage et modification autorisés, y compris commercialement, attribution obligatoire.
- [x] Vente ouverte à tous, y compris à l'auteur (licence non exclusive).
- [x] Source unique `src/license/models.js` (4 langues) ; code applicatif propriétaire (`LICENSE`).
- [x] Licence dans les `.ZIP` (`LICENCE.txt` + LISEZMOI), les `.3MF` (métadonnées `Designer` / `Copyright` / `License Terms` + `Metadata/LICENSE.txt`) et l'en-tête des `.STL`.
- [x] Adresse de contact pour les autorisations commerciales — sans objet en CC BY 4.0 : plus aucune autorisation à demander.
- [ ] Relecture juridique externe du texte (l'auteur n'est pas juriste).

### 9.2 Visibilité dans l'interface (v3.1.1)
- [x] Pastille `CC BY 4.0` dans l'en-tête, à côté du numéro de version.
- [x] Ligne + lien « Licence des modèles » dans les modales `.STL` et `.3MF`.
- [x] Encadré sous les boutons d'export (mention, lien, rappel sécurité).
- [x] Modale accessible : focus piégé, `Échap`, retour au déclencheur ; vérifiée dans Chromium.

### 9.3 Dépôt et notes de version (v3.1.1)
- [x] 24 notes de version fusionnées dans **`RELEASE_NOTES.md`** (sections `## v<semver>`), un seul fichier.
- [x] `release-check`, `audit-final`, `clean-release`, README et plans alignés sur cette convention.

### 9.4 Hébergement (test local)
- [x] Configuration **TrueNAS SCALE** dans `deploy/truenas/` (aujourd'hui `docs/archive/truenas/`) : compose nginx, en-têtes, cache, procédure de mise à jour.
- [ ] Déploiement effectif sur `tank/AppData/ErgoSculpt3D` + recette LAN (console, exports, licence, langues, en-têtes).
- [ ] TLS, domaine, HSTS, mentions légales et RGPD : dépendent de l'hébergeur, du domaine et de l'éditeur.
- [x] Impression réelle du pont de 12,6 mm des empreintes de patins (phase 8.1) — test du 28/11 concluant, voir §8.1 et backlog B1.

---

## 10. Matière, dépendances et publication web (v3.2.0 → v3.5.9) ✅

> Détail par version : [`CHANGELOG.md`](../CHANGELOG.md) et [`RELEASE_NOTES.md`](../RELEASE_NOTES.md).
> Points ouverts correspondants : [`backlog.md`](./backlog.md) (B3, B10, B27).

### 10.1 Nuque : contact souple obligatoire (v3.2.0)
- [x] Test d'impression du 28/11 : les 4 logements de patins et le pont de 12,6 mm sont conformes.
- [x] L'appui rigide direct provoque des **nausées** : le berceau sous-occipital (`neck` / `self`) devient le seul modèle **sans option monobloc**.
- [x] `isScrewOnlyModel()` (`src/data/zones.js`) et `enforceAssemblyMode()` (`src/app.js`) forcent les **embouts TPU vissés** ; le sélecteur est remplacé par « Contact souple obligatoire » et le choix précédent est restauré en quittant le modèle.
- [x] Deux modes d'emploi selon l'option empreintes (sol dur lisse avec patins / tapis ou serviette sans patins) et précaution générale « Écoutez votre corps ».
- [ ] Retest complet en TPU et surface lisse : **bloqué** faute de filament (B27).

### 10.2 Surface lisse uniquement (v3.3.0)
- [x] Curseur *Texture de surface* et crans `Lisse` / `Texturée` supprimés : la texture imprimée n'était pas viable.
- [x] Ondulations retirées du tube, des embouts TPU et des manchons ; cannelures et nervure dorsale conservées ; ancien réglage `texture` ignoré.
- [x] Clés i18n mortes supprimées, test de non-régression `tests/texture-removed.test.js` (tests : 67/67).

### 10.3 Dette technique : three 0.187, Vite 8, Tailwind 4 (v3.4.0)
- [x] **three** 0.128 → **0.187** : imports nommés, garde `typeof THREE` remplacée par un `try/catch` autour de `initThree()`, étalonnage visuel revérifié (exposition 1,08 → 4, captures avant/après, thèmes clair et sombre).
- [x] **Vite** 6 → **8** (Rolldown, `manualChunks` en prédicat) et **Tailwind CSS** 3 → **4** (`@theme`, `@source`, `autoprefixer` retiré).
- [x] Bundle : tree-shaking marginal (`WebGLRenderer` tire l'essentiel), polices réduites à 5 woff2 latin (270 → 118 Ko), total 1,26 → 1,12 Mo.
- [x] Runbook d'exploitation (publication, vérification, rollback exe/site, incidents).

### 10.4 Page de présentation et application sous `/app/` (v3.5.0)
- [x] `/` : présentation statique en FR/EN/ES/DE (promesse, 3 étapes, 6 zones, réglages d'impression, sécurité, licence), choix de langue mémorisé.
- [x] `/app/` : l'application, inchangée ; l'exe Electron charge `dist/app/index.html`.
- [x] Build Vite à deux entrées ; `release-check --web` et `check-lan` (**19 contrôles**) couvrent les deux pages ; `clean-release` copiait aussi `deploy/` (retiré en 3.17.2).
- [x] Téléchargement Windows masqué tant que l'exe n'est pas hébergé (B29).

### 10.5 Langue du navigateur et deux versions en vitrine (v3.5.1)
- [x] Langue au premier lancement : `navigator.languages` (FR/EN/ES/DE, repli FR), un choix enregistré restant prioritaire ; `tests/locale.test.js` verrouille l'ordre.
- [x] Clé `ergosculpt.locale` partagée entre la présentation et l'application.
- [x] Section « Deux façons de l'utiliser » : navigateur (sans installation) vs application Windows portable (hors-ligne, Linux annoncé).

### 10.6 Licence freeware explicite (v3.5.2)
- [x] `LICENSE` remplacé : usage gratuit, exécutable officiel redistribuable à l'identique, code source non licencié ; clause restrictive des modèles conservée à l'époque (voir §9.1, passée depuis en CC BY 4.0).
- [x] README, architecture, état de session et portfolio alignés.
- [x] Aucun changement de code, de géométrie ni d'export ; tests 74/74.

### 10.7 Bilan des tests
- [x] 67 tests (v3.3.0) → 68 (v3.5.0, entrée Electron sous `dist/app/`) → 74 (v3.5.1 : langue du navigateur, présentation) → 98 (v3.5.3 : recette des 12 variantes) → **101** (v3.5.4 : pose plateau de l'aperçu) → **104** (v3.5.6 : pipeline d'export hors de `app.js`).

### 10.8 Export vissé réparé et modèle sans WebGL (v3.5.3)
- [x] Recette des **12 variantes** : `buildVariantScene()` rejoue `rebuild3DModel()` sans navigateur ; 24 cas (monobloc + vissé) vérifient des maillages fermés et figent une empreinte par combinaison.
- [x] Elle a mis au jour des **triangles d'aire nulle** sur la face de joint des parties taraudées en vissé (Épaules / Auto-massage, Nuque / Par un proche, Avant-bras / Par un proche), qui **bloquaient l'export** : sommets écartés de 0,002 mm dans le plan de joint.
- [x] Le **modèle ne dépend plus de WebGL** : `ensureModelGraph()` précède le renderer ; contexte refusé → aperçu remplacé par un message, réglage et export inchangés.
- [x] Message d'erreur corrigé (il invoquait la connexion Internet alors que three est embarqué), en quatre langues.

### 10.9 Pose plateau fidèle et `app.js` dégraissé (v3.5.4)
- [x] **Pose « plateau » de l'aperçu** : elle utilisait un rangement local (12,96 mm d'écartement, rangées de 243 mm) et dépassait la largeur utile — 237,5 mm mesurés pour 225 mm. Elle appelle maintenant `packUnitsOnPlate()`, le planificateur du `.3MF` : une seule règle pour l'image et le fichier.
- [x] Nouveau test `tests/plate-preview.test.js` : chevauchement 2D nul et largeur totale dans la largeur utile, sur trois combinaisons.
- [x] **Découpage interne** (B32) sans effet géométrique : helper `addPart()` (16 poses), profils de pièces → `src/geometry/profiles.js` (peanut, plantaire, dôme), filetage mâle → `appendThreadedStudRings()`. Empreintes des 12 variantes identiques au bit près.
- [ ] Reste de B32 : variantes → `src/geometry/variants.js` (~1 400 lignes) et pipeline d'export → `src/export/pipeline.js`.

### 10.10 Intérieur : variantes sorties de `app.js` (v3.5.5)
- [x] Les **12 variantes** déplacées dans `src/geometry/variants.js` (`VARIANTS['zone/mode']`) ; `app.js` 4 920 → **3 535** lignes, sans un seul sommet déplacé.
- [x] Vérification par **127 empreintes** avant/après (12 combinaisons × 2 assemblages × 3 intensités × 3 échelles, + empreintes antidérapantes + vue éclatée) : 0 différence.
- [x] Builders purs : plus aucune lecture de `state` / `document` / `window` dans la géométrie.
- [ ] Reste de B32 : pipeline d'export → `src/export/pipeline.js` (voir `docs/archive/plan-b32.md` §3).

### 10.11 Intérieur : pipeline d'export sorti de `app.js` (v3.5.6)
- [x] Collecte des pièces → `src/export/units.js`, contrôle de maillage → `validation.js`, assembleurs `.3MF` → `pipeline.js` et `.ZIP` des `.STL` séparés → `zip-pipeline.js` ; `app.js` 3 535 → **3 231** lignes. **B32 clos** (voir `docs/archive/plan-b32.md`).
- [x] Seul le déclenchement du téléchargement reste dans l'application ; aucun contenu de fichier n'y est plus construit.
- [x] **24 digestes d'unités**, **6 archives `.3MF`** et **4 archives `.ZIP`** comparés avant/après : identiques au bit près. Tests 104/104.

### 10.12 Entretien : code mort et outillage Node 26 (v3.5.7)
- [x] **14 imports jamais utilisés** retirés (`app.js`, `geometry/variants.js`, `export/zip-pipeline.js`) ; accumulation des bornes de triangles portée par `makeBounds()`/`addTriTo()` (`export/units.js`) au lieu d'une boucle recopiée — **1 512 640 triangles** identiques sur 24 combinaisons.
- [x] Slug de zone des archives nommé (`zoneNameSlug`), volontairement distinct de `fileSlug()` qui traduit ; jeu de plateau pris dans `DEFAULT_UNIT_GAP_MM`.
- [x] Outillage : `release-check` lit le résumé du lanceur `spec` (Node 26) en plus du TAP ; `engines.node` = `>=26 <27` ; **3 empreintes recalées** après la montée V8, écart reproduit sur un dépôt propre au commit précédent.

### 10.13 Correctif : aperçu 3D de la 3.5.7 (v3.5.8)
- [x] **Régression de la 3.5.7** : `plateFitTimer` déclaré dans `src/export/units.js` mais lu dans `src/app.js`, donc `ReferenceError` au démarrage dans `rebuild3DModel()`, rattrapée par le `catch` réservé à WebGL → « Aperçu 3D indisponible » sur toutes les machines. Déclaration remise dans `src/app.js`, doublon mort supprimé.
- [x] `renderer.shadowMap.type` aligné sur three r187 : `PCFShadowMap` (`PCFSoftShadowMap` retiré, avertissement console supprimé).
- [x] Vérifié sur le build de production chargé dans Electron : repli masqué, canvas présent, cotes calculées, aucune erreur console. Aucun maillage ni export modifié.

### 10.14 Repli d'aperçu honnête et contrôle de fumée (v3.5.9)
- [x] Repli classé : `isWebGLContextError()` sépare le refus WebGL d'une erreur applicative ; panneau de repli neutre, cause précise dans le toast, traductions FR/EN/ES/DE.
- [x] `scripts/smoke-bundle.cjs` : le build est chargé dans Electron, échec sur exception ou sur aperçu absent alors que WebGL est disponible, SKIP sans WebGL. Branché dans `release-check` (`--no-smoke`).
- [x] Contrôle négatif : `ReferenceError` injecté → FAIL code 1 ; retiré → OK.

### 10.15 Jambes : poignée pistolet, contact TPU/rigide, roulements 6901 (v3.6.0)
- [x] Comparaison A/B : le prototype B (poignée pistolet) est retenu ; le bâton A et le sélecteur de forme sont retirés.
- [x] Tambour libre sur axe Ø 12 ; contact TPU 95A (jeu 0,25 mm) ou rigide PETG/PLA (0,35 mm), mémorisé.
- [x] Roulements 6901 (12 × 24 × 6 mm) en option sur le tambour rigide : chambrages Ø 23,9 × 6,2 mm aux deux extrémités, sans pièce imprimée en plus. TPU exclu.
- [x] Vue éclatée par pièce ; l'export reste assemblé (poses d'usage enregistrées avant l'éclatement).
- [x] Vérifications : 115 tests, `release-check --web --i18n --strict`, fumée Electron ; `legs/partner` inchangée.

### 10.16 Correctif vue éclatée : tambour à côté du cadre (v3.6.1)
- [x] En vue éclatée, le tambour se translate devant le cadre (X) au lieu de monter au-dessus ; l'axe et le capuchon restent sur leur sortie axiale (Z).
- [x] Aucun maillage, aucune cote d'impression, aucun export ne change.

### 10.17 Points d'appui : vocabulaire aligné (v3.6.2)
- [x] Le modèle jambes reprend les libellés des autres zones : section « Points d'appui », boutons « TPU souple » / « Monobloc (rigide) », badge « Tambour TPU » / « Tambour rigide ».
- [x] Aucun changement de géométrie, de cote ou d'export ; le kit reste en 4 pièces.

### 10.18 Modèles et options : retrait du pré-slicer (v3.7.0)
- [x] Retiré : taille du plateau, contrôle de débordement, rapport/badge, modale, placement de l'aperçu et du `.3MF`, module `src/export/plate.js`, tests `plate.test.js` / `plate-preview.test.js`. Le slicer arrange, oriente et vérifie.
- [x] `.3MF` : objets à l'origine avec leur pose d'impression ; STL simple seulement pour une pièce (plusieurs pièces → ZIP/3MF).
- [x] Corrigé : jambes / poignée pistolet — bras du cadre écartés à ±3,78, axe allongé ; le tambour ne traverse plus le cadre.
- [x] Vérifications : 100 tests, `release-check --web --i18n --strict`, fumée Electron, audit.

### 10.19 Jambes : Monobloc en premier, poignée auto-portante (v3.7.1)
- [x] Points d'appui : « Monobloc (rigide) » en premier et par défaut, « TPU souple » en second.
- [x] Pied de poignée : cône à 42° au-dessus de la traverse ; plus de disque en surplomb ; le cadre s'imprime sans support. Le bleu du slicer sur les bras est du remplissage de surplomb interne.
- [x] Vérifications : 100 tests, `release-check --web --i18n --strict`, fumée Electron.

### 10.20 Cinq zones : avant-bras retiré, cadre à fond plat (v3.8.0)
- [x] Zone Avant-bras & Poignets retirée (option 3) : 5 zones × 2 modes, 10 variantes ; présentation, catalogue, `VALID_ZONES` et tests alignés.
- [x] Jambes : libellés « Monobloc » / « TPU » ; cadre à fond plat (bras, traverse, paliers) ; pied de poignée en cône 42°.
- [x] Vérifications : 96 tests, `release-check --web --i18n --strict`, fumée Electron.

### 10.21 Cadre jambes : pose sur le plateau et alésages débouchants (v3.8.1)
- [x] Calottes d'extrémité rabattues sur le plan de pose : le fond plat ne flotte plus 1,8 mm au-dessus du plateau (surplomb continu).
- [x] Traverse et bras en `flatBedY` : fond plat, parois verticales, chanfrein 3 mm, sommet arrondi ; bras à hauteur constante.
- [x] Paliers : `buildLegEyeGeometry`, tourillon foré au contour du bras avec alésage Ø12,4 traversant.
- [x] Vérifications : 97 tests (dont « aucune matière dans l'alésage »), 75 mm² de surplomb au-delà de 45° sur le STL exporté.

### 10.22 Axe des jambes : tête à fond plat (v3.8.2)
- [x] Tête d'axe plate dès la première couche (Ø16) : l'amorçage en entonnoir laissait la collerette en surplomb au-dessus du plateau.
- [x] Vérifications : 97 tests ; 0 mm² de surplomb au-delà de 45° sur l'axe exporté, hors plan de pose.

### 10.23 Licences tierces (v3.8.3)
- [x] `THIRD_PARTY.md` : bibliothèques embarquées et police Inter, avec licence, titulaire et source.
- [x] Texte OFL 1.1 livré dans `resources/` de l'application, à la racine de `release/` et dans le bundle web.
- [x] `release-check` exige `THIRD_PARTY.md` et `OFL.txt` à la racine de `release/`.

### 10.24 Interface atelier (v3.9.0)
- [x] Studio en trois colonnes : définir / inspecter / confirmer ; engagements et exports toujours visibles.
- [x] Palette graphite et terre cuite, ambre réservé à la sécurité ; thèmes clair et sombre.
- [x] Audit de contraste WCAG 2.1 : 877 nœuds par thème, aucune paire sous 4,5:1.
- [x] Contrat DOM préservé : 126 IDs et attributs data-action intacts.

### 10.25 Mise en page adaptative (v3.9.1)
- [x] Au-dessus de 1120 px, les rails tiennent dans la hauteur : plus de défilement interne ni de texte coupé à 1440×900 et 1280×800.
- [x] En dessous, la page devient le seul défilement ; sous 900 px, colonnes empilées et en-tête replié sans débordement horizontal.
- [x] Sections repliables : guide d’usage, options de fabrication, détails d’impression, précautions (barre toujours visible).

### 10.26 Typographie fluide et précautions épinglées (v3.9.2)
- [x] Échelle de texte dédiée : +0 px jusqu’à 1440, +6 px à 1920, plafonnée ; espacement rem inchangé.
- [x] Barre de précautions fixée au bas de la fenêtre, repliée par défaut, panneau défilable de 48 vh au plus.

### 10.27 Échelle d’interface et précautions en flux (v3.9.3)
- [x] Échelle unique appliquée au texte, aux espacements, icônes et contrôles : 1× à 1440, 1,5× dès 2040.
- [x] Coque en trois rangées au-delà de 1120 px : ouvrir les précautions réduit l’espace de travail au lieu de le recouvrir.

### 10.28 Mentions lisibles et colonnes rééquilibrées (v3.9.4)
- [x] Mentions & sécurité à 15 px / 1,5 et échelle de lecture unique (marque 24, section 18, libellé 15, secondaire 14, légende 12).
- [x] Colonnes 360 / centre / 480 dès 1600 px ; modales sans texte à 10 ou 11 px.

### 10.29 Récapitulatif de sortie dans le dock d’export (v3.10.0)
- [x] Deux lignes permanentes sous les boutons : nombre de pièces, assemblage, matières, estimation.
- [x] Compte tiré des unités d’export réelles : un modèle coupé annonce ses moitiés **et** les goupilles qui les alignent.
- [x] Mise à jour différée de 120 ms, annonce `aria-live`, trois traductions EN/ES/DE.

### 10.30 Mode jour : boutons STL et badges d’étape lisibles (v3.10.1)
- [x] Recolor des fonds de marque limité aux variantes actives du thème : le bouton `.STL` du modal garde son fond graphite (17,8:1 au lieu de 1,2:1).
- [x] Badges d’étape `#a94f3b` → `#a34a36` sur `#f2e3dd` : 4,68:1 (AA 4,5:1).
- [x] Licence du code consignée dans les notes (MIT).

### 10.31 Reste ouvert
- [x] Hébergement : site publié sur `hollowcompass.dev` ; TrueNAS abandonné. HSTS et `security.txt` ne sont plus suivis (retirés du backlog le 11 décembre 2026).
- [x] Hébergement de l'exécutable (B29) : release GitHub publiée et `WINDOWS_URL` renseigné sur `releases/latest`. Reste le build Linux.
- ~~[ ] Firefox bureau et Safari (B10)~~ — retiré du backlog le 11 décembre 2026.
- [x] Lighthouse performance mesuré le 29/11 (Lighthouse 12.8, Edge headless, mobile simulé) : présentation **99**, application **64** (LCP 3,7 s, CLS 0,33) — à revérifier après mise en ligne.

---

## 11. Moules de rangement : abandon et retrait (v3.14.0)

- [x] Ligne « moule de rangement » ouverte en v3.11.0 (deux moitiés calculées, archive séparée), complétée en v3.12.0 (rainure en queue d'aronde, clé de liaison) puis en v3.13.0 (aperçu dans la vue 3D) — **abandonnée en v3.14.0**.
- [x] Motif : le moule ne pouvait être ni refermé ni porté. La rainure de liaison, parallèle au plan de joint, ne retenait que le glissement latéral ; refermer aurait demandé une rainure verticale, une clé et un arceau-poignée dimensionné à chaque variante.
- [x] Retrait complet : module `src/geometry/molds.js` et ses tests, bouton d'export « Moule de rangement .STL » et archive ZIP dédiée, bouton « Moule » de la barre d'affichage (`toggleMoldPreview`, groupe `mold-preview`, cache par variante), 17 entrées de traduction, maquettes `docs/mockup-etui-*`.
- [x] Le transport est abandonné avec le moule : aucune poche ni étui n'est livré.
- [x] Exports d'outils (`.STL`, `.ZIP`, `.3MF`) et géométrie des 10 variantes inchangés ; **97 tests**.

---

## 12. Interface : accessibilité et préférences (v3.16.0)

- [x] **Sélections annoncées** : `aria-pressed` sur les boutons de zone (générés dans `syncUI()`) et de mode ; onglets Studio / À propos en `tablist` / `tab` / `tabpanel`, `aria-selected` et `tabindex` mobile synchronisés par `switchTab()`.
- [x] **Focus clavier** : anneau `:focus-visible` unique (tokens `--color-brand-700` / `--color-brand-300`), rentré (`outline-offset: -3px`) dans les colonnes défilantes et le viewport, où un anneau extérieur serait coupé.
- [x] **Cibles tactiles** : zones à 40 px de haut ; pastilles de filament 30 × 40 px (`::before` à `-8px -3px`) — l'extension horizontale vaut la moitié du gap de 6 px, sinon la cible d'une pastille recouvre la voisine.
- [x] **Fenêtre basse** : sous `max-height: 820px` et à partir de 1120 px, la page reprend le défilement (`body`, `#view-studio`, colonnes) au lieu d'empiler deux zones défilantes ; la cinquième zone est centrée sur la dernière ligne.
- [x] **Langue** : `changeLocale()` ne recharge que si `isLocalePersisted()` relit la préférence ; sinon `retranslateTree()` réapplique le français source puis la langue choisie. `src/landing/main.js` entoure ses accès `localStorage` de `try/catch` et applique le choix même sans persistance.
- [x] **Aperçu WebGL refusé** : `disableViewportControls()` désactive autorotation, recentrage, cotes, agrandissement et vue éclatée avec un titre explicite ; les gestionnaires sortent tôt.
- [x] **Persistance** : `locale`, `unitSystem`, `dimensionsVisible`, `explodedView` entrent dans `settings/settings.json` (`electron/settings.cjs`) et sont réhydratés au démarrage ; la vue éclatée passe par `setExplodedView(..., { rebuild: false })` pour rester bornée par `canExplode` sans double reconstruction.
- [x] **Retour d'export** : `#activity-status` est une région live permanente (`.activity-status:empty` réduit à 1 px) ; les quatre exports sont `async`, attendent une double `requestAnimationFrame` pour laisser peindre le bandeau et sont verrouillés par `exportInFlight`.
- [x] **Contrats DOM** : `val-intensity` / `val-scale` (absents du HTML) retirés de `STEP_CONFIG` ; `syncStepSliderUI()` tolère un `valId` manquant.
- [x] **Présentation** : `print.lead` nuance la promesse de supports et précise que les réglages de tranchage sont rappelés, pas appliqués.
- [x] **Vérifications** : **111 tests**, `release-check --web --i18n --strict` vert, fumée du bundle avec aperçu rendu ; empreintes des 10 variantes inchangées.

### 12.1 Suites de la 3.16.0 (v3.16.1)

- [x] **Coches des engagements** : `#safety-section input[type="checkbox"]` est dessiné par l'app (`appearance: none`, 18 px, rayon 5 px, coche blanche en `::after`, transition 140 ms) ; un input natif ignore `border-radius`. Les états clair/sombre et l'anneau `:focus-visible` restent ceux de la 3.16.0.
- [x] **Traductions** : 21 libellés statiques ajoutés dans EN/ES/DE (`Notes de version`, `Options de fabrication`, `Roulements à billes`, `Info .STL :`, aria-labels `Configuration du modèle` / `Sécurité et export` / `Graphite`, fragments de la ligne « Passe les points d'appui en … »). Le badge `Tambour monobloc` / `Tambour TPU` (`syncLegsContactUI`) passe désormais par `t()`.
- [x] **Dictionnaires** : 449 clés par langue, jeux identiques EN = ES = DE ; `release-check --i18n --strict` à 121 littéraux.
- [x] **Encodage** : `Objets séparés — à organiser dans le slicer` (`app/index.html`) et un commentaire de `collectRoleTriangles()` avaient perdu leurs accents au profit de `?`.

### 12.2 Contraste des textes (v3.16.2)

- [x] **Méthode** : mesure des couleurs calculées sur le bundle réel (`dist/app/`), dans les deux thèmes, après stabilisation ; compositage des fonds translucides et des `oklch()` via `canvas`. Seuils WCAG AA (4,5:1, 3:1 pour le grand texte).
- [x] **Thème jour** : `#bimaterial-specs-box summary > span` (`text-brand-200`) tombait à **1,49:1** — le remap `html:not(.dark) :is([class*="text-brand-"]…)` (`src/style.css:263`) s'appliquait aussi aux cartes sombres dans les deux thèmes. Exception ajoutée pour `#bimaterial-specs-box` et `.export-action-dock` → **8,15:1**.
- [x] **Thème nuit** : `#val-clearance` et « Taraudage femelle » (`dark:text-clay-400`) sur la carte du jeu de filetage = **4,03:1**. Nouveau token `--color-clay-300: #f0a189` (`src/theme.css`) utilisé en `dark:` → **5,75:1** ; « Standard (0,25) » suit à **9,64:1**.
- [x] **Recontrôlé** : studio et page À propos, deux thèmes, `details` ouverts et modales rendues ; Lighthouse `color-contrast` sans échec sur la vue Studio.

---

## 13. Variantes 3.17.x : appuis, prises et vue éclatée

### 13.1 Dix variantes retravaillées (v3.17.0)

- [x] **Nuque / auto-massage** : cuvette occipitale portée de 4 à 10 mm de creux, piliers rehaussés de 12 mm avec anneau de rehausse sous l'embout TPU. Le monobloc reste interdit.
- [x] **Nuque / par un proche** : manche allongé de 27 mm, embouts agrandis d'environ 9 %, butée de profondeur à 25 mm de la pointe.
- [x] **Épaules / auto-massage** : crochet allongé, ouverture interne de 58 à 79 mm.
- [x] **Épaules / par un proche** : dôme palmaire agrandi (sommet +7 mm), collerette élargie et bord de calotte relevé.
- [x] **Lombaires / auto-massage** : lobes élargis (rayon +8 %), collerettes à six méplats.
- [x] **Lombaires / par un proche** : lame allongée de 16 mm, bord droit épaissi de 3 mm.
- [x] **Plante / auto-massage** : collerettes portées de Ø 71 à Ø 84 mm, secteur à picots de 1 mm sur l'arche.
- [x] **Plante / par un proche** : talon agrandi (Ø 35 → 40 mm), manche allongé de 12 mm, collerette de garde.
- [x] **Jambes / auto-massage** : tambour barillet de Ø 44 à 70 mm selon l'intensité, 12 cannelures ; sous-titres corrigés.
- [x] **Jambes / par un proche** : têtes différenciées, une large et une étroite.
- [x] **Recette** : les 12 empreintes de `tests/variant-smoke.test.js` sont recalées sur la nouvelle géométrie. Aucun changement d'interface, d'export ni de licence ; **128 tests** à la livraison.

### 13.2 Poignée fixe et verticale (v3.17.1)

- [x] **Poignée articulée à trois positions (B34) écartée** : une articulation ajoute des zones de rupture au raccord le plus sollicité (joues de 6 mm chargées en travers des couches, alésage de pivot qui s'ovalise, denture de 0,9 mm qui fluage sous le couple) et 30 mm de bras de levier.
- [x] **Cintre monobloc** (0/15/30° comme paramètre d'impression) étudié puis écarté : il supprimait ces risques, mais imposait de réimprimer le cadre pour changer d'angle.
- [x] **La poignée reste fixe et verticale** : aucun modèle, réglage ni pièce ne change ; **128 tests**.

### 13.3 Vue éclatée des jambes (v3.17.2)

- [x] **Capuchon d'axe séparé** : l'axe glissait de 81 mm et le capuchon de 86,4 mm dans le même sens, ce qui les faisait paraître bout à bout. Le capuchon s'écarte maintenant de 103,5 mm, soit **14,6 mm au-delà** de l'extrémité de l'axe.
- [x] **Recette** : `tests/legs-exploded.test.js` vérifie l'écart dans les trois combinaisons (TPU, rigide, roulements) ; **131 tests**.

---

## 14. Hébergement : hollowcompass.dev, TrueNAS abandonné (7 décembre 2026)

- [x] **Site portfolio publié** : `https://hollowcompass.dev/` et page projet
  `https://hollowcompass.dev/projets/ergosculpt-3d/` ; la page renvoie au dépôt GitHub.
- [x] **GitHub = code + release** : dépôt public, release `v3.17.2` (11 assets), homepage
  GitHub pointée sur la page projet.
- [x] **TrueNAS abandonné** : `docs/archive/truenas/` conservé comme archive et plus copié
  dans `release/` ; `scripts/check-lan.cjs` reste un outil de test HTTP local.
- [x] **Vérifié le 7/12** : TLS, 301 HTTP→HTTPS, `www` → apex, `/mentions-legales`, aucun
  traqueur déclaré.
- [ ] **Côté hébergeur** : HSTS et `/.well-known/security.txt` (404 aujourd'hui), en-têtes
  CSP complets.

---

## 15. Rouleau lombaire partenaire, don actif, traductions et fin du bundle web (v3.18.0 → v3.20.1)

> Détail par version : [`CHANGELOG.md`](../CHANGELOG.md) et [`RELEASE_NOTES.md`](../RELEASE_NOTES.md) ;
> état courant : [`etat-session.md`](./etat-session.md) et [`backlog.md`](./backlog.md).

- [x] **v3.18.0 — Bas du dos / par un proche** : la lame ailée bi-manuelle devient un **rouleau Peanut à cadre bi-poignée**, kit de 4 pièces en PETG sans support (cadre, tambour, axe, capuchon) ; impression rigide validée, confort en binôme à valider (B37).
- [x] **v3.19.0 — Contact TPU ou rigide** sur ce rouleau lombaire partenaire : même forme, même axe, toujours 4 pièces ; réglage mémorisé et export en 4 unités dans les deux cas.
- [x] **v3.19.1 — Bouton de don activé** : Ko-fi (`https://ko-fi.com/hollowcompassdev`) câblé dans `DONATION_URL` (`src/ui/dialogs.js`) → bouton d'en-tête, carte et modal actifs ; B5 clos.
- [x] **v3.19.2 — Traductions complétées** : 20 libellés interpolés passés par `t()`, 19 clés ajoutées en EN/ES/DE, typographie et guillemets alignés ; gardes clé dupliquée et couverture des libellés de `zones.js` ; **136 tests**.
- [x] **v3.20.0 — Retrait définitif du bundle web** : seul l'exe portable est livré ; page de présentation, seconde entrée Vite, `check-lan`, mode `--web` et pastille « Version web » supprimés ; contrôle « Bundle application » par défaut ; **136 tests**.
- [x] **v3.20.1 — Finitions i18n et documentation** : derniers libellés traduits en EN/ES/DE (bouton de vue, badge de sécurité, note roulements, noms de cadre), valeurs par défaut d'`index.html` réalignées sur `zones.js`, garde de test sur les libellés dynamiques ; **184 tests**.
