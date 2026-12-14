<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/happyhands-logo-paper.png">
    <img src="public/brand/happyhands-logo-ink.png" alt="HappyHands" width="280" height="60">
  </picture>
</p>

# HappyHands website

[![Stars](https://img.shields.io/github/stars/ShuaiMXu/happyhands-site?style=flat-square)](https://github.com/ShuaiMXu/happyhands-site/stargazers)
[![Forks](https://img.shields.io/github/forks/ShuaiMXu/happyhands-site?style=flat-square)](https://github.com/ShuaiMXu/happyhands-site/forks)
[![Website](https://img.shields.io/badge/website-happyhands.cc-161616?style=flat-square)](https://happyhands.cc)

[Star history](https://www.star-history.com/?repos=ShuaiMXu%2Fhappyhands-site&type=date) | [Core CLI](https://github.com/ShuaiMXu/happyhands)

The public website for HappyHands: product guidance, design systems, Design.md references, and component previews. The local CLI and lightweight Skill are maintained separately in [happyhands](https://github.com/ShuaiMXu/happyhands).

HappyHands 官网提供产品指引、设计系统、Design.md 参考和组件预览。本地 CLI 与轻量 Skill 由核心仓库独立维护。

```text
apps/portal/    中文门户 — Apps / Explore / Screens / UI Elements / Get Started
apps/web/       Historical URL — redirects to the shared portal
apps/designer/  Review Workbench — reads exported harness runs
apps/studio/    Retired Theme Studio notice; historical editor source is preserved
packages/theme-core/  Adapted tweakcn engine, presets, import/export and project logic
packages/contracts/   Versioned drafts and Harness Foundation schema snapshot
public/runs/    Run artifacts published by `pnpm harness export` in happyhands
packages/       Shared theme/contracts/UI modules, spec validation
                (experience-core) and the Expert Loop state machine (workflow.js)
examples/       The bundled Experience Specs the workbench opens without a run
```

## Run

```sh
npm install
npm run dev
```

- Portal: `http://127.0.0.1:4173/apps/portal/`
- Product entry: `http://127.0.0.1:4173/apps/portal/`
- Workbench: `http://127.0.0.1:4173/apps/designer/?case=happyclaw`
- Design resources: `http://127.0.0.1:4173/components/`

## Retired Theme Studio

The public Theme Studio has been retired. `/apps/studio/` displays a retirement
notice, not an editor. Existing browser drafts are not deleted. The editor source,
adapted [tweakcn](https://github.com/jnsahaj/tweakcn) engine pinned to `a3b47b37`,
and contracts remain in this repository for maintenance and compatibility.

Use the [design resource library](https://happyhands.cc/en/components/) for design
references, system documents and component source. Follow the
[local setup guide](https://happyhands.cc/en/guide/) to connect your project;
confirm design rules and scope before implementation.

主题工作室已停用，旧地址仅显示停用说明；现有浏览器草稿与编辑器源码保留。
请使用[设计资源库](https://happyhands.cc/components/)查看参考与组件，并按
[本地安装指南](https://happyhands.cc/guide/)接入项目。

[Studio architecture](docs/studio-architecture.md) and
[tweakcn integration](docs/tweakcn-integration.md) describe the retained historical
implementation, not currently available website features. Preserve
[source attribution](packages/theme-core/vendor/NOTICE.md).

```sh
npm run typecheck
npm run test:studio  # retained source and contract tests
npm run build
```

## Data flow

The Review Workbench is read-only for run data. Runs are produced in the
[happyhands](https://github.com/ShuaiMXu/happyhands) harness and published with
`pnpm harness export`, which copies an allow-list (manifest, spec, captures,
screenshots, skill results, reviews) into `public/runs/`. Nothing here edits a
run; judgments are recorded in the harness CLI.

Portal content lives in `apps/portal/content.js`; reusable render functions live
in `apps/portal/components.js`. The hero and Screens section use only exported
happyhands run captures. Product claims link back to the core repository,
issues or Workbench evidence.

## Brand foundation

The portal uses the HappyHands identity and design-system semantics: ink and
paper establish hierarchy, brand orange is reserved for a small point of
emphasis, and product actions remain neutral. Chinese and Latin copy share a
PingFang-first sans-serif stack; the portal uses no serif typeface. The
official dark-background logo and mark live in `public/brand/`.

## Local CLI and Skill

The website provides setup guidance and read-only historical examples. Follow the [lightweight Skill guide](https://happyhands.cc/en/guide/#setup) or [run the CLI from source](https://happyhands.cc/en/guide/#cli). Provide a repository, a running preview and one user task. Project DESIGN.md, tokens and component code remain the design sources. Confirm rules and scope before isolated edits; independently review the result before a human decision. The current scoped example is [the approved HappyClaw command-hint change](https://github.com/ShuaiMXu/happyhands/blob/main/docs/counter-evidence-review-2026-10-21.md). Its original disputed review remains in history and does not imply human acceptance or deployment.

`/apps/web/` is a historical compatibility URL that redirects to the portal; legacy exploration pages may retain those links. The historical read-only viewer remains available for exported runs.

Builds publish `release.json` with the source revision and known/unknown dirty state. `npm run verify:alpha` checks built routes and source identity; it does not establish production performance or visual quality. See [dependency audit](docs/dependency-audit-2026-10-18.md) for the remaining development-test advisories.

### 本地接入

从[安装指南](https://happyhands.cc/guide/#setup)安装轻量 Skill，或[从源码运行 CLI](https://happyhands.cc/guide/#cli)。将官网提供的提示词粘贴给编码 Agent，在本地提供项目目录、预览地址和用户任务。使用 `next` 查看下一步，用 `report` 生成 `report.html`，在浏览器中查看原始证据与复核结果。

运行 `npm run test:portal` 检查接入提示词，启动预览后用 `node tests/portal-onboarding-browser.mjs` 验证中英文安装入口和复制内容。
