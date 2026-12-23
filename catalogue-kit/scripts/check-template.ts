/**
 * Template checks (portable). Four checks in one tool:
 *
 *   npx tsx catalogue-kit/scripts/check-template.ts collection <file.json>
 *       The content file is valid (schema/template.ts), and each item's
 *       automatic layout choice is printed with its reason.
 *
 *   npx tsx catalogue-kit/scripts/check-template.ts functions [storiesDir]
 *       Every function in template/FUNCTIONS.md (T01…) is named by at least
 *       one story, e.g. `parameters: { functions: ["T07"] }`.
 *       Default storiesDir: client/src/catalogue-template
 *
 *   npx tsx catalogue-kit/scripts/check-template.ts layout-coverage
 *       Every block type has a layout, no two layouts claim the same signal,
 *       every interaction has a keyboard and a tap path, and LAYOUTS.md /
 *       INTERACTIONS.md describe exactly the ids in schema/layout-rules.ts.
 *
 *   npx tsx catalogue-kit/scripts/check-template.ts scope [--base <ref>] [--also <glob>]...
 *       Nothing outside the template's folders changed since <ref>
 *       (default: origin/main). Lists every file that is out of scope.
 *
 * Read-only: it never changes a file. Exit code 1 on any problem.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Collection } from "../schema/template";
import { INTERACTIONS, LAYOUTS, chooseChapterLayout, chooseLayout, coverageProblems, interactionsFor } from "../schema/layout-rules";

const here = dirname(fileURLToPath(import.meta.url));
const kit = join(here, "..");
const [cmd, ...rest] = process.argv.slice(2);
const problems: string[] = [];
const say = (s: string) => console.log(s);

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    if (n === "node_modules" || n.startsWith(".")) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function idsIn(file: string, re: RegExp): string[] {
  if (!existsSync(file)) {
    problems.push(`missing ${file}`);
    return [];
  }
  return [...new Set([...readFileSync(file, "utf8").matchAll(re)].map((m) => m[1]))];
}

if (cmd === "collection") {
  const file = rest[0];
  if (!file) throw new Error("Give the collection file: check-template.ts collection <file.json>");
  const r = Collection.safeParse(JSON.parse(readFileSync(file, "utf8")));
  if (!r.success) {
    for (const i of r.error.issues) problems.push(`${i.path.join(".") || "(root)"}: ${i.message}`);
  } else {
    const c = r.data;
    say(`${c.title}: ${c.chapters.length} chapter(s), ${c.items.length} item(s)`);
    for (const ch of c.chapters) {
      const cl = chooseChapterLayout(ch, c.items);
      say(`  chapter ${ch.id} → ${cl.layoutId} (${cl.source}: ${cl.because})`);
    }
    for (const item of c.items) {
      const l = chooseLayout(item);
      const extra = [l.alternatives.length ? `also fits ${l.alternatives.join(", ")}` : "", l.unplaced.length ? `not shown well: ${l.unplaced.join(", ")}` : "", l.needsSuggestion ? "may offer an AI suggestion" : ""].filter(Boolean).join("; ");
      say(`  item ${item.id} → ${l.layoutId} (${l.source}: ${l.because})${extra ? ` — ${extra}` : ""}; interactions ${interactionsFor(item, l.layoutId).join(", ")}`);
      if (!item.sample && c.items.some((x) => x.sample)) problems.push(`item ${item.id}: mixes sample and real items in one collection`);
    }
    const used = new Set(c.items.flatMap((i) => (i.blocks ?? []).map((b) => b.type)));
    say(`  block types used: ${[...used].sort().join(", ") || "none"}`);
  }
} else if (cmd === "functions") {
  const dir = rest[0] ?? "client/src/catalogue-template";
  const fnIds = idsIn(join(kit, "template", "FUNCTIONS.md"), /^\|\s*(T\d{2})\s*\|/gm);
  const stories = walk(dir).filter((f) => /\.stories\.(t|j)sx?$/.test(f));
  const named = new Set(stories.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/["'](T\d{2})["']/g)].map((m) => m[1])));
  say(`${fnIds.length} functions in FUNCTIONS.md; ${stories.length} story file(s) in ${dir}`);
  const missing = fnIds.filter((id) => !named.has(id));
  for (const id of missing) problems.push(`${id} has no story naming it`);
  for (const id of named) if (!fnIds.includes(id)) problems.push(`a story names ${id}, which FUNCTIONS.md doesn't list`);
  say(`  covered: ${fnIds.length - missing.length} of ${fnIds.length}`);
} else if (cmd === "layout-coverage") {
  problems.push(...coverageProblems());
  const docL = idsIn(join(kit, "template", "LAYOUTS.md"), /^###\s+([LC]\d{2})\b/gm);
  const docI = idsIn(join(kit, "template", "INTERACTIONS.md"), /^###\s+(I\d{2})\b/gm);
  const codeL = LAYOUTS.map((l) => l.id);
  const codeI = INTERACTIONS.map((i) => i.id);
  for (const id of codeL) if (!docL.includes(id)) problems.push(`LAYOUTS.md has no section for ${id}`);
  for (const id of docL) if (!codeL.includes(id)) problems.push(`LAYOUTS.md describes ${id}, which layout-rules.ts doesn't define`);
  for (const id of codeI) if (!docI.includes(id)) problems.push(`INTERACTIONS.md has no section for ${id}`);
  for (const id of docI) if (!codeI.includes(id)) problems.push(`INTERACTIONS.md describes ${id}, which layout-rules.ts doesn't define`);
  say(`${codeL.length} layouts, ${codeI.length} interactions checked`);
} else if (cmd === "scope") {
  const opt = (n: string) => rest.flatMap((a, i) => (a === n ? [rest[i + 1]] : []));
  const base = opt("--base")[0] ?? "origin/main";
  const allowed = [
    "client/src/catalogue-template/**",
    ".storybook/**",
    ".gitignore",
    "package.json",
    "package-lock.json",
    "catalogue-kit/template/IMPORT_MAP.md",
    "catalogue-kit/template/LAYOUTS.md",
    "catalogue-kit/template/INTERACTIONS.md",
    "catalogue-kit/schema/layout-rules.ts", // only for layouts the owner approved
    "catalogue/template-work/**",
    "catalogue/reviews/**",
    "catalogue/safety/hazard-scan-*.md",
    ...opt("--also"),
  ];
  const toRe = (g: string) => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
  const res = allowed.map(toRe);
  const changed = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" })
    .concat(execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" }).split("\n").filter(Boolean).map((l) => l.slice(3)).join("\n"))
    .split("\n")
    .filter(Boolean);
  const files = [...new Set(changed)];
  const out = files.filter((f) => !res.some((r) => r.test(f)));
  say(`${files.length} changed file(s) since ${base}; ${out.length} out of scope`);
  for (const f of out) problems.push(`out of scope: ${f}`);
  if (files.length > 0) {
    const created = execFileSync("git", ["diff", "--name-only", "--diff-filter=A", `${base}...HEAD`], { encoding: "utf8" }).split("\n").filter(Boolean).length;
    say(`  new files committed: ${created} (compare with the task's file budget)`);
  }
} else {
  say("Commands: collection <file> | functions [dir] | layout-coverage | scope [--base ref] [--also glob]");
  process.exit(2);
}

for (const p of problems) console.log(`  PROBLEM: ${p}`);
console.log(problems.length ? `FAILED with ${problems.length} problem(s)` : "OK");
process.exit(problems.length ? 1 : 0);
