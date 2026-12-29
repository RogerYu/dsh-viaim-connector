# Maintaining this connector

The plugin is small on purpose: it registers a server and an account, and the
Harness does the OAuth, the storage, and the refresh. Almost everything that can
break the plugin lives in the four APIs it touches, so the maintenance job is to
keep those four in view.

## The contract it depends on

`ctx.mcpManager.register(name, entry)` mounts an MCP server for the calling
plugin's lifetime. The entry takes the same fields a configured server does, of
which this plugin sets `transport`, `url`, `oauth.credentialKey`, and
`toolLoading`.

`ctx.mcpAccounts.register({ server, packageName, copy })` puts the account
section on the Plugins page. `copy` must carry `title`, `connect`, `activation`,
`detail` (seven states), `signOut`, and `notice`; every string is either plain
text or a map with a required `en` key.

`oauth.credentialKey` must start with `mcp-client/` and stay stable. It is the
address of the stored grant, so changing it silently strands the user's
authorization and forces a new browser sign-in.

The MCP endpoint is `https://yun.viaim.cn/center/mcp` with scope
`records:read`. If viaim changes its endpoint or its scope, update
`ENDPOINT`/`CREDENTIAL_KEY` here and the service facts in the README.

## Before every release

Run `node test/smoke.mjs`. It asserts the registration contract with a fake
context: the server name, transport, endpoint, credential key, the default
`toolLoading`, the account's package name, and every copy section. CI runs the
same file plus `node --check`, the JSON parse, and the YAML parse.

Then exercise it for real on a machine with a Harness. There is no substitute:
install the bundle, confirm the row mounts, press **Connect viaim**, and make an
agent read one recording. A card that says "connected" without a tool call
proves nothing.

## When the Harness upgrades

Re-check the four APIs above against the new version. The authoritative sources
are the `dsh-doc` skill's references (`plugin-development.md`, `host-plugin.md`,
`mcp-bundle.md`) and the packages `@deepseek-ai/dsh-mcp-manager` and
`@deepseek-ai/dsh-mcp-account`, which document `register` in their READMEs.

A breaking change usually shows up as one of three symptoms: the row does not
activate (an `inject` name changed), registration throws (a field was renamed or
removed), or the account section disappears (the copy shape changed).

## Debugging, in the order that resolves it fastest

Start with whether the row is live. `plugin_manager` `list_plugins` reports each
entry's `entryId` and `fiberPhase`; this bundle's row is
`include:viaim-connector`, and `active` means it mounted. If it is missing
entirely, the bundle is not installed or the patch did not compose.

Then whether the server registered. With `toolLoading: on-demand` the loader
tool `mcp__viaim__load_tools` exists exactly when the server is mounted; with
`eager` the eight `mcp__viaim__*` tools are in the tool list instead. A missing
loader with no `viaim` tools means registration failed, not authorization.

Then authorization. The grant lives in the credential store under
`mcp-client/viaim`. Delete it to force a fresh browser sign-in; the server then
reports `waiting-authorization` until someone completes the flow.

Last, the browser callback. It is the Harness web server's own origin, so
authorization only completes on the machine running that Harness, over loopback
or the exact served origin. A proxy in front of the UI breaks the callback.

## Local development

The bundle is installed as a link to this directory, so an edit is live at the
profile's next recomposition. Force one by calling `plugin_manager`
`set_plugin` with `include:viaim-connector` and `enabled: true`; that recomposes
even when the row is already enabled.

## Releasing

Bump `version` in `package.json`, add a `CHANGELOG.md` entry, commit, then tag
and push: `git tag v1.1.2 && git push origin main v1.1.2`. The tag runs
`.github/workflows/publish.yml`, which checks the tag against `package.json`,
runs the smoke tests, and publishes to npm through trusted publishing (GitHub
Actions OIDC); no npm publish token is stored in the repository. The npm
package settings name this repository and the `publish.yml` workflow as the
trusted publisher. Create a GitHub release whose notes are the changelog
section. Keep `docs/index.html` in step with the UI: it is served from `docs/`
on GitHub Pages and is what people read before installing.

## Continuous integration

`.github/workflows/ci.yml` runs the syntax, manifest, bundle-patch and smoke
checks on every push to `main` and on pull requests. The tag-triggered publish
workflow in `.github/workflows/publish.yml` repeats those checks before it
publishes. The original definitions remain in `contrib/github-workflows/` for
reference.

## Network on the author's machine

`github.com` does not answer directly from this Mac; `api.github.com` does. The
local proxy listens on `127.0.0.1:7897` (ClashX Meta's `mixed-port`), and this
repository sets `http.proxy`/`https.proxy` to it in its own `.git/config`, so
ordinary `git fetch` and `git push` work while that proxy runs. When the proxy
is off, git fails with a connection refusal to 7897 rather than a DNS error,
which is the fastest way to tell the two situations apart.

Cloning elsewhere needs no such setting. This is a fact about one machine, not
about the plugin.

## Known limits, worth restating in issues

One account per Host, because the grant has a single stable address. The
authorization is read-only by design; widening it means asking viaim for another
scope, not changing this plugin. The plugin adds no tools of its own, so a
missing tool is an MCP server question, not a plugin question.
