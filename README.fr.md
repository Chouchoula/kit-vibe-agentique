<p align="center">
  <img src="docs/assets/banner.svg" alt="kit-vibe-agentique — Agent Command Center" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Chouchoula/kit-vibe-agentique/actions/workflows/ci.yml"><img src="https://github.com/Chouchoula/kit-vibe-agentique/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-blue.svg" alt="Licence MIT"></a>
  <img src="https://img.shields.io/badge/agents-26-8A2BE2" alt="26 agents">
  <img src="https://img.shields.io/badge/skills-62-2ea44f" alt="62 skills">
  <img src="https://img.shields.io/badge/OWASP-ASVS%205.0-black" alt="OWASP ASVS 5.0">
  <a href="CONTRIBUTING.fr.md"><img src="https://img.shields.io/badge/contributions-bienvenues-brightgreen" alt="Contributions bienvenues"></a>
</p>

<p align="center">
  <b>Une équipe de développement, une équipe design et une vraie équipe sécurité pour Claude Code, Codex et GitHub Copilot.</b><br>
  26 agents spécialisés · 62 skills (dont Impeccable, UI UX Pro Max, Strix et founder-skill) · 17 commandes · une porte de sécurité qui bloque vraiment · des tests d'expérience utilisateur automatiques.
</p>

<p align="center"><a href="https://chouchoula.github.io/kit-vibe-agentique/">🌐 Site du kit</a> · <a href="README.md">🇬🇧 Read in English</a></p>

<p align="center">
  <a href="https://youtu.be/SUgIxGKtXP8"><img src="docs/assets/video-demo.png" alt="Voir la vidéo de démonstration : une boutique d'exemple laisse acheter sans payer, le kit trouve la faille et la corrige" width="80%"></a>
</p>
<p align="center"><b><a href="https://youtu.be/SUgIxGKtXP8">▶ Voir la démo : installation et fonctionnement (2 min 46, en anglais)</a></b></p>

<p align="center">
  <img src="docs/assets/demo-fr.gif" alt="Démo : le hook du kit refuse cat .env et git push --force, puis la porte de sécurité bloque git push à cause d'une clé Stripe enregistrée dans le code, et s'ouvre une fois la clé révoquée" width="100%">
</p>
<p align="center"><sub>Vraie sortie du kit, rejouée par <a href="docs/demo/">docs/demo/run-demo.py</a> (la clé Stripe du scénario est factice).</sub></p>

---

## Pourquoi ce kit ?

| | Pack de prompts classique | kit-vibe-agentique |
|---|---|---|
| Fonctionne dans Claude Code, Codex **et** Copilot | un seul outil | ✅ une source → 3 formats natifs générés |
| Agents d'audit vraiment en lecture seule | « merci de ne rien modifier » | ✅ outils restreints, bac à sable Codex `read-only`, hook de garde Bash |
| Porte de sécurité | aucune | ✅ CLI local + hook Claude Code avant `git push` + GitHub Actions |
| Niveaux de sécurité | aucun | ✅ L1 / L2 / L3 alignés OWASP ASVS 5.0, SAMM 2.0, NIST SSDF 1.1 |
| Protection des secrets | aucune | ✅ `.env` et clés interdits en lecture, `git push --force` et `curl \| sh` refusés |
| Validé et testé | rarement | ✅ `kit validate` + 58 tests automatiques sous Linux, macOS et Windows |
| Qualité du design | « look IA » générique | ✅ équipe design + Impeccable, UI UX Pro Max, frontend-design d'Anthropic, règles d'interface de Vercel |
| Dépendances | variables | ✅ le cœur n'exige que Node.js ≥ 18 (la recherche UI UX Pro Max utilise Python 3) |

## Démarrage rapide

Depuis le dossier de ton projet :

```bash
npx kit-vibe-agentique init
```

Pour simplement l'essayer dans Claude Code, installe-le comme plugin (agents, skills et commandes deviennent `/kit-vibe-agentique:…`) :

