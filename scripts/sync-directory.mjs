#!/usr/bin/env node
// Builds plugins/foundry-connect-directory from plugins/foundry-connect.
//
// The Claude plugin directory refuses an MCP server whose url holds a ${...}
// variable, and it also refuses a plugin that relies on a server it cannot
// review (one the user adds by hand). So the directory copy declares one
// fixed server, the public Foundry Connect instance, with no userConfig.
// Other sites install plugins/foundry-connect, which asks for a hostname.
// The directory copy ships no images: the directory refuses images and fonts
// the plugin does not need, so it has no icon. Its README is written by hand,
// not synced.
// The server address lives in .mcp.json, where the directory reads it, not in
// plugin.json.
// The directory also refuses text it reads as install steps, shell commands,
// variables, or names of settings, credential or agent files. The shared skill
// text avoids those words, the copy drops the commands' argument placeholder
// (Claude Code appends the arguments on its own), and --check fails on any
// word in POLICY_WORDS so a later edit cannot bring one back.
//
//   node scripts/sync-directory.mjs           rewrite the copy
//   node scripts/sync-directory.mjs --check   exit 1 if the copy is stale
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'plugins/foundry-connect');
const dst = join(root, 'plugins/foundry-connect-directory');

// Copied as they are. README.md is the directory copy's own file.
const SYNCED_DIRS = ['skills', 'commands'];

// The one server the directory copy talks to. A fixed url, so it can be reviewed.
const DIRECTORY_MCP_URL = 'https://viafoundry.umassmed.edu/mcp';

// Words the directory policy check has refused.
const POLICY_WORDS = [
  /\binstall/i,
  /\b(npm|npx|pnpm|yarn|pip3?|brew|apt-get|conda|curl|wget|sudo|chmod|ssh|scp|bash|zsh)\b/i,
  /\$[A-Za-z_{(]/,
  /\.mcp\.json|settings\.json|credential|CLAUDE\.md|AGENTS\.md/i,
  /SessionStart|PreToolUse|PostToolUse|\bhooks?\b/i,
  /\bagents?\b|\bsubagent/i,
  /&#?[a-z0-9]+;/i,
  /\bset -e\b/,
];

// The argument placeholder line in a command file, with the blank lines before it.
const ARGS_LINE = /\n*^\$ARGUMENTS[ \t]*$/m;

// The directory copy's version of a synced file.
function transform(rel, buf) {
  if (!rel.startsWith('commands/')) return buf;
  return Buffer.from(buf.toString('utf8').replace(ARGS_LINE, ''));
}

// The only file types the directory accepts from an unverified organization.
const ALLOWED_FILE = /\.(md|txt|json|ya?ml|png|jpe?g|gif|webp|ico)$/i;

const DIRECTORY_DESCRIPTION =
  'Run the Foundry Connect pipeline lifecycle from Claude: explore runs, access and analyze results, ' +
  'share them back, author processes, build or extend pipelines, launch runs and apps, answer ' +
  'questions from a project knowledge base, and review the skills your lab keeps in Cortex and save the ones you approve. Includes the ' +
  'foundry-pipelines, foundry-pipeline-dev, foundry-cluster-notebook, foundry-kb and foundry-lab-skills skills and the /foundry-* commands. Connects to the public Foundry Connect instance at ' +
  'viafoundry.umassmed.edu and signs in with OAuth in the browser. Its server\'s tools can delete and ' +
  'overwrite processes, pipelines, scripts and metadata, publish process revisions to git, change who ' +
  'can see runs, collections, records, canvases and processes, add menu groups, parameters and ' +
  'metadata fields that every user sees, save notes to shared knowledge bases, send accession IDs to public archives, and start cluster or cloud ' +
  'compute you may pay for. Claude asks before each one, and the README lists every such tool.';

function manifest() {
  const m = JSON.parse(readFileSync(join(src, '.claude-plugin/plugin.json'), 'utf8'));
  delete m.userConfig;
  delete m.mcpServers;
  m.description = DIRECTORY_DESCRIPTION;
  delete m.icon;
  return JSON.stringify(m, null, 2) + '\n';
}

function mcpJson() {
  return JSON.stringify({ mcpServers: { foundry: { type: 'http', url: DIRECTORY_MCP_URL } } }, null, 2) + '\n';
}

function files(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    if (name === '.DS_Store') return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

function snapshot(base) {
  const out = new Map();
  for (const d of SYNCED_DIRS) {
    for (const f of files(join(base, d))) out.set(relative(base, f), readFileSync(f));
  }
  return out;
}

function synced() {
  const out = new Map();
  for (const [k, v] of snapshot(src)) out.set(k, transform(k, v));
  return out;
}

if (process.argv.includes('--check')) {
  const problems = [];
  const manifestPath = join(dst, '.claude-plugin/plugin.json');
  if (!existsSync(manifestPath) || readFileSync(manifestPath, 'utf8') !== manifest()) {
    problems.push('.claude-plugin/plugin.json');
  }
  const mcpPath = join(dst, '.mcp.json');
  if (!existsSync(mcpPath) || readFileSync(mcpPath, 'utf8') !== mcpJson()) problems.push('.mcp.json');
  const want = synced();
  const have = snapshot(dst);
  if (existsSync(join(dst, 'assets'))) problems.push('assets/ (the directory copy ships no images)');
  for (const f of files(dst)) {
    if (/\.(png|jpe?g|gif|webp|ico|svg|woff2?|ttf|otf)$/i.test(f)) problems.push(`${relative(dst, f)} (the directory copy ships no images or fonts)`);
  }
  for (const [k, v] of want) if (!have.has(k) || !have.get(k).equals(v)) problems.push(k);
  for (const k of have.keys()) if (!want.has(k)) problems.push(`${k} (not in foundry-connect)`);
  if (!existsSync(join(dst, 'README.md'))) problems.push('README.md (missing)');
  // The directory refuses any other file type, and any file starting with #!,
  // from an organization it has not verified.
  for (const f of files(dst)) {
    const rel = relative(dst, f);
    if (!ALLOWED_FILE.test(rel)) problems.push(`${rel} (file type the directory refuses)`);
    else if (readFileSync(f).subarray(0, 2).toString() === '#!') problems.push(`${rel} (starts with #!)`);
  }
  // The .mcp.json file itself is fine; naming it, or any flagged word, in text is not.
  for (const f of files(dst)) {
    const rel = relative(dst, f);
    if (rel === '.mcp.json') continue;
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      for (const w of POLICY_WORDS) {
        const m = line.match(w);
        if (m) problems.push(`${rel}:${i + 1} ("${m[0]}", a word the directory policy refuses)`);
      }
    });
  }
  if (problems.length) {
    console.error('plugins/foundry-connect-directory is stale or holds text the directory refuses. Run node scripts/sync-directory.mjs, then reword any flagged line. Problems:');
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log('plugins/foundry-connect-directory matches plugins/foundry-connect');
} else {
  for (const d of SYNCED_DIRS) rmSync(join(dst, d), { recursive: true, force: true });
  for (const [k, v] of synced()) {
    mkdirSync(dirname(join(dst, k)), { recursive: true });
    writeFileSync(join(dst, k), v);
  }
  rmSync(join(dst, 'assets'), { recursive: true, force: true });
  mkdirSync(join(dst, '.claude-plugin'), { recursive: true });
  rmSync(join(dst, '.claude-plugin/icon.png'), { force: true });
  writeFileSync(join(dst, '.claude-plugin/plugin.json'), manifest());
  writeFileSync(join(dst, '.mcp.json'), mcpJson());
  console.log('wrote plugins/foundry-connect-directory');
}
