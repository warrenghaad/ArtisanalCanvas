/**
 * Layout and interaction libraries, and the rules that choose between them.
 *
 * This file is the source of truth for layout ids (L01…, C01…) and interaction
 * ids (I01…). template/LAYOUTS.md and template/INTERACTIONS.md explain them in
 * plain words; check-template.ts fails if the two disagree.
 *
 * Auto layout order (template/LAYOUTS.md §3):
 *   1. the owner's pin, if any;
 *   2. the first rule below whose signals match, with its reason;
 *   3. otherwise the fallback (L01), flagged so an AI suggestion may be offered.
 * The result always says why, and lists the alternatives that also fit.
 *
 * Pure functions, no I/O. Depends only on template.ts.
 */
import type { Block, BlockType, Chapter, TemplateItem } from "./template";
import { BLOCK_TYPES } from "./template";

// ---------------------------------------------------------------------------
// Signals: facts counted from an item's content. Nothing here is guessed.
// ---------------------------------------------------------------------------

export type Signals = {
  words: number;
  images: number; // standalone images, diagrams and gallery images
  blockTypes: Set<BlockType>;
  steps: number;
  comparedItems: number;
  events: number;
  tableRows: number;
  sections: number;
};

const wordCount = (s: string | undefined) => (s ? s.trim().split(/\s+/).filter(Boolean).length : 0);

export function signalsOf(item: TemplateItem): Signals {
  const blocks: Block[] = item.blocks ?? [];
  const sig: Signals = { words: wordCount(item.summary), images: item.media ? 1 : 0, blockTypes: new Set(), steps: 0, comparedItems: 0, events: 0, tableRows: 0, sections: item.sections.length };
  for (const s of item.sections) sig.words += wordCount(s.body);
  for (const b of blocks) {
    sig.blockTypes.add(b.type);
    switch (b.type) {
      case "text": sig.words += wordCount(b.body); break;
      case "image": case "diagram": sig.images += 1; break;
      case "gallery": sig.images += b.images.length; break;
      case "steps": sig.steps += b.steps.length; break;
      case "comparison": sig.comparedItems += b.items.length; break;
      case "timeline": sig.events += b.events.length; break;
      case "table": sig.tableRows += b.rows.length; break;
      case "quote": sig.words += wordCount(b.text); break;
      case "exercise": sig.words += wordCount(b.prompt); break;
      default: break;
    }
  }
  return sig;
}

// ---------------------------------------------------------------------------
// Libraries
// ---------------------------------------------------------------------------

export type Layout = {
  id: string;
  name: string;
  level: "item" | "chapter";
  /** Content signal this layout is for, in plain words (one per layout, no two alike). */
  signal: string;
  /** Block types this layout can show well. */
  accepts: BlockType[];
  /** Interactions it uses. */
  interactions: string[];
};

export const LAYOUTS: Layout[] = [
  { id: "L01", name: "Reading column", level: "item", signal: "mostly text", accepts: ["text", "quote", "source-note", "table", "image", "diagram"], interactions: ["I03", "I12"] },
  { id: "L02", name: "Hero image", level: "item", signal: "one strong image, short text", accepts: ["image", "diagram", "text", "quote", "source-note"], interactions: ["I08", "I12"] },
  { id: "L03", name: "Side by side", level: "item", signal: "one image and a medium amount of text", accepts: ["image", "diagram", "text", "source-note"], interactions: ["I03", "I08", "I12"] },
  { id: "L04", name: "Annotated image", level: "item", signal: "an image with labelled points", accepts: ["hotspots", "text", "source-note"], interactions: ["I04", "I08", "I12"] },
  { id: "L05", name: "Layer stack", level: "item", signal: "a composition built up or stripped down in layers", accepts: ["layers", "text", "source-note"], interactions: ["I05", "I12"] },
  { id: "L06", name: "Before and after", level: "item", signal: "two states of one image", accepts: ["before-after", "text", "source-note"], interactions: ["I06", "I12"] },
  { id: "L07", name: "Step sequence", level: "item", signal: "an ordered sequence of steps", accepts: ["steps", "text", "image", "source-note"], interactions: ["I07", "I12"] },
  { id: "L08", name: "Comparison", level: "item", signal: "two to four things compared on one dimension", accepts: ["comparison", "text", "table", "source-note"], interactions: ["I11", "I12"] },
  { id: "L09", name: "Gallery", level: "item", signal: "many images of equal weight", accepts: ["gallery", "text", "source-note"], interactions: ["I08", "I12"] },
  { id: "L10", name: "Timeline", level: "item", signal: "events in time order", accepts: ["timeline", "text", "image", "source-note"], interactions: ["I03", "I12"] },
  { id: "L11", name: "Reference table", level: "item", signal: "mostly a table of facts", accepts: ["table", "text", "source-note"], interactions: ["I09", "I12"] },
  { id: "L12", name: "Practice page", level: "item", signal: "an exercise to do", accepts: ["exercise", "image", "diagram", "text", "steps"], interactions: ["I10", "I08", "I12"] },
  { id: "C01", name: "Card grid", level: "chapter", signal: "a chapter with many items to scan", accepts: [], interactions: ["I09"] },
  { id: "C02", name: "Card stack", level: "chapter", signal: "a chapter reviewed one item at a time", accepts: [], interactions: ["I01"] },
  { id: "C03", name: "Carousel row", level: "chapter", signal: "a few related items to compare quickly", accepts: [], interactions: ["I02"] },
  { id: "C04", name: "List", level: "chapter", signal: "a chapter of short, text-only items", accepts: [], interactions: ["I09"] },
];

