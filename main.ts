// Validator for the Boost-X Daily 20261214-2000 make.fun entry.
// Reads POSTS.json and POST_TEXTS.md next to this file and checks that the
// four quote posts from @Arifegy2 are well formed and carry the play code.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SLUG = "boost-x-daily-20261214-2000";
const PLAY_CODE = "makefun-flag-sofa-bilberry";
const MENTION = "@makefunai";
const POST_URL = /^https:\/\/x\.com\/Arifegy2\/status\/\d+$/;

const here = dirname(fileURLToPath(import.meta.url));

function fail(message: string): never {
  console.error(`Validation failed: ${message}`);
  process.exit(1);
}

function readLocal(name: string): string {
  try {
    return readFileSync(join(here, name), "utf8");
  } catch {
    fail(`could not read ${name}`);
  }
}

function loadPosts(): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readLocal("POSTS.json"));
  } catch {
    fail("POSTS.json is not valid JSON");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.some((p) => typeof p !== "string")) {
    fail('POSTS.json must be an object shaped {"posts": [url, ...]}');
  }
  return posts as string[];
}

function checkPosts(posts: string[]): void {
  if (posts.length < 1 || posts.length > 4) {
    fail(`expected 1 to 4 posts, found ${posts.length}`);
  }
  for (const url of posts) {
    if (!POST_URL.test(url)) {
      fail(`post URL does not match https://x.com/Arifegy2/status/<id>: ${url}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    fail("duplicate post URLs are not allowed");
  }
}

function checkTexts(posts: string[]): void {
  const texts = readLocal("POST_TEXTS.md");
  if (!texts.includes(PLAY_CODE)) {
    fail(`POST_TEXTS.md does not contain the play code ${PLAY_CODE}`);
  }
  if (!texts.includes(MENTION)) {
    fail(`POST_TEXTS.md does not mention ${MENTION}`);
  }
  // Every URL declared in POSTS.json must also be documented in
  // POST_TEXTS.md, so the two files can never drift apart silently.
  for (const url of posts) {
    if (!texts.includes(url)) {
      fail(`POST_TEXTS.md does not contain the post URL from POSTS.json: ${url}`);
    }
  }
}

const posts = loadPosts();
checkPosts(posts);
checkTexts(posts);

console.log(`Entry: ${SLUG}`);
console.log(`Posts: ${posts.length}`);
for (const url of posts) {
  console.log(`- ${url}`);
}
console.log("Validation passed.");
