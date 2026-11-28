# Notes de version — ErgoSculpt 3D v3.1.0

**Date :** 28 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Cette version ne change **ni la géométrie ni les formats d'export** : elle ajoute une
**licence explicite pour les modèles produits** et l'inscrit dans chaque fichier.

## Licence des modèles : CC BY-NC-SA 4.0

Les fichiers `.STL` et `.3MF` exportés, ainsi que les objets imprimés à partir d'eux,
sont distribués sous **Creative Commons Attribution - Pas d'Utilisation Commerciale -
Partage dans les mêmes conditions 4.0 International**.

- **Partage et modification** autorisés, y compris le don du fichier, **à des fins non
  commerciales**.
- **Vente interdite aux tiers** : ni les fichiers, ni les impressions. Toute utilisation
  commerciale nécessite une autorisation écrite d'ErgoSculpt 3D, qui conserve ses droits
  commerciaux.
- **Attribution obligatoire** : « ErgoSculpt 3D », le titre du modèle, la licence avec son
  lien et l'indication des modifications. Pour un objet imprimé, la mention figure dans la
  page de partage, la fiche produit ou le fichier distribué.
- **Partage à l'identique** : une version modifiée doit rester sous CC BY-NC-SA 4.0.

Le **code de l'application** n'est pas concerné : il reste propriétaire, tous droits
réservés (fichier `LICENSE`). Aucun droit n'est concédé sur le nom, le logo ou les marques.

## Où la licence apparaît

| Support | Contenu |
| --- | --- |
| Interface | Modale « Licence des modèles » (clavier, focus piégé, `Échap`) + mention sous les boutons d'export |
| Archive `.ZIP` | `LICENCE.txt` (nom localisé) + attribution dans le LISEZMOI |
| `.3MF` | Métadonnées `Designer`, `Copyright`, `License Terms` + `Metadata/LICENSE.txt` |
| `.STL` | En-tête de 80 octets avec attribution (informatif selon le logiciel) |
| Documentation | `LICENSE-MODELS.md` (FR/EN/ES/DE), `LICENSE`, `README.md` |

Source unique : `src/license/models.js`. Interface, exports et documentation lisent le même
texte — aucune divergence possible entre les langues.

## Vérifications

- `node --test` — **61/61**, dont `tests/license.test.js` (textes, liens, métadonnées,
  en-tête STL, câblage UI et exports).
- `release-check --web --i18n --strict` — inclut une vérification **Licence des modèles**
  (module, 4 langues, interface, exports) ; les URL Creative Commons sont autorisées dans
  le bundle, sans requête réseau.
- `dist/` reconstruit, exe portable régénéré, `SHA256SUMS.txt` à jour.

## Points d'attention

- Les fichiers **déjà téléchargés** avant cette version ne sont pas concernés
  rétroactivement.
- La licence ne rend pas les modèles « libres » au sens commercial : un maker ne peut pas
  les revendre, même au prix du filament.
- Le contrôle du respect de la licence reste civil : aucun verrou technique n'est ajouté.