export type Interaction = {
  id: string;
  name: string;
  need: string;
  triggeredBy: BlockType[] | "chapter";
  /** Every interaction must have both; drag and swipe are only ever extras. */
  keyboard: string;
  tap: string;
  overkillWhen: string;
};

export const INTERACTIONS: Interaction[] = [
  { id: "I01", name: "Card stack", need: "Review items one at a time without losing your place", triggeredBy: "chapter", keyboard: "Left and right arrow keys; Enter opens the card", tap: "Previous and Next buttons; tap the card to open it", overkillWhen: "fewer than 3 items" },
  { id: "I02", name: "Carousel", need: "Glance across a few related items", triggeredBy: "chapter", keyboard: "Left and right arrow keys move between cards", tap: "Previous and Next buttons", overkillWhen: "1 item, or more than 12" },
  { id: "I03", name: "Expand and collapse", need: "Hide detail until it's wanted", triggeredBy: ["text", "timeline"], keyboard: "Tab to the heading, Enter or Space toggles it", tap: "Tap the heading", overkillWhen: "the section is under 40 words" },
  { id: "I04", name: "Image hotspots", need: "Point at parts of an image and explain each", triggeredBy: ["hotspots"], keyboard: "Tab moves through the points in order; Enter shows a point's detail", tap: "Tap a numbered point; a list of the points sits under the image", overkillWhen: "only one point (use a caption)" },
  { id: "I05", name: "Layer build-up and strip-down", need: "Show how a composition is put together, or taken apart", triggeredBy: ["layers"], keyboard: "Up and down arrow keys add or remove a layer; number keys jump to a layer", tap: "Add layer and Remove layer buttons, plus a checkbox per layer", overkillWhen: "fewer than 2 layers" },
  { id: "I06", name: "Before and after", need: "Compare two states of the same image", triggeredBy: ["before-after"], keyboard: "Left and right arrow keys move the divider; B and A show each side whole", tap: "Before and After buttons; dragging the divider is optional", overkillWhen: "the two images are not the same view" },
  { id: "I07", name: "Step through", need: "Follow a process in order", triggeredBy: ["steps"], keyboard: "Left and right arrow keys move between steps", tap: "Previous step and Next step buttons, and a step list", overkillWhen: "fewer than 2 steps" },
  { id: "I08", name: "Zoom", need: "See detail in an image", triggeredBy: ["image", "diagram", "gallery", "hotspots"], keyboard: "Plus and minus keys zoom; arrow keys pan; Escape resets", tap: "Zoom in, Zoom out and Reset buttons; pinch is optional", overkillWhen: "the image is a small icon or logo" },
  { id: "I09", name: "Search and filter", need: "Find items by word or facet", triggeredBy: "chapter", keyboard: "Type in the search box; Tab to the filters, Space toggles them", tap: "Tap the search box and the filter chips", overkillWhen: "fewer than 8 items" },
  { id: "I10", name: "Practice with reveal", need: "Try an exercise before seeing the hint", triggeredBy: ["exercise"], keyboard: "Tab to Show hint, then Enter", tap: "Show hint button", overkillWhen: "there is no hint" },
  { id: "I11", name: "Compare side by side", need: "Look at two to four things on one dimension", triggeredBy: ["comparison"], keyboard: "Tab between columns; on phones, left and right arrow keys change the pair shown", tap: "Columns on wide screens; Previous and Next buttons on phones", overkillWhen: "only one thing" },
  { id: "I12", name: "Previous and next", need: "Read in order", triggeredBy: "chapter", keyboard: "Tab to Previous and Next, then Enter", tap: "Previous and Next buttons", overkillWhen: "never: every reading page has it" },
];

