---
name: sast-code-review
description: Static security analysis - run Semgrep or CodeQL when installed, manually review dangerous sinks (injections, XSS, SSRF, deserialisation, paths, weak crypto) and sort alerts into confirmed, potential or false positives. Use during an audit or before shipping sensitive code.
---

# Security code review (SAST)

## Tools
| Tool | Command (read-only) |
|---|---|
| Semgrep | `node .kit/kit.mjs scan --only semgrep` or `semgrep scan --config auto --sarif --output security/reports/semgrep.sarif` |
| CodeQL | `codeql database create db --language=<language>` then `codeql database analyze db --format=sarif-latest --output=security/reports/codeql.sarif` |
| Security linters | `eslint-plugin-security`, `bandit -r .` (Python), `gosec ./...` (Go), `brakeman` (Rails) |

Never an automatic-fix option during an audit.

## "Sinks → sources" method
1. Search for dangerous functions (sinks) per language:
   - **SQL/NoSQL injection**: `query(` with concatenation or a template, `raw`, `$queryRawUnsafe`, `$where`, `execute(f"`.
   - **Commands**: `exec`, `execSync`, `spawn(..., {shell:true})`, `os.system`, `subprocess(..., shell=True)`, `Runtime.exec`.
   - **XSS**: `innerHTML`, `outerHTML`, `document.write`, `dangerouslySetInnerHTML`, `v-html`, `|safe`, `{!! !!}`.
   - **SSRF**: an HTTP client called with a URL taken from the request.
   - **Paths**: `fs.readFile`, `open`, `send_file`, extracting archives with a controlled name.
   - **Deserialisation and evaluation**: `eval`, `new Function`, `pickle.loads`, `yaml.load` without `SafeLoader`, `unserialize`, `ObjectInputStream`.
   - **Crypto**: MD5/SHA1 for passwords, `Math.random()` for tokens, fixed IVs, ECB, non-constant-time secret comparison.
   - **Others**: open redirect, catastrophic regexes (ReDoS), XXE, prototype pollution (unprotected recursive `merge`).
2. For each sink, trace back to the source: request parameter, body, header, file, queue message, database fed by a user.
3. Check the intermediate protections: validation, escaping, allow-list, strong typing.
4. Rule: `confirmed` (path demonstrated), `potential` (plausible), `false_positive` (written reason).

## Expected evidence
Redacted code excerpt, source → sink path with files and lines, exploitation condition, impact, CWE, ASVS requirement, proposed fix, retest.

## Rules
A tool result is not a confirmed vulnerability. State the folders analysed and not analysed.
