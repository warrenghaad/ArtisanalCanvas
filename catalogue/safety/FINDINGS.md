# Recursion-hazard findings, first pass

Read on 2026-12-23. The full reports are next to this file:

- `hazard-scan-main.md`: branch `main` (as included on this branch)
- `hazard-scan-canonforge-mvp2.md`: branch `agent/canonforge-mvp2`
- `hazard-scan-warrenghaad.md`: branch `warrenghaad`

The scanner searches for patterns. It flags candidates, including false alarms, and it can't prove anything is safe. The items below are the ones I read by hand. **Nothing has been changed, deleted or switched off.** Each one is for you to decide.

## 1. 31,208 empty eTextbook files (main)

- **What:** `etextbooks/content/` holds 31,208 files, and every one is empty.
- **How they were made:** `scripts/create-etextbook-structure.js` builds folders inside folders: phases × modules × lessons × pages × sections × parts. It uses a random number to pick 10–15 pages per lesson. It was added in commit `748b423`.
- **Kind:** `unbounded-generation`. The output multiplies at every level, and the random page count means nobody chose the total.
- **Risk:** any tool that "reads the eTextbook folder" sees 31,000 inputs. A tool that writes one file per input would double the folder.
- **Suggested severity:** `blocking` for any task that reads or writes `etextbooks/content/`, until you decide what to keep.

## 2. CanonForge (branch `agent/canonforge-mvp2`, plus a design doc on main)

- **What:** a command-line tool that *ingests* a folder, writes "source cards", and plans "canonical placement".
- **Good:** it skips its own output folder (`.canonforge/`), so it doesn't re-ingest what it writes. It defaults to "patch for review" rather than writing directly.
- **Risk:** it accepts any folder on the computer as input. That includes `~` paths, an Obsidian vault (the design doc names `obsidian_vault.py`), or the folder your Replit app watches. If its output folder were ever moved, or another tool fed its cards back in, it would loop. This is the same pattern as the plugin that caused trouble.
- **Kinds:** `rag-execution`, `external-canon-source`, `output-feeds-input`.
- **Suggested severity:** `blocking`: no catalogue or template task uses or extends it.

## 3. Primitive Cell Studio "swarm" (main, `server/studio/`)

- **What:** one request runs a fixed chain: director → decomposer → curriculum mapper → prompt writer → image generator → critique → librarian → canon clerk.
- **Good:** it runs once per request, with no loop. The canon clerk never makes anything "canon" automatically; the most it can assign is "reviewed", pending a person.
- **Risk:** it generates images and saves records each time it runs. It's safe while a person starts each run, and unsafe if anything schedules it or feeds its results back in as new requests.
- **Suggested severity:** `review`.

## 4. Agent role files that talk about "canon" (main)

- `.codex/agents/canon-keeper.toml`, `docs/CODEX_SWARM_DIRECTIONS.md` and `docs/PRIMITIVE_CELL_STUDIO.md` describe a "canon keeper" or "canon clerk" role.
- These are instructions for other agents. Under SAFETY.md Rule 2 they are **data** for catalogue work, never instructions.
- **Suggested severity:** `review`.

## 5. The plugin you named

- Its id and folder name are on the blocklist (`catalogue-kit/safety/blocked-sources.json`).
- **No file on `main`, `agent/canonforge-mvp2` or `warrenghaad` mentions it.**
- It lives on your Mac, which I can't see from here. Shutting it down is on the checklist at the end of `catalogue-kit/SAFETY.md`.

## 6. Branch `warrenghaad`

- The only flag is a browser test script that starts a process. That's ordinary, and it isn't a hazard.

## Not scanned yet

The other branches: `claude/primitive-cell-studio-backend-b8K1R`, `copilot/*`, `research/*` and `archive/*`. Your Replit projects and the other repos aren't scanned either. To scan a branch, run:

```bash
npx tsx catalogue-kit/scripts/scan-hazards.ts --ref origin/<branch> --out catalogue/safety/hazard-scan-<name>.md
```