```text
/plugin install kit-vibe-agentique --marketplace Chouchoula/kit-vibe-agentique
```

Le hook du plugin bloque déjà les commandes dangereuses et Strix sans autorisation, mais le profil de sécurité, la porte de livraison et le verrou en lecture seule des commandes shell des auditeurs viennent avec `init` : pour un vrai projet, utilise `npx kit-vibe-agentique init`.

Ou depuis une copie du dépôt :

```bash
git clone https://github.com/Chouchoula/kit-vibe-agentique.git
cd kit-vibe-agentique

# macOS / Linux / Git Bash
./install.sh --project ../mon-app --level L2

# Windows PowerShell
.\install.ps1 -Project ..\mon-app -Level L2
```

Ouvre ensuite `mon-app` dans ton outil IA et tape **`/demarrer`**.

**Version anglaise** : ajoute `--lang en` (ou `-Lang en` sous PowerShell). Agents, commandes (`/start`, `/review`, `/ship`…) et skills sont alors installés en anglais. Le choix est mémorisé dans `kit.config.json` et conservé par `--update`.

Sans argument, l'installateur pose les questions une par une. Il n'écrase jamais tes fichiers : si `AGENTS.md`, `.claude/settings.json` ou `CLAUDE.md` existent déjà, il dépose une version `*.kit.*` à côté, à fusionner.

## Ce que tu obtiens

