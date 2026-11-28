# Hébergement du bundle web sur TrueNAS SCALE

Test à petite échelle, sur le réseau local. Le bundle est **100 % statique** : aucun
serveur applicatif, aucune base, aucune requête sortante.

## 1. Construire le bundle (poste de développement)

```powershell
node node_modules/vite/bin/vite.js build
node scripts/release-check.cjs --web
```

Le dossier à publier est **`dist/`** (son contenu, pas le dossier lui-même) :
`index.html`, `assets/`, `icon.png`, `robots.txt`.

## 2. Préparer le dataset TrueNAS

Créer un dataset, par exemple `tank/apps/ergosculpt`, avec :

```text
/mnt/tank/apps/ergosculpt/
├── www/            ← contenu de dist/
└── nginx.conf      ← deploy/truenas/nginx.conf
```

Copie depuis Windows (SSH activé sur TrueNAS) :

```powershell
scp -r .\dist\* admin@truenas:/mnt/tank/apps/ergosculpt/www/
scp .\deploy\truenas\nginx.conf admin@truenas:/mnt/tank/apps/ergosculpt/nginx.conf
```

Puis, en SSH sur TrueNAS :

```bash
chmod -R a+rX /mnt/tank/apps/ergosculpt
```

> Si le dataset a des ACL restrictives : Dataset → **Edit Permissions** → mode `755`,
> récursif, lecture pour tous. Le conteneur n'a besoin que de **lire**.

## 3. Créer l'application

TrueNAS SCALE 24.10+ (Apps sous Docker) : **Apps → Discover → ⋮ → Install via YAML**
(selon la version : *Custom App → Install via YAML*).

Colle le contenu de [`docker-compose.yml`](./docker-compose.yml) après avoir remplacé :

- `/mnt/tank/apps/ergosculpt` par ton chemin réel ;
- `8088` par un port libre sur TrueNAS.

Puis **Install**. Le conteneur `nginx:stable-alpine` sert `www/` en lecture seule avec
`nginx.conf`.

## 4. Vérifier

Ouvrir `http://<ip-truenas>:8088/` depuis un autre poste du réseau.

| # | Contrôle | Attendu |
|---|---|---|
| 1 | Page d'accueil | interface complète, thème clair |
| 2 | Console `F12` | aucune erreur, aucun message CSP |
| 3 | Modèle 3D | rendu WebGL, rotation, zoom |
| 4 | Zones / modes | 6 × 2 variantes se reconstruisent |
| 5 | Exports | `.STL`, `.ZIP`, `.3MF` téléchargés, non vides |
| 6 | Licence | pastille `CC BY-NC-SA` en haut, modale lisible |
| 7 | Langues | FR → EN → ES → DE (la page se recharge) |
| 8 | En-têtes | `curl -I http://<ip>:8088/` → `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` |

## 5. Mettre à jour

```powershell
node node_modules/vite/bin/vite.js build
scp -r .\dist\* admin@truenas:/mnt/tank/apps/ergosculpt/www/
```

Supprimer d'abord l'ancien contenu (`rm -rf www/*` côté TrueNAS) pour ne pas accumuler
les anciens `assets/index-*.js`. Aucun redémarrage du conteneur n'est nécessaire : le
montage est direct. `index.html` est servi en `no-cache`, les assets hachés en cache long.

## 6. Limites de ce test

- **HTTP seulement** : pas de TLS, pas de HSTS. Réseau local uniquement, **ne pas**
  ouvrir le port sur Internet. Pour un accès distant : Tailscale, ou plus tard un
  reverse proxy avec domaine et certificat.
- Pas de compression précalculée : nginx gzip à la volée, suffisant à cette échelle.
- Pas de mesure d'audience, pas de cookie : rien à consentir.
- Sauvegarde : le site est reconstructible depuis le dépôt ; seul `settings/` de l'exe
  contient des données utilisateur, et il n'est pas concerné par l'hébergement web.
- Le nom de domaine et les mentions légales restent à faire pour une mise en ligne
  publique (voir `docs/plan-web-dons-securite.md`).
