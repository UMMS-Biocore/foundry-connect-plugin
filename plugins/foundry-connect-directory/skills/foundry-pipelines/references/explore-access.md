# Explore & access runs

Purpose: inspect pipeline runs and pull result data out of Foundry Connect so it can be reviewed or
analyzed in chat. Every tool below is **read-only** — no side effects, no confirmation needed.

Note on IDs: a run's `report_id` is the same value as its run ID. Tools that say `report_id` accept
the ID you got back from `list_runs` / `get_run`.

## Tools

| Tool | Usage |
| --- | --- |
| `list_runs(search_query, take, skip, sort, order)` | List/search runs. Fuzzy-searches by name, paginated (`take`/`skip`), sorted (default `dateCreated desc`). Returns id, name, status, pipeline info, dates. Start here to find a run's ID. |
| `get_run(run_id, run_name, include_reports)` | Get one run by ID, or by name with fuzzy matching if no exact match exists. Includes a plain-language `status_display` ("Running"/"Completed"/"Failed"). Pass `include_reports=True` to also get its associated reports. |
| `get_run_log(run_id, attempt_id)` | **The tool to reach for when a run failed.** Returns the tail of the most relevant execution log (`.command.err`/Nextflow) plus a plain-language summary — this is how you answer "why did it fail?". If logs haven't synced yet on a cluster run, it says so; try again shortly. |
| `get_run_details(run_id, verbose=False)` | Default: a compact plain-language summary of the run's configuration (pipeline, samples, key settings) — good for "how was this run set up?". Pass **`verbose=True`** for the full execution shape (`inputs[]`, `processOptions{}`, `permission`, `groupId`, `mainPipeline`, `project`), which is what an execute-flow needs (see `execute.md`). Read-only either way. |
| `get_project(project_id)` | One project: its runs, studies and knowledge bases. Works for a project shared with the user, which `list_projects` does not show. |
| `summarize_results(run_id)` | **Start here when a run has finished.** What it found: differentially expressed genes per comparison, the strongest changes, and an alignment and QC verdict. Reads only the small result tables. |
| `list_results(run_id)` | Outputs grouped by what they are (differential expression, quality control, quantification, alignments), each with the exact `file_path` for `load_file` or `download_file`. |
| `list_published_outputs(run_id, attempt_id)` | The folder on the cluster or object store where each output was published. Use it for large files such as BAMs. `truncated` means some were left out. |
| `list_processes(report_id)` | List the unique process (pipeline step) names that produced output in this run. |
| `list_files(report_id, process_name)` | List files in the run, optionally filtered to one process/step. When no step has that name it lists the top level results folder of that name instead, and if neither matches the error names the steps and folders you can use. Returns paths, sizes, extensions. |
| `get_report_dirs(report_id)` | List the directories in a report where files could be uploaded (used later by `share-back.md`'s `upload_file`). |
| `get_all_report_paths(report_id)` | List every accessible file path in the report — the fastest way to search for a specific result file by name. |
| `download_file(report_id, file_path)` | Fetch a file so it can be saved locally or handed back to the user. A file up to 48KB comes back as its raw bytes (base64-encoded). **A larger file comes back with `"action": "fetch_in_sandbox"`, a `download_url` and a ready `download_command`**: use it in your code sandbox to save the file and process it there, or give the user the link to open in a browser. The link expires; call again for a new one. **In claude.ai the code sandbox may be blocked from the Foundry host** (a proxy 403, connection refused, host not allowed): do not retry and do not ask for the bytes inline. Tell the user the sandbox's network allowlist needs the Foundry host, and meanwhile, if the file is a table, page it into the conversation with `load_file` (offset, limit, columns, following `next_offset` while `has_more` is true), which does not need the sandbox to reach the host. `delivery="inline"` forces the bytes up to 5MB, but never ask for a large file's bytes inline; they do not fit in one tool result. |
| `load_file(report_id, file_path, offset, limit, columns, separator, format)` | Read a table into the conversation **one page at a time**. Tabular files (CSV/TSV/TXT, also `.gz`) come back as `columns` once plus `rows` as arrays, `limit` rows from `offset` (default 200, at most 2000), with `has_more` and `next_offset`. Pass `columns` to keep only the ones you need. One answer is capped at 80,000 characters: a page that hits the cap stops early and sets `truncated`; continue from `next_offset`. `format="records"` gives one object per row under `data` instead. A file that is not a table comes back as text up to 64KB and is refused above that: use `download_file` for it. Read only the pages the question needs; for a whole large table, fetch it with `download_file` and work on it in the sandbox, or keep paging with `load_file` when the sandbox cannot fetch the link. |
| `fetch_report(report_id)` | Fetch the complete raw report JSON for a run (all processes, files, and metadata in one call) — useful when you need everything at once instead of drilling down. |

## Worked examples

**"Show my last 5 runs"**
→ `list_runs(take=5)` (default sort is newest first).

**"Load the MultiQC summary from run 12345"**
→ `get_all_report_paths(report_id="12345")` (or `list_files(report_id="12345")`) to find the
MultiQC file's path → `load_file(report_id="12345", file_path="<path found above>")`.

**"What did run 12345 find?"**
→ `summarize_results(run_id="12345")`, then `list_results(run_id="12345")` if the user wants the
files behind it. Name the files the numbers came from.

## Where to go next

- To do something with the data you just loaded (summarize, compute stats, build a table), see
  `analyze.md` — no tool call needed, it's native reasoning in chat.
- To save anything back into Foundry Connect (upload a file, create a dataset), that's a write — see
  `share-back.md` and confirm first.
