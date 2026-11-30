# Ressources tierces — ErgoSculpt 3D

Ce fichier recense les composants et ressources créés par des tiers, embarqués dans
ErgoSculpt 3D. Le code de l'application est sous licence MIT (voir [LICENSE](./LICENSE)) ;
les modèles exportés sont couverts par [LICENSE-MODELS.md](./LICENSE-MODELS.md).

## Bibliothèques embarquées

| Composant | Version | Licence | Titulaire | Source |
| --- | --- | --- | --- | --- |
| three.js | 0.187 | MIT | three.js authors | https://threejs.org |
| Electron | 45.5 | MIT | Electron contributors, GitHub Inc. | https://www.electronjs.org |
| Vite (runtime) | 8.4 | MIT | Yuxi (Evan) You et contributeurs Vite | https://vite.dev |
| Tailwind CSS (CSS compilé) | 4.3 | MIT | Tailwind Labs, Inc. | https://tailwindcss.com |

Outils de construction non redistribués : TypeScript (Apache-2.0, Microsoft), PostCSS
(MIT), `@tailwindcss/postcss` (MIT), `electron-builder` (MIT).

## Police

| Police | Licence | Titulaire | Fichier de licence |
| --- | --- | --- | --- |
| Inter (via `@fontsource/inter`) | SIL Open Font License 1.1 | The Inter Project Authors | [public/fonts/OFL.txt](./public/fonts/OFL.txt) |

La police est embarquée dans l'application (fichiers WOFF2 du build). Conformément à
l'OFL 1.1, le texte complet de la licence accompagne la police : il est livré dans le
dossier `resources/` de l'application et à la racine du dossier `release/`.

## Ressources graphiques et sonores

Aucune texture, image, police, musique ou modèle 3D tiers en dehors de la police Inter
et des icônes générées par les scripts du projet.

## Textes de licence

### MIT

```
Copyright (c) <année> <titulaire indiqué ci-dessus>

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

Les textes complets des autres licences (Apache-2.0, SIL OFL 1.1) sont fournis avec les
paquets npm correspondants et, pour l'OFL, dans `public/fonts/OFL.txt`.