// ---------------------------------------------------------------------------
// Rules (first match wins). Each rule says why, in words the owner can check.
// ---------------------------------------------------------------------------

type Rule = { layoutId: string; when: (s: Signals) => boolean; because: (s: Signals) => string };

const has = (s: Signals, t: BlockType) => s.blockTypes.has(t);

export const ITEM_RULES: Rule[] = [
  { layoutId: "L12", when: (s) => has(s, "exercise"), because: () => "It contains an exercise" },
  { layoutId: "L05", when: (s) => has(s, "layers"), because: () => "It shows a composition in layers" },
  { layoutId: "L04", when: (s) => has(s, "hotspots"), because: () => "Its image has labelled points" },
  { layoutId: "L06", when: (s) => has(s, "before-after"), because: () => "It shows a before and an after" },
  { layoutId: "L07", when: (s) => s.steps >= 2, because: (s) => `It has ${s.steps} steps in order` },
  { layoutId: "L08", when: (s) => s.comparedItems >= 2, because: (s) => `It compares ${s.comparedItems} things` },
  { layoutId: "L10", when: (s) => s.events >= 2, because: (s) => `It has ${s.events} events in time order` },
  { layoutId: "L09", when: (s) => s.images >= 3, because: (s) => `It has ${s.images} images of equal weight` },
  { layoutId: "L11", when: (s) => s.tableRows >= 5 && s.words < 150, because: (s) => `It is mostly a table (${s.tableRows} rows)` },
  { layoutId: "L02", when: (s) => s.images === 1 && s.words <= 80, because: (s) => `One image and short text (${s.words} words)` },
  { layoutId: "L03", when: (s) => s.images === 1 && s.words <= 400, because: (s) => `One image and ${s.words} words of text` },
  { layoutId: "L01", when: (s) => s.images <= 1, because: (s) => `Mostly text (${s.words} words)` },
];
export const FALLBACK_LAYOUT = "L01";

export type LayoutChoice = {
  layoutId: string;
  source: "pin" | "rule" | "fallback";
  because: string;
  /** Other layouts whose rules also match; shown in the layout picker. */
  alternatives: string[];
  /** Blocks the chosen layout can't show well (the reading page still shows them, in order). */
  unplaced: BlockType[];
  /** True when no rule matched: an AI suggestion may be offered, labelled as a suggestion. */
  needsSuggestion: boolean;
};

export function chooseLayout(item: TemplateItem): LayoutChoice {
  const s = signalsOf(item);
  const matches = ITEM_RULES.filter((r) => r.when(s));
  const unplacedFor = (id: string) => {
    const l = LAYOUTS.find((x) => x.id === id)!;
    return [...s.blockTypes].filter((t) => !l.accepts.includes(t));
  };
  const pinOk = !!item.layoutPin && LAYOUTS.some((l) => l.id === item.layoutPin!.layoutId && l.level === "item");
  if (item.layoutPin && item.layoutPin.provenance.state !== "rejected" && pinOk) {
    const id = item.layoutPin.layoutId;
    return { layoutId: id, source: "pin", because: `Pinned by ${item.layoutPin.provenance.by}`, alternatives: matches.map((m) => m.layoutId).filter((x) => x !== id), unplaced: unplacedFor(id), needsSuggestion: false };
  }
  if (matches.length) {
    const [first, ...rest] = matches;
    const note = item.layoutPin && !pinOk ? ` (ignored unknown pinned layout ${item.layoutPin.layoutId})` : "";
    return { layoutId: first.layoutId, source: "rule", because: first.because(s) + note, alternatives: [...new Set(rest.map((m) => m.layoutId))].filter((x) => x !== first.layoutId), unplaced: unplacedFor(first.layoutId), needsSuggestion: false };
  }
  return { layoutId: FALLBACK_LAYOUT, source: "fallback", because: "No rule matched; shown as a reading column", alternatives: [], unplaced: unplacedFor(FALLBACK_LAYOUT), needsSuggestion: true };
}

