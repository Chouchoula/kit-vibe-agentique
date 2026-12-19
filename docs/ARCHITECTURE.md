# Architecture du kit

## Principe : une source, plusieurs formats
Chaque outil IA attend ses agents dans un format différent. Les maintenir à la main en triple garantit qu'ils divergent. Le kit garde **une seule source** et génère le reste.

```mermaid
flowchart LR
  subgraph Source["Source (à modifier)"]
    A[.kit/agents/*.md]
    C[.kit/commands/*.md]
    S[.agents/skills/*/SKILL.md]
  end
  B((node .kit/kit.mjs build))
  A --> B
  C --> B
  S --> B
  B --> CA[.claude/agents]
  B --> CC[.claude/commands]
  B --> CS[.claude/skills]
  B --> XA[.codex/agents]
  B --> GA[.github/agents]
  B --> GP[.github/prompts]
  B --> INV[docs/INVENTORY.md]
```

`node .kit/kit.mjs validate` (et la CI) échoue si un fichier généré ne correspond plus à sa source.

## Arborescence
```
.kit/
  kit.mjs              CLI (aucune dépendance)
  lib/                 build, validate, gate, security, init, status
  hooks/guard.mjs      hook PreToolUse de Claude Code
  agents/              source des 25 agents
  commands/            source des 13 commandes
  overrides/           variantes Claude Code de skills tierces
  vendor.json          skills tierces : source, commit, licence
  templates/           CLAUDE.md et workflow installés dans les projets
.agents/skills/        42 skills (format ouvert Agent Skills, lu par Codex, Copilot, OpenCode)
.claude/               agents, commandes, skills générés + settings.json (permissions, hook)
.codex/agents/         agents Codex générés (TOML)
.github/agents/        agents Copilot générés ; .github/prompts : commandes Copilot
security/              profil, niveaux, outils, exemple de constats, rapports
tests/                 tests automatiques (node --test)
```

## Skills tierces (`.kit/vendor.json`)
Quatre skills de design open source sont intégrées **sans modification** à une version figée : `impeccable`, `ui-ux-pro-max`, `frontend-design`, `web-design-guidelines`. Chacune garde sa licence dans son dossier ; `THIRD_PARTY_NOTICES.md` les récapitule. Quand un projet publie une variante propre à Claude Code (chemins `.claude/...`, commande `/impeccable`), elle est rangée dans `.kit/overrides/claude-skills/<nom>` et `build` la copie dans `.claude/skills` à la place de la version générique.

Mettre à jour une skill tierce : récupérer la nouvelle version depuis sa source, remplacer le dossier, mettre à jour le commit dans `.kit/vendor.json`, puis `node .kit/kit.mjs build && node .kit/kit.mjs validate`.

## Format d'un agent source
```markdown
---
name: mon-agent                 # = nom du fichier
description: Ce qu'il fait. À utiliser quand…   # décide quand l'outil le choisit
category: dev                   # coordination | dev | design | security
access: read-only               # read-only | write
delegates: false                # true : peut lancer d'autres agents
color: blue
skills: [revue-code, tests-qualite]
---

## Mission
## Avant d'agir
## Méthode
## Livrable
## Limites
```
Les règles communes (secrets, lecture seule, sécurité) sont ajoutées automatiquement à la fin de chaque agent.

## Ce que `access: read-only` produit réellement
| Outil | Effet |
|---|---|
| Claude Code | `tools` sans Edit/Write, `disallowedTools: Edit, Write, NotebookEdit`, hook `guard.mjs --read-only` sur Bash |
| Codex | `sandbox_mode = "read-only"` |
| GitHub Copilot | `tools: [read, search, execute, web, todo]` (pas `edit`) |

## Porte de sécurité
`security/security-profile.json` (niveau et règles) + `security/findings.json` (constats suivis) + `security/reports/*.sarif` (scanners) → `kit gate` → code 0 (ouverte) ou 1 (bloquée). Utilisée par le CLI, le hook avant `git push` et le workflow GitHub Actions.

## Installation dans un projet
`kit init <dossier>` copie les fichiers gérés par le kit et ne remplace jamais `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json` ni le workflow existants (une version `*.kit.*` est déposée à côté). `--update` rafraîchit uniquement les fichiers gérés par le kit ; le profil sécurité est conservé.
