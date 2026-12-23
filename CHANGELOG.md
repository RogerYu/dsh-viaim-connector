# Changelog

## 1.1.1

Chinese and English onboarding, a fictional example of tracing a decision across conversations, and repository metadata for community catalogs. No change to runtime code, OAuth scope or credential storage.

新增中英文上手指南、跨对话追踪决定的虚构示例和市场索引元数据。插件运行逻辑、授权范围和凭据存储方式不变。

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
