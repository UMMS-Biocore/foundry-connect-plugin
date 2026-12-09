# Foundry Connect plugin

Foundry Connect is a bioinformatics pipeline platform: it authors processes and pipelines,
launches Nextflow runs on HPC schedulers and clouds, and serves the results. This plugin teaches
Claude to work with your Foundry Connect instance, so you can explore runs, read and analyze result
files, share results back, author processes, build or extend pipelines, and launch runs and apps in
conversation. Anything that writes or executes asks for your explicit yes first.

## Setup

This plugin connects to the public Foundry Connect instance at `https://viafoundry.umassmed.edu`.

1. Install this plugin from the directory, then restart Claude Code if you use it.
2. The first Foundry Connect tool call opens your browser to sign in (OAuth) with your
   viafoundry.umassmed.edu account. Nothing needs to be copied or pasted.
3. Ask "show my last 5 runs".

If your organization runs its own Foundry Connect instance, install the `foundry-connect` plugin
from the [plugin repository's marketplace](https://github.com/UMMS-Biocore/foundry-connect-plugin)
instead. It asks for your hostname and builds the connector itself. Install one or the other, not
both.

## Skills

- **foundry-pipelines**: the main skill. It routes a request to the right workflow: explore and
  inspect runs, access and download result files, analyze data in chat, share results back,
  author or duplicate processes, execute a run, or launch an app.
- **foundry-pipeline-dev**: builds, extends, copies or rewires a pipeline. It designs the graph,
  creates the processes a step needs, builds and type checks the graph with the MCP pipeline
  tools, creates the pipeline, and starts a first test run.
- **foundry-kb**: answers a question about a project from a local clone of its knowledge base.
  It reads the brief, searches the raw sources and claims, gets every number and plot from a
  workspace job with a provenance block, and answers in labelled blocks with citations, or
  abstains when the evidence is missing.

## Commands

- **`/foundry-run`**: starts a run from a pipeline (or copies an existing run), fills its inputs,
  picks where it runs, and launches it, confirming each write.
- **`/foundry-status`**: shows a run's status and timings, and explains why it failed if it did.
- **`/foundry-results`**: lists a run's result files and reports, and loads the ones you ask for.
  Read only.

## What this plugin runs and sends

The plugin is skills, commands and one MCP server declaration. It runs nothing on your computer.
Every tool call goes to the `foundry` server at `https://viafoundry.umassmed.edu/mcp` and to
nothing else. Sign in uses OAuth, and the Claude app you use stores the result. The plugin never
reads credentials from your computer.

## What the server's tools can do

Most `foundry` tools only read: they list and inspect runs, pipelines, processes, datasets,
files and reports. The tools below change things, and every one of them asks for your explicit
yes first.

- **Delete or stop.** `delete_metadata_field` deletes a metadata field, and
  `delete_process_script_asset` deletes a script file attached to a process. `workbench_delete`
  deletes a workbench. `terminate_run`, `app_terminate`, `workbench_terminate`, `workbench_stop`,
  `hpc_app_stop` and `workspace_cancel` stop a running run, app, workbench or job.
- **Publish.** `reserve_process_publication` and `publish_process_revision` publish a process
  revision: the revision is committed to the git repository connected to that process and becomes
  permanent, so it cannot be edited or published again. `deprecate_process_revision` marks a
  published revision as replaced.
- **Change access.** `update_run`, `create_pipeline`, `create_pipeline_config`,
  `create_process_config`, `import_pipeline_from_repository` and `import_process_from_repository`
  set who can see the item: only you, a group you belong to, or everyone on the instance.
- **Send and upload.** `upload_file` sends a file from the conversation to a report on your
  Foundry Connect instance. Apart from the git commit that publishing makes, tools send nothing
  outside your instance, and no tool sends email or messages.
- **Use compute you may pay for.** `initiate_run`, `launch_app`, `hpc_app_launch`,
  `app_execute`, `workbench_launch`, `workbench_start`, `workbench_extend` and `workspace_run`
  start work on your cluster or cloud account. On a cloud run environment this costs money,
  billed by your cloud provider to the account behind that environment. No tool takes a payment.

## Safety

Read actions (listing runs, loading files, fetching reports) run freely. Anything that writes or
executes, such as creating a dataset, uploading a file, duplicating a process, or launching a run
or app, needs your explicit yes to a plain language summary before it is called.

## Links

- Documentation: <https://viafoundry.umassmed.edu/docs/developer-guides/using-viafoundry-with-claude/>
- Support: <https://viafoundry.umassmed.edu/docs/resources/contact-support/>
- Privacy policy: <https://viafoundry.umassmed.edu/docs/privacy-policy/>
- License: Apache-2.0
