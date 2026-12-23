# Template task 7: final check

- **Layer:** template
- **File budget:** 5 new files
- **Skill:** `template-self-check`
- **Branch:** `replit/template-task-7`

## Goal

Prove the template meets `TEMPLATE_SPEC.md` §8 and every function in `FUNCTIONS.md`, and give the owner one clear picture of it. **Fix nothing new in this task.** List problems; fixing them is a separate task the owner approves.

## Steps

1. Run every tool and record its output:

   ```
   npx tsx catalogue-kit/scripts/scan-hazards.ts
   npx tsx catalogue-kit/scripts/check-template.ts scope --base origin/main
   npx tsx catalogue-kit/scripts/check-template.ts layout-coverage
   npx tsx catalogue-kit/scripts/check-template.ts functions
   npx tsx catalogue-kit/scripts/check-template.ts collection client/src/catalogue-template/sample/sample-collection.json
   npx tsx catalogue-kit/scripts/validate.ts catalogue
   npm run build
   npm run build-storybook
   npx tsx catalogue-kit/scripts/story-screenshots.ts --static storybook-static catalogue/template-work/final
   ```

2. Go through `TEMPLATE_SPEC.md` §8, items 1–7. For each, write pass or fail, with the evidence.
3. Do the keyboard walk-through again (T42) and the phone-width check (T45).
4. Write `catalogue/template-work/final-report.md`:
   - a five-line summary;
   - a table of every function (T01–T45) with pass or fail and its story;
   - every tool's result;
   - the contact sheet;
   - what's not done or not checked;
   - at most three questions for the owner.

## Not allowed

- Changing components in this task.
- Marking anything as passing without evidence.

## Stop

Report, push, and stop. Claude reviews as the adversary (at most two rounds), then the owner decides whether the template is approved.
