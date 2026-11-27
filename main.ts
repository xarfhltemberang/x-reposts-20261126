// Entry point for the makefun-x-reposts-02 bounty.
// Copies POSTS.json (the list of X quote-post URLs for this entry) from the
// repository into the output directory the runner expects.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const sourcePath = join(botDir, "POSTS.json");
const targetPath = join(outputDir, "POSTS.json");

let raw: string;
try {
  raw = readFileSync(sourcePath, "utf8");
} catch (err) {
  console.error(`Failed to read ${sourcePath}: ${(err as Error).message}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(raw);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (
  typeof data !== "object" ||
  data === null ||
  !("posts" in data) ||
  !Array.isArray((data as { posts: unknown }).posts)
) {
  console.error('POSTS.json must be an object with a "posts" array.');
  process.exit(1);
}

const posts = (data as { posts: unknown[] }).posts;
if (!posts.every((p) => typeof p === "string" && p.length > 0)) {
  console.error('Every entry in the "posts" array must be a non-empty string URL.');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, raw);
console.log(`Wrote ${targetPath} (${posts.length} post(s)).`);
