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

## Versions suivantes (depuis GitHub, sans ordinateur ni jeton)
Le workflow `.github/workflows/publier-npm.yml` met la version en attente sur npm ; le mainteneur l'approuve ensuite avec sa double authentification.

**Une seule fois** : sur npmjs.com, page du paquet → Settings → Trusted Publisher → GitHub Actions, avec `Chouchoula`, `kit-vibe-agentique` et `publier-npm.yml`. Ne pas cocher `npm publish` : la mise en attente suffit. npm annule cette configuration si aucune publication ne réussit dans les 2 jours.

**À chaque version**
1. `CHANGELOG.md` et `version` de `package.json` à jour (un test vérifie qu'ils correspondent).
2. GitHub → Actions → « Publier sur npm » → Run workflow.
3. npmjs.com → Staged Packages → approuver.
4. Vérifier : `npx kit-vibe-agentique@latest version`.
