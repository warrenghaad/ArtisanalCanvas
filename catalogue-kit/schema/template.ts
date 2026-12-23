/**
 * Tier 1 — Reading template content format (schemaVersion 1).
 *
 * The eTextbook / card-stack template renders ANY collection of items with
 * this shape. It knows nothing about functionality, status, or a specific app.
 * Tier 2 (catalogue.ts) maps its richer entries onto these items for display.
 *
 * Depends only on `zod`, so it can be copied into any repository.
 */
import { z } from "zod";

export const TEMPLATE_SCHEMA_VERSION = 1 as const;

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase-words-with-hyphens");

/** Where a value came from. AI and agent suggestions stay labelled until the owner accepts them. */
export const Provenance = z.object({
  by: z.enum(["owner", "rule", "vision-ai", "agent"]),
  /** For AI: the model name. For an agent: its name. */
  tool: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  state: z.enum(["suggested", "accepted", "edited", "rejected"]),
});
export type Provenance = z.infer<typeof Provenance>;

const unit = z.number().min(0).max(1);

/** Card shapes the template crops images into. */
export const CardShape = z.enum(["4:3", "16:10", "1:1", "9:19.5"]);
export type CardShape = z.infer<typeof CardShape>;

/**
 * Image placement: marked once per image so every automatic crop keeps the
 * important part. Coordinates are fractions of the image (0..1), from the top left.
 */
export const Placement = z.object({
  focal: z.object({ x: unit, y: unit }),
  /** The part that must never be cropped away. */
  safeArea: z.object({ x: unit, y: unit, w: unit, h: unit }).optional(),
  /** Per-shape overrides made in the placement editor (zoom 1 = fit). */
  overrides: z.record(CardShape, z.object({ x: unit, y: unit, zoom: z.number().min(1).max(8) })).default({}),
  provenance: Provenance,
});
export type Placement = z.infer<typeof Placement>;

/** One recorded edit. Generative fill or anything that adds content is not an allowed edit. */
export const MediaEdit = z.object({
  op: z.enum(["crop", "resize", "rotate", "straighten", "remove-background"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  by: z.string().min(1),
  note: z.string().optional(),
});

export const Media = z.object({
  src: z.string().min(1),
  /** One sentence describing what the image shows. Required. */
  alt: z.string().min(1),
  /** Visible origin label, e.g. "App screenshot, 2026-11-26" or "Figma design: Library page". */
  origin: z.string().min(1),
  kind: z.enum(["screenshot", "design", "diagram", "photo", "illustration"]),
  aspect: z.enum(["4:3", "16:10", "9:19.5", "1:1", "free"]).default("free"),
  placement: Placement.optional(),
  /** Card-ready versions made by prepare-images, by shape. The original src is never replaced. */
  crops: z.record(CardShape, z.string()).default({}),
  edits: z.array(MediaEdit).default([]),
})
  .superRefine((m, ctx) => {
    if ((m.kind === "screenshot" || m.kind === "photo") && m.edits.some((e) => e.op === "remove-background")) {
      ctx.addIssue({ code: "custom", path: ["edits"], message: "Background removal is only for diagrams and illustrations, never screenshots or photos." });
    }
  });
export type Media = z.infer<typeof Media>;

/** A small labelled marker shown on cards and pages (tier 2 uses it for status). */
export const Badge = z.object({
  label: z.string().min(1),
  /** Icon name from the host's icon set (e.g. lucide). Badges are never color-only. */
  icon: z.string().min(1),
  tone: z.enum(["neutral", "positive", "caution", "negative", "info"]),
});
export type Badge = z.infer<typeof Badge>;

export const Section = z.object({
  heading: z.string().min(1),
  /** Plain text or Markdown. */
  body: z.string(),
  /** Collapsed by default (e.g. evidence, history). */
  collapsed: z.boolean().default(false),
});

// ---------------------------------------------------------------------------
// Content blocks: what an eTextbook item can hold. See template/FUNCTIONS.md.
// ---------------------------------------------------------------------------

const point = z.object({ x: unit, y: unit });

export const Block = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), heading: z.string().optional(), body: z.string().min(1), collapsed: z.boolean().default(false) }),
  z.object({ type: z.literal("image"), media: Media, caption: z.string().min(1) }),
  z.object({
    type: z.literal("hotspots"),
    media: Media,
    caption: z.string().min(1),
    points: z.array(point.extend({ label: z.string().min(1), detail: z.string().optional() })).min(1),
  }),
  z.object({
    type: z.literal("layers"),
    caption: z.string().min(1),
    /** Bottom layer first. Builds up a composition, or strips it down in reverse. */
    layers: z.array(z.object({ label: z.string().min(1), media: Media })).min(2),
  }),
  z.object({ type: z.literal("before-after"), before: Media, after: Media, caption: z.string().min(1) }),
  z.object({ type: z.literal("steps"), steps: z.array(z.object({ title: z.string().min(1), body: z.string(), media: Media.optional() })).min(2) }),
  z.object({
    type: z.literal("comparison"),
    /** What is being compared, e.g. "Line weight". */
    dimension: z.string().min(1),
    items: z.array(z.object({ label: z.string().min(1), body: z.string(), media: Media.optional() })).min(2).max(4),
  }),
  z.object({ type: z.literal("timeline"), events: z.array(z.object({ when: z.string().min(1), title: z.string().min(1), body: z.string().optional() })).min(2) }),
  z.object({ type: z.literal("gallery"), images: z.array(z.object({ media: Media, caption: z.string().min(1) })).min(3) }),
  z.object({ type: z.literal("diagram"), media: Media, caption: z.string().min(1) }),
  z.object({ type: z.literal("table"), columns: z.array(z.string()).min(2), rows: z.array(z.array(z.string())).min(1) }),
  z.object({ type: z.literal("quote"), text: z.string().min(1), source: z.string().min(1) }),
  z.object({
    type: z.literal("exercise"),
    prompt: z.string().min(1),
    /** Hidden until the reader asks for it. */
    hint: z.string().optional(),
    reference: Media.optional(),
  }),
  z.object({ type: z.literal("source-note"), title: z.string().min(1), citation: z.string().min(1), note: z.string().optional(), href: z.string().optional() }),
]);
export type Block = z.infer<typeof Block>;
export type BlockType = Block["type"];
export const BLOCK_TYPES = Block.options.map((o) => o.shape.type.value) as BlockType[];

