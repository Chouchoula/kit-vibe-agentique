---
name: sast-code-review
description: Analyse statique de sécurité - exécuter Semgrep ou CodeQL quand ils sont installés, relire manuellement les puits dangereux (injections, XSS, SSRF, désérialisation, chemins, crypto faible) et trier les alertes en confirmées, potentielles ou faux positifs. À utiliser pendant un audit ou avant de livrer du code sensible.
---

# Revue de code de sécurité (SAST)

## Outils
| Outil | Commande (lecture seule) |
|---|---|
| Semgrep | `node .kit/kit.mjs scan --only semgrep` ou `semgrep scan --config auto --sarif --output security/reports/semgrep.sarif` |
| CodeQL | `codeql database create db --language=<langage>` puis `codeql database analyze db --format=sarif-latest --output=security/reports/codeql.sarif` |
| Linters sécurité | `eslint-plugin-security`, `bandit -r .` (Python), `gosec ./...` (Go), `brakeman` (Rails) |

Jamais d'option de correction automatique pendant un audit.

## Méthode « puits → sources »
1. Recherche les fonctions dangereuses (puits) par langage :
   - **Injection SQL/NoSQL** : `query(` avec concaténation ou gabarit, `raw`, `$queryRawUnsafe`, `$where`, `execute(f"`.
   - **Commandes** : `exec`, `execSync`, `spawn(..., {shell:true})`, `os.system`, `subprocess(..., shell=True)`, `Runtime.exec`.
   - **XSS** : `innerHTML`, `outerHTML`, `document.write`, `dangerouslySetInnerHTML`, `v-html`, `|safe`, `{!! !!}`.
   - **SSRF** : client HTTP vers une URL issue de la requête.
   - **Chemins** : `fs.readFile`, `open`, `send_file`, extraction d'archives avec un nom contrôlé.
   - **Désérialisation et évaluation** : `eval`, `new Function`, `pickle.loads`, `yaml.load` sans `SafeLoader`, `unserialize`, `ObjectInputStream`.
   - **Crypto** : MD5/SHA1 pour mots de passe, `Math.random()` pour des jetons, IV fixes, ECB, comparaison non constante de secrets.
   - **Autres** : redirection ouverte, regex catastrophiques (ReDoS), XXE, prototype pollution (`merge` récursif non protégé).
2. Pour chaque puits, remonte jusqu'à la source : paramètre de requête, corps, en-tête, fichier, message de file, base alimentée par un utilisateur.
3. Vérifie les protections intermédiaires : validation, échappement, liste blanche, type fort.
4. Statue : `confirmed` (chemin démontré), `potential` (plausible), `false_positive` (raison écrite).

## Preuve attendue
Extrait de code expurgé, chemin source → puits avec fichiers et lignes, condition d'exploitation, impact, CWE, exigence ASVS, correctif proposé, test de retest.

## Règles
Un résultat d'outil n'est pas une vulnérabilité confirmée. Indique les dossiers analysés et non analysés.
