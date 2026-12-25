// Boost X entry (boost-x-daily-20261224-2000): validates POSTS.json and copies it to the output directory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const postsPath: string = join(here, "POSTS.json");
const raw: string = readFileSync(postsPath, "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error('POSTS.json must be an object like {"posts":[urls]}');
}
const posts: unknown = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  throw new Error("POSTS.json posts must be a non-empty array");
}
for (const post of posts) {
  if (typeof post !== "string" || !post.startsWith("https://x.com/")) {
    throw new Error(`Invalid post URL: ${String(post)}`);
  }
}

const outputDir: string = resolve(
  process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out"),
);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts }) + "\n", "utf8");
console.log(`Wrote ${posts.length} posts to ${join(outputDir, "POSTS.json")}`);
