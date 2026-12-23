# Template functions

Everything the eTextbook template must do, each with a fixed id. **Every function needs at least one Storybook story that names its id**, for example:

```ts
export const Default = { parameters: { functions: ["T14", "T43"] } };
```

`npx tsx catalogue-kit/scripts/check-template.ts functions` lists any function without a story.

Components are in `COMPONENTS.md`, layouts in `LAYOUTS.md`, interactions in `INTERACTIONS.md`. This list describes what the template must do. It authorizes no work by itself: each build task says which functions it builds (`SAFETY.md` Rule 2).

## Reading and navigation

| Id | Function | Done when |
|---|---|---|
| T01 | Contents overview | Shows title, intro, as-of date, badge legend, and chapters in order with real item counts |
| T02 | Chapter opener | Shows the chapter goal, its items in the chosen chapter layout, and related chapters |
| T03 | Reading page | Shows one item in its chosen layout, in the fixed order (`TEMPLATE_SPEC.md` §5) |
| T04 | Reading order | Previous / Next follow the chapter's order and cross into the next chapter |
| T05 | Expand and collapse | Collapsed sections show their heading and toggle by keyboard and tap (I03) |
| T06 | Search | Narrows to matching items; clearing it returns to reading order |
| T07 | Facet filters | Filter chips narrow by facet; counts are real tallies |
| T08 | Badge legend | Every badge in use is explained, as word, icon and meaning |
| T09 | Sample label | Sample content shows a visible "Sample" label on cards and pages |
| T10 | Media frame | Image with its visible origin label and caption; alt text is always present |
| T11 | No image yet | Missing media shows "No image yet", with no decorative stand-in |

## Showing a chapter's items

| Id | Function | Done when |
|---|---|---|
| T12 | Card | Image (crop for the card shape), title, summary, badges; the whole card opens the item |
| T13 | Card grid (C01) | Responsive grid; search and filters appear at 8+ items |
| T14 | Card stack (C02) | One at a time, "3 of 8", Previous / Next, arrow keys, returns to the same place (I01) |
| T15 | Carousel row (C03) | Buttons and arrow keys; keeps the selected item and active filters (I02) |
| T16 | List (C04) | Titles, summaries and badges as plain links |
| T17 | Review summary | Items with a chosen facet, and items changed since a date |

## Content blocks (one renderer each)

| Id | Function | Done when |
|---|---|---|
| T18 | Text block | Heading, body (Markdown), and optional collapse |
| T19 | Image block | Uses the media frame (T10) and the right crop |
| T20 | Hotspots block | Numbered points on the image plus the same points as a list (I04) |
| T21 | Layers block | Build up and strip down by buttons, checkboxes and keys (I05) |
| T22 | Before / after block | Before and After buttons; the divider is optional (I06) |
| T23 | Steps block | Step-through with position and a step list (I07) |
| T24 | Comparison block | 2–4 columns on one named dimension; pairs on phone (I11) |
| T25 | Timeline block | Dated events in order, with long text collapsing |
| T26 | Gallery block | Grid of square crops; enlarged view with keyboard controls (I08) |
| T27 | Diagram block | Like an image, with zoom (I08) |
| T28 | Table block | A real table; scrolls inside its box on phone |
| T29 | Quote block | Quote with its source shown |
| T30 | Exercise block | Prompt, reference image, and the hint behind a Show hint button (I10) |
| T31 | Source note block | Title, citation, note and link |

## Auto layout

| Id | Function | Done when |
|---|---|---|
| T32 | Automatic layout | Each item and chapter gets a layout from the rules in `layout-rules.ts` |
| T33 | Why this layout | A small "Why this layout" control shows the reason and the alternatives |
| T34 | Pin a layout | The owner picks a layout for an item or chapter; the pin is saved in the content and can be removed |
| T35 | Preview alternatives | The picker previews each alternative before pinning |

## Images

| Id | Function | Done when |
|---|---|---|
| T36 | Card-ready crops | Each card shape uses the crop made from the focal point and safe area (`prepare-images.ts`) |
| T37 | Placement editor | Set the focal point, crop and zoom by buttons, arrow keys or dragging; preview every card shape side by side |
| T38 | Edit record | Every edit is listed with date and who made it; the origin label always stays |

## AI suggestions

| Id | Function | Done when |
|---|---|---|
| T39 | Suggestion badge | Anything AI-suggested shows "Suggested", in words, until accepted |
| T40 | Review a suggestion | Accept, edit, or reject, by keyboard and tap; the decision is saved with a date |
| T41 | Vision suggestions shown | The caption, alt text, focal point and missing information from `analyze-media.ts` appear as suggestions, never as facts |

## Everywhere

| Id | Function | Done when |
|---|---|---|
| T42 | Keyboard walk-through | Overview → chapter → reading page → stack → carousel, with no mouse |
| T43 | Screen-reader positions | Stack, carousel, steps and layers announce position; sections announce their state |
| T44 | Reduced motion | The system setting turns off all animation; everything still works |
| T45 | Phone width | Every page works at 390 px wide, with no sideways page scroll and touch targets of at least 44 px |
