# Connect: Claude Code (CLI + VS Code)

Two ways to get Foundry Connect into Claude Code. Use the plugin if you want the `foundry-pipelines`
skill and the `/foundry-*` commands along with the MCP server; use MCP-only if you just want the
tools.

## Option A: install the plugin (recommended)

Inside a Claude Code session (type these at the Claude Code prompt, not in your terminal):

```
/plugin marketplace add UMMS-Biocore/foundry-connect-plugin
/plugin install foundry-connect@foundry-connect
```

Or from your terminal, with no prompt at all:

```bash
claude plugin marketplace add UMMS-Biocore/foundry-connect-plugin
claude plugin install foundry-connect@foundry-connect --config instance_host=foundry.your-org.edu
```

With the slash commands, Claude will prompt for your **Foundry Connect instance hostname** (e.g. `foundry.your-org.edu`).
This is the plugin's `instance_host` setting. Enter the hostname on its own: no `https://`, no
trailing slash, and no `/mcp`. The bundled MCP config supplies all three, building
`https://<instance_host>/mcp`.

Older releases called this setting `instance_url` and expected a full base URL including the scheme.
Version 0.2.0 renamed it, so an upgrade prompts once for the hostname.

This installs, in one step:

- the `foundry-pipelines` skill (explore/analyze/share-back/author/execute/apps, with confirm-
  before-write built in)
- the `foundry-pipeline-dev` skill (build, copy or extend a pipeline graph from a JSON spec)
- the `foundry-kb` skill (answer questions about a project from its knowledge base, with cited numbers and plots)
- the `foundry-lab-skills` skill (find a skill your lab keeps in Cortex, read it in full, and save it only after your yes)
- the `/foundry-run`, `/foundry-status`, `/foundry-results` slash commands
- the `foundry` remote MCP server pointed at your instance

The first tool call opens a browser window for you to sign in to Foundry Connect (OAuth). You don't
need to create or paste a token. After you click **Approve**, the browser is sent to a
`http://localhost:<port>/callback` address: that is Claude Code on your own machine receiving the
sign-in, so the browser and Claude Code must run on the same machine. You can also start or redo the
sign-in from `/mcp` by selecting the `foundry` server.

Verify with `claude plugin list` (plugin enabled) and `claude mcp list` or `/mcp` in a session
(the `foundry` server registered).

## Option B: MCP only (no plugin)

If you don't want the skill/commands, add just the MCP server:

```bash
claude mcp add --transport http foundry https://<your-instance>/mcp
```

Replace `<your-instance>` with your Foundry Connect hostname. This also triggers the OAuth browser
sign-in on first use, with no manual token needed.

## VS Code (Claude Code extension)

Both options above work inside the Claude Code extension for VS Code, but **remote MCP servers
require VS Code extension version 2.1.203 or later**. Update the extension first if `/mcp` or the
plugin's tools don't show up.

## PAT fallback (no OAuth)

If your Foundry Connect instance doesn't have the OAuth build yet, authenticate with a Personal Access
Token instead. Create one in Foundry Connect (your account → Personal Access Tokens). It will start
with `via_mcp_`. Add the server manually (Option B) with an explicit header instead of using the
plugin's bundled server, which currently only supports the OAuth flow:

```bash
claude mcp add --transport http foundry https://<your-instance>/mcp \
  --header "X-Foundry-Connect-Token: via_mcp_..."
```

You still get the same MCP tools this way, under the same `foundry` server name, just via a
token instead of a browser sign-in.

> The legacy `X-Foundry Connect-Token` header is still accepted for backward compatibility, so older setups keep working.
