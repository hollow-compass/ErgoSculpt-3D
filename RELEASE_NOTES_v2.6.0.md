# Notes de version — ErgoSculpt 3D v2.6.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64.

Cette version ne change **aucun modèle 3D** : elle verrouille la sécurité de l'application (et prépare la version web). Aucune géométrie, aucun réglage, aucun export n'est modifié dans son contenu.

## Ce qui change pour toi

Rien dans l'usage quotidien : mêmes zones, mêmes curseurs, mêmes fichiers. Ce qui change est **derrière** l'interface.

## 1. Plus aucun gestionnaire inline

Le HTML contenait **71 attributs** `onclick` / `oninput` / `onchange` / `onkeydown`. Ils sont remplacés par **un seul dispatcher** : chaque contrôle déclare son action (`data-action="setUsageMode" data-value="self"`), l'application l'exécute au même endroit.

Pourquoi c'est indispensable : un attribut `on*=` est du **script inline**. Dès qu'une politique de sécurité stricte est active, il est **bloqué** — et tous les boutons cessent de répondre. Sans cette refonte, pas de sécurité réelle possible.

## 2. Politique de sécurité (CSP) à la compilation

Le build injecte une **Content-Security-Policy** stricte :

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'
```

Conséquences concrètes :
- **aucun script tiers** ne peut s'exécuter, même si un jour un lien ou un contenu malveillant entrait dans la page ;
- **aucune ressource distante** (police, image, style) ne peut être chargée : tout est dans le bundle ;
- la règle s'applique aussi à l'application **Electron**, qui charge un fichier local (aucun en-tête HTTP n'existe dans ce cas) ;
- le serveur de développement garde son rechargement à chaud : la politique n'est appliquée qu'au build.

## 3. Application Electron verrouillée

- **Sandbox globale** pour tous les renderers.
- **Permissions refusées par défaut** : caméra, micro, géolocalisation, notifications.
- `webview` désactivée, contenu mixte interdit.
- Liens sortants **limités à `https:`** (ouverture dans le navigateur système). `http:`, `file:` et `javascript:` sont refusés.
- **Aucune requête réseau** : tout ce qui n'est pas `file:` / `blob:` / `data:` est bloqué au niveau de la session. L'application est réellement hors-ligne, sans dépendre de l'absence de code réseau.

## Vérifications

- `node --test` — **37/37 tests passent**.
- Recette sur le **bundle de production** : 12 variantes, 6 zones, thème, cotes, 4 modals → **0 violation CSP**, **0 erreur console**.
- **Exports sous CSP** : `.STL` pièce unique (1,6 Mo), archive `.ZIP` de `.STL` séparés (3,6 Mo), `.3MF` multi-objets (6,0 Mo).
- Application **Electron** chargée en `file://` : modèle affiché, zones et thème réactifs, 0 violation.
- Nouveau contrôle `node scripts/release-check.cjs --web` : CSP stricte, zéro `on*=`, chemins relatifs (hébergement en sous-dossier), aucun `eval`, aucune URL externe.
