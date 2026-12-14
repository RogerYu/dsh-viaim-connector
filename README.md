# dsh-viaim-connector

Reads your [viaim](https://www.viaim.cn) recordings inside [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) through viaim's MCP server, with a one-click OAuth account on the **Plugins** page.

中文说明见下方 [中文](#中文)。

## What it does

The plugin registers one remote MCP server, `https://yun.viaim.cn/center/mcp`, with the harness MCP manager and exposes its OAuth account on the Plugins page. Authorize once in the browser; the harness stores the grant, refreshes it, and exposes viaim's tools as `mcp__viaim__*`.

The server is **read-only**: its OAuth scope is `records:read`. The agent can list and read your recordings and summaries; it cannot create, edit, or delete them.

Tools the server publishes, once authorized:

`viaim_list_records`, `viaim_list_updated_records`, `viaim_list_records_by_time`, `viaim_get_record`, `viaim_get_summary`, `viaim_list_listening_records`, `viaim_list_fusion_records`, `viaim_list_uploaded_records`.

## Install

Either path works; both need DSH with the MCP manager (the Web and Desktop profiles mount it).

From the Plugins page: **Plugins** > **Add plugin**, then pick this directory.

From a shell:

```sh
dsh plugin --profile desktop add /path/to/dsh-viaim-connector
```

Enable the bundle if it arrives disabled, open **Plugins**, find the **viaim connector** card, and press **Connect viaim**. A browser window opens; sign in with the account you use in the viaim app and approve the requested read access. The card then shows the connected state.

## Verify

Ask the agent something that needs a recording, for example:

```text
List my three most recent viaim recordings.
```

A connected server answers with real titles. A card that merely says "connected" without a tool call proves nothing, so check that a `mcp__viaim__` tool actually ran and returned rows.

Tools are registered **on demand** by this connector's sibling configuration, so load them first with `mcp__viaim__load_tools` when the tool list does not carry them.

## Manual configuration

If you pin MCP servers in a profile patch instead of using the plugin, this is the equivalent row. It needs a credentials provider and an existing grant at `mcp-client/viaim`.

```yaml
- insert:
    - id: mcp-viaim
      name: '@deepseek-ai/dsh-mcp-client'
      inject: [credentials]
      config:
        serverName: viaim
        transport: streamable-http
        url: https://yun.viaim.cn/center/mcp
        oauth:
          credentialKey: mcp-client/viaim
        toolLoading: on-demand
        failOnStartupError: false
```

The plugin exists because that row alone has no way to *start* an authorization: DSH only offers an authorize button for connectors that register an account with `ctx.mcpAccounts`.

## Configuration

The row takes one optional field. `on-demand` (the default) keeps the eight verbose tool definitions out of every request until an agent loads them with `mcp__viaim__load_tools`; `eager` puts them in the tool list directly. Any other value falls back to `on-demand` rather than failing the row.

```yaml
- id: viaim-connector
  config:
    toolLoading: eager
```

## Service facts

- Endpoint: `https://yun.viaim.cn/center/mcp`, Streamable HTTP, MCP protocol `2025-06-18` at the time of writing.
- Authorization server: `https://yun.viaim.cn/center`, discovered through `https://yun.viaim.cn/center/.well-known/oauth-protected-resource/mcp`.
- Dynamic client registration is supported, PKCE `S256`, public client (`token_endpoint_auth_method: none`).
- Scope: `records:read`.
- Access tokens are long-lived and the refresh token rotates; the harness refreshes automatically.

## Limitations

- The browser callback is the harness web server's own origin, so authorize on the machine that runs DSH. Authorizing through a proxy or a remote host does not complete.
- One account per harness host: the grant lives at `mcp-client/viaim` in the credential store.
- The plugin is a configuration surface only; it does not add tools of its own.
- Verified on DSH `0.3.0-rc.1`. The bundle composition and the registration path are exercised; the Plugins-page rendering depends on the harness version you run.

## Maintaining

See [`docs/MAINTAINING.md`](docs/MAINTAINING.md) for the API contract this plugin depends on, the release checklist, and the debugging order. `node test/smoke.mjs` runs the same contract check as CI; the workflow definition sits in `contrib/github-workflows/` because pushing `.github/workflows/` needs a token with the `workflow` scope.

## License

MIT. Not affiliated with viaim. "viaim" and its marks belong to their owner; the icon here is original artwork.

---

## 中文

在 DeepSeek Harness 里读你的 viaim 录音记录，用 viaim 的 MCP 服务器，并在**插件页**提供一键 OAuth 授权。

插件把 `https://yun.viaim.cn/center/mcp` 注册成 MCP 服务器，并把它的 OAuth 账号暴露到插件页。浏览器里授权一次，之后凭据由 DSH 保存和续期，工具以 `mcp__viaim__*` 出现在会话中。

授权范围只有 **`records:read`（只读）**：可以列出和读取录音与摘要，不能新建、修改或删除。

安装有两种方式：在**插件页**点「添加插件」选这个目录，或者执行 `dsh plugin --profile desktop add /path/to/dsh-viaim-connector`。启用后在插件页找到「viaim 连接器」卡片，点「连接 viaim」，浏览器里用 viaim App 的同一个账号登录并同意只读授权。

验证时不要看卡片是否显示"已连接"，要让它真的跑一次工具，例如「列出我最近的三条 viaim 录音」，看到真实标题才算通。

限制：浏览器回调是 DSH 自己 web 服务器的源，所以必须在运行 DSH 的那台机器上完成授权；一台主机对应一个账号，凭据存在 `mcp-client/viaim`。

MIT 许可。与 viaim 官方无关，"viaim" 商标归其所有者；此处的图标为原创。
