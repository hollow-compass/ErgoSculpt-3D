# Hébergement du bundle web sur TrueNAS SCALE

> **Archivé (7 décembre 2026).** Le site est hébergé sur `hollowcompass.dev` ;
> l'hébergement TrueNAS est abandonné. Ce dossier n'est plus copié dans `release/`.

Test à petite échelle, sur le réseau local. Le bundle est **100 % statique** : aucun
serveur applicatif, aucune base, aucune requête sortante.

Cible : **TrueNAS SCALE 25.10** (Apps sous Docker). Le dataset utilisé ici est
`tank/AppData/ErgoSculpt3D` ; adapter si le pool change. Le nom du pool (`tank`), de
l'hôte (`nas`) et de l'utilisateur (`admin`) sont des exemples génériques.

## 1. Construire le bundle (poste de développement)

```powershell
node node_modules/vite/bin/vite.js build
node scripts/release-check.cjs --web
```

Le dossier à publier est **`dist/`** (son contenu, pas le dossier lui-même) :
`index.html` (présentation), `app/` (application), `assets/`, `icon.png`, `robots.txt`.

## 2. Préparer le dataset TrueNAS

Créer le dataset `tank/AppData/ErgoSculpt3D`, puis en SSH sur TrueNAS :

```bash
mkdir -p /mnt/tank/AppData/ErgoSculpt3D/www
```

Arborescence attendue :

```text
/mnt/tank/AppData/ErgoSculpt3D/
├── www/            ← contenu de dist/
└── nginx.conf      ← docs/archive/truenas/nginx.conf
```

Copie depuis Windows (SSH activé sur TrueNAS) :

```powershell
scp -r .\dist\* admin@nas:/mnt/tank/AppData/ErgoSculpt3D/www/
scp .\deploy\truenas\nginx.conf admin@nas:/mnt/tank/AppData/ErgoSculpt3D/nginx.conf
```

Puis :

```bash
chmod -R a+rX /mnt/tank/AppData/ErgoSculpt3D
```

> Si le dataset a des ACL restrictives : Dataset → **Edit Permissions** → mode `755`,
> récursif, lecture pour tous. Le conteneur n'a besoin que de **lire**.

## 3. Créer l'application

TrueNAS SCALE 25.10 : **Apps → Discover → Custom App** (selon la version : menu ⋮ →
*Install via YAML*).

Coller le contenu de [`docker-compose.yml`](./docker-compose.yml). Les chemins sont déjà
ceux de `tank/AppData/ErgoSculpt3D` ; seul le port `8088` est à ajuster s'il est déjà
pris (l'interface TrueNAS occupe 80 et 443).

Puis **Install**. Le conteneur `nginx:stable-alpine` sert `www/` en lecture seule avec
`nginx.conf`.

## 4. Vérifier

Ouvrir `http://<ip-nas>:8088/` depuis un autre poste du réseau.

| # | Contrôle | Attendu |
|---|---|---|
| 1 | Page d'accueil | présentation en `/`, bouton « Utiliser dans le navigateur » |
| 2 | Application | `/app/` : interface complète, thème clair |
| 3 | Console `F12` | aucune erreur, aucun message CSP |
| 4 | Modèle 3D | rendu WebGL, rotation, zoom |
| 5 | Zones / modes | 5 × 2 variantes se reconstruisent |
| 6 | Exports | `.STL`, `.ZIP`, `.3MF` téléchargés, non vides |
| 7 | Licence | pastille `CC BY 4.0` en haut, modale lisible |
| 8 | Langues | présentation FR/EN/ES/DE ; application FR → EN → ES → DE |
| 9 | En-têtes | `curl -I http://<ip>:8088/` → `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` |

Recette automatisée (19 contrôles : en-têtes, CSP, cache, gzip, 404 réels, assets,
présentation et application) :

```powershell
node scripts/check-lan.cjs http://<ip-nas>:8088
```

Code de sortie `0` = bundle servi conformément ; `1` = au moins un contrôle en échec,
avec la ligne fautive. Le script est en lecture seule et ne contacte que l'URL fournie.

## 5. Mettre à jour

```powershell
node node_modules/vite/bin/vite.js build
scp -r .\dist\* admin@nas:/mnt/tank/AppData/ErgoSculpt3D/www/
```

Supprimer d'abord l'ancien contenu (`rm -rf /mnt/tank/AppData/ErgoSculpt3D/www/*` côté
TrueNAS) pour ne pas accumuler les anciens `assets/main-*.js`, `assets/app-*.js` et
`assets/three-*.js`. Aucun redémarrage du
conteneur n'est nécessaire : le montage est direct. `index.html` est servi en `no-cache`,
les assets hachés en cache long.

## 6. Limites de ce test

- **HTTP seulement** : pas de TLS, pas de HSTS. Réseau local uniquement, **ne pas**
  ouvrir le port sur Internet. Pour un accès distant : Tailscale, ou plus tard un
  reverse proxy avec domaine et certificat.
- Pas de compression précalculée : nginx gzip à la volée, suffisant à cette échelle.
- Pas de mesure d'audience, pas de cookie : rien à consentir.
- Sauvegarde : le site est reconstructible depuis le dépôt ; seul `settings/` de l'exe
  contient des données utilisateur, et il n'est pas concerné par l'hébergement web.
- Le nom de domaine et les mentions légales restent à faire pour une mise en ligne
  publique (voir `docs/archive/plan-web-dons-securite.md`).
