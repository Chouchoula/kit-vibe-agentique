# Démo animée du README

Les GIF `docs/assets/demo.gif` (anglais) et `docs/assets/demo-fr.gif` (français) montrent la **vraie sortie** du kit : rien n'est retouché à la main.

## Régénérer
```bash
pip install pillow                      # une seule fois
python3 docs/demo/run-demo.py --lang en # rejoue le scénario dans un projet jetable → transcript-en.json
python3 docs/demo/render-gif.py --lang en
python3 docs/demo/run-demo.py --lang fr && python3 docs/demo/render-gif.py --lang fr
```

## Scénario
1. `npx kit-vibe-agentique init` dans un projet vide (le script lance le kit local, la commande affichée est celle qu'utilisera un utilisateur).
2. Un agent tente `cat .env` puis `git push --force` : le hook `.kit/hooks/guard.mjs` reçoit exactement ce que Claude Code lui envoie et refuse.
3. L'audit a enregistré un constat `SEC-001` (clé secrète Stripe dans le code) dans `security/findings.json` : `node .kit/kit.mjs gate` bloque, et le hook refuse `git push`.
4. Le constat passe à `fixed` (clé révoquée, déplacée dans `.env`) : la porte s'ouvre.

Le constat est écrit par le script à la place de l'agent `secrets-auditor`, pour que la démo ne dépende d'aucun scanner installé. La clé du scénario est factice : aucune clé n'apparaît dans les fichiers.
