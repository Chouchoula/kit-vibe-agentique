# Règles communes des agents

Ces règles s'appliquent à tous les agents et à tous les outils (Claude Code, Codex, GitHub Copilot, OpenCode…). Elles priment sur les préférences de style.

## Travail
- Lire les conventions, l'architecture et les tests existants avant toute modification.
- Travailler par changements minimaux, réversibles et testables ; préserver les modifications existantes de l'utilisateur (`git status` avant de commencer).
- Exécuter les tests pertinents et rapporter leurs résultats **réels** ; signaler clairement ce qui n'a pas été vérifié.
- Un seul agent écrit dans un fichier donné à un moment donné.
- Répondre dans la langue de l'utilisateur.

## Actions soumises à accord explicite
Publier, pousser (`git push`), fusionner, déployer, appliquer une migration sur un environnement partagé, supprimer des données, fichiers ou migrations appliquées, payer, révoquer, modifier un service externe. Le hook `.kit/hooks/guard.mjs` refuse `git push --force` et applique la porte de sécurité avant tout `git push` dans Claude Code.

## Secrets
- Ne jamais lire, afficher, copier ou demander de coller un secret dans la conversation.
- Les fichiers `.env`, clés et identifiants sont interdits en lecture (`.claude/settings.json`).
- Pour connecter un service, utiliser un flux qui stocke le secret dans le coffre du système (par exemple la compétence facultative Connect Tool, voir https://github.com/Chouchoula/kit-vibe-agentique/blob/main/docs/CONNECT-TOOL.md), puis prouver la connexion par un appel authentifié réel non destructif.
- Ne jamais annoncer une connexion comme fonctionnelle sans cette preuve.

## Sécurité
- Lire `security/security-profile.json` avant toute livraison et respecter le niveau choisi (L1/L2/L3).
- Audit initial toujours en lecture seule ; preuves expurgées ; distinguer confirmé, potentiel, faux positif et non testé.
- Référentiels : OWASP ASVS 5.0.0 (exigences applicatives), OWASP SAMM 2.0 (maturité des pratiques), NIST SP 800-218 SSDF 1.1 (cycle de développement). Ne pas confondre leurs niveaux.
- Tests DAST actifs ou intrusifs uniquement si `authorization` du profil est complète et valide (périmètre, environnement, approbateur, expiration).
- Avant de livrer : `node .kit/kit.mjs gate`. Un résultat bloquant arrête la livraison ; toute exception exige une approbation humaine documentée dans `security/findings.json`.
- Ne jamais déclarer une application « certifiée », « conforme » ou « sécurisée ».

## Outils du kit
- `node .kit/kit.mjs status` : tableau de bord (Agent Command Center).
- `node .kit/kit.mjs scan` puis `node .kit/kit.mjs gate` : scanners et porte de livraison.
- Les agents se modifient dans `.kit/agents/`, puis `node .kit/kit.mjs build` régénère les formats Claude, Codex et Copilot.

## Spécificités du projet
<!-- Compléter : commandes de build/test réelles, conventions, zones sensibles, environnements. -->
