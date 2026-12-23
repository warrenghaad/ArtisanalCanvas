# Template task 5: auto layout, the remaining layouts, card stack, carousel

- **Layer:** template
- **File budget:** 20 new files
- **Skills:** `etextbook-template-build`, `layout-harvest-and-selection`, `interaction-selection`, `storybook-stories`
- **Branch:** `replit/template-task-5`

## Goal

Make the template choose its own layouts, and say why. Build the other eleven item layouts, the chapter views, the card stack and the carousel.

## Build exactly these

- **Auto layout:** `LayoutEngine`, `WhyThisLayout` and `LayoutPicker`. **`LayoutEngine` calls `chooseLayout`, `chooseChapterLayout` and `interactionsFor` from `catalogue-kit/schema/layout-rules.ts` and never copies or changes the rules.** A pin is saved into the content as `layoutPin`, with `Provenance` (`by: "owner"`).
- **Layouts:** components for L02–L12, named in `LAYOUTS.md`.
- **Chapter views:** `CardGrid` (C01), `StackReview` (C02), `ItemCarousel` (C03). Take the stack behavior from the Card Stack (only as `IMPORT_MAP.md` allows), rewritten for these components.

Functions covered: T13–T15, T32–T35, T42–T44.

## Steps

1. Build the components above.
2. Stories:
   - each layout with sample content that triggers it;
   - a "Why this layout" story for each rule source (rule, pin, fallback);
   - the picker, previewing alternatives;
   - stack: first, last, single item, reduced motion;
   - carousel: 1 item and 12 items.
3. Do a keyboard-only walk-through (T42): overview → chapter → reading page → stack → carousel. Write down each step in the report.
4. Take screenshots again with `story-screenshots`.

## Not allowed

- Adding or changing rules or layouts without the owner's approval. Propose them instead.
- Any change outside the template folders.

## Done looks like

- `check-template.ts functions` reports only T36–T41 as missing.
- `check-template.ts layout-coverage` passes.
- `check-template.ts collection` on the sample shows every item layout L01–L12 chosen at least once.
- `story-screenshots` is clean.
- `scan-hazards` and `scope` pass.

## Stop

Report with the contact sheet and the keyboard walk-through, push, and stop.
