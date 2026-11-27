# Notes de version — ErgoSculpt 3D v3.0.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Version de **consolidation** : aucune nouveauté de conception, uniquement de la qualité
d'usage et de la tenue du dépôt. Les modèles, la géométrie et les formats d'export sont
inchangés depuis la v2.14.1.

## Accessibilité

- Les cinq **modales** sont de vrais dialogues : `role="dialog"`, `aria-modal`, focus placé
  à l'ouverture, **piège de tabulation**, et retour du focus au bouton déclencheur à la
  fermeture — y compris avec `Échap`.
- **Contrastes** corrigés sur les sous-titres de mode, les libellés inactifs des curseurs et
  l'aide de persistance ; les **cibles tactiles** passent à **24 px** (curseurs, libellés,
  pastilles de filament).
- L'interrupteur d'empreintes expose `role="switch"` + `aria-checked`, sans attribut ARIA
  incompatible.
- Résultat Lighthouse : **accessibilité 1,00** en thème clair **et** sombre.

## SEO et bonnes pratiques

- Ajout d'une `<meta name="description">` et d'un `robots.txt` ; navigation d'onglets sans
  rôle ARIA incohérent.
- Lighthouse : **SEO 1,00**, **bonnes pratiques 1,00**.

## Dépôt et reproductibilité

- `scripts/audit-final.cjs` : rapport daté en lecture seule (`docs/audit-final-3.0.0.md`).
- `docs/architecture.md` : modules, flux d'export, invariants, ajouter une zone.
- **12 tags annotés** (v2.6.0 → v3.0.0), `SHA256SUMS.txt` à côté de l'exe, `.gitattributes`.
- Dictionnaires nettoyés : **1 185 clés**, jeux identiques en anglais, espagnol et allemand.

## Recette

- `node --test` — **56/56** ; `release-check --release --web --i18n --strict` — **25/25** ;
  audit — **0 erreur, 0 avertissement**.
- **48 états** Chromium (4 langues × 6 zones × 2 modes) sans erreur console ; exports `.STL`,
  `.ZIP` et `.3MF` vérifiés.
- **Edge** : interface et modèle 3D rendus. **Firefox headless** : interface rendue, WebGL
  indisponible sans GPU dans ce mode. **Safari** non testable sous Windows — limite écrite,
  pas contournée.
- Détail et preuves : `docs/recette-finale-v3.0.0.md`.

## Ce qui reste hors périmètre

En-têtes TLS/HSTS, bandeau RGPD et mentions légales (hébergeur, domaine, éditeur), URL de don,
et retour d'impression des logements de patins (pont de 12,6 mm).
