# Layout library

Named page layouts for the eTextbook template: twelve **item layouts** (L01–L12, one item's reading page) and four **chapter layouts** (C01–C04, how a chapter's items are shown together).

- **Source of truth:** the ids, signals and rules live in `catalogue-kit/schema/layout-rules.ts`. This file explains them.
- **Check:** `npx tsx catalogue-kit/scripts/check-template.ts layout-coverage` fails if this file and the code disagree, if any content block has no layout, or if two layouts claim the same signal.
- **Status:** draft. These are starting entries, written from what eTextbooks commonly need. Task 2 (import and harvest) replaces each "Source" line with the real Figma frame or Card Stack file, and adds, merges or drops layouts by the steps in §2.

## 1. How a layout is described

Each entry has:

- **For:** the content signal it suits;
- **Not for:** when to choose something else;
- **Looks like:** what it looks like;
- **Desktop / phone:** how it behaves at each size;
- **Access:** what keyboard and screen-reader users get;
- **Source:** where the design comes from.

Every layout shows a page in this order: title and badges, then content, then links, then Previous / Next (`TEMPLATE_SPEC.md` §5). Blocks a layout can't feature still appear, in order, in the column below.

## 2. How to amass layouts (task 2 follows this)

1. **Harvest.** Go through every page and frame of the Figma eTextbook, every screen of the Card Stack, the existing ArtisanalCanvas pages (`client/src/pages/`, read only), and the references in the needs brief from research agent A. Record each distinct page arrangement as a **candidate** in `IMPORT_MAP.md`, with its source link and the content it holds.
2. **Describe the signal.** For each candidate, say in a few words what kind of content it suits ("one strong image", "steps in order").
3. **Match.** If a candidate's signal matches an existing entry, it becomes that entry's source; note any visual idea it adds. If not, it's a new layout.
4. **Merge duplicates.** Two candidates with the same signal become one layout. Keep the clearer design, and record the other as an alternative source.
5. **Name survivors.** New layouts get the next free id (L13…, C05…) and a plain name, in this file and in `layout-rules.ts`, with a rule that chooses them.
6. **Check coverage.** Run `layout-coverage`. Every block type must have a layout, no two layouts may share a signal, and every layout needs a rule (or a note that it's pin-only).
7. **Stop for review.** New or dropped layouts are proposals until the owner approves them.

The harvest is limited to the sources above. It doesn't search the internet for more, and it doesn't generate layouts from other generated layouts (`SAFETY.md` Rule 1).

## 3. Auto layout: how a layout gets chosen

1. **The owner's pin** wins. It's saved in the content (`layoutPin`) and shown as "Pinned".
2. **Otherwise the rules**, in order, and the first match wins:

   | Order | If the item… | Layout |
   |---|---|---|
   | 1 | has an exercise | L12 Practice page |
   | 2 | has layers | L05 Layer stack |
   | 3 | has an image with labelled points | L04 Annotated image |
   | 4 | has a before and an after | L06 Before and after |
   | 5 | has 2+ steps | L07 Step sequence |
   | 6 | compares 2–4 things | L08 Comparison |
   | 7 | has 2+ timeline events | L10 Timeline |
   | 8 | has 3+ images | L09 Gallery |
   | 9 | has a table of 5+ rows and under 150 words | L11 Reference table |
   | 10 | has 1 image and at most 80 words | L02 Hero image |
   | 11 | has 1 image and at most 400 words | L03 Side by side |
   | 12 | has at most 1 image | L01 Reading column |

3. **If nothing matches**, it uses L01 and marks the item so that an AI suggestion may be offered. The suggestion is labelled "Suggested" until the owner accepts it.

The page can always show **why**: "Chose L07 because it has 5 steps in order. Also fits: L03." The layout picker lists those alternatives.

Chapter layouts: no images → C04; 5 items or fewer → C03; more → C01. C02 (card stack) is chosen by the reader or pinned, for one-at-a-time review.

---

## Item layouts

### L01 Reading column

- **For:** mostly text: an explanation, an essay, a set of notes.
- **Not for:** anything where an image carries the meaning.
- **Looks like:** one readable column (about 65 characters per line), with headings and collapsible sections. A small inline image is allowed.
- **Desktop / phone:** centered column on desktop; full width on phone.
- **Access:** headings in order; collapsible sections announce whether they're open.
- **Source:** Figma eTextbook detail page (to confirm in task 2).

### L02 Hero image

- **For:** one strong image with a short text.
- **Not for:** long text (use L03), or an image that needs labelled points (L04).
- **Looks like:** a large image at 16:10 across the top, the caption and origin label under it, then the text.
- **Desktop / phone:** full-width image; phone uses the 4:3 crop.
- **Access:** alt text, plus a visible caption and origin label.
- **Source:** to fill in task 2.

### L03 Side by side

- **For:** one image and a medium amount of text that refers to it.
- **Not for:** very short text (L02) or several images (L09).
- **Looks like:** image on the left (the 4:3 crop) and text on the right.
- **Desktop / phone:** two columns on desktop; on phone the image comes first, then the text.
- **Access:** reading order is image, caption, then text.
- **Source:** to fill in task 2.

### L04 Annotated image

- **For:** an image with numbered points, each explained: the parts of a composition, the parts of a screen.
- **Not for:** a single point (use a caption).
- **Looks like:** the image with numbered markers, and the list of points under it (or beside it on desktop).
- **Desktop / phone:** list beside the image on desktop, under it on phone.
- **Access:** the points are also a plain numbered list, so nothing depends on seeing the markers.
- **Source:** to fill in task 2.

### L05 Layer stack

- **For:** building a composition up layer by layer, or stripping it down. This suits "compose and decompose".
- **Not for:** two states only (use L06).
- **Looks like:** the image area with the layers stacked, plus a layer list with a checkbox per layer and Add / Remove buttons.
- **Desktop / phone:** layer list beside the image on desktop, under it on phone.
- **Access:** each layer has a name; the screen reader hears "Layer 3 of 5 shown".
- **Source:** to fill in task 2.

### L06 Before and after

- **For:** two states of the same view: a sketch and its finished version, an image before and after an edit.
- **Not for:** two different views (use L08).
- **Looks like:** both images overlaid with a divider, plus Before and After buttons.
- **Desktop / phone:** same on both; on phone the buttons sit under the image.
- **Access:** Before and After buttons show each state whole; the divider is optional.
- **Source:** to fill in task 2.

### L07 Step sequence

- **For:** a process in order: a drawing method, a how-to.
- **Not for:** fewer than two steps.
- **Looks like:** the current step large, with its number and image, plus a step list and Previous step / Next step buttons.
- **Desktop / phone:** step list as a side rail on desktop; a "Step 2 of 6" bar on phone.
- **Access:** position announced; the step list is plain links.
- **Source:** to fill in task 2.

### L08 Comparison

- **For:** two to four things compared on one dimension.
- **Not for:** more than four things (use a table, L11).
- **Looks like:** columns with matching rows; the dimension is named at the top.
- **Desktop / phone:** columns on desktop; on phone, two at a time with Previous / Next.
- **Access:** each column has a heading, and the rows are read in the same order in every column.
- **Source:** Card Stack carousel idea (to confirm in task 2).

### L09 Gallery

- **For:** many images of equal weight.
- **Not for:** an image that is the main point (use L02).
- **Looks like:** a grid of 1:1 crops with captions, where any image opens larger.
- **Desktop / phone:** 3–4 columns on desktop, 2 on phone.
- **Access:** each image has alt text and a caption; the enlarged view has a Close button and keyboard controls.
- **Source:** to fill in task 2.

### L10 Timeline

- **For:** events in time order: a historical period, a project history.
- **Not for:** steps the reader does (use L07).
- **Looks like:** a vertical line with dated events; long event text collapses.
- **Desktop / phone:** dates on the left on desktop, above each event on phone.
- **Access:** a plain ordered list underneath.
- **Source:** to fill in task 2.

### L11 Reference table

- **For:** mostly a table of facts.
- **Not for:** short tables inside an explanation (they sit in L01).
- **Looks like:** a full-width table with a sticky header and search.
- **Desktop / phone:** on phone, the table scrolls sideways inside its own box; the page itself never scrolls sideways.
- **Access:** a real table, with header cells.
- **Source:** to fill in task 2.

### L12 Practice page

- **For:** an exercise to do, with an optional reference image and a hidden hint.
- **Not for:** reading-only content.
- **Looks like:** the prompt in a highlighted box, the reference image, a Show hint button, and any steps.
- **Desktop / phone:** reference image beside the prompt on desktop, under it on phone.
- **Access:** the hint is behind a real button and announced when shown.
- **Source:** to fill in task 2.

## Chapter layouts

### C01 Card grid

- **For:** a chapter with many items to scan.
- **Not for:** fewer than 6 items (use C03).
- **Looks like:** a responsive grid of cards (4:3 crop, title, summary, badges), with search and filters once there are 8 or more items.
- **Desktop / phone:** 3–4 columns on desktop, 1–2 on phone.
- **Access:** each whole card is one link; badges use words and icons, never color alone.
- **Source:** Figma eTextbook library page (to confirm in task 2).

### C02 Card stack

- **For:** reviewing a chapter one item at a time.
- **Not for:** fewer than 3 items.
- **Looks like:** one large card with "3 of 8", Previous / Next buttons, and an Open button.
- **Desktop / phone:** same on both; swipe is an optional extra on phone.
- **Access:** arrow keys; position announced; reduced motion turns off the animation.
- **Source:** Card Stack project (to confirm in task 2).

### C03 Carousel row

- **For:** a few related items to compare quickly.
- **Not for:** 1 item, or more than 12.
- **Looks like:** a horizontal row of cards with Previous / Next buttons.
- **Desktop / phone:** 3 cards visible on desktop, 1.2 on phone.
- **Access:** buttons and arrow keys; position announced.
- **Source:** Figma eTextbook library row plus the Card Stack card (to confirm in task 2).

### C04 List

- **For:** a chapter of short, text-only items.
- **Not for:** items with images (use C01 or C03).
- **Looks like:** a list of titles with summaries and badges.
- **Desktop / phone:** same on both.
- **Access:** a plain list of links.
- **Source:** new.
