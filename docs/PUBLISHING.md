# Publier le kit sur npm

Une fois publié, n'importe qui installe le kit dans son projet avec une seule commande :

```bash
npx kit-vibe-agentique init            # version française
npx kit-vibe-agentique init --lang en  # version anglaise
```

Le paquet est prêt : `bin`, liste des fichiers publiés, vérifications automatiques avant publication (`prepublishOnly` lance `npm run check`). Le nom `kit-vibe-agentique` était libre le 19 décembre 2026. La publication se fait avec **ton** compte npm : un agent ne doit pas publier à ta place.

## Première publication
1. Crée un compte sur https://www.npmjs.com/signup et active la double authentification (Account → Two-Factor Authentication).
2. Dans le dossier du kit :
   ```bash
   npm login                 # ouvre le navigateur pour te connecter
   npm pack --dry-run        # liste ce qui sera publié (environ 720 fichiers, 3,7 Mo)
   npm publish --access public
   ```
   `npm publish` relance d'abord `build`, `validate` et les tests ; s'ils échouent, rien n'est publié.
3. Vérifie : `npx kit-vibe-agentique@latest version`.

## Versions suivantes
1. Mets à jour `CHANGELOG.md` (le test « paquet npm » vérifie que la version y figure).
2. `npm version minor` (ou `patch` / `major`) : change la version et crée le tag Git.
3. `git push --follow-tags` puis `npm publish`.

## Publier automatiquement depuis GitHub (facultatif)
Plus tard, tu peux publier à chaque release GitHub avec la « publication de confiance » (Trusted Publishing) de npm, sans jeton à stocker : sur npmjs.com, Package → Settings → Trusted Publisher → GitHub Actions, puis un workflow qui lance `npm publish --provenance`. Le badge « provenance » rassure les utilisateurs sur l'origine du paquet.
