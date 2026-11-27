# Notes de version — ErgoSculpt 3D v2.8.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Aucun modèle 3D ne change. Cette version ajoute l'interface de **soutien au projet** — prête à l'emploi, mais **volontairement invisible tant qu'aucune adresse de don n'est renseignée** (pas de bouton mort).

## Trois points d'entrée, un seul lien

| Emplacement | Contenu |
| --- | --- |
| En-tête | icône **♥** compacte (34 px), à côté du bouton « Taille du plateau » |
| Onglet *À propos & Sécurité* | carte **« Soutenir le projet »** avec un bouton |
| Modal | explication complète + bouton **« Soutenir via PayPal »** |

Les trois mènent à la même URL, ouverte dans un nouvel onglet avec `rel="noopener noreferrer"`.

## Ce qu'il n'y a **pas** dans cette version

- Pas de SDK PayPal, pas de script tiers, pas de cookie, pas de mesure d'audience.
- Pas de formulaire de paiement : le don se fait **chez PayPal**, en dehors de l'application. Rien n'est collecté ici.
- Pas de contrepartie, pas de reçu fiscal (éditeur particulier) — c'est écrit noir sur blanc dans la modal.

## Activation

L'interface reste masquée tant que l'adresse n'est pas fournie :

```js
// src/app.js
const DONATION_URL = 'https://www.paypal.com/donate/?hosted_button_id=XXXXXXXXXXXX';
```

Seules les URL **`https://`** sont acceptées ; la valeur est compilée dans le bundle et n'est jamais lue depuis l'adresse de la page (aucune injection possible). Une URL invalide est ignorée avec un avertissement en console — l'interface reste cachée.

## En-tête réorganisé

L'arrivée de l'icône ♥ a obligé à resserrer le bandeau : libellé de la pastille « version web » à partir de `xl`, onglets sur une ligne (`whitespace-nowrap`). Vérifié à 1 500 px : **aucun débordement horizontal**, onglets sur une seule ligne (41 px de haut).

## Vérifications

- **Avec** une URL temporaire : bouton, carte et modal fonctionnels ; `href` en `https://` ; `rel="noopener noreferrer"` ; fermeture par `Échap` **et** par clic sur le fond ; **0 violation CSP** ; 0 erreur console.
- **Sans** URL : les trois surfaces sont masquées et `window.openDonateModal()` n'a aucun effet (aucun flash de modal vide).
- `release-check --web` : les liens de don (PayPal, Liberapay, Stripe) sont autorisés explicitement, sans être comptés comme dépendances réseau.
- `node --test` — **37/37**.
