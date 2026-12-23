# Build directions: the adaptive eTextbook template

How Replit builds the template, in phases, each ending at a stop. **Read `catalogue-kit/SAFETY.md` first.** This file describes the build. Only the task the owner gives you authorizes work, and only the phase that task names.

## What gets built

A reusable eTextbook template, seen only in Storybook. It:

- shows any collection of chapters and items (`schema/template.ts`);
- picks a layout and interactions for each item and chapter from the libraries, with a stated reason (`schema/layout-rules.ts`, `LAYOUTS.md`, `INTERACTIONS.md`);
- shows every content block type;
- places images into each card shape from a focal point, with a placement editor;
- shows AI and agent suggestions as suggestions, which the owner can accept, edit or reject.

It knows nothing about functionality catalogues or ArtisanalCanvas. Tier 2 maps onto it through `schema/adapter.ts`.

## Who does what

| Who | Does |
|---|---|
| Replit | Combines the Figma eTextbook and the Card Stack into the template: runs the research, fills the import map, builds the components, layouts, editor and stories, takes screenshots |
| Claude | Wrote these specs, rules, tools and prompts; reviews each stop as the adversary (`SAFETY.md` Rule 3) |
| Owner | Approves each stop, and any new layout, interaction or decision |

## Phases (one template task each)

| Task | Phase | Layer | File budget | Ends with |
|---|---|---|---|---|
| 1 | Research the functionality needs (agent A) → `catalogue/template-work/needs-brief.md` | template | 3 | Owner reviews the needs brief |
| 2 | Import and harvest: fill `IMPORT_MAP.md`; update `LAYOUTS.md` and `INTERACTIONS.md` | template | 5 | Claude reviews; owner approves new layouts |
| 3 | Setup: Storybook, folders, sample content | template | 20 | Quick check |
| 4 | Core: pages, chapter views, block renderers, `LayoutFrame` | template | 20, plus a second 20 with the owner's OK | Review |
| 5 | Auto layout, card stack, carousel, the remaining layouts | template | 20 | Review |
| 6 | Images and suggestions: crops, placement editor, suggestion review; research agent B on the sample | template | 20 | Review |
| 7 | Final check: every tool, the report, the contact sheet | template | 5 | Claude reviews, then the owner approves |

A file budget is the number of **new** files the task may create. Stop and ask before going over it.

## Folders and names

- **Components:** exactly as in `COMPONENTS.md`, under `client/src/catalogue-template/`.
- **Storybook config:** `.storybook/main.ts` and `.storybook/preview.ts`.
- **Working notes, research briefs, screenshots and reports:** `catalogue/template-work/`.
  - `needs-brief.md` (agent A)
  - `content-needs.md` (agent B)
  - `screenshots/` and `contact-sheet.png` (story-screenshots)
  - `media-suggestions.json` (analyze-media)
  - `task-<n>-report.md`
- **Reviews:** `catalogue/reviews/template-task-<n>-round-<k>.md`.

## Packages

- **Storybook** (dev only): `storybook`, `@storybook/react-vite`, `@storybook/addon-essentials`, `@storybook/addon-a11y`, `@storybook/addon-designs`. Use one major version for all of them.
- **Images** (dev only): `sharp`, for `prepare-images.ts`.
- **Screenshots** (dev only): `playwright`, for `story-screenshots.ts`.
- **Already present:** React, `@/components/ui/*`, `lucide-react`, `framer-motion`, `zod`, `openai`, `tsx`.
- **No others** without the owner's OK. `dev`, `build` and `start` must not change.

## Scripts to add to `package.json`

```json
"storybook": "storybook dev -p 6006",
"build-storybook": "storybook build -o storybook-static"
```

Add `storybook-static/` to `.gitignore`.

## Tools (run them; don't rewrite them)

| Tool | When |
|---|---|
| `scan-hazards.ts` | Before every report |
| `check-template.ts collection <file>` | After changing sample content |
| `check-template.ts functions` | From task 4 on |
| `check-template.ts layout-coverage` | After any change to layouts or interactions |
| `check-template.ts scope --base origin/main` | Before every report |
| `prepare-images.ts <manifest> <outDir>` | Task 6, on the sample images |
| `analyze-media.ts <image>…` | Task 6, at most 10 images per run |
| `story-screenshots.ts --static storybook-static <outDir>` | Tasks 4–7 |
| `validate.ts catalogue` | Before every report |

All of them are in `catalogue-kit/scripts/` and run with `npx tsx`.

## Rules for every phase

- **Only the folders above change.** `check-template.ts scope` lists anything else. App routes, existing pages, the server and the database never change.
- **Sample content only:** neutral subjects (not ArtisanalCanvas, not functionality), every item `"sample": true`. Use real photos, simple diagrams, or Figma exports, never AI-generated images.
- **No invented numbers.** Counts are real tallies.
- **Images:** crop, resize, rotate, straighten. Background removal is allowed only on diagrams and illustrations. No generative fill and nothing that adds content. Every edit is recorded, and the origin label stays.
- **AI output is a suggestion**, labelled with `Provenance` (`by: "vision-ai"`, `state: "suggested"`), until the owner accepts it. It is never fed back in as input.
- **Accessibility:** every function works by keyboard and by single tap; see `INTERACTIONS.md`.

## Where to stop

At the end of each task, report in the standing format, then stop. Finishing a task doesn't start the next one.
