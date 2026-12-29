# viaim × DeepSeek Harness

**把散落在不同对话里的个人上下文带回 DSH。**

**Bring the context of past conversations into your next decision.**

[中文](#中文) · [English](#english) · [安装指南 / Setup](https://rogeryu.github.io/dsh-viaim-connector/) · [下载 / Releases](https://github.com/RogerYu/dsh-viaim-connector/releases)

## 中文

**「我记得周五交初稿。后来是不是改了？」**

周一开会定了周五，周三路上聊了两句，改成周四。只读周一的会议纪要，你会得到一个有出处、却已经过时的答案。

![虚构示例：DSH 对照周一和周三的两条记录，发现交期提前一天。Fictional example: tracing a deadline change across two records.](https://raw.githubusercontent.com/RogerYu/dsh-viaim-connector/main/docs/context-demo.png)

### 为什么是 viaim Rise？

[viaim Rise](https://www.viaim.cn/#/product-rise) 让耳机成为**个人上下文的收集器，也让新信息成为行动的触发器**。你可以主动开启倾听，或指定倾听时段。经你授权，viaim 可以从对话和倾听结果里提取偏好、事实和任务背景，在情况变化时给出提醒。一次临时改口，可能比整场会议更值得记住。

这个独立开源连接器解决的是下一步：当你回到 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 准备做事时，让 DSH 按需读取 viaim 账号里可用的记录、转写和已有摘要。你不必逐条复制。**你发起问题，DSH 对照记录并起草下一步；插件本身没有后台监听或自动执行任务的功能。** 它连接的是账号，不直接控制耳机，也不要求必须使用 Rise。

### 试着这样问

> 只看我选中的周一会议和周三谈话。交稿日变了吗？引用各自的原话和日期。如果只是提议、没有确认，请标出来。最后帮我拟一句确认消息，先别发。

> 从上次复盘以来更新的记录里，先列出和新品有关的标题，等我选好再读。哪些想法反复出现？哪些是我明确答应要做的？

### 安装与验证

需要带 MCP 管理器和账号界面的 DSH，版本范围为 `^0.3.0-rc.1 || ^0.4.0-rc.1`。如果已安装 `dsh` 命令行，可从 [npm](https://www.npmjs.com/package/dsh-viaim-connector/v/1.1.2) 安装到 desktop 配置：

```sh
dsh plugin --profile desktop add dsh-viaim-connector@1.1.2
```

**也可从源码安装，任选一种即可。** 下载 [v1.1.2 源码](https://github.com/RogerYu/dsh-viaim-connector/archive/refs/tags/v1.1.2.zip) 并解压。在「插件」中点「添加插件」，选择包含 `package.json` 的目录；或执行：

```sh
git clone --branch v1.1.2 --depth 1 https://github.com/RogerYu/dsh-viaim-connector.git
dsh plugin --profile desktop add "$PWD/dsh-viaim-connector"
```

启用「viaim 连接器」，在运行 DSH 的电脑上点「连接 viaim」，用 viaim App 的同一账号在浏览器里同意只读授权。试问「只列出最近三条 viaim 记录的标题，不读正文」，检查是否真的调用了 viaim 工具。每台主机对应一个账号，凭据由 DSH 保存和续期。如需清除本地授权，请先退出账号再卸载。

**隐私与边界。** 仅有 `records:read` 权限，不能增删改 viaim 记录。可列出倾听、融合、上传等记录，具体内容取决于服务端返回。它不读取手机通知或 viaim 的完整记忆库，也不把 Rise 的提醒推送到 DSH。只读不等于仅在本地处理：工具返回的内容可能进入你所选模型的上下文。请在获得必要同意后记录和使用对话，按需缩小查询范围。参见 [viaim 隐私政策 §3、§4、§7](https://h.viaim.cn/pages/webstatic/viaim-privacy.html)。

MIT 许可，社区独立开发，与 viaim 和 DeepSeek 官方无隶属关系。

## English

**“Wasn't the first draft due Friday? Did we change that?”**

On Monday the team agreed on Friday. In a brief conversation on Wednesday, the deadline moved to Thursday. Monday's minutes alone would give you a well-sourced but outdated answer.

With [viaim Rise](https://www.viaim.cn/#/product-rise), you can turn on Listening or set a schedule. With your permission, viaim can draw on conversations and listening results to remember preferences, facts and commitments. A change in context can prompt a reminder. Sometimes the most important update happens outside the meeting.

This independent connector lets you **ask DeepSeek Harness to pick up where those conversations left off**. It reads available records from your viaim account, not directly from the hardware. Rise is an example, not a requirement. The connector does not start recording, subscribe to live events, read your phone notifications or import your entire viaim memory. It does not send messages or run tasks in the background.

> Compare only the Monday and Wednesday records I selected. Quote the dates and wording. Was Thursday agreed or merely suggested? Draft a confirmation, but don't send it.

> List titles related to the launch updated since my last review. Let me choose which transcripts to read. Separate recurring ideas from commitments I actually made.

**Privacy.** Read-only does not mean local-only. Tool results may be processed by your chosen model. Obtain the necessary consent and limit requests to the records you need. See [viaim’s privacy policy, sections 3, 4 and 7 (Chinese)](https://h.viaim.cn/pages/webstatic/viaim-privacy.html). Sign out before uninstalling if you want to remove the local grant.

## What it does

The plugin registers one remote MCP server, `https://yun.viaim.cn/center/mcp`, with the harness MCP manager and exposes its OAuth account on the Plugins page. Authorize once in the browser; the harness stores the grant, refreshes it, and exposes viaim's tools as `mcp__viaim__*`.

The server is **read-only**: its OAuth scope is `records:read`. The agent can list and read your recordings and summaries; it cannot create, edit, or delete them.

Tools the server publishes, once authorized:

`viaim_list_records`, `viaim_list_updated_records`, `viaim_list_records_by_time`, `viaim_get_record`, `viaim_get_summary`, `viaim_list_listening_records`, `viaim_list_fusion_records`, `viaim_list_uploaded_records`.

## Install

Use DSH `^0.3.0-rc.1` or `^0.4.0-rc.1` with the MCP manager and account UI. With the `dsh` CLI, install the [npm package](https://www.npmjs.com/package/dsh-viaim-connector/v/1.1.2) into the desktop profile:

```sh
dsh plugin --profile desktop add dsh-viaim-connector@1.1.2
```

**Alternatively, install from source.** Download and extract the [v1.1.2 source archive](https://github.com/RogerYu/dsh-viaim-connector/archive/refs/tags/v1.1.2.zip).

From the Plugins page: **Plugins** > **Add plugin**, then pick the extracted directory containing `package.json`.

From a shell:

```sh
git clone --branch v1.1.2 --depth 1 https://github.com/RogerYu/dsh-viaim-connector.git
dsh plugin --profile desktop add "$PWD/dsh-viaim-connector"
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
- Verified on DSH `0.4.0-rc.1` (and earlier `0.3.0-rc.1`). The bundle composition and the registration path are exercised; the Plugins-page rendering depends on the harness version you run.

## Maintaining

See [`docs/MAINTAINING.md`](docs/MAINTAINING.md) for the API contract this plugin depends on, the release checklist, and the debugging order. `node test/smoke.mjs` runs the same contract check as CI; the workflow definition sits in `contrib/github-workflows/` because pushing `.github/workflows/` needs a token with the `workflow` scope.

## License

MIT. Not affiliated with viaim or DeepSeek. Trademarks belong to their respective owners; the icon here is original artwork.