const IMAGE_BLOCKS: BlockType[] = ["image", "diagram", "gallery", "hotspots", "layers", "before-after"];

export function chooseChapterLayout(chapter: Chapter, items: TemplateItem[]): LayoutChoice {
  if (chapter.layoutPin && chapter.layoutPin.provenance.state !== "rejected" && LAYOUTS.some((l) => l.id === chapter.layoutPin!.layoutId && l.level === "chapter")) {
    return { layoutId: chapter.layoutPin.layoutId, source: "pin", because: `Pinned by ${chapter.layoutPin.provenance.by}`, alternatives: [], unplaced: [], needsSuggestion: false };
  }
  const n = chapter.itemIds.length;
  const byId = new Map(items.map((i) => [i.id, i]));
  const withMedia = chapter.itemIds.filter((id) => {
    const it = byId.get(id);
    return !!it && (!!it.media || (it.blocks ?? []).some((b) => IMAGE_BLOCKS.includes(b.type)));
  }).length;
  if (withMedia === 0) return { layoutId: "C04", source: "rule", because: "No item in this chapter has an image", alternatives: ["C01"], unplaced: [], needsSuggestion: false };
  if (n <= 5) return { layoutId: "C03", source: "rule", because: `${n} items: few enough to compare in a row`, alternatives: ["C02", "C01"], unplaced: [], needsSuggestion: false };
  return { layoutId: "C01", source: "rule", because: `${n} items: a grid is easiest to scan`, alternatives: ["C02"], unplaced: [], needsSuggestion: false };
}

/** Interactions a layout and its item's blocks call for, minus those that would be overkill. */
export function interactionsFor(item: TemplateItem, layoutId: string): string[] {
  const s = signalsOf(item);
  const layout = LAYOUTS.find((l) => l.id === layoutId);
  const ids = new Set(layout?.interactions ?? []);
  for (const i of INTERACTIONS) if (Array.isArray(i.triggeredBy) && i.triggeredBy.some((t) => s.blockTypes.has(t))) ids.add(i.id);
  if (s.steps < 2) ids.delete("I07");
  const hasImage = s.images > 0 || IMAGE_BLOCKS.some((t) => s.blockTypes.has(t)) || (item.blocks ?? []).some((b) => b.type === "exercise" && !!b.reference);
  if (!hasImage) ids.delete("I08");
  if (!(item.blocks ?? []).some((b) => b.type === "exercise" && !!b.hint)) ids.delete("I10");
  return [...ids].sort();
}

// ---------------------------------------------------------------------------
// Coverage check (used by scripts/check-template.ts layout-coverage)
// ---------------------------------------------------------------------------

export function coverageProblems(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const l of LAYOUTS) {
    if (ids.has(l.id)) problems.push(`Layout id ${l.id} is used twice`);
    ids.add(l.id);
    for (const i of l.interactions) if (!INTERACTIONS.some((x) => x.id === i)) problems.push(`${l.id} uses unknown interaction ${i}`);
  }
  const signals = new Map<string, string>();
  for (const l of LAYOUTS) {
    if (signals.has(l.signal)) problems.push(`${l.id} and ${signals.get(l.signal)} claim the same signal "${l.signal}"`);
    signals.set(l.signal, l.id);
  }
  for (const t of BLOCK_TYPES) {
    if (!LAYOUTS.some((l) => l.level === "item" && l.accepts.includes(t))) problems.push(`No item layout accepts the "${t}" block`);
  }
  for (const r of ITEM_RULES) if (!LAYOUTS.some((l) => l.id === r.layoutId && l.level === "item")) problems.push(`A rule points at missing item layout ${r.layoutId}`);
  for (const l of LAYOUTS.filter((x) => x.level === "item")) {
    if (!ITEM_RULES.some((r) => r.layoutId === l.id)) problems.push(`Item layout ${l.id} has no rule, so it can only be pinned`);
  }
  const iids = new Set<string>();
  for (const i of INTERACTIONS) {
    if (iids.has(i.id)) problems.push(`Interaction id ${i.id} is used twice`);
    iids.add(i.id);
    if (!i.keyboard.trim() || !i.tap.trim()) problems.push(`${i.id} needs both a keyboard path and a tap path`);
    if (/^\s*(drag|swipe)/i.test(i.tap)) problems.push(`${i.id}: the tap path must not depend on drag or swipe`);
  }
  return problems;
}
