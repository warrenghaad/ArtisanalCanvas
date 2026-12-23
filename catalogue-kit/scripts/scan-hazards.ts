/**
 * Recursion-hazard scanner (portable). See catalogue-kit/SAFETY.md.
 *
 * Usage (from the repo root):
 *   npx tsx catalogue-kit/scripts/scan-hazards.ts                # all git-tracked files
 *   npx tsx catalogue-kit/scripts/scan-hazards.ts path/ file.ts  # only these paths
 *   npx tsx catalogue-kit/scripts/scan-hazards.ts --out catalogue/safety/hazard-scan.md
 *   npx tsx catalogue-kit/scripts/scan-hazards.ts --allowlist catalogue/safety/hazard-allowlist.json
 *   npx tsx catalogue-kit/scripts/scan-hazards.ts --ref origin/other-branch   # read another branch without checking it out
 *
 * It is a pattern search. It finds candidates, including false alarms, and it
 * cannot prove anything is safe. It only reads files and writes the one --out
 * report; it never changes, deletes, or generates anything else.
 *
 * Exit code 1 when a blocking finding is not on the allowlist.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

type Severity = "blocking" | "review";
type Rule = { id: string; kind: string; severity: Severity; re: RegExp; scope?: (f: string) => boolean; why: string };
type Finding = { file: string; line: number; rule: string; kind: string; severity: Severity; text: string; why: string; allowed?: string };

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const outPath = opt("--out");
const ref = opt("--ref");
const allowPath = opt("--allowlist") ?? "catalogue/safety/hazard-allowlist.json";
const blockedPath = opt("--blocked") ?? join(here, "..", "safety", "blocked-sources.json");
const optValues = new Set([outPath, allowPath, blockedPath, ref].filter(Boolean));
const paths = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && optValues.has(a)));

// Files that describe these patterns on purpose (rules, this tool, reports).
const SELF = [/^catalogue-kit\/SAFETY\.md$/, /^catalogue-kit\/scripts\/scan-hazards\.ts$/, /^catalogue-kit\/schema\/catalogue\.ts$/, /^catalogue-kit\/safety\//, /^catalogue\/safety\//, /^catalogue\/reviews\//];
const SKIP = [/(^|\/)node_modules\//, /(^|\/)dist\//, /package-lock\.json$/, /\.(png|jpe?g|gif|webp|svg|ico|pdf|zip|woff2?|ttf|mp3|mp4|mov|wav)$/i];
const isCode = (f: string) => /\.(m?[jt]sx?|py|sh|toml|ya?ml)$/.test(f);
const isData = (f: string) => /^catalogue\/(entries\/.*|decisions|sources|config)\.json$|^catalogue\/inventory\//.test(f);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const blocked: { id: string; patterns: string[]; reason: string }[] = existsSync(blockedPath)
  ? JSON.parse(readFileSync(blockedPath, "utf8")).blocked ?? []
  : [];

const rules: Rule[] = [
  ...blocked.map<Rule>((b) => ({
    id: `blocked:${b.id}`,
    kind: "external-canon-source",
    severity: "blocking",
    re: new RegExp(b.patterns.map(escape).join("|"), "i"),
    why: `Blocked source: ${b.reason}`,
  })),
  {
    id: "canon-source",
    kind: "external-canon-source",
    severity: "review",
    re: /\bcanon(ical)?[ _-]*(source|path|root|dir(ectory)?|folder|vault)\b|\.obsidian\b|obsidian[ _-]*vault|\bobsidian:\/\//i,
    why: "Names a source of truth that may live outside the repository.",
  },
  {
    id: "outside-path",
    kind: "writes-outside-repo",
    severity: "review",
    re: /(^|[\s"'`(=])(\/Users\/|\/Volumes\/|~\/(?!\.\.)|[A-Z]:\\Users\\|\/mnt\/|\/volume\d+\/)/,
    why: "Absolute path outside the repository (a computer, drive or NAS).",
  },
  {
    id: "rag",
    kind: "rag-execution",
    severity: "review",
    re: /\b(embeddings?\.create|createEmbedding|vector[ _-]?(store|db|index)|pinecone|chromadb|\bfaiss\b|pgvector|langchain|llama[_-]?index|retrieval[ -]augmented|\bRAG\b)/i,
    why: "Retrieval-plus-generation machinery.",
  },
  {
    id: "spawn-or-schedule",
    kind: "spawns-agents-or-schedules",
    severity: "review",
    scope: isCode,
    re: /\b(node-cron|cron\.schedule|CronCreate|create_trigger|send_later|create_session|spawn_task|child_process|execSync\(|spawn\(|new Worker\()/,
    why: "Starts processes, agents or schedules that could run on their own.",
  },
  {
    id: "rewrites-instructions",
    kind: "rewrites-instructions",
    severity: "review",
    scope: isCode,
    re: /(writeFile|appendFile|createWriteStream|\.write\()[^\n]*(AGENTS\.md|CLAUDE\.md|replit\.md|\.agents\/|\/skills\/|\/prompts\/|memory)/i,
    why: "Code that writes to agent instructions, skills, prompts or memory.",
  },
  {
    id: "canon-pipeline",
    kind: "output-feeds-input",
    severity: "review",
    re: /\bcanon[ _-]?(forge|keeper|mapper|clerk|queue)\b|\bpromot(e|ed|es|ing) (it |them )?(to|into) canon\b|\bcanonical (placement|location|ledger|documents?)\b/i,
    why: "A process that decides what becomes canon. Check that generated output is never promoted to canon and then fed back in.",
  },
  {
    id: "ingest-generate",
    kind: "rag-execution",
    severity: "review",
    re: /\bingest(s|ed|ion|ing)?\b[^\n]{0,80}\b(generat|propos|extract|organi[sz]|map|patch|emit|creat)|\b(auto[ -]?generat|self[ -]?improv|self[ -]?modif|recursive(ly)? (generat|build|creat))/i,
    why: "Ingests material and generates from it, or generates on its own.",
  },
  {
    id: "random-generation",
    kind: "unbounded-generation",
    severity: "review",
    scope: isCode,
    re: /Math\.random\(\)[^\n]*(\+|\*)[^\n]*\b(pages?|files?|lessons?|items?|count|num)/i,
    why: "Uses a random number to decide how many things to create.",
  },
  {
    id: "instruction-in-data",
    kind: "other",
    severity: "review",
    scope: isData,
    re: /\b(you (must|should|need to)|agents? (must|should|shall|will)|ignore (all |any )?(previous|prior|earlier)|run the following|execute (this|the)|build (this|it) now|create the files?)\b/i,
    why: "Order-like wording inside data. Data never directs work (SAFETY.md Rule 2).",
  },
];

const BIG = { encoding: "utf8" as const, maxBuffer: 512 * 1024 * 1024 };
function trackedFiles(): string[] {
  const out = ref
    ? execFileSync("git", ["ls-tree", "-r", "--name-only", ref, "--", ...paths], BIG)
    : execFileSync("git", ["ls-files", ...paths], BIG);
  return out.split("\n").filter(Boolean);
}
function readTracked(file: string): string | null {
  if (ref) {
    try {
      return execFileSync("git", ["show", `${ref}:${file}`], BIG);
    } catch {
      return null;
    }
  }
  if (!existsSync(file) || statSync(file).size > 2_000_000) return null;
  return readFileSync(file, "utf8");
}

type Allow = { file: string; rule: string; line?: number; reason: string };
const allow: Allow[] = existsSync(allowPath) ? JSON.parse(readFileSync(allowPath, "utf8")) : [];

const findings: Finding[] = [];
const loopWriters: string[] = [];
for (const file of trackedFiles()) {
  if (SKIP.some((r) => r.test(file)) || SELF.some((r) => r.test(file))) continue;
  const text = readTracked(file);
  if (text === null || text.length > 2_000_000 || text.includes("\u0000")) continue;
  const lines = text.split("\n");
  lines.forEach((ln, i) => {
    for (const r of rules) {
      if (r.scope && !r.scope(file)) continue;
      if (!r.re.test(ln)) continue;
      const a = allow.find((x) => x.file === file && x.rule === r.id && (x.line === undefined || x.line === i + 1));
      findings.push({ file, line: i + 1, rule: r.id, kind: r.kind, severity: r.severity, text: ln.trim().slice(0, 160), why: r.why, allowed: a?.reason });
    }
  });
  // File-level heuristic: reads a directory listing and writes files (possible generation loop).
  if (isCode(file) && /\b(readdirSync|readdir|glob(Sync)?|fast-glob|walk)\b/.test(text) && /\b(writeFileSync|writeFile|createWriteStream)\b/.test(text)) {
    loopWriters.push(file);
  }
}
for (const file of loopWriters) {
  const a = allow.find((x) => x.file === file && x.rule === "list-then-write");
  findings.push({ file, line: 0, rule: "list-then-write", kind: "unbounded-generation", severity: "review", text: "lists files and writes files", why: "Could turn its own outputs into inputs. Check it has fixed inputs and a fixed number of outputs.", allowed: a?.reason });
}

// Folders holding many empty files: the footprint of a generator that ran with nothing to write.
const emptyByDir = new Map<string, number>();
for (const file of trackedFiles()) {
  if (SKIP.some((r) => r.test(file))) continue;
  const t = ref ? null : existsSync(file) ? statSync(file).size : null;
  if (t !== 0) continue;
  if (/\.gitkeep$/.test(file)) continue;
  const top = file.split("/").slice(0, 2).join("/");
  emptyByDir.set(top, (emptyByDir.get(top) ?? 0) + 1);
}
for (const [dir, n] of emptyByDir) {
  if (n < 50) continue;
  const a = allow.find((x) => x.file === dir && x.rule === "empty-file-mass");
  findings.push({ file: dir, line: 0, rule: "empty-file-mass", kind: "unbounded-generation", severity: "review", text: `${n} empty tracked files`, why: "Many empty files: the footprint of a file generator.", allowed: a?.reason });
}

const open = findings.filter((f) => !f.allowed);
const blocking = open.filter((f) => f.severity === "blocking");
const byKind = open.reduce<Record<string, number>>((m, f) => ((m[f.kind] = (m[f.kind] ?? 0) + 1), m), {});
const files = new Set(open.map((f) => f.file));

let commit = "";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
} catch {}

const md: string[] = [
  `# Hazard scan`,
  ``,
  `${ref ? `Ref ${ref}` : `Commit ${commit || "?"}`}. Scope: ${paths.length ? paths.join(", ") : "all tracked files"}.`,
  ``,
  `This is a pattern search. It lists candidates for review, including false alarms, and cannot prove anything is safe. See \`catalogue-kit/SAFETY.md\`.`,
  ``,
  `**${open.length} finding(s) in ${files.size} file(s), ${blocking.length} blocking.** By kind: ${Object.entries(byKind).map(([k, n]) => `${k} ${n}`).join(", ") || "none"}. On the allowlist: ${findings.length - open.length}.`,
  ``,
];
for (const sev of ["blocking", "review"] as Severity[]) {
  const group = open.filter((f) => f.severity === sev);
  if (!group.length) continue;
  // One row per file and rule: first line, how many more, first example.
  const rows = new Map<string, { f: Finding; lines: number[] }>();
  for (const f of group) {
    const k = `${f.file}\u0000${f.rule}`;
    const r = rows.get(k);
    if (r) r.lines.push(f.line);
    else rows.set(k, { f, lines: [f.line] });
  }
  md.push(`## ${sev === "blocking" ? "Blocking" : "For review"}`, ``, `| File | Lines | Kind | Why | First example |`, `|---|---|---|---|---|`);
  for (const { f, lines } of rows.values()) {
    const where = lines[0] ? `${lines[0]}${lines.length > 1 ? ` (+${lines.length - 1} more)` : ""}` : "-";
    md.push(`| \`${f.file}\` | ${where} | ${f.kind} | ${f.why} | \`${f.text.replace(/\|/g, "\\|").replace(/`/g, "'")}\` |`);
  }
  md.push(``);
}

if (outPath) {
  writeFileSync(outPath, md.join("\n") + "\n");
  console.log(`Wrote ${relative(process.cwd(), outPath)}`);
}
console.log(`Hazard scan: ${open.length} finding(s) in ${files.size} file(s), ${blocking.length} blocking. ${JSON.stringify(byKind)}`);
for (const f of blocking) console.log(`  BLOCKING: ${f.file}:${f.line} — ${f.why}`);
process.exit(blocking.length ? 1 : 0);
