# Changelog

## 1.1.0

- Configurable tool loading: the row's `config.toolLoading` accepts `on-demand`
  (default) or `eager`; an unknown value falls back to `on-demand` instead of
  failing the row.
- Added `test/smoke.mjs`, which asserts the registration contract without a
  Harness, and a CI workflow definition under `contrib/github-workflows/`.
  Move it to `.github/workflows/` once the pushing token carries the `workflow`
  scope; without that scope GitHub rejects the push.
- Added `docs/MAINTAINING.md`.

## 1.0.0

- First release: registers viaim's remote MCP server with the MCP manager and
  exposes its OAuth account on the Plugins page.
