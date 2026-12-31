# foundry-connect

`foundry-connect` connects [Foundry Connect](https://viafoundry.umassmed.edu/docs/), the
bioinformatics pipeline platform, to the assistant you already work in. It ships one plugin (the
`foundry-pipelines`, `foundry-pipeline-dev`, `foundry-cluster-notebook`, `foundry-kb` and `foundry-lab-skills` skills plus the `/foundry-run`, `/foundry-status`
and `/foundry-results` commands) that
installs on Claude Code, GitHub Copilot and Codex, plus per-surface connect guides for the web and
desktop apps, all built on Foundry Connect's remote MCP server. Once connected, you can explore runs,
pull result files, analyze data in chat, share results back, and duplicate or launch pipeline runs,
conversationally, from whichever assistant you use.

## Install

**Fastest:** paste this into Claude Code, Codex or Copilot, with your hostname filled in:

```
Install Foundry Connect for this app by following
https://github.com/UMMS-Biocore/foundry-connect-plugin/blob/main/INSTALL.md
My Foundry Connect hostname is foundry.your-org.edu
```

**By hand:** [`INSTALL.md`](INSTALL.md) has the exact commands for every app on one page. The
Claude Code version is two commands:

```
claude plugin marketplace add UMMS-Biocore/foundry-connect-plugin
claude plugin install foundry-connect@foundry-connect --config instance_host=foundry.your-org.edu
```

## Surface → path

| Provider | Surface | How you connect | Guide | Status |
| --- | --- | --- | --- | --- |
| Anthropic | Claude Code (CLI) | plugin, from this marketplace | [`claude-code.md`](connect/claude-code.md) | supported |
| Anthropic | Claude Code in VS Code | same plugin (needs the VS Code extension at v2.1.203 or later for remote MCP) | [`claude-code.md`](connect/claude-code.md) | supported |
| Anthropic | claude.ai and the Claude app | plugin from the directory (public instance), or a custom connector for any instance | [`claude-ai.md`](connect/claude-ai.md) | supported |
| GitHub | Copilot CLI | same plugin, plus `instance_host` as an environment variable | [`copilot-cli.md`](connect/copilot-cli.md) | supported |
| GitHub | Copilot in VS Code | same plugin, with a manual `mcp.json` entry as the fallback | [`copilot-vscode.md`](connect/copilot-vscode.md) | **not yet verified** |
| OpenAI | Codex CLI | plugin for the skills, plus one `codex mcp add` for the connection | [`codex-cli.md`](connect/codex-cli.md) | supported |
| OpenAI | Codex IDE extension | no plugins on this surface; the shared `~/.codex/config.toml` | [`codex-ide.md`](connect/codex-ide.md) | connection supported, skills partial |
| OpenAI | ChatGPT web | no self-serve path today | [`chatgpt.md`](connect/chatgpt.md) | **not available** |

One plugin covers Claude Code, Copilot and Codex. What differs per host is only **how the instance
address reaches it**: a settings prompt (or `--config instance_host=...`) on Claude Code, an environment variable on Copilot, and a
separate `codex mcp add` on Codex, which cannot resolve a variable inside a bundled server URL.

## Signing in: OAuth first, token as the fallback

Every surface that supports it signs in with **OAuth**: the first connection opens a browser, you
sign in to Foundry Connect and click **Approve**, and the client stores the result. There is no
token to create or paste.

| Surface | When the browser sign-in happens |
| --- | --- |
| Claude Code, CLI and VS Code | first Foundry Connect tool call |
| claude.ai and the Claude app | when you add the plugin or connector, or click **Connect** on it |
| Copilot CLI and Copilot in VS Code | first Foundry Connect tool call, in an interactive session |
| Codex CLI and Codex IDE extension | during `codex mcp add` itself; `codex mcp login` only to sign in again |

Codex needs an instance that answers the path-suffixed discovery URL. Check yours with:

```
curl -s https://<hostname>/.well-known/oauth-protected-resource/mcp
```

JSON back means OAuth works on every surface above. HTML or a 404 means the instance predates that
fix, so use a **Personal Access Token** (your Foundry Connect account, then Personal Access Tokens;
it starts with `via_mcp_`). Each guide shows how to supply one.

Terminal clients such as Codex and Claude Code finish the sign-in by sending your browser to
`http://127.0.0.1:<port>/...` or `http://localhost:<port>/...`. That is the client on your own
machine receiving the result, not a misconfigured server, so the browser and the client must run on
the same machine.

## Quickstart (~90 seconds, Claude Code)

1. Start a Claude Code session, then type these slash commands at the prompt (not in your
   terminal):

   ```
   /plugin marketplace add UMMS-Biocore/foundry-connect-plugin
   /plugin install foundry-connect@foundry-connect
   ```

2. When prompted, enter your **Foundry Connect instance hostname**, e.g. `foundry.your-org.edu`.
   Hostname only: no `https://`, no trailing slash, and **no `/mcp` on the end**. The plugin builds
   `https://<hostname>/mcp` itself, so pasting the connector URL from **Profile, then Connect to
   Claude** (which is a full URL already ending in `/mcp`) produces a broken address.
   Plugin versions before 0.2.0 called this setting `instance_url` and wanted the full base URL
   including the scheme. Upgrading prompts once for the hostname.
3. **Restart your Claude Code session.** Plugin-provided MCP servers load at session start, so the
   plugin you just installed isn't connected until you exit and run `claude` again. Skipping this is
   the most common reason the plugin looks installed but Foundry Connect never appears.
4. Run `/mcp`. You should see a server named **`foundry`**, connected. If it shows `viafoundry`
   instead, that's an older manual `claude mcp add` connection rather than this plugin. Both work,
   but remove the old one with `claude mcp remove viafoundry` so you don't end up with two servers
   exposing the same tools.
5. The first tool call opens a browser to sign in to Foundry Connect (OAuth), with no token to
   copy.
6. Ask Claude: **"show my last 5 runs"**.
7. Try your first run with **`/foundry-run`**. It starts from a pipeline: it picks or creates a
   project, creates the run, collects the inputs and where to run it, and launches it. Name an
   existing run instead and it copies that run. It confirms with you before anything is written
   or executed.

Working somewhere else? Every surface has its own guide in [`connect/`](connect/), including
Copilot CLI, Codex CLI and the web and desktop apps. The Claude web and desktop apps connect Foundry
Connect as an MCP connector rather than as a plugin.

## Docs

**Anthropic**

- [`connect/claude-code.md`](connect/claude-code.md), Claude Code CLI and VS Code
- [`connect/claude-ai.md`](connect/claude-ai.md), claude.ai and the Claude app

**GitHub Copilot**

- [`connect/copilot-cli.md`](connect/copilot-cli.md), Copilot CLI
- [`connect/copilot-vscode.md`](connect/copilot-vscode.md), Copilot in VS Code (not yet verified)

**OpenAI**

- [`connect/codex-cli.md`](connect/codex-cli.md), Codex CLI
- [`connect/codex-ide.md`](connect/codex-ide.md), Codex IDE extension
- [`connect/chatgpt.md`](connect/chatgpt.md), ChatGPT web and why there is no self-serve path

**Your instance**

- Your Foundry Connect instance's docs (Developer Guides, then API Guide, then MCP Integration) cover
  Personal Access Tokens and manual client configuration if you need them.

## What the plugin runs

[`plugins/foundry-connect/README.md`](plugins/foundry-connect/README.md) lists every skill and
command, and discloses what the plugin runs on your machine and what it sends: the `foundry`
remote MCP connection.

On Claude Code, an optional second plugin, `foundry-connect-channel`, links a session to the
Foundry Connect chat drawer. It runs a Node.js process, signs in through the browser (or with an
optional personal access token you put in its plugin options), keeps that credential in memory
only, and opens a socket connection to your instance. [`plugins/foundry-connect-channel/README.md`](plugins/foundry-connect-channel/README.md)
covers how to install it and what it sends. The plugin ships only the built bundle. Its readable
source, tests and lockfile are in [`channel/`](channel/) at the repository root.

[`plugins/foundry-connect-directory/`](plugins/foundry-connect-directory/) is the copy submitted to
the Claude plugin directory. The directory accepts no MCP server whose URL depends on the user's
hostname, so this copy has the same skills, commands and icon but declares no server, and its
README tells the user to add their instance as a connector. It is not in this marketplace. Never
edit it by hand: change `plugins/foundry-connect` and run `node scripts/sync-directory.mjs`. The
`directory` workflow fails when the copy is stale.

## What the server's tools can do

Most of the `foundry` server's tools only read: they list and inspect runs, pipelines, lab skills,
processes, datasets, files and reports, and they change nothing. The tools below send, publish,
delete, overwrite, spend or change access. Claude asks for your explicit yes before it calls any
of them. Every one acts only with your Foundry Connect account and permissions.

- **Delete.** `delete_metadata_field` deletes a metadata field. `delete_process_script_asset`
  deletes a script file attached to a process. `workbench_delete` deletes a workbench and its
  disk.
- **Overwrite existing data.** `update_process` can replace a process's scripts and ports; ports
  you leave out are deleted, and the change applies to everyone who uses the process.
  `update_pipeline` edits a pipeline in place under every run that uses it.
  `put_process_script_asset` writes or replaces a script file in a process. `update_run` and
  `update_run_advanced_settings` overwrite a run's inputs, options and execution settings.
  `update_metadata_field`, `update_metadata_record` and `update_metadata_records` overwrite
  metadata. `make_sample_sheet` replaces the sample sheets it wrote into the same run before.
  `connect_process_repository` and `connect_pipeline_repository`, called again on a process or
  pipeline that is already connected, replace the saved branch and the stored repository login.
  `upload_file` replaces a file of the same name in the report folder you choose, without a warning
  from the server. These changes cannot be undone automatically.
- **Stop running work.** `terminate_run`, `app_terminate`, `workbench_terminate`,
  `workbench_stop`, `hpc_app_stop` and `workspace_cancel` stop a running run, app, workbench or
  job. Work in progress is lost.
- **Publish.** `reserve_process_publication` and `publish_process_revision` publish a process
  revision: the revision is committed to the git repository connected to that process and becomes
  permanent, so it cannot be edited or published again. `capture_process_example` saves a run as
  the revision's example, which that commit includes. `deprecate_process_revision` marks a
  published revision as replaced.
  `export_process_revision` and `export_pipeline_revision` commit and push a process, or a pipeline
  with every process it uses, to its connected git repository. `validate_process_revision` records a
  check result on a revision and changes nothing else.
- **Change access.** `update_run` sets who can see a run: only you, a group you belong to, or
  everyone on the instance. `create_collection` sets permission lists on a new metadata
  collection, `create_metadata_record` can set who can see a new metadata record, and
  `create_canvas` can set who can see a new canvas. `create_process_config` sets who can see and
  edit the process it prepares, and creates any process parameter it needs that does not exist
  yet. `connect_process_repository` and `connect_pipeline_repository` link a process or
  pipeline to a git repository, optionally using a stored repository credential, and the link is
  permanent once set. `import_process_from_repository` and `import_pipeline_from_repository`
  fetch code from a git repository you name, optionally with a stored credential, and create
  processes and pipelines from it.
- **Send.** `upload_file` sends a file from the conversation to a report on your Foundry Connect
  instance, and `make_sample_sheet` writes a sample sheet into a run.
  `create_dataset_from_accessions` sends the public accession IDs you give it (GEO, SRA, ENA,
  ArrayExpress) to ENA, NCBI and BioStudies to look them up. Publishing commits to the connected
  git repository, as above. Nothing else leaves your instance, and no tool sends email or
  messages.
- **Use compute you may pay for.** `initiate_run`, `launch_app`, `hpc_app_launch`,
  `app_execute`, `notebook_open`, `workbench_launch`, `workbench_start`, `workbench_extend`,
  `workspace_run` and `workspace_create` start work or create space on your cluster or cloud
  account, and `workbench_edit` can change a workbench's instance type and disk size. On a cloud
  run environment this costs money, billed by your cloud provider to the account behind that
  environment. No tool takes a payment.

- **Add to a shared knowledge base.** `save_knowledge_note` saves a note, or a new version of one, in
  a knowledge base you can write to. Everyone who can open that knowledge base can read it. Older
  versions are kept.
- **Change lab skills.** These tools change skills other people may read. `skill_create`,
  `skill_update`, `skill_move`, `skill_delete` and `skill_revert` add, overwrite, move, delete and
  put back skills. `skill_tree_create`, `skill_tree_update`, `skill_tree_delete` and
  `skill_tree_restore` do the same for a whole tree of skills. `skill_editor_add` and
  `skill_editor_remove` change who can edit a tree, `skill_scope_manager_add` and
  `skill_scope_manager_remove` change who decides for a group or organization, and
  `skill_set_inclusion` changes which skills its members see. `skill_set_active` switches a skill on
  or off for you alone.
- **Change what everyone sees.** `create_menu_group` adds a process menu group,
  `create_process_parameter` adds a process parameter, and `create_metadata_field` adds a
  metadata field. Each one is a shared definition that every user of the instance sees.

Tools that create new items only you can see (`create_run`, `duplicate_run`, `create_process`,
`duplicate_process`, `create_pipeline`, `create_project`, `create_vmeta_dataset`,
`prepare_samples`, and `create_metadata_record` or `create_canvas` without permissions) also ask
first, but share nothing and start no work. `add_files_to_dataset` also asks first: it adds a
file to an existing dataset and overwrites nothing. `compute_open`, `create_pipeline_config` and
`workbench_applications` only read: they build a link, preview a pipeline, or list what you can
launch.

## Safety

Read and inspect actions (listing runs, downloading or loading files, fetching reports) run freely.
Anything that writes or executes, such as creating a dataset, uploading a file, duplicating a
process, or launching a run or app, requires your explicit "yes" to a plain-language summary before
the assistant calls it. Nothing is written or run without asking first.

This is enforced by the skill on every host. Codex users can additionally have the client itself
prompt on Foundry Connect tools, scoped to this server alone. See
[`connect/codex-cli.md`](connect/codex-cli.md).

## License

Apache-2.0. See [`LICENSE`](LICENSE).
