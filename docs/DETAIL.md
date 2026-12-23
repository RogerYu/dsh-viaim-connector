# viaim × DeepSeek Harness

**「周一说周五交初稿，后来改到哪天了？」** 让 DSH 对照你指定的 viaim 记录，给出日期、原话和出处，再起草一条确认消息。示例为虚构场景。

在运行 DSH 的电脑上，打开「插件」中的「viaim 连接器」，点「连接 viaim」，在浏览器里用 viaim App 的账号授权。试问「只列出最近三条 viaim 记录的标题，不读正文」。

插件通过 `records:read` 读取授权账号已有的记录，不会启动录音、监听新事件、发送消息或修改 viaim 数据。调用返回的内容可能交给你选择的模型处理。每台主机连接一个账号，如需移除本地授权，请先退出账号再卸载。独立社区项目。

## English

**“On Monday we said Friday. When is the draft due now?”** Ask DSH to compare the records you select, cite the wording and dates, then draft a confirmation for review. This is a fictional example.

Registers viaim's remote MCP server and puts its OAuth account on the Plugins page.

## What you get

Eight read-only tools in the `mcp__viaim__` namespace: list your records, list them by time, list updated records, and the listening, fusion, and uploaded-record lists, plus one call each to read a transcript and read an existing summary. Nothing writes to your account.

## Connect

Press **Connect viaim** on the connector's card in **Plugins**. Sign in with your viaim app account in the browser and approve read access. DSH stores and refreshes the grant. Try “List the titles of my last three viaim records without reading the transcripts.”

The only scope is `records:read`. Returned content may be processed by your chosen model. This independent connector does not record audio, listen for events or send messages.

## Behavior and limits

The browser callback is this harness's own web server address, so authorization must happen on the machine running DSH. Signing out deletes the local grant and leaves your recordings and the viaim app untouched; connecting again opens the browser.

The plugin registers one account per harness host. Tools are exposed by the MCP manager like any other MCP server; this plugin adds no tools of its own.

## Uninstall

Removing the bundle unregisters the server and its Plugins-page card. The stored grant stays in the credential store under `mcp-client/viaim`; sign out first if you want it gone.
