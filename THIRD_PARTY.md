# Ressources tierces — ErgoSculpt 3D

Ce fichier recense les composants et ressources créés par des tiers, embarqués dans
ErgoSculpt 3D. Le code de l'application est sous licence MIT (voir [LICENSE](./LICENSE)) ;
les modèles exportés sont couverts par [LICENSE-MODELS.md](./LICENSE-MODELS.md).

## Bibliothèques embarquées

| Composant | Version | Licence | Titulaire | Source |
| --- | --- | --- | --- | --- |
| three.js | 0.187 | MIT | three.js authors | https://threejs.org |
| Electron | 45.8 | MIT | Electron contributors, GitHub Inc. | https://www.electronjs.org |
| Tailwind CSS (CSS compilé) | 4.3 | MIT | Tailwind Labs, Inc. | https://tailwindcss.com |

Outils de construction non redistribués : Vite (MIT), PostCSS (MIT),
`@tailwindcss/postcss` (MIT), `electron-builder` (MIT), `globals` 17.15.1 (MIT).

## Police

| Police | Licence | Titulaire | Fichier de licence |
| --- | --- | --- | --- |
| Inter (via `@fontsource/inter`) | SIL Open Font License 1.1 | The Inter Project Authors | [public/fonts/OFL.txt](./public/fonts/OFL.txt) |

La police est embarquée dans l'application (fichiers WOFF2 du build). Conformément à
l'OFL 1.1, le texte complet de la licence accompagne la police : il est livré dans le
dossier `resources/` de l'application et à la racine du dossier `release/`.

## Ressources graphiques et sonores

Aucune texture, image, police, musique ou modèle 3D tiers en dehors de la police Inter,
des icônes générées par les scripts du projet et de la capture d'écran `app-preview.png`.

## Textes de licence

### MIT

Notices des composants MIT embarqués dans l'application ou utilisés au build :

| Composant | Notice |
| --- | --- |
| three.js | Copyright © 2010-2026 three.js authors |
| Electron | Copyright (c) Electron contributors ; Copyright (c) 2013-2020 GitHub Inc. |
| Vite (build) | Copyright (c) 2019-present, VoidZero Inc. and Vite contributors |
| Tailwind CSS (CSS compilé) | Copyright (c) Tailwind Labs, Inc. |
| PostCSS (build) | Copyright 2013 Andrey Sitnik <andrey@sitnik.es> |
| `@tailwindcss/postcss` (build) | Copyright (c) Tailwind Labs, Inc. |
| electron-builder (build) | Copyright (c) 2015 Loopline Systems |
| `globals` (build) | Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com) |

Le texte de permission commun est reproduit ci-dessous ; chaque notice ci-dessus doit
être conservée avec lui.

```text
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### SIL Open Font License 1.1

La police Inter est livrée avec son texte complet dans
[`public/fonts/OFL.txt`](./public/fonts/OFL.txt). Ce texte accompagne aussi la police dans
les ressources de l'application et à la racine du dossier `release/`.

### Electron — licences Chromium et composants tiers

Electron intègre le moteur Chromium et ses composants tiers. Le texte complet de leurs
licences et avis est livré avec l'application dans `resources/LICENSES.chromium.html`
(fichier embarqué dans l'exécutable portable, issu de `node_modules/electron/dist/`).
