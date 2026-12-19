# Mini boutique — application d'exemple

[English](README.en.md) · Français

Une petite boutique en ligne, **sans aucune dépendance** (Node 18 ou plus), qui montre ce que le kit vérifie et bloque. Le paiement passe par un **simulateur d'agrégateur** : aucun compte marchand, aucun réseau, aucun argent réel.

Ce que l'exemple applique (skill `paiements-agregateurs`) :

| Règle | Où le voir |
|---|---|
| Le montant est calculé par le serveur à partir du catalogue | `server/catalogue.mjs`, `creerCommande` dans `server/app.mjs` |
| La notification de paiement est vérifiée (signature HMAC en temps constant, sur le corps brut) | `verifierNotification` dans `server/paiements/simulateur.mjs` |
| Le statut est relu chez l'agrégateur, montant et devise comparés à la commande | `recevoirNotification` dans `server/app.mjs` |
| Une notification reçue deux fois ne crédite qu'une fois | `evenementsTraites` dans `server/app.mjs` |
| L'interface n'affiche « payé » qu'après relecture du statut côté serveur | `public/app.js` |
| L'agrégateur est isolé derrière une interface interne | `server/paiements/index.mjs` |

## Lancer

```bash
cd examples/mini-boutique
npm start      # http://localhost:3000
npm test       # 7 tests : montant, signature, idempotence, refus, écart de montant, en-têtes
```

**Parcours par profil (facultatif, Playwright)** : 7 tests qui jouent la commande comme un utilisateur pressé sur petit écran, sur réseau lent, au clavier seul, en mouvement réduit, etc. (skill `tests-experience-automatiques`).

```bash
npm install                 # installe @playwright/test (dépendance de développement)
npx playwright install chromium
npm run test:ux
# Réseau filtré ? Utilisez un Chrome déjà installé :
CHROME_PATH=/usr/bin/google-chrome npm run test:ux
```

## Installer le kit dans l'exemple et lancer la porte

Copiez le dossier ailleurs (pour ne pas modifier le dépôt), puis :

```bash
npx kit-vibe-agentique init          # ou : node <chemin-du-kit>/.kit/kit.mjs init .
node .kit/kit.mjs scan               # scanner de paiements intégré + gitleaks, Semgrep… s'ils sont installés ou via Docker
node .kit/kit.mjs gate               # ✔ aucun constat bloquant
```

## Casser exprès (pour voir le kit réagir)

1. **Montant fourni par le client.** Dans `server/app.mjs`, remplacez `montant: panier.total,` par `montant: demande.montant ?? panier.total,`. Relancez `scan` puis `gate` : le scanner signale l'indice **PAY004** (à confirmer par une revue ; non bloquant au niveau L2).
2. **Clé secrète dans le navigateur.** Ajoutez dans `public/app.js` une ligne `const cle = 'sk_live_` suivie de 24 caractères quelconques `';`. Relancez : **PAY001** est classé comme secret, la porte **bloque la livraison** (code de sortie 1), et le hook bloque `git push` dans Claude Code.
3. Annulez vos modifications : la porte repasse au vert.

Avec un agent : demandez `/revue` ou `/audit-securite` sur la modification ; `api-security-auditor` lit les routes de paiement en lecture seule.

## Passer à un vrai agrégateur

Écrivez `server/paiements/<agregateur>.mjs` avec les mêmes fonctions (`creerPaiement`, `verifierNotification`, `lireStatut`), en suivant la méthode de vérification documentée de l'agrégateur (voir `references/notifications-et-verification.md` de la skill). Gardez les clés secrètes dans des variables d'environnement du serveur, utilisez les clés de test en développement, et laissez à l'humain la création du compte marchand et l'acceptation des conditions.

## Limites

Données en mémoire (perdues au redémarrage), pas d'authentification, simulateur au lieu d'un agrégateur : c'est un support de démonstration, pas une base de production.
