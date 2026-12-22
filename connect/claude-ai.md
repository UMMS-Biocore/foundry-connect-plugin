# Connect: claude.ai and the Claude app

claude.ai in a browser and the Claude desktop app share one account. Add Foundry Connect once and
it works in both. Everything lives under **Plugins** in the left sidebar.

Full walkthrough with screenshots:
[Foundry Connect docs, claude.ai and the Claude app](https://viafoundry.umassmed.edu/docs/developer-guides/using-viafoundry-with-claude/claude-ai/).

## 1. Add Foundry Connect

| You sign in to | Use |
| --- | --- |
| viafoundry.umassmed.edu | **Option A**, the plugin directory |
| Any other Foundry Connect installation | **Option B**, a custom connector |

**Option A: the plugin directory.** Open **Plugins**, search for **Foundry Connect**, open it and
click **Add**. If a sign-in window opens, sign in, choose **Read only** or **Read and change**, and
click **Approve**. The directory listing only works with viafoundry.umassmed.edu.

**Option B: a custom connector.**

1. Open **Plugins**, click **Add**, then **Add custom connector**.
2. Enter `https://<your-instance>/mcp` and click **Continue**. Your exact URL is in Foundry Connect
   under **Settings › Integrations › AI assistants**.
3. Change **Name** to `Foundry Connect`, leave the sign-in settings as they are, and click **Add**.
4. Sign in to Foundry Connect in the window that opens and click **Approve**. The connector shows
   **Connected**.

On a Team or Enterprise plan, an organization owner adds the custom connector once for everyone
(for an owner, **Add custom connector** opens **Organization settings › Connectors**). Members then
find Foundry Connect under **Plugins** and sign in with their own account.

## 2. Let Claude open your report files

Open **Settings › Capabilities**. Under **Code execution and file creation**, set network egress to
**Package managers and specific domains** and add your Foundry Connect host name under
**Additional allowed domains**. Start a new chat. Without this, Claude can read your runs but
cannot download a file to analyze it.

## 3. Turn it on in a chat

Click **+** at the lower left of the chat box, choose **Connectors**, and switch **Foundry Connect**
on. Then ask things like "show my last 5 runs".

## If something goes wrong

- **"You already have a connector with this URL."** Use the one you have, or remove it (its
  **...** menu, **Remove**) and add it again.
- **The sign-in never finishes.** Create an MCP token in Foundry Connect (it starts with
  `via_mcp_`). In the custom connector dialog, change **Sign-in method** to the API key option,
  set **Send as** to the Authorization bearer option, and paste the token.
- **Another way to add the plugin:** **Plugins**, **Add**, **Add marketplace**, **Add from a
  repository**, type `UMMS-Biocore/foundry-connect-plugin`, click **Sync**, then add Foundry Connect
  from **From your marketplaces**.

The standalone Claude Science app has closed and Claude Science now lives inside Claude. If you
used Foundry Connect there, add it again with the steps above. To move old app work, see the
[Claude Science migration FAQ](https://claude.com/docs/claude-science/migration-faq).
