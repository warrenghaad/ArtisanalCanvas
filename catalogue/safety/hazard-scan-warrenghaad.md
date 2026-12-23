# Hazard scan

Ref origin/warrenghaad. Scope: all tracked files.

This is a pattern search. It lists candidates for review, including false alarms, and cannot prove anything is safe. See `catalogue-kit/SAFETY.md`.

**2 finding(s) in 1 file(s), 0 blocking.** By kind: spawns-agents-or-schedules 2. On the allowlist: 0.

## For review

| File | Lines | Kind | Why | First example |
|---|---|---|---|---|
| `script/test-scene-browser.mjs` | 4 (+1 more) | spawns-agents-or-schedules | Starts processes, agents or schedules that could run on their own. | `import { spawn } from "node:child_process";` |

