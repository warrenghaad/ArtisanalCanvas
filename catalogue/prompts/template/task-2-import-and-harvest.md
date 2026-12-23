# Template task 2: import the design sources and harvest layouts

- **Layer:** template
- **File budget:** 5 new files
- **Skills:** `design-source-import`, `layout-harvest-and-selection`, `interaction-selection`
- **Branch:** `replit/template-task-2`

Before pasting, the owner adds the Figma eTextbook link here: `{{FIGMA_ETEXTBOOK_URL}}`

## Goal

Find out exactly what the **Figma eTextbook** and the **Card Stack** contain, and map every piece to the libraries. You are the one who combines the two sources into the template; this task records what there is to combine. Don't build yet.

## Read

- `catalogue-kit/SAFETY.md`
- `catalogue-kit/template/IMPORT_MAP.md`, `LAYOUTS.md` (especially §2, "How to amass layouts"), `INTERACTIONS.md`, `COMPONENTS.md`
- `catalogue/template-work/needs-brief.md`, as approved by the owner
- The skills

## Steps

1. **Card Stack:** unzip `attached_assets/Card_Stack_(Community)_2_….zip` into a scratch folder **outside the repository**. Record its license and dependencies in `IMPORT_MAP.md` **before** copying anything. If the license doesn't allow reuse, stop and tell the owner.
2. **Figma eTextbook:** walk every page, down to frames, components, variants and interactions. Make one row per distinct thing in `IMPORT_MAP.md`, with its node link. Mark anything you can't open as `inaccessible`.
3. **ArtisanalCanvas pages:** look at `client/src/pages/` (read only) for layout ideas worth keeping. Don't touch these files.
4. **Harvest** layouts by `LAYOUTS.md` §2. Fill in each layout's **Source** line, and record new candidates, merges and gaps in `IMPORT_MAP.md`.
5. **Interactions:** do the same in `INTERACTIONS.md`. If a source shows an interaction the library lacks, add it to the "New layouts or interactions found" table as a proposal.
6. If the owner approved new layouts or interactions in the needs brief, add them to `LAYOUTS.md` / `INTERACTIONS.md` **and** `catalogue-kit/schema/layout-rules.ts`, each with a rule. Then run `layout-coverage`.

## Output

- `IMPORT_MAP.md` filled in.
- `LAYOUTS.md` and `INTERACTIONS.md` updated.
- Exported frame images for reference in `catalogue/template-work/frames/`, at most 4 files. Link to the rest of the frames instead of exporting them.

## Not allowed

- Changing the Figma files or the zip.
- Copying Card Stack code before its license is recorded.
- Adding layouts or interactions the owner hasn't approved. Put them in the proposals table instead.
- Building components.

## Done looks like

- Every Figma page has a row, or is marked inaccessible.
- The Card Stack license and dependencies are recorded.
- `npx tsx catalogue-kit/scripts/check-template.ts layout-coverage` passes.
- `scan-hazards` and `scope` pass.

## Stop

Report, push, and stop. Claude reviews the import map; the owner approves any new layouts.
