# Foundry Connect plugin

Foundry Connect is a bioinformatics pipeline platform: it authors processes and pipelines,
launches Nextflow runs on HPC schedulers and clouds, and serves the results. This plugin connects
Claude to your Foundry Connect instance through its remote MCP server, so you can explore runs,
read and analyze result files, share results back, author processes, build or extend pipelines,
and launch runs and apps in conversation. Anything that writes or executes asks for your explicit
yes first.

## Setup

1. Add the marketplace and install the plugin, giving your instance **hostname only** (no
   `https://`, no trailing slash, no `/mcp`):

   ```
   claude plugin marketplace add UMMS-Biocore/foundry-connect-plugin
   claude plugin install foundry-connect@foundry-connect --config instance_host=foundry.your-org.edu
   ```

   Installing from inside a session with `/plugin install` prompts for the hostname instead.

2. Restart Claude Code. Plugin MCP servers load at session start.
3. Run `/mcp` and look for the `foundry` server. The first Foundry Connect tool call opens your
   browser to sign in (OAuth). There is no token to copy.
4. Ask "show my last 5 runs".

Other assistants (Copilot CLI, Codex, claude.ai and the Claude app) have their own guides in the
[`connect/`](https://github.com/UMMS-Biocore/foundry-connect-plugin/tree/main/connect) folder of
this repository.

## Skills

- **foundry-pipelines**: the main skill. It routes a request to the right workflow: explore and
  inspect runs, access and download result files, analyze data in chat, share results back,
  author or duplicate processes, execute a run, or launch an app.
- **foundry-pipeline-dev**: builds, extends, copies or rewires a pipeline. It designs the graph,
  creates the processes a step needs, builds and type checks the graph with the MCP pipeline
  tools, creates the pipeline, and starts a first test run.

- **foundry-lab-skills**: finds the skills your lab keeps in Cortex on Foundry Connect, and
  shows you the full text of the one you pick. Other people write these skills, so Claude follows
  none of it, and saves it to your skills folder only after you say yes. A newer version is shown
  and approved again. It looks only when you ask, and only at skills your account can read.
- **foundry-kb**: answers a question about a project or study from its knowledge base, in a
  local clone or through the server, and can save a note to it after your yes.
  It reads the brief, searches the raw sources and claims, gets every number and plot from a
  workspace job with a provenance block, and answers in labelled blocks with citations, or
  abstains when the evidence is missing.
- **foundry-cluster-notebook**: starts a live marimo notebook as a job on your cluster, with data
  roots you name mounted at `/mnt/<name>`, and works in it alongside you. It confirms before it
  launches or runs code, reads cells before editing, stops to ask on a conflict, and never
  reruns an operation whose outcome is unknown.

## Commands

- **`/foundry-run`**: starts a run from a pipeline (or copies an existing run), fills its inputs,
  picks where it runs, and launches it, confirming each write.
- **`/foundry-status`**: shows a run's status and timings, and explains why it failed if it did.
- **`/foundry-results`**: lists a run's result files and reports, and loads the ones you ask for.
  Read only.

## What this plugin runs and sends

The plugin declares one MCP server and runs nothing on your machine.

**`foundry`** is a remote HTTP connection to `https://<your hostname>/mcp`. Every tool call goes
to your own Foundry Connect instance and to nothing else. Sign in uses OAuth, and Claude Code
stores the result. The plugin never reads credentials from your machine.

The chat channel that links a Claude Code session to the Foundry Connect chat drawer is a separate,
optional plugin, `foundry-connect-channel`. See
[`plugins/foundry-connect-channel/README.md`](https://github.com/UMMS-Biocore/foundry-connect-plugin/tree/main/plugins/foundry-connect-channel).

The plugin on the Claude web and desktop apps (claude.ai, Cowork) delivers the skills only. Those
surfaces connect Foundry Connect as a separate MCP connector; see the `connect/` guides.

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

Read actions (listing runs, loading files, fetching reports) run freely. Anything that writes or
executes, such as creating a dataset, uploading a file, duplicating a process, or launching a run
or app, needs your explicit yes to a plain language summary before it is called.

## Links

- Documentation: <https://viafoundry.umassmed.edu/docs/developer-guides/using-viafoundry-with-claude/>
- Support: <https://viafoundry.umassmed.edu/docs/resources/contact-support/>
- Privacy policy: <https://viafoundry.umassmed.edu/docs/privacy-policy/>
- License: Apache-2.0
