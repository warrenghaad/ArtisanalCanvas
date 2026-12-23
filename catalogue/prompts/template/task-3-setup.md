# Template task 3: set up Storybook, folders and sample content

- **Layer:** template
- **File budget:** 20 new files
- **Skills:** `etextbook-template-build`, `storybook-stories`
- **Branch:** `replit/template-task-3`

## Goal

Put the workshop in place: Storybook as dev-only tooling, the folders from `COMPONENTS.md`, and a sample collection that uses every block type. No components yet beyond one smoke-test story.

## Read

- `catalogue-kit/SAFETY.md`
- `catalogue-kit/template/BUILD_DIRECTIONS.md` (Packages, Scripts, Folders), `COMPONENTS.md`, `TEMPLATE_SPEC.md` §1
- `catalogue-kit/schema/template.ts`

## Steps

1. Add the Storybook packages from `BUILD_DIRECTIONS.md` as **dev dependencies**, plus `sharp` (for `prepare-images.ts`) and `playwright` (for `story-screenshots.ts`). Add the `storybook` and `build-storybook` scripts. Add `storybook-static/` to `.gitignore`. Don't change `dev`, `build` or `start`.
2. Create `.storybook/main.ts` and `preview.ts`. Make the repo's `@/` path alias and Tailwind styles work inside Storybook. Turn on the a11y add-on.
3. Create the folder skeleton from `COMPONENTS.md`, with `index.ts`, `README.md` and `SOURCES.md` (copy the decisions from `IMPORT_MAP.md`).
4. Write `sample/sample-collection.json` with neutral subjects, for example a short guide to drawing a cube and a short guide to color mixing:
   - every item `"sample": true`;
   - **every block type used at least once**;
   - at least 2 chapters;
   - images that are real photos, simple diagrams or Figma exports, never AI-generated, each with its origin label and a focal point.
5. Write one smoke-test story (`Template/Smoke`) that renders the collection title, to prove Storybook works.

## Not allowed

- Any change to app routes, pages, the server, or the database.
- Building the template components. That's task 4.

## Done looks like

- `npm run build-storybook` succeeds.
- `npm run dev` and `npm run build` behave exactly as before.
- `npx tsx catalogue-kit/scripts/check-template.ts collection client/src/catalogue-template/sample/sample-collection.json` passes, and its "block types used" line lists all 14.
- `scan-hazards` and `scope` pass, and you report the new-file count.

## Stop

Report, push, and stop.
