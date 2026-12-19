// boost-x-daily-20261219-2000 entry program (Node 22, standard library only).
//
// The entry is up to four public X posts listed in POSTS.json. Each post
// quotes a different @makefunai pool post (pool floor:
// https://x.com/makefunai/status/2130763312912814529), carries make.fun,
// the @makefunai tag and one of our play codes in its own words, and the
// posting account likes every make.fun post it answers. The house reads
// POSTS.json from this repository and each post's engagement from X:
// score = likes + 2 * reposts + 2 * quotes, summed over the listed posts,
// with total views breaking an exact tie.
//
// This program only sanity-checks the list's shape (1-4 x.com status URLs,
// one handle, no duplicate ids) and copies POSTS.json to the output
// directory unchanged, so both grader runs exit 0 with identical bytes.
// Nothing it writes is scored.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
const data: unknown = JSON.parse(raw);

function refuse(reason: string): never {
  console.error(`POSTS.json refused: ${reason}`);
  process.exit(1);
}

if (typeof data !== 'object' || data === null || Array.isArray(data)) {
  refuse('top level must be an object like {"posts": [...]}');
}
const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  refuse('posts must list between 1 and 4 post URLs');
}

const ids = new Set<string>();
const handles = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== 'string') refuse('every entry must be a URL string');
  const match = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/.exec(entry);
  if (!match) refuse(`not an x.com status URL: ${entry}`);
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) refuse(`post id listed twice: ${match[2]}`);
  ids.add(match[2]);
}
if (handles.size !== 1) {
  refuse('all posts must come from one X account');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw.endsWith('\n') ? raw : `${raw}\n`);
const account = [...handles][0];
console.log(`POSTS.json ok: ${posts.length} post(s) from @${account}, ids ${[...ids].join(', ')}`);
