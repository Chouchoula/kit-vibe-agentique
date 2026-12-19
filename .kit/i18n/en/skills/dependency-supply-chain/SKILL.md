---
name: dependency-supply-chain
description: Audit dependencies and the software supply chain - known vulnerabilities (CVEs) and their reachability, lockfiles, abandoned or suspicious packages, typosquatting, install scripts, licences, SBOM, pinned CI actions. Use during an audit or before adding a dependency.
---

# Dependencies and supply chain

## Tools (read-only)
| Ecosystem | Command |
|---|---|
| Multi-language | `osv-scanner scan source -r .` · `trivy fs --scanners vuln .` · `node .kit/kit.mjs scan --only osv-scanner,trivy` |
| JavaScript | `npm audit --omit=dev --json` · `pnpm audit` · `yarn npm audit` |
| Python | `pip-audit` |
| PHP | `composer audit` |
| Ruby | `bundle audit check` |
| Go | `govulncheck ./...` (analyses reachability) |
| Rust | `cargo audit` |

Never run `npm audit fix`, an upgrade or an install during the audit.

## Procedure
1. **Inventory** of manifests and lockfiles; a project without a lockfile is a finding.
2. **Vulnerabilities**: for each high/critical CVE, determine:
   - production or development dependency;
   - whether the vulnerable function is actually called (reachability);
   - exposure (network input, user data);
   - fixed version available and any breaking change.
3. **Health**: last release, number of maintainers, archived repository, deprecated packages.
4. **Provenance**: names close to popular packages, unofficial registries, unpinned Git dependencies, unexpected `preinstall`/`postinstall` scripts.
5. **Licences**: GPL/AGPL in a proprietary product, packages without a licence.
6. **CI**: GitHub actions pinned (version or SHA), tokens with minimal permissions, Dependabot or Renovate configured.
7. **SBOM** (level L3): CycloneDX or SPDX generated at every build (`syft`, `cyclonedx-npm`, `trivy fs --format cyclonedx`).

## Prioritisation
Critical and reachable in production > high and reachable > critical not reachable > development dependency. A non-reachable CVE still has to be fixed, with less urgency.

## Before adding a dependency
Real need? Native alternative? Activity and maintainers? Size? Licence? Known vulnerabilities? Number of transitive dependencies?

## Deliverable
Table (package, version, CVE, severity, reachability, fixed version, effort), findings in the team's format, ordered upgrade plan.
