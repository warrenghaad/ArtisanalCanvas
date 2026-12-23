# Interaction library

Named interactions the template offers (I01–I12). Ids and the keyboard and tap paths are defined in `catalogue-kit/schema/layout-rules.ts`; this file explains them. `check-template.ts layout-coverage` fails if this file and the code disagree, or if an interaction lacks a keyboard or tap path.

## Rules for every interaction

- **Keyboard and single tap always work.** Drag, swipe and pinch are only ever optional extras.
- **Nothing depends on hover** or on color alone.
- **Position is announced** wherever there is one ("Step 2 of 6", "Card 3 of 8").
- **Reduced motion** (the system setting) turns off movement but keeps the function.
- **Use an interaction only when the content calls for it.** Each entry says when it would be overkill; the layout engine leaves overkill interactions out.

## How to decide what interactivity is needed

1. Start from the **blocks** an item has; each block type triggers its interaction (see "Triggered by").
2. Add what the **chapter** needs: search once there are 8 or more items, a stack for one-at-a-time review, a carousel for a few related items.
3. Remove anything the "Overkill when" line rules out.
4. If research agent B finds content no interaction serves well, it proposes a new one (I13…) for the owner to approve. Nothing is added without approval.

---

### I01 Card stack

- **Need:** review items one at a time without losing your place.
- **Triggered by:** chapter layout C02.
- **Keyboard:** left and right arrow keys; Enter opens the card.
- **Tap:** Previous and Next buttons; tap the card to open it. Swipe is optional.
- **Overkill when:** fewer than 3 items.
- **Also:** opening a card and coming back returns to the same position.

### I02 Carousel

- **Need:** glance across a few related items.
- **Triggered by:** chapter layout C03.
- **Keyboard:** left and right arrow keys move between cards.
- **Tap:** Previous and Next buttons.
- **Overkill when:** 1 item, or more than 12.

### I03 Expand and collapse

- **Need:** hide detail until it's wanted (evidence, history, long notes).
- **Triggered by:** text sections marked collapsed; long timeline events.
- **Keyboard:** Tab to the heading; Enter or Space toggles it.
- **Tap:** tap the heading.
- **Overkill when:** the section is under 40 words.

### I04 Image hotspots

- **Need:** point at parts of an image and explain each.
- **Triggered by:** the hotspots block.
- **Keyboard:** Tab moves through the points in order; Enter shows a point's detail.
- **Tap:** tap a numbered point. A list of the points always sits under the image.
- **Overkill when:** there is only one point; use a caption instead.

### I05 Layer build-up and strip-down

- **Need:** show how a composition is put together, or taken apart.
- **Triggered by:** the layers block.
- **Keyboard:** up and down arrow keys add or remove a layer; number keys jump to a layer.
- **Tap:** Add layer and Remove layer buttons, plus a checkbox per layer.
- **Overkill when:** fewer than 2 layers.

### I06 Before and after

- **Need:** compare two states of the same image.
- **Triggered by:** the before-after block.
- **Keyboard:** left and right arrow keys move the divider; B and A show each side whole.
- **Tap:** Before and After buttons. Dragging the divider is optional.
- **Overkill when:** the two images aren't the same view.

### I07 Step through

- **Need:** follow a process in order.
- **Triggered by:** the steps block.
- **Keyboard:** left and right arrow keys move between steps.
- **Tap:** Previous step and Next step buttons, and a step list.
- **Overkill when:** fewer than 2 steps.

### I08 Zoom

- **Need:** see detail in an image.
- **Triggered by:** image, diagram, gallery and hotspots blocks.
- **Keyboard:** plus and minus keys zoom; arrow keys pan; Escape resets.
- **Tap:** Zoom in, Zoom out and Reset buttons. Pinch is optional.
- **Overkill when:** the image is a small icon or logo.

### I09 Search and filter

- **Need:** find items by word or facet.
- **Triggered by:** chapter layouts C01 and C04, and the overview page.
- **Keyboard:** type in the search box; Tab to the filters, and Space toggles them.
- **Tap:** tap the search box and the filter chips.
- **Overkill when:** fewer than 8 items.
- **Also:** clearing the search returns to reading order. Counts are real tallies, never estimates.

### I10 Practice with reveal

- **Need:** try an exercise before seeing the hint.
- **Triggered by:** the exercise block.
- **Keyboard:** Tab to Show hint, then Enter.
- **Tap:** Show hint button.
- **Overkill when:** there is no hint.

### I11 Compare side by side

- **Need:** look at two to four things on one dimension.
- **Triggered by:** the comparison block.
- **Keyboard:** Tab between columns; on phones, left and right arrow keys change the pair shown.
- **Tap:** columns on wide screens; Previous and Next buttons on phones.
- **Overkill when:** there is only one thing.

### I12 Previous and next

- **Need:** read in order.
- **Triggered by:** every reading page.
- **Keyboard:** Tab to Previous and Next, then Enter.
- **Tap:** Previous and Next buttons.
- **Overkill when:** never. Every reading page has it.
