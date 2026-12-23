# Template task 4: build the core

- **Layer:** template
- **File budget:** 20 new files. Ask the owner before using a second 20.
- **Skills:** `etextbook-template-build`, `storybook-stories`
- **Branch:** `replit/template-task-4`

## Goal

Build the pages, the shared layout frame, the block renderers, and the common pieces, following the Figma frames recorded in `IMPORT_MAP.md`.

## Build exactly these (names from `COMPONENTS.md`)

- **Pages:** `CollectionOverview`, `ChapterOpener`, `ItemReadingPage`, `ReviewSummary`
- **Layout:** `LayoutFrame` and `ReadingColumnLayout` (L01) only. The other layouts come in task 5.
- **Blocks:** `BlockRenderer` and all 14 block renderers
- **Media:** `MediaFrame`
- **Chapter:** `ItemCard`, `ItemList`
- **Common:** `BadgeChip`, `BadgeLegend`, `SampleLabel`, `SearchAndFilters`, `PrevNext`, `CollapsibleSection`, `Position`

Functions covered: T01–T12, T16–T31, plus T43 and T45 for what's built.

## Read

- `catalogue-kit/SAFETY.md`, `TEMPLATE_SPEC.md`, `COMPONENTS.md`, `FUNCTIONS.md`, `INTERACTIONS.md`
- `IMPORT_MAP.md` (which frame each component follows)

## Steps

1. Build each component with the repo's building blocks (`@/components/ui/*`, `lucide-react`, `framer-motion`). Use no tier 2 names.
2. Interactions follow `INTERACTIONS.md`: keyboard and single tap always; drag and swipe only as extras.
3. Stories: the states in `TEMPLATE_SPEC.md` §6 for each component. Each story names its function ids in `parameters.functions`, and embeds its Figma frame through the designs add-on.
4. Take screenshots: `npm run build-storybook`, then `npx tsx catalogue-kit/scripts/story-screenshots.ts --static storybook-static catalogue/template-work/screenshots`.

## Not allowed

- Re-implementing layout choice. That's `LayoutEngine` in task 5, which calls `layout-rules.ts`.
- Changing app routes, pages, the server, or the database.

## Done looks like

- `check-template.ts functions` reports only T13–T15 and T32–T42 as missing. Those come in later tasks.
- `story-screenshots` reports no console errors and no sideways scrolling.
- `npm run build-storybook` and `npm run build` pass.
- `scan-hazards` and `scope` pass.

## Stop

Report with the contact sheet (`catalogue/template-work/screenshots/contact-sheet.png`), push, and stop.
