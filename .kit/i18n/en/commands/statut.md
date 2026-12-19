---
name: status
description: Show the Agent Command Center dashboard - team, security profile, release gate, scanners and Git status.
---
Run `node .kit/kit.mjs status` and present the result in a readable way.
If the generated files are out of sync, propose `node .kit/kit.mjs build`.
If the release gate is blocked, list the blocking findings and the recommended next action.
