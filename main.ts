import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(data.posts)) throw new Error("POSTS.json must contain a posts array");
const posts = data.posts as unknown[];
if (posts.length === 0 || posts.length > 4) throw new Error("expected between 1 and 4 posts");

const pattern = /^https:\/\/x\.com\/mycoin68\/status\/\d+$/;
const checked: string[] = [];
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`invalid post URL: ${String(post)}`);
  }
  if (seen.has(post)) throw new Error(`duplicate post URL: ${post}`);
  seen.add(post);
  checked.push(post);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || process.argv[2];
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR or an output directory argument is required");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const summary = { posts: checked, count: checked.length };
writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