- **Coordination** : `orchestrateur` (plan, délégation, intégration, tests, revue, porte de sécurité).
- **Équipe dev** : `architecte`, `developpeur-backend-api`, `developpeur-frontend-mobile`, `ingenieur-base-donnees`, `ingenieur-devops`, `qa-test`, `reviewer-code` (lecture seule).
- **Équipe design** : `directeur-artistique` (direction visuelle, `DESIGN.md`, jetons), `designer-ux` (parcours, wireframes), `designer-ui` (écrans web soignés), `designer-mobile` (écrans mobiles, hors-ligne, paiement mobile), `redacteur-ux` (textes d'interface), `auditeur-design` (note sur 100, lecture seule), `testeur-experience` (**lancé automatiquement** quand une app ou un écran est créé : scanner d'expérience, parcours Playwright par profil d'utilisateur, panel d'utilisateurs simulés, motifs trompeurs).
- **Skills design tierces intégrées** (non modifiées, licences conservées) : [Impeccable](https://github.com/pbakaus/impeccable), [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [frontend-design](https://github.com/anthropics/skills) d'Anthropic, [web-design-guidelines](https://github.com/vercel-labs/agent-skills) de Vercel. Voir [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Équipe sécurité** : `auditeur-securite` (chef d'équipe), `threat-modeler`, `security-architect`, `sast-auditor`, `dependency-auditor`, `secrets-auditor`, `api-security-auditor`, `database-security-auditor`, `dast-pentest-auditor` (tous en lecture seule), puis `security-remediator` et `security-report-auditor`.
- **Commandes** : `/demarrer`, `/planifier`, `/implementer`, `/design`, `/design-system`, `/polir`, `/critique-design`, `/revue`, `/debug`, `/audit-securite`, `/securiser` (les 26 points de sécurité), `/corriger-securite`, `/livrer`, `/statut`, `/tester-skills`, `/ameliorer-agent`, `/tester-experience` (et `/impeccable` dans Claude Code).
- **62 skills** : 4 skills sur le comportement des utilisateurs (ce qu'ils aiment et pourquoi ils partent, tests d'expérience automatiques, et `founder-consumer` + `founder-pricing` de [founder-skill](https://github.com/Jakeschincariol/founder-skill) par Jake Schincariol, MIT), 12 skills design (fondamentaux UI, utilisabilité, application mobile, sites et landing pages, système de design, critique, rédaction UX, mouvement + les 4 skills tierces), puis cadrage, planification, architecture, conception d'API, **authentification des comptes** (Better Auth ou services gérés, Argon2id, sessions et cookies sûrs, clés d'accès et double authentification, mot de passe oublié, limitation des tentatives, routes admin verrouillées), **téléversement de fichiers** (taille et type vérifiés sur le contenu réel, stockage privé et URL signées, ré-encodage des images), **notifications push** (FCM HTTP v1, APNs, Expo, Web Push, moment de la demande, nettoyage des jetons, contenu sans donnée sensible), **e-mails transactionnels** (réinitialisation de mot de passe, liens magiques, reçus : SPF, DKIM, DMARC, file d'envoi, rebonds, jetons sûrs, avec un scanner intégré), **paiements via agrégateurs** (cartes, portefeuilles et mobile money dans le monde entier : Stripe, Adyen, PayPal, Flutterwave, Paystack, pawaPay, CinetPay, dLocal, Antom/Alipay+, Razorpay, Mercado Pago…, avec un scanner intégré), implémentation, tests, débogage, revue, accessibilité, performance, observabilité, migrations, Git, déploiement, orchestration, ingénierie des prompts, 13 skills sécurité (dont calibration de la gravité, vérification des correctifs et points de contrôle Supabase, Firebase, NestJS, Next.js) et les 9 skills de Strix (tests d'intrusion par agents IA, verrouillés par l'autorisation du profil ; modules d'attaque internes non intégrés).

Liste détaillée : [docs/INVENTORY.md](docs/INVENTORY.md).

## Exemples de demandes

- `/demarrer Ajouter l'annulation de commande pour les clients`
- `/design Application Moziki de gestion de tontines`
- `/critique-design app/(tabs)/index.tsx`
- `/audit-securite src/payments`
- `/revue main`
- « Analyse ce dépôt et propose les 5 corrections prioritaires sans modifier les fichiers. »
- « Implémente la validation des DTO NestJS et ajoute les tests. »
- « Examine les migrations Prisma sans les appliquer. »

## La porte de sécurité

`node .kit/kit.mjs scan` lance gitleaks, Semgrep, OSV-Scanner et Trivy s'ils sont installés, **sinon leurs images Docker officielles**, plus trois scanners intégrés (sans installation). Un passage dédié de gitleaks lit aussi **tout l'historique Git**. Paiements : clé secrète de paiement dans l'application ou le navigateur, secret dans une variable `NEXT_PUBLIC_`/`EXPO_PUBLIC_`, notification de paiement non vérifiée, montant fourni par le client, absence d'idempotence. E-mails : clé d'envoi dans le code client ou une variable publique, lien de réinitialisation construit depuis l'en-tête `Host`, énumération des comptes dans « mot de passe oublié », jeton non cryptographique. Durcissement (21 règles, DUR001 à DUR021) : mode debug en production, CORS ouvert, cookies non sécurisés, SQL construit par concaténation, HTML brut (XSS), hachage faible des mots de passe, fichiers et secrets exposés dans les dossiers publics, téléversement sans limite, en-têtes de sécurité ou HSTS absents, pas de limite de requêtes, routes admin sans contrôle, pas de protection CSRF, variables d'environnement non documentées, paquets inutilisés, fichiers `.env` suivis ou passés par Git et secrets restés dans l'historique (valeurs jamais recopiées dans le rapport). `/securiser` relie chacun des 26 points de [docs/CHECKLIST-SECURITE.md](docs/CHECKLIST-SECURITE.md) à un agent, une skill et un contrôle, puis rapporte et corrige avec des tests — voir l'[audit de la mini boutique](examples/mini-boutique/AUDIT-SECURITE.md).

Avec Copilot, le même garde-fou s'applique grâce au hook `.github/hooks/kit-guard.json` et aux hooks propres aux agents en lecture seule.

Le profil (`security/security-profile.json`) fixe ce qui bloque la livraison :

| Règle | L1 | L2 | L3 |
|---|---|---|---|
| Secret exposé | bloque | bloque | bloque |
| Critique confirmé | bloque | bloque | bloque |
| Élevé confirmé | avertit | bloque | bloque |
| Critique non confirmé | avertit | avertit | bloque |
| Exception sans approbateur ou expirée | bloque | bloque | bloque |

Elle s'applique à trois endroits : `node .kit/kit.mjs gate` en local, le hook Claude Code avant chaque `git push` ou déploiement, et le workflow `kit-security-gate.yml` sur chaque pull request. Détails : [security/SECURITY-LEVELS.md](security/SECURITY-LEVELS.md).

## Le CLI « Agent Command Center »

```bash
node .kit/kit.mjs status     # tableau de bord
node .kit/kit.mjs doctor     # diagnostic de l'environnement
node .kit/kit.mjs security   # afficher / changer L1-L2-L3
node .kit/kit.mjs scan       # lancer les scanners installés
node .kit/kit.mjs gate       # porte de livraison (code 1 si bloqué)
node .kit/kit.mjs init <dir> # équiper un projet (--update pour rafraîchir)
node .kit/kit.mjs build      # régénérer les 3 formats d'agents
node .kit/kit.mjs validate   # vérifier tout le kit
```

## Documentation

- [Installation détaillée](docs/INSTALLATION.md)
- [Workflow recommandé](docs/WORKFLOW.md)
- [Architecture du kit et personnalisation](docs/ARCHITECTURE.md)
- [Scanners de sécurité](security/TOOLS.md)
- [Connect Tool (facultatif)](docs/CONNECT-TOOL.md)
- [Application d'exemple : mini boutique](examples/mini-boutique/README.md)
- [Exemple de rapport d'audit](examples/rapport-audit-exemple.md)
- [Ressources design (livres, chaînes, référentiels)](docs/DESIGN-RESSOURCES.md)
- [Vidéos et cours étudiés pour améliorer les agents](docs/SOURCES-APPRENTISSAGE.md)
- [Licences des skills tierces](THIRD_PARTY_NOTICES.md)

## Limites assumées

- Les agents IA et les scanners produisent des faux positifs et des oublis : le kit ne déclare jamais une application « certifiée », « conforme » ou « sécurisée ».
- Le hook de garde est un filet de sécurité qui s'ajoute aux règles de permissions ; ce n'est pas un bac à sable.
- Les tests de sécurité actifs exigent une autorisation écrite, délimitée et datée dans le profil.

## Contribuer

**Première contribution ? Tu es le bienvenu, aucune expérience n'est nécessaire.** Le français et l'anglais conviennent.

- **Choisir une tâche** : [dix tâches prêtes à prendre](docs/PREMIERES-CONTRIBUTIONS.md) (cas de déclenchement, règles de scanner, traductions, nouvelles skills) et l'étiquette [`good first issue`](https://github.com/Chouchoula/kit-vibe-agentique/labels/good%20first%20issue).
- **Commencer en 15 minutes** : copie du dépôt (fork), `npm run check` (rien à installer), modification, pull request — pas à pas dans [CONTRIBUTING.fr.md](CONTRIBUTING.fr.md).
- **Nouvelle skill, nouvel agent ou nouvelle commande** : `node .kit/kit.mjs new skill <nom>` crée le squelette en français et en anglais ; `validate` le refuse tant que tout n'est pas écrit.
- **De l'aide** : ouvre ta pull request en brouillon et pose ta question dedans. Un mainteneur répond sous une semaine, et ton premier ticket ou ta première pull request reçoit un message d'accueil.

Signaler une vulnérabilité : [SECURITY.md](SECURITY.md) (jamais dans un ticket public).

## Licence

[MIT](LICENSE) © 2026 Chouchoula et contributeurs. Si le kit t'aide, ajoute une ⭐ : c'est ce qui permet aux autres de le trouver.
