# Template components

The named React components Replit builds, where each one lives, and the functions (`FUNCTIONS.md`) each one carries. Components take the shapes in `catalogue-kit/schema/template.ts` as props and use no tier 2 field names (no "status" or "evidence"). Names are fixed, so reviews and later repos can find them.

All of them live under `client/src/catalogue-template/`:

```
components/
  pages/      CollectionOverview, ChapterOpener, ItemReadingPage, ReviewSummary
  chapter/    ItemCard, CardGrid, StackReview, ItemCarousel, ItemList
  blocks/     BlockRenderer + one renderer per block type
  layouts/    LayoutFrame + one component per item layout (L01–L12)
  layout/     LayoutEngine, WhyThisLayout, LayoutPicker
  media/      MediaFrame, CroppedImage, ImagePlacementEditor, EditRecord
  suggest/    SuggestionBadge, SuggestionReview
  common/     BadgeChip, BadgeLegend, SampleLabel, SearchAndFilters, PrevNext, CollapsibleSection, Position
stories/      one *.stories.tsx per component
sample/       sample-collection.json, sample images
index.ts      public exports
README.md, SOURCES.md
```

## Pages

| Component | Does | Functions |
|---|---|---|
| `CollectionOverview` | Contents page | T01, T06, T07, T08 |
| `ChapterOpener` | Chapter goal and its items, in the chosen chapter layout | T02, T32 |
| `ItemReadingPage` | One item, in the chosen item layout | T03, T04, T33 |
| `ReviewSummary` | Items by a chosen facet, and items changed since a date | T17 |

## A chapter's items

| Component | Does | Functions |
|---|---|---|
| `ItemCard` | One card | T12, T09 |
| `CardGrid` | C01 | T13 |
| `StackReview` | C02 | T14, T43, T44 |
| `ItemCarousel` | C03 | T15, T43 |
| `ItemList` | C04 | T16 |

## Blocks

`BlockRenderer` takes a `Block` and picks the renderer by `type`. Each renderer works on its own and inside any layout.

| Component | Block | Functions |
|---|---|---|
| `TextBlock` | text | T18, T05 |
| `ImageBlock` | image | T19 |
| `HotspotsBlock` | hotspots | T20 |
| `LayersBlock` | layers | T21 |
| `BeforeAfterBlock` | before-after | T22 |
| `StepsBlock` | steps | T23 |
| `ComparisonBlock` | comparison | T24 |
| `TimelineBlock` | timeline | T25 |
| `GalleryBlock` | gallery | T26 |
| `DiagramBlock` | diagram | T27 |
| `TableBlock` | table | T28 |
| `QuoteBlock` | quote | T29 |
| `ExerciseBlock` | exercise | T30 |
| `SourceNoteBlock` | source-note | T31 |

## Layouts and auto layout

| Component | Does | Functions |
|---|---|---|
| `LayoutFrame` | Shared page order: title and badges, content, links, Previous / Next | T03 |
| `ReadingColumnLayout` … `PracticeLayout` | One component per item layout (L01–L12), named after it in `LAYOUTS.md` | T03 |
| `LayoutEngine` | Calls `chooseLayout` / `chooseChapterLayout` from `schema/layout-rules.ts` and renders the result; never re-implements the rules | T32 |
| `WhyThisLayout` | Shows the reason, the source (rule, pin, or fallback), and the alternatives | T33 |
| `LayoutPicker` | Previews the alternatives and pins or unpins one | T34, T35 |

## Media

| Component | Does | Functions |
|---|---|---|
| `MediaFrame` | Image, origin label, caption, alt text; "No image yet" | T10, T11 |
| `CroppedImage` | Picks the prepared crop for the card shape, or else crops in the browser around the focal point | T36 |
| `ImagePlacementEditor` | Focal point, safe area, per-shape zoom; buttons, arrow keys and dragging; side-by-side preview of every shape | T37 |
| `EditRecord` | Lists edits and keeps the origin label | T38 |

## Suggestions

| Component | Does | Functions |
|---|---|---|
| `SuggestionBadge` | "Suggested" in words plus an icon, shown on anything from AI or an agent until it's accepted | T39, T41 |
| `SuggestionReview` | Accept / Edit / Reject, saved with the date and `Provenance` | T40 |

## Common

| Component | Does | Functions |
|---|---|---|
| `BadgeChip` | Word, icon and tone, never color alone | T08 |
| `BadgeLegend` | Legend of the badges in use | T08 |
| `SampleLabel` | Visible "Sample" label | T09 |
| `SearchAndFilters` | Search box and facet chips | T06, T07 |
| `PrevNext` | Reading-order buttons | T04 |
| `CollapsibleSection` | Expand and collapse (I03) | T05 |
| `Position` | "3 of 8", announced to screen readers | T43 |

## Building blocks to reuse (don't add new UI libraries)

- `@/components/ui/*`: card, carousel, badge, button, tabs, collapsible, input, toggle, slider.
- `lucide-react` for icons, and `framer-motion` for motion. Motion always respects reduced motion.
