# Connect: claude.ai

claude.ai lists plugins and connectors in one place: **Plugins** in the left sidebar. Your custom
connectors and plugins both show under **Your plugins**. There are three ways to add Foundry Connect.

| Route | Use it when |
| --- | --- |
| 1. Plugin directory | You use the public Foundry Connect instance (viafoundry.umassmed.edu). |
| 2. This marketplace | You want the same plugin Claude Code uses. |
| 3. Custom connector | You use your own Foundry Connect installation. Works for any instance. |

Full walkthrough with screenshots:
[Foundry Connect docs, claude.ai](https://viafoundry.umassmed.edu/docs/developer-guides/using-viafoundry-with-claude/claude-for-science/).

## Route 1: the plugin directory

1. Open **Plugins** in the left sidebar.
2. Search for "Foundry Connect" and open it.
3. Click **Add**. If you are not connected yet, sign in to Foundry Connect in the window that opens,
   choose **Read only** or **Read and change**, and click **Approve**.

The directory listing can only send data to viafoundry.umassmed.edu. For any other installation,
use route 3.

## Route 2: this marketplace

1. Open **Plugins**, then **Add**, then **Add marketplace**, then **Add from a repository**.
2. Type `UMMS-Biocore/foundry-connect-plugin`, leave **Sync automatically** on, and click **Sync**.
3. Under **From your marketplaces**, click **Add Foundry Connect**.

For an installation other than viafoundry.umassmed.edu, the reliable route is the custom connector
(route 3).

## Route 3: a custom connector (any installation)

1. Open **Plugins**, then **Add**, then **Add custom connector**.
2. Enter the **Server URL** `https://<your-instance>/mcp` and click **Continue**.
3. Change **Name** to `Foundry Connect`. Leave **Sign-in method** on **OAuth** and **OAuth client**
   on **Automatic registration (DCR)**. Click **Add**.
4. Sign in to Foundry Connect in the window that opens, choose the access level, and click
   **Approve**. The connector page then shows **Connected**. There is nothing to copy or paste.

claude.ai refuses a second connector with the same URL. To reconnect, remove the old one first
(its **...** menu, **Remove**).

## Turn it on in a chat

Click **+** at the lower left of the chat box, choose **Connectors**, and switch **Foundry Connect**
on. Then ask things like "show my last 5 runs".

## Find your URL in Foundry Connect

In Foundry Connect, open **Settings › Integrations › AI assistants**. It shows the connector URL for
your instance and your active connections, which you can revoke one at a time.

## Token fallback (no OAuth)

If your Foundry Connect instance predates the OAuth build, create a Personal Access Token in Foundry
Connect (it starts with `via_mcp_`). In the custom connector dialog, change **Sign-in method** to the
API key option, set **Send as** to **Authorization: Bearer**, and paste the token.

## Moving from the Claude Science app

The standalone Claude Science app has ended. If you set up Foundry Connect there, add it again in
claude.ai with one of the routes above. For moving old app work, see the
[Claude Science migration FAQ](https://claude.com/docs/claude-science/migration-faq).
