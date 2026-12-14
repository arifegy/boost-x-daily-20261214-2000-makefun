// Validator for the make.fun Boost-X entry boost-x-daily-20261214-2000.
// Skeleton phase: POSTS.json is the placeholder {"posts":[]} and the play
// code below is the placeholder [PLAY_CODE]; both are filled in before the
// posts go out. Once filled, this confirms POSTS.json lists exactly four
// distinct @Arifegy2 posts newer than the pool floor, and that
// POST_TEXTS.md carries the play code, make.fun, and every post URL.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SLUG = "boost-x-daily-20261214-2000";
const FLOOR_POST = "2130763312912814529";
const PLAY_CODE = "[PLAY_CODE]";
const ACCOUNT = "Arifegy2";
const EXPECTED_POSTS = 4;

const here = dirname(fileURLToPath(import.meta.url));

function fail(message: string): never {
  console.error(`${SLUG}: ${message}`);
  process.exit(1);
}

function readJson(name: string): unknown {
  let raw: string;
  try {
    raw = readFileSync(join(here, name), "utf8");
  } catch {
    fail(`cannot read ${name}`);
  }
  try {
    return JSON.parse(raw);
  } catch {
    fail(`${name} is not valid JSON`);
  }
}

function loadPosts(): string[] {
  const data = readJson("POSTS.json") as { posts?: unknown };
  if (!Array.isArray(data.posts)) {
    fail("POSTS.json must contain a posts array");
  }
  const posts = data.posts;
  if (posts.length !== 0 && posts.length !== EXPECTED_POSTS) {
    fail(
      `POSTS.json must list 0 (skeleton) or exactly ${EXPECTED_POSTS} posts, found ${posts.length}`,
    );
  }
  for (const post of posts) {
    if (typeof post !== "string") {
      fail("every entry in POSTS.json must be a string URL");
    }
  }
  return posts as string[];
}

function validatePosts(posts: string[]): void {
  const pattern = new RegExp(`^https://x\\.com/${ACCOUNT}/status/(\\d+)$`);
  const seen = new Set<string>();
  const floor = BigInt(FLOOR_POST);
  for (const post of posts) {
    const match = pattern.exec(post);
    if (!match) {
      fail(`post URL does not match the expected shape: ${post}`);
    }
    if (seen.has(post)) {
      fail(`duplicate post URL: ${post}`);
    }
    seen.add(post);
    if (BigInt(match[1]) <= floor) {
      fail(`post ${post} is not newer than the floor post ${FLOOR_POST}`);
    }
  }
}

function validateTexts(posts: string[]): void {
  let texts: string;
  try {
    texts = readFileSync(join(here, "POST_TEXTS.md"), "utf8");
  } catch {
    fail("cannot read POST_TEXTS.md");
  }
  if (!texts.includes(PLAY_CODE)) {
    fail(`POST_TEXTS.md does not contain the play code ${PLAY_CODE}`);
  }
  if (!texts.includes("make.fun")) {
    fail('POST_TEXTS.md does not mention "make.fun"');
  }
  for (const post of posts) {
    if (!texts.includes(post)) {
      fail(`POST_TEXTS.md does not list the post URL ${post}`);
    }
  }
}

const posts = loadPosts();
validatePosts(posts);
validateTexts(posts);

console.log(
  `${SLUG}: floor post ${FLOOR_POST}; POSTS.json ok, ${posts.length} post(s) listed`,
);
