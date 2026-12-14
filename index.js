/**
 * viaim connector for DeepSeek Harness.
 *
 * Registers viaim's remote MCP server (`https://yun.viaim.cn/center/mcp`) with the
 * MCP manager and exposes its OAuth account on the Plugins page, so a user
 * authorizes once through the browser and the harness keeps and refreshes the
 * grant afterwards. The server is read-only: its OAuth scope is `records:read`.
 *
 * @module dsh-viaim-connector
 */

/** The server name that qualifies every tool as `mcp__viaim__<tool>`. */
const SERVER = 'viaim'

/** viaim's remote MCP endpoint (Streamable HTTP, OAuth 2.1 protected). */
const ENDPOINT = 'https://yun.viaim.cn/center/mcp'

/**
 * Durable address of this connector's OAuth grant. It must start with
 * `mcp-client/`; keep it stable so a reinstall reuses the saved authorization.
 */
const CREDENTIAL_KEY = 'mcp-client/viaim'

/** Every user-facing string, in English and Simplified Chinese. */
const copy = {
  title: { en: 'viaim account', zh: 'viaim 账号' },
  connect: { en: 'Connect viaim', zh: '连接 viaim' },
  activation: {
    title: { en: 'Connect your viaim account', zh: '连接你的 viaim 账号' },
    body: {
      en: 'Sign in with the account you use in the viaim app. The connection is read-only: this agent can list and read your recordings, and cannot change or delete them.',
      zh: '用你在 viaim App 里使用的账号登录。授权是只读的：本 agent 可以列出并读取你的录音记录，不能修改或删除。',
    },
  },
  detail: {
    disconnected: { en: 'Not connected to viaim', zh: '未连接 viaim' },
    waitingBrowser: { en: 'Waiting for the browser sign-in', zh: '等待浏览器登录' },
    authorizing: { en: 'Authorizing with viaim', zh: '正在向 viaim 授权' },
    connecting: { en: 'Connecting to viaim', zh: '正在连接 viaim' },
    connected: { en: 'Connected, read-only recording access', zh: '已连接，录音记录只读' },
    rejected: { en: 'viaim rejected the saved authorization', zh: 'viaim 拒绝了已保存的授权' },
    scope: { en: 'The authorization lacks the records:read permission', zh: '授权缺少 records:read 权限' },
  },
  signOut: {
    title: { en: 'Sign out of viaim?', zh: '要退出 viaim 吗？' },
    body: {
      en: 'This removes the authorization saved on this computer. Recordings in your account and in the viaim app stay untouched, and connecting again opens the browser.',
      zh: '这会删除保存在这台电脑上的授权。账号和 viaim App 里的记录不受影响，重新连接会再打开浏览器。',
    },
  },
  notice: {
    connected: { en: 'viaim connected', zh: 'viaim 已连接' },
    signedOut: { en: 'viaim signed out', zh: 'viaim 已退出' },
  },
}

export const name = 'viaim-connector'

/** The MCP manager owns the connection; the account section is optional. */
export const inject = ['mcpManager']

/**
 * How the server's tools reach the model. `on-demand` keeps the eight verbose
 * tool definitions out of every request until an agent loads them.
 */
const TOOL_LOADING = new Set(['eager', 'on-demand'])

/**
 * Register the server and, when the composition carries the account service,
 * the Plugins page section that authorizes it.
 * @param ctx - the Host context.
 * @param config - the row's config: an optional `toolLoading` of `on-demand` (default) or `eager`.
 */
export function apply(ctx, config) {
  const requested = config?.toolLoading
  const toolLoading = TOOL_LOADING.has(requested) ? requested : 'on-demand'

  ctx.effect(
    () => ctx.mcpManager.register(SERVER, {
      transport: 'streamable-http',
      url: ENDPOINT,
      oauth: { credentialKey: CREDENTIAL_KEY },
      toolLoading,
    }),
    'viaim: MCP server',
  )

  // A headless composition has no account page; the server still registers.
  ctx.inject(['mcpAccounts'], (scope) => {
    scope.effect(
      () => scope.mcpAccounts.register({
        server: SERVER,
        packageName: 'dsh-viaim-connector',
        copy,
      }),
      'viaim: Plugins page account',
    )
  })
}
