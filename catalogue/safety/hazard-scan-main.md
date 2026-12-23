# Hazard scan

Commit ce6c4f7. Scope: all tracked files.

This is a pattern search. It lists candidates for review, including false alarms, and cannot prove anything is safe. See `catalogue-kit/SAFETY.md`.

**64 finding(s) in 13 file(s), 0 blocking.** By kind: output-feeds-input 55, rag-execution 5, external-canon-source 1, unbounded-generation 3. On the allowlist: 17.

## For review

| File | Lines | Kind | Why | First example |
|---|---|---|---|---|
| `.codex/agents/canon-keeper.toml` | 1 | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `name = "canon_keeper"` |
| `attached_assets/Pasted--Line-All-Richie-Project-Space-Instruction-Set-and-Lear_1780458422508.txt` | 62 | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `2. Treat that summary as the canonical ledger delta ready to append to SESSION_LEDGER.md.` |
| `attached_assets/Pasted-My-Primary-Goals-and-Feature-Wishlist-I-m-building-this-Curriculum-Content-Management-Lesson-Plan-1760867011231_1760867011232.txt` | 11 | rag-execution | Ingests material and generates from it, or generates on its own. | `Mass Ingestion: Ability to upload and organize a huge research library (~30GB+), including PDFs, ePubs, images, and various doc types, quickly and painlessly.` |
| `docs/CODEX_SWARM_DIRECTIONS.md` | 52 (+2 more) | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `### Canon Keeper` |
| `docs/PRIMITIVE_CELL_STUDIO.md` | 39 (+3 more) | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `canonClerk.ts                # assigns lifecycle status` |
| `docs/PRISM_CONTRACT_DOSSIER_GRAPHNODE_TO_RWI.md` | 341 | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `"canon_keeper",` |
| `docs/agentic-flows/canonforge-cli-architecture.md` | 1 (+37 more) | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `# CanonForge CLI Architecture` |
| `docs/agentic-flows/canonforge-cli-architecture.md` | 5 (+2 more) | rag-execution | Ingests material and generates from it, or generates on its own. | `CanonForge is a local CLI and agentic editing system for turning ingested material into organized documents, concept structures, schemas, and controlled repo pa` |
| `docs/agentic-flows/canonforge-cli-architecture.md` | 612 | external-canon-source | Names a source of truth that may live outside the repository. | `obsidian_vault.py` |
| `scripts/create-etextbook-structure.js` | 225 | unbounded-generation | Uses a random number to decide how many things to create. | `const numPages = Math.floor(Math.random() * 6) + 10; // 10-15 pages` |
| `scripts/create-etextbook-structure.js` | 318 | rag-execution | Ingests material and generates from it, or generates on its own. | `// Recursively create structure` |
| `server/studio/agents/canonClerk.ts` | 3 (+2 more) | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `// Canon Clerk: decides the lifecycle status for a generated image based on the` |
| `server/studio/agents/critiqueAgent.ts` | 17 | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `// so the Canon Clerk won't promote it on metadata alone.` |
| `server/studio/swarm.ts` | 15 (+1 more) | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `import { canonClerk } from "./agents/canonClerk";` |
| `shared/schema.ts` | 341 | output-feeds-input | A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in. | `// not manifest metadata alone. The Canon Clerk refuses to promote to` |
| `scripts/create-etextbook-structure.js` | - | unbounded-generation | Could turn its own outputs into inputs. Check it has fixed inputs and a fixed number of outputs. | `lists files and writes files` |
| `etextbooks/content` | - | unbounded-generation | Many empty files: the footprint of a file generator. | `31208 empty tracked files` |

