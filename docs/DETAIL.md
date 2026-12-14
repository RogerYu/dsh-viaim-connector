# viaim connector

Registers viaim's remote MCP server and puts its OAuth account on the Plugins page.

## What you get

Eight read-only tools in the `mcp__viaim__` namespace: list your records, list them by time, list updated records, and the listening, fusion, and uploaded-record lists, plus one call each to read a transcript and read an existing summary. Nothing writes to your account.

## Connect

Press **Connect viaim** on the connector's card in **Plugins**. DSH opens your browser, where you sign in with the account you use in the viaim app, and approves read access. The grant is stored on this computer, refreshed automatically, and reused after a restart.

The connection is read-only by design: the authorization carries `records:read` and no other scope.

## Behavior and limits

The browser callback is this harness's own web server address, so authorization must happen on the machine running DSH. Signing out deletes the local grant and leaves your recordings and the viaim app untouched; connecting again opens the browser.

The plugin registers one account per harness host. Tools are exposed by the MCP manager like any other MCP server; this plugin adds no tools of its own.

## Uninstall

Removing the bundle unregisters the server and its Plugins-page card. The stored grant stays in the credential store under `mcp-client/viaim`; sign out first if you want it gone.
