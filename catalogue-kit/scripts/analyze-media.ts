/**
 * Vision AI suggestions for images (portable).
 *
 *   npx tsx catalogue-kit/scripts/analyze-media.ts <image>… [--out file.json] [--kind screenshot]
 *        [--screens "Academy,eTextbooks,…"] [--model gpt-4.1-mini]
 *
 * For each image it returns, as SUGGESTIONS for the owner to review:
 *   - what the image shows, and any text it can read;
 *   - a caption and alt text written to the caption rules;
 *   - a focal point (for prepare-images and the placement editor);
 *   - which content blocks or information the item seems to be missing;
 *   - for screenshots, which listed screen it appears to be.
 *
 * It reads images and never generates, edits or saves any image. It never
 * decides whether a function works. Every result is labelled
 * "AI-suggested, needs review" and carries Provenance { by: "vision-ai",
 * state: "suggested" }.
 *
 * Bounded (SAFETY.md Rule 1): at most 10 images per run; it refuses text or
 * JSON inputs, so its own output can never be fed back in.
 *
 * Uses OPENAI_API_KEY from the environment.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import OpenAI from "openai";
import { BLOCK_TYPES } from "../schema/template";

const MAX = 10;
const args = process.argv.slice(2);
const opt = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
const valueFlags = new Set(["--out", "--kind", "--screens", "--model"]);
const files = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && valueFlags.has(args[i - 1])));
const outPath = opt("--out");
const kind = opt("--kind");
const screens = opt("--screens");
const model = opt("--model") ?? "gpt-4.1-mini";

const TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };
if (!files.length) {
  console.log("Usage: analyze-media.ts <image>… [--out file.json] [--kind screenshot] [--screens a,b] [--model name]");
  process.exit(2);
}
if (files.length > MAX) {
  console.log(`Refusing: ${files.length} images is more than ${MAX} per run.`);
  process.exit(1);
}
for (const f of files) {
  if (!TYPES[extname(f).toLowerCase()]) {
    console.log(`Refusing: ${f} is not an image (png, jpg, webp, gif). This tool never reads text or its own output.`);
    process.exit(1);
  }
}

const SYSTEM = `You describe images for an eTextbook editor who is not a developer. You make suggestions only; a person reviews every one.
Rules:
- Describe only what is visible. Never guess whether software works, never invent numbers, never praise.
- Caption pattern: "[Visible surface or subject] lets [who] [do what] to produce [result]." for app screens; for other images, one plain sentence saying what is shown. No promises, no adjectives the image doesn't support.
- Alt text: one sentence, what the image shows, for someone who can't see it.
- Focal point: the most important area, as fractions of width and height from the top left (0 to 1).
- Missing: which of these content blocks the image suggests but that a caption alone can't carry: ${BLOCK_TYPES.join(", ")}. For example, an image of numbered steps suggests "steps"; labelled parts suggest "hotspots". Give a short reason for each. Empty if none.
Reply with JSON only: {"shows": string, "textSeen": string, "caption": string, "alt": string, "focal": {"x": number, "y": number}, "missing": [{"block": string, "why": string}], "screenGuess": string | null}`;

const client = new OpenAI();
const date = new Date().toISOString().slice(0, 10);
const results: unknown[] = [];
for (const f of files) {
  const data = readFileSync(f).toString("base64");
  const hint = [kind ? `The image is a ${kind}.` : "", screens ? `If it is an app screenshot, say which of these screens it is, or null: ${screens}.` : "Set screenGuess to null."].filter(Boolean).join(" ");
  try {
    const r = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: [{ type: "text", text: hint || "Describe this image." }, { type: "image_url", image_url: { url: `data:${TYPES[extname(f).toLowerCase()]};base64,${data}` } }] },
      ],
    });
    const parsed = JSON.parse(r.choices[0]?.message?.content ?? "{}");
    const fx = Number(parsed?.focal?.x), fy = Number(parsed?.focal?.y);
    results.push({
      file: f,
      label: "AI-suggested, needs review",
      ...parsed,
      focal: Number.isFinite(fx) && Number.isFinite(fy) ? { x: Math.min(1, Math.max(0, fx)), y: Math.min(1, Math.max(0, fy)) } : null,
      missing: Array.isArray(parsed?.missing) ? parsed.missing.filter((m: any) => BLOCK_TYPES.includes(m?.block)) : [],
      provenance: { by: "vision-ai", tool: model, date, state: "suggested" },
    });
    console.log(`  ${f}: ${parsed.shows ?? "(no description)"}`);
  } catch (e) {
    results.push({ file: f, error: (e as Error).message });
    console.log(`  ${f}: ERROR ${(e as Error).message}`);
  }
}
const out = { generatedBy: "analyze-media", label: "AI-suggested, needs review. Not facts. Never feed this file back into a generator.", model, date, results };
if (outPath) {
  writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");
  console.log(`Wrote ${outPath}`);
} else {
  console.log(JSON.stringify(out, null, 2));
}
process.exit(results.some((r: any) => r.error) ? 1 : 0);
