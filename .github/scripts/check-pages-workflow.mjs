import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflow = readFileSync(new URL('../workflows/pages.yml', import.meta.url), 'utf8');
const pinnedExamples = [...workflow.matchAll(/^\s+"([^:"]+):([0-9a-f]{40})"$/gm)];

assert.equal(pinnedExamples.length, 2, 'showcase builds must use reviewed 40-character commits');
assert.doesNotMatch(workflow, /git ls-remote/, 'mutable branch heads must not control Pages');
assert.match(workflow, /git worktree add --detach/, 'showcases must build detached pinned commits');

const buildJob = workflow.slice(workflow.indexOf('  build:'), workflow.indexOf('  deploy:'));
assert.match(buildJob, /permissions:\n\s+contents: read/);
assert.doesNotMatch(buildJob, /pages: write|id-token: write/);

const deployJob = workflow.slice(workflow.indexOf('  deploy:'));
assert.match(deployJob, /pages: write/);
assert.match(deployJob, /id-token: write/);
