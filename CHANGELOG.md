# Changelog

## 1.1.3

Publishing is now automated: pushing a `v*` tag runs `.github/workflows/publish.yml` and publishes to npm through trusted publishing (GitHub Actions OIDC). CI runs on every push and pull request. No runtime code changes.

发布流程自动化：推送 `v*` tag 会触发 `.github/workflows/publish.yml`，通过 npm trusted publishing（GitHub Actions OIDC）发布；CI 在每次 push 和 PR 上运行。运行代码无改动。

## 1.1.2

DSH 0.4 compatibility: `engines.dsh` now accepts `^0.4.0-rc.1` alongside `^0.3.0-rc.1`. Verified on DSH 0.4.0-rc.1; the MCP manager registration, account copy shape and OAuth credential key are unchanged. No runtime code changes.

DSH 0.4 兼容：`engines.dsh` 现在同时接受 `^0.4.0-rc.1` 与 `^0.3.0-rc.1`。已在 DSH 0.4.0-rc.1 上验证；MCP 管理器注册、账号文案结构和 OAuth 凭据键均未变化，运行代码无改动。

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
