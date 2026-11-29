# Recette manuelle — ErgoSculpt 3D 3.5.4

**Date :** 29 novembre 2026 — **version testée :** 3.5.4 (`dist/` reconstruit depuis les
sources, `release/ErgoSculpt-3D-v3.5.4-Portable.exe`).

Ce fichier trace **ce qui ne peut pas être vérifié par `node --test`** : rendu réel,
téléchargements, impression, slicer, hébergement. Les cases se cochent à chaque passage et
la section des résultats se remplace à la version suivante.

Automatisé et donc **non repris ici** : fermeture / orientation des maillages, 12 combinaisons
zone × mode et leurs empreintes, placement du plateau (chevauchement, largeur utile),
auto-intersection, i18n (4 langues, 1 206 clés), licence, CSP, lockstep de version.

---

## 1. Résultats du 29 novembre 2026

Environnement : navigateur Chromium intégré (OpenCode), `vite preview` sur `dist/`,
Windows, gabarit 100 %, thème nuit, plateau 220 × 220 × 250 mm.

| # | Test | Résultat | Preuve |
|---|---|---|---|
| N1 | Chargement de `/app/` | ✅ | 0 erreur console, titre `v3.5.4` |
| N2 | 12 variantes zone × mode | ✅ | 12 états rendus, cotes renseignées, 0 erreur console |
| N3 | Verrou nuque (auto-massage) | ✅ | sélecteur monobloc masqué, note « contact souple obligatoire », badge « Hard body + screw-on TPU », 2 embouts TPU |
| N4 | Pose plateau sur 220 mm | ✅ | disposition **205 × 201 mm** pour 210 mm utiles (5 mm de marge), toast « Plate saved » |
| N5 | Export vissé — épaules / auto-massage | ✅ | `ErgoSculpt_3D_Trapezes_Epaules_2_moities.stl`, **4,5 Mo** |
| N6 | Export vissé — avant-bras / partenaire | ✅ | `ErgoSculpt_3D_Avant_bras_Poignets_2_moities.stl`, **4,1 Mo** |
| N7 | Export vissé — nuque / partenaire | ⚠️ partiel | blob **7,07 Mo** produit sans erreur ; téléchargement marqué *failed* par le **plafond 5 MiB** du navigateur intégré (4,5 et 4,1 Mo passent). À reconfirmer dans un navigateur de bureau |
| N8 | Message de repli WebGL, 4 langues | ✅ (texte) | FR/EN/ES/DE corrects dans `#viewport-fallback`, élément masqué par défaut |
| N9 | Interface allemande | ✅ | titres, aides, légende et boutons traduits (« Nutzung / Druckbett / Montiert / Explosionsansicht ») |

**Non vérifié lors de ce passage** : affichage réel du repli WebGL (impossible de refuser un
contexte graphique dans le navigateur intégré), impression, slicer, LAN, Lighthouse hébergé.

### Deux pièges à connaître pour les prochains passages

- `changeLocale()` **recharge la page** (le texte français sert de clé de traduction) : après
  un changement de langue, l'application repart de l'état enregistré. Ne pas conclure à un
  « reset » de zone.
- Le navigateur intégré **refuse les téléchargements au-delà de 5 MiB** : un export plus gros
  apparaît en *failed* alors que l'application a bien produit un blob valide. Vérifier ces
  cas dans un navigateur de bureau.

---

## 2. À faire — navigateur de bureau

### T5. Repli WebGL
- [ ] Chrome ou Edge avec `--disable-gpu --disable-software-rasterizer`, ouvrir `/app/`.
- [ ] Message « Aperçu 3D indisponible » à la place du canevas.
- [ ] Changer de zone, bouger les curseurs, **exporter un `.STL`** : le fichier doit se
      télécharger malgré l'absence d'aperçu.
- [ ] Répéter en EN, ES, DE (le message doit suivre la langue).

### T6. Firefox bureau et Safari / iPad (backlog B10)
- [ ] Firefox bureau : rendu, réglages, export, changement de langue.
- [ ] iPad / Safari : glisser-pincer, pas de défilement parasite, export.

### T7. Recette LAN TrueNAS (backlog B3)
- [ ] Déployer `deploy/truenas/`, puis `node scripts/check-lan.cjs http://<nas>:8088`.
- [ ] 19 contrôles verts, puis parcours manuel de `/` et `/app/` et un export depuis le NAS.

### T8. Lighthouse après mise en ligne
- [ ] `/app/` : performance ≥ 64 (référence locale 99 / 64, LCP 3,7 s, CLS 0,33).
- [ ] Accessibilité, bonnes pratiques et SEO à 1,0.

---

## 3. À faire — impression et slicer

### T2. Les 3 combinaisons vissées corrigées en 3.5.3
- [ ] Épaules / auto-massage, Nuque / par un proche, Avant-bras / par un proche — assemblage vissé.
- [ ] Imprimer une moitié + son embout TPU ; mesurer le plan de joint au pied à coulisse.
- [ ] Attendu : faces affleurantes sans jour visible, vis qui vissent sans forcer, aucun
      bavure ni bouchon dans les logements (l'écartement de 0,002 mm du plan de joint est
      invisible à l'œil).

### T4. Slicer sur un `.3MF` vissé
- [ ] Ouvrir dans Cura **et** PrusaSlicer (ou Bambu Studio).
- [ ] Vérifier le nombre d'objets, l'orientation (face plate au plateau), l'absence
      d'avertissement de maillage non-manifold, et que le placement correspond à la pose
      plateau de l'aperçu.

### T1. Nuque TPU (backlog B27) — bloqué
- [ ] Il faut un échantillon de TPU 95A (50–100 g).
- [ ] Nuque / auto-massage vissé, intensité 55, échelle 100 : poser 1–2 min sous l'occiput.
- [ ] Attendu : aucun vertige, aucune nausée, appui souple. Arrêt immédiat au moindre signe.
