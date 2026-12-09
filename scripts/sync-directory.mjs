#!/usr/bin/env node
// Builds plugins/foundry-connect-directory from plugins/foundry-connect.
//
// The Claude plugin directory refuses an MCP server whose url holds a ${...}
// variable, and it also refuses a plugin that relies on a server it cannot
// review (one the user adds by hand). So the directory copy declares one
// fixed server, the public Foundry Connect instance, with no userConfig.
// Other sites install plugins/foundry-connect, which asks for a hostname.
// The directory copy keeps its icon at .claude-plugin/icon.png, where the
// directory looks for it. Its README is written by hand, not synced.
// The server address lives in .mcp.json, where the directory reads it, not in
// plugin.json.
//
//   node scripts/sync-directory.mjs           rewrite the copy
//   node scripts/sync-directory.mjs --check   exit 1 if the copy is stale
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'plugins/foundry-connect');
const dst = join(root, 'plugins/foundry-connect-directory');

// Copied as they are. README.md is the directory copy's own file.
const SYNCED_DIRS = ['skills', 'commands'];

// The icon moves from assets/icon.png to .claude-plugin/icon.png.
const ICON_SRC = 'assets/icon.png';
const ICON_DST = '.claude-plugin/icon.png';

// The one server the directory copy talks to. A fixed url, so it can be reviewed.
const DIRECTORY_MCP_URL = 'https://viafoundry.umassmed.edu/mcp';

// The only file types the directory accepts from an unverified organization.
const ALLOWED_FILE = /\.(md|txt|json|ya?ml|png|jpe?g|gif|webp|ico)$/i;

const DIRECTORY_DESCRIPTION =
  'Run the Foundry Connect pipeline lifecycle from Claude: explore runs, access and analyze results, ' +
  'share them back, author processes, build or extend pipelines, launch runs and apps, and answer ' +
  'questions from a project knowledge base. Includes the foundry-pipelines, foundry-pipeline-dev, foundry-cluster-notebook and ' +
  'foundry-kb skills and the /foundry-* commands. Connects to the public Foundry Connect instance at ' +
  'viafoundry.umassmed.edu and signs in with OAuth in the browser. Its server\'s tools can delete and ' +
  'overwrite processes, pipelines, scripts and metadata, publish process revisions to git, change who ' +
  'can see runs and collections, send accession IDs to public archives, and start cluster or cloud ' +
  'compute you may pay for. Claude asks before each one, and the README lists every such tool.';

function manifest() {
  const m = JSON.parse(readFileSync(join(src, '.claude-plugin/plugin.json'), 'utf8'));
  delete m.userConfig;
  delete m.mcpServers;
  m.description = DIRECTORY_DESCRIPTION;
  m.icon = `./${ICON_DST}`;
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

if (process.argv.includes('--check')) {
  const problems = [];
  const manifestPath = join(dst, '.claude-plugin/plugin.json');
  if (!existsSync(manifestPath) || readFileSync(manifestPath, 'utf8') !== manifest()) {
    problems.push('.claude-plugin/plugin.json');
  }
  const mcpPath = join(dst, '.mcp.json');
  if (!existsSync(mcpPath) || readFileSync(mcpPath, 'utf8') !== mcpJson()) problems.push('.mcp.json');
  const want = snapshot(src);
  const have = snapshot(dst);
  const icon = join(dst, ICON_DST);
  if (!existsSync(icon) || !readFileSync(icon).equals(readFileSync(join(src, ICON_SRC)))) problems.push(ICON_DST);
  if (existsSync(join(dst, 'assets'))) problems.push('assets/ (the icon belongs in .claude-plugin/)');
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
  if (problems.length) {
    console.error('plugins/foundry-connect-directory is stale. Run node scripts/sync-directory.mjs. Differs:');
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log('plugins/foundry-connect-directory matches plugins/foundry-connect');
} else {
  for (const d of SYNCED_DIRS) {
    rmSync(join(dst, d), { recursive: true, force: true });
    cpSync(join(src, d), join(dst, d), { recursive: true, filter: (p) => !p.endsWith('.DS_Store') });
  }
  rmSync(join(dst, 'assets'), { recursive: true, force: true });
  mkdirSync(join(dst, '.claude-plugin'), { recursive: true });
  cpSync(join(src, ICON_SRC), join(dst, ICON_DST));
  writeFileSync(join(dst, '.claude-plugin/plugin.json'), manifest());
  writeFileSync(join(dst, '.mcp.json'), mcpJson());
  console.log('wrote plugins/foundry-connect-directory');
}
