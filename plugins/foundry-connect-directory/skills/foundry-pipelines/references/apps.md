# Discover & launch apps

Purpose: find interactive Foundry Connect apps (RStudio, JupyterLab, CellxGene, IGV, etc.) and launch
one, returning a link the user can open.

## Tools

| Tool | Read/Write | Usage |
| --- | --- | --- |
| `list_apps(search)` | Read | List available applications — ID, name, description, image/config. Pass `search` to filter by name. Use this first to find an app's ID. |
| `suggest_apps(run_id)` | Read | Which app fits a finished run's results, and which file to open in it. It suggests only apps the user owns, so check `list_apps` for shared ones. |
| `discover_app_endpoints(search, as_json)` | Read | Advanced/debugging: search Foundry Connect's API endpoints by name, description, or path. Prefer `list_apps` for the common case of finding an app by name; reach for this only when `list_apps` doesn't surface what's needed. |
| `launch_app(app_id, run_type, parameters)` | **Write/execute — confirm first** | Starts the app (launches compute/a session on the Foundry Connect backend). `run_type` defaults to `"standalone"`. Confirm with a one-line summary — e.g. *"I'll launch CellxGene now — proceed?"* — before calling. |

## Returning the link

On a successful `launch_app` call, return the app's link to the user in chat. The exact field name
in the JSON response that carries the shareable/access URL has **not been verified against the
live tool yet** — treat this as unconfirmed. In practice:

- Inspect the returned JSON for a URL-shaped field (something containing `url`, `link`, `route`,
  or similar).
- If one is clearly present, surface it directly as the app's link.
- If the response doesn't obviously contain one, tell the user the app was launched successfully
  and point them to the Foundry Connect Apps page to open it, rather than guessing at a field name.

## Worked example

**"Launch CellxGene"**
→ `list_apps(search="CellxGene")` → find its `app_id`.
→ confirm: *"I'll launch CellxGene now — proceed?"*
→ `launch_app(app_id="<id>")` → return the launched app's link (or launch confirmation, per
above) in chat.

## Cluster notebooks

For a live marimo notebook on the user's cluster (a job on their run environment, with data roots
mounted at `/mnt/<name>`), do not use `launch_app`. Use the `foundry-cluster-notebook` skill. It
covers `hpc_app_launch`, `app_execute` and the confirm-before-run rules.
