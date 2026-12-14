/**
 * Smoke test: loads the plugin without a Harness and asserts the registration
 * calls it makes. Runs in CI and before a release.
 *
 *   node test/smoke.mjs
 */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const mod = await import(pathToFileURL(join(root, 'index.js')).href)

assert.equal(mod.name, 'viaim-connector', 'plugin name')
assert.deepEqual(mod.inject, ['mcpManager'], 'declares only the MCP manager as required')
assert.equal(typeof mod.apply, 'function', 'exports apply')

/** Run apply() against a recording fake and return what it registered. */
function run(config) {
  const seen = { servers: [], accounts: [], effects: [] }
  const ctx = {
    effect(fn, label) {
      const cleanup = fn()
      seen.effects.push(label)
      assert.equal(typeof cleanup, 'function', `effect ${label} returns a disposer`)
    },
    inject(names, register) {
      assert.deepEqual(names, ['mcpAccounts'])
      register({
        effect(fn, label) {
          fn()
          seen.effects.push(label)
        },
        mcpAccounts: {
          register(registration) {
            seen.accounts.push(registration)
            return () => {}
          },
        },
      })
    },
    mcpManager: {
      register(name, entry) {
        seen.servers.push({ name, entry })
        return () => {}
      },
    },
  }
  mod.apply(ctx, config)
  return seen
}

// Defaults: the documented endpoint, one credential key, on-demand tools.
const dflt = run(undefined)
assert.equal(dflt.servers.length, 1, 'registers one server')
const [server] = dflt.servers
assert.equal(server.name, 'viaim')
assert.equal(server.entry.transport, 'streamable-http')
assert.equal(server.entry.url, 'https://yun.viaim.cn/center/mcp')
assert.equal(server.entry.oauth.credentialKey, 'mcp-client/viaim')
assert.equal(server.entry.toolLoading, 'on-demand', 'defaults to on-demand')

// The account section carries the package name and every copy section.
assert.equal(dflt.accounts.length, 1, 'registers one Plugins-page account')
const [account] = dflt.accounts
assert.equal(account.server, 'viaim')
assert.equal(account.packageName, 'dsh-viaim-connector')
for (const key of ['title', 'connect', 'activation', 'detail', 'signOut', 'notice']) {
  assert.ok(account.copy[key], `copy.${key} present`)
}
for (const state of ['disconnected', 'waitingBrowser', 'authorizing', 'connecting', 'connected', 'rejected', 'scope']) {
  assert.ok(account.copy.detail[state], `copy.detail.${state} present`)
}
// Every string ships English, which the localized-text contract requires.
assert.equal(account.copy.title.en, 'viaim account')
assert.equal(typeof account.copy.title.zh, 'string')

// Config selects eager loading; an unknown value falls back instead of failing the row.
assert.equal(run({ toolLoading: 'eager' }).servers[0].entry.toolLoading, 'eager')
assert.equal(run({ toolLoading: 'nonsense' }).servers[0].entry.toolLoading, 'on-demand')

console.log('smoke: ok')
