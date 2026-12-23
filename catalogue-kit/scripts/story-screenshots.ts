/**
 * Storybook screenshots and a contact sheet for the owner (portable).
 *
 *   npx tsx catalogue-kit/scripts/story-screenshots.ts --static storybook-static <outDir> [--only "Template/"]
 *   npx tsx catalogue-kit/scripts/story-screenshots.ts --url http://localhost:6006 <outDir>
 *
 * Reads Storybook's index.json, opens every story at desktop (1440 wide) and
 * phone (390 wide), saves <outDir>/<story-id>.desktop.png and .phone.png,
 * records console errors and sideways scrolling, and writes
 * <outDir>/report.json and <outDir>/contact-sheet.png (every story, both widths, labelled).
 *
 * Bounded: at most 300 stories per run; it only reads the stories and writes
 * into outDir. Needs Playwright with Chromium.
 */
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, resolve } from "node:path";

const MAX = 300;
const args = process.argv.slice(2);
const opt = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
const staticDir = opt("--static");
let base = opt("--url");
const only = opt("--only");
const outDir = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && ["--static", "--url", "--only"].includes(args[i - 1])))[0];
if (!outDir || (!staticDir && !base)) {
  console.log("Usage: story-screenshots.ts (--static <dir> | --url <base>) <outDir> [--only <title prefix>]");
  process.exit(2);
}

const req = createRequire(join(process.cwd(), "package.json"));
let chromium: any;
try {
  chromium = req("playwright").chromium;
} catch {
  chromium = createRequire(import.meta.url)("playwright").chromium;
}

const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
let server: ReturnType<typeof createServer> | undefined;
if (staticDir) {
  const root = resolve(staticDir);
  server = createServer((rq, rs) => {
    const p = decodeURIComponent((rq.url ?? "/").split("?")[0]);
    let file = resolve(join(root, p));
    if (!file.startsWith(root)) return rs.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return rs.writeHead(404).end();
    rs.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(rs);
  });
  await new Promise<void>((ok) => server!.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as any).port}`;
}

const index = staticDir ? JSON.parse(readFileSync(join(staticDir, "index.json"), "utf8")) : await (await fetch(`${base}/index.json`)).json();
let stories = Object.values(index.entries ?? index.stories ?? {}).filter((e: any) => (e.type ?? "story") === "story") as { id: string; title: string; name: string }[];
if (only) stories = stories.filter((s) => s.title.startsWith(only));
if (stories.length > MAX) {
  console.log(`Refusing: ${stories.length} stories is more than ${MAX}; narrow it with --only.`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const widths = { desktop: [1440, 900], phone: [390, 844] } as const;
const report: { id: string; title: string; name: string; errors: string[]; sidewaysScroll: string[] }[] = [];
for (const s of stories) {
  const row = { id: s.id, title: s.title, name: s.name, errors: [] as string[], sidewaysScroll: [] as string[] };
  for (const [label, [w, h]] of Object.entries(widths)) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    page.on("console", (m: any) => m.type() === "error" && row.errors.push(`${label}: ${m.text()}`));
    page.on("pageerror", (e: any) => row.errors.push(`${label}: ${e.message}`));
    await page.goto(`${base}/iframe.html?id=${encodeURIComponent(s.id)}&viewMode=story`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) row.sidewaysScroll.push(label);
    await page.screenshot({ path: join(outDir, `${s.id}.${label}.png`), fullPage: true });
    await page.close();
  }
  report.push(row);
  console.log(`  ${s.title} / ${s.name}${row.errors.length ? ` — ${row.errors.length} console error(s)` : ""}${row.sidewaysScroll.length ? ` — sideways scroll on ${row.sidewaysScroll.join(", ")}` : ""}`);
}
writeFileSync(join(outDir, "report.json"), JSON.stringify({ generatedBy: "story-screenshots", date: new Date().toISOString().slice(0, 10), stories: report }, null, 2) + "\n");

// Contact sheet: one row per story, desktop and phone side by side, labelled.
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const img = (p: string) => `data:image/png;base64,${readFileSync(p).toString("base64")}`;
const rows = report
  .map((r) => `<div class="row"><div class="label">${esc(r.title)} / ${esc(r.name)}${r.errors.length ? ` <b>${r.errors.length} error(s)</b>` : ""}${r.sidewaysScroll.length ? ` <b>sideways scroll</b>` : ""}</div><img class="d" src="${img(join(outDir, `${r.id}.desktop.png`))}"><img class="p" src="${img(join(outDir, `${r.id}.phone.png`))}"></div>`)
  .join("");
const sheet = await browser.newPage({ viewport: { width: 1200, height: 800 } });
await sheet.setContent(`<!doctype html><style>body{font:14px system-ui;margin:16px;background:#fff;color:#111}.row{display:grid;grid-template-columns:220px 720px 195px;gap:12px;align-items:start;margin-bottom:16px;border-top:1px solid #ccc;padding-top:8px}.label b{color:#b00020;display:block}img{border:1px solid #ddd;max-height:600px;object-fit:cover;object-position:top;width:100%}</style><h1>Contact sheet: ${report.length} stories</h1>${rows}`);
await sheet.screenshot({ path: join(outDir, "contact-sheet.png"), fullPage: true });
await browser.close();
server?.close();
const bad = report.filter((r) => r.errors.length || r.sidewaysScroll.length).length;
console.log(`Done: ${report.length} stories, ${report.length * 2} screenshots, ${bad} with problems. Contact sheet: ${join(outDir, "contact-sheet.png")}`);
process.exit(bad ? 1 : 0);
