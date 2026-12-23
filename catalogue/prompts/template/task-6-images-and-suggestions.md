# Template task 6: image placement, vision suggestions, and content needs

- **Layer:** template
- **File budget:** 20 new files
- **Skills:** `image-preparation`, `etextbook-content-needs` (research agent B), `storybook-stories`
- **Branch:** `replit/template-task-6`

## Goal

Make images card-ready without losing where they came from. Show AI suggestions as suggestions, and check the sample content for what it's missing.

## Build exactly these

- **Media:** `CroppedImage`, `ImagePlacementEditor`, `EditRecord`
- **Suggestions:** `SuggestionBadge`, `SuggestionReview`

Functions covered: T36–T41.

## Steps

1. **Crops:** write `catalogue/template-work/images-manifest.json`, listing the sample images with their focal points and safe areas. Then run:

   ```
   npx tsx catalogue-kit/scripts/prepare-images.ts catalogue/template-work/images-manifest.json client/src/catalogue-template/sample/crops
   ```

   Put the crop paths into the sample's `media.crops`.
2. **Placement editor:** focal point, safe area and per-shape zoom. Buttons, arrow keys and dragging all work. It previews every card shape side by side and saves to `media.placement` with `Provenance`.
3. **Vision suggestions:** run analyze-media on at most 10 sample images:

   ```
   npx tsx catalogue-kit/scripts/analyze-media.ts <images…> --out catalogue/template-work/media-suggestions.json
   ```

   Show its captions, alt text, focal points and missing blocks in stories, through `SuggestionBadge` and `SuggestionReview`. They stay labelled "Suggested" until accepted. If the OpenAI key doesn't work, say so in the report and use a hand-written example file marked `"illustrative": true`.
4. **Content needs (agent B):** run the `etextbook-content-needs` skill on the sample collection. Write `catalogue/template-work/content-needs.md`: per item and chapter, which layout and interactions fit, what information is missing, and which images need preparing. It's a set of proposals for the owner.

## Not allowed

- Generative fill, or any edit that adds content. Background removal is allowed only on diagrams and illustrations.
- Feeding `media-suggestions.json` or `content-needs.md` into any generator, or treating them as facts.
- Running `analyze-media` on more than 10 images, or more than once per image without the owner's OK.

## Done looks like

- `check-template.ts functions` reports nothing missing.
- `check-template.ts collection` passes, with the crops recorded.
- Every suggestion visible in the stories carries the "Suggested" label.
- `scan-hazards` and `scope` pass.

## Stop

Report, push, and stop.