/** Layout ids live in schema/layout-rules.ts; kept as strings here so this file stays dependency-free. */
const layoutId = z.string().regex(/^[LC]\d{2}$/, "A layout id such as L04 or C02");
export const LayoutPin = z.object({ layoutId, provenance: Provenance });

export const TemplateItem = z.object({
  id: slug,
  title: z.string().min(1),
  /** One line, shown on cards. */
  summary: z.string().min(1),
  media: Media.optional(),
  /** Shown under the media. Required when media is present. */
  caption: z.string().optional(),
  badges: z.array(Badge).default([]),
  sections: z.array(Section).default([]),
  /** Filterable facets, e.g. { audience: ["student"], area: ["drawing"] }. */
  facets: z.record(z.array(z.string())).default({}),
  links: z.array(z.object({ label: z.string(), href: z.string(), itemId: slug.optional() })).default([]),
  /** True for sample content; the template must visibly label it. */
  sample: z.boolean().default(false),
  /** Rich content. When present, the layout engine chooses a layout from these. `sections` stays for simple items. */
  blocks: z.array(Block).default([]),
  /** The owner's choice of layout, overriding the automatic one. */
  layoutPin: LayoutPin.optional(),
}).refine((i) => !i.media || !!i.caption, { message: "An item with media needs a caption.", path: ["caption"] });
export type TemplateItem = z.infer<typeof TemplateItem>;

export const Chapter = z.object({
  id: slug,
  title: z.string().min(1),
  /** The goal of the chapter in one or two sentences. */
  intro: z.string().min(1),
  /** Item ids in reading order. Each item has exactly one home chapter. */
  itemIds: z.array(slug),
  /** Cross-links to related chapters instead of duplicated items. */
  relatedChapterIds: z.array(slug).default([]),
  /** The owner's choice of chapter layout (C01–C04), overriding the automatic one. */
  layoutPin: LayoutPin.optional(),
});
export type Chapter = z.infer<typeof Chapter>;

export const Collection = z
  .object({
    schemaVersion: z.literal(TEMPLATE_SCHEMA_VERSION),
    id: slug,
    title: z.string().min(1),
    intro: z.string().min(1),
    /** Shown on the overview, e.g. "Reviewed 2026-11-26". */
    asOf: z.string().optional(),
    /** Legend for the badges used in this collection. */
    legend: z.array(Badge.extend({ meaning: z.string() })).default([]),
    chapters: z.array(Chapter),
    items: z.array(TemplateItem),
  })
  .superRefine((c, ctx) => {
    const ids = new Set(c.items.map((i) => i.id));
    const homes = new Map<string, string>();
    for (const ch of c.chapters) {
      for (const id of ch.itemIds) {
        if (!ids.has(id)) ctx.addIssue({ code: "custom", path: ["chapters"], message: `Chapter ${ch.id} lists unknown item "${id}"` });
        if (homes.has(id)) ctx.addIssue({ code: "custom", path: ["chapters"], message: `Item "${id}" is in two chapters (${homes.get(id)}, ${ch.id}); use a cross-link instead` });
        homes.set(id, ch.id);
      }
    }
  });
export type Collection = z.infer<typeof Collection>;
