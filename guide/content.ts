import {wikiHeader,wikiColumnsStart,wikiColumnsEnd,wikiFooter,type WikiSection} from '../guide/wiki-navigation.ts';
import {dshWorkflowContent} from './dsh-workflow.ts';
import {guideFaq} from "../packages/ui/site-seo.ts";
import {iconMarkup} from "../packages/ui/icons.ts";

const core="https://github.com/ShuaiMXu/happyhands";
const lightweightInstall = `npx --yes --package=${core}/releases/download/v1.1.2/happyhands-lite-1.1.2.tgz happyhands install`;
function lightweightSetup(lang:"zh"|"en") {
 const t=(zh:string,en:string)=>lang==="zh"?zh:en;
 return `<pre><code>${lightweightInstall}</code></pre><p>${t("默认安装到 Codex 用户 Skill 目录 ~/.codex/skills/happyhands（或 CODEX_HOME 下），不改产品源码，也不会覆盖已有 Skill。安装会下载发布包与 npm 运行依赖。已有安装会保留；升级时先用 --destination /an/unused/absolute/path 安装到新目录，检查后再在 Agent 中选择。","By default, installation uses the Codex user Skill directory ~/.codex/skills/happyhands (or under CODEX_HOME), leaving product source untouched and refusing to overwrite an existing Skill. It downloads the release package and npm runtime dependencies. Existing installations are preserved; to upgrade, install to a new path with --destination /an/unused/absolute/path, inspect it, then select it in your agent.")}</p><p>${t("在 Codex 中使用 $happyhands，提供已有预览和一条用户任务。轻量入口使用相同 Harness 与人工验收边界；安装成功不等于产品修复已验证。Claude Code 可通过 install --agent claude-code 配置 Skill 发现，但完整执行闭环仍未验证。DSH 用户可在安装命令末尾加 --agent dsh，安装到 ~/.agents/skills/happyhands。已验证环境以发布说明为准，不代表所有平台与编码工具均已验证。","Use $happyhands in Codex with your existing preview and one user task. The lightweight entry uses the same Harness and human acceptance boundaries; installation does not establish a verified product repair. Skill discovery for Claude Code is available through install --agent claude-code, but its full execution loop remains unverified. For DSH, append --agent dsh to install into ~/.agents/skills/happyhands. Consult the release notes for the validated environment; this is not validation of every platform or coding tool.")}</p><p><a href="${core}/blob/v1.1.2/docs/lightweight.md">${t("轻量入口、升级与资源选择说明","Lightweight setup, upgrades and reference selection")}</a> / <a href="${core}/releases/tag/v1.1.2">${t("v1.1.2 验证范围与限制","v1.1.2 validation and limits")}</a></p>`;
}
function sourceSetup(lang:"zh"|"en") {
 const t=(zh:string,en:string)=>lang==="zh"?zh:en;
 return `<pre><code>git clone ${core}.git
cd happyhands
pnpm install --frozen-lockfile
pnpm harness quickstart --repo /path/to/product --url http://127.0.0.1:3000/ --task "${t("查找下次续费日期","Find the next renewal date")}"</code></pre>
 <p>${t("quickstart 采集桌面和手机上的初始页面。将 RUN 换成它输出的运行目录，用 next 查看下一步，用 report 生成报告。","quickstart captures the initial page on desktop and phone. Replace RUN with the printed run directory. Use next to see what the run needs and report to generate a local report.")}</p>
 <pre><code>pnpm harness next --run RUN
pnpm harness report --run RUN</code></pre>
 <p>${t("用浏览器打开 report.html 查看证据。报告可能包含原始截图，分享前请检查敏感信息。","Open report.html in a browser to inspect the evidence. Reports may embed original screenshots. Check for sensitive information before sharing.")}</p>`;
}
export function guideContent(lang:"zh"|"en") {
 const t=(zh:string,en:string)=>lang==="zh"?zh:en;
 const sections=lang==="zh"?[
  ["workflow","从发现问题到复核结果","采集确认范围内的页面、设备和交互状态；结合截图、源码和项目设计规则检查问题。选定问题并确认计划后，由编码 Agent 在隔离的 Git 工作副本中修改，再复采对照、执行适用检查并独立复核。最终由你接受或拒绝。"],
  ["design","选择设计系统与组件","设计资源页提供 HappyHands、Quartz、Lime 系统入口，以及组件和设计参考。先核对项目已有规范、上游许可与技术兼容性，再决定采用范围。外部示例和参考不等于已安装到你的项目。"],
  ["setup","安装轻量 Skill","在你的产品仓库目录中运行安装命令，安装 v1.1.2 轻量 Skill。准备 Node.js 22.15+、npm、Git 和 Chrome 或 Edge；内置模型诊断与截图复核需要可用的模型或 CLI 适配器：默认使用已登录的 Codex CLI，也可在单次运行中选择 Claude Code、Anthropic、OpenAI 或 ~/.happyhands/agents.json 中声明的 CLI。"],
  ["cli","从源码运行 CLI","如需使用主分支的最新代码，请准备 Git、Node.js 22.15+、pnpm 11.19 和 Chrome 或 Edge。先启动待审项目的预览，再把示例里的仓库路径、预览地址和任务换成实际值。默认使用 Chrome。使用 Edge 时，请在 quickstart、capture 和 check 命令后加上 --browser msedge。"],
  ["agents","配合已有编码工具","Codex CLI 支持诊断、截图复核和代码执行；单次运行可选择 Claude Code、Anthropic、OpenAI 或 ~/.happyhands/agents.json 中声明的 CLI，协调 Agent 也可用 --agent self 直接执行修改。Anthropic/OpenAI 的实际调用与 Claude Code 的完整模型复核仍在验证中。Cursor、Kimi Code、WorkBuddy、DSH 可在具备本地浏览器、终端及仓库访问能力时按 Harness 流程操作，没有各自的专用执行适配器。"],
  ["dsh","在 DSH 中调用 HappyHands","使用现有 DSH 会话操作 HappyHands，按项目规则复现、修改和复核一个实际问题。"],
  ["scope","数据、许可与版本范围","轻量 Skill 的运行记录默认保存在 ~/.happyhands/runs，源码 CLI 默认使用 .harness/runs；可显式指定其他输出目录。模型辅助步骤会把选定源码上下文和截图发送给配置的模型服务。自有核心代码采用 MIT，第三方资源保留各自许可；模型服务费用另计。当前为 v1.1.2，未检查的页面与交互仍属未审阅范围。"],
 ]:[
  ["workflow","From finding an issue to reviewing the result","Capture the agreed pages, devices and interaction states. Review screenshots alongside source code and the product’s own design rules. Choose an issue and confirm a plan; your coding agent implements it in an isolated Git worktree. Capture the result, run applicable checks and independent review, then make your own accept or reject decision."],
  ["design","Choose design systems and components","The resource library includes HappyHands, Quartz and Lime systems, component previews and design references. Check your existing rules, upstream licensing and technical compatibility before adopting anything. An external example or reference is not an installation into your project."],
  ["setup","Install the lightweight Skill","Run the installation command from your product repository directory to install the v1.1.2 lightweight Skill. Prepare Node.js 22.15+, npm, Git and Chrome or Edge. Model diagnosis and screenshot review need an available model or CLI adapter: Codex CLI by default, or a per-run choice of Claude Code, Anthropic, OpenAI or a CLI declared in ~/.happyhands/agents.json."],
  ["cli","Run the CLI from source","For the latest changes on the main branch, use Git, Node.js 22.15+, pnpm 11.19 and Chrome or Edge. Start the product preview separately. Replace the repository path, preview URL and task below with your own. Chrome is the default. For Edge, append --browser msedge to quickstart, capture and check."],
  ["agents","Use your existing coding tools","Codex CLI supports diagnosis, screenshot-aware review and implementation. The Skill supports per-run Claude Code, Anthropic, OpenAI and declared-CLI adapters, and the coordinating agent can edit with --agent self. Live Anthropic/OpenAI calls and full Claude Code model review remain unverified. Cursor, Kimi Code, WorkBuddy and DSH can operate the Harness with local browser, terminal and repository access, but have no dedicated implementation adapters here."],
  ["dsh","Use HappyHands from DSH","Use your existing DeepSeek Harness conversation to reproduce, repair and review one issue under your project rules."],
  ["scope","Data, licensing and release scope","Lightweight runs default to ~/.happyhands/runs; the source CLI defaults to .harness/runs. An explicit output path can override these locations. Model-assisted steps send selected source context and screenshots to your configured model provider. Original core code is MIT licensed; third-party resources retain their own terms, and provider charges are separate. In v1.1.2, unseen pages and untested interactions remain unreviewed."],
 ];
 const wikiPath='/guide/';
 const wikiSections:WikiSection[]=[...sections.map(([id,title])=>[id,title] as const),['workflows',t('按任务了解工作流','Explore the workflows')],['faq',t('常见问题','Frequently asked questions')]];
 return `<div class="wiki-layout"><a class="guide-skip" href="#main">${t("跳到内容","Skip to content")}</a>
 ${wikiHeader(lang,wikiPath)}
 <main id="main" class="guide-shell"><div class="guide-heading"><h1>${t("HappyHands 使用指南","The HappyHands guide")}</h1><p>${t("面向 AI 编程项目的本地设计审阅工具。可从轻量 Skill 或源码 CLI 开始，确定修改范围，再核对实际效果。","A local design review tool for products built with coding agents. Start with the lightweight Skill or source CLI, confirm scoped changes, and check the result.")}</p><div class="guide-actions"><a href="#setup">${t("本地安装","Local setup")}</a><a href="${core}">GitHub </a><a href="${core}/blob/main/docs/harness.md">${t("Harness 文档","Harness documentation")} </a></div></div>
 ${wikiColumnsStart(lang,wikiPath,wikiSections)}
 <div class="guide-body">${sections.map(([id,title,copy])=>`<section id="${id}"><h2>${title}</h2><p>${copy}</p>${id==="dsh"?dshWorkflowContent(lang):""}${id==="setup"?lightweightSetup(lang):""}${id==="cli"?sourceSetup(lang):""}${id==="design"?`<ul><li><a href="/systems/happyhands/">HappyHands</a> / ${t("品牌规范与产品组件","Brand rules and product components")}</li><li><a href="/components/?provider=systems&system=quartz">Quartz</a> / ${t("AI 工作流与专业工具","AI workflows and professional tools")} / <a href="https://design.how/systems/quartz">${t("上游来源","Upstream source")}</a></li><li><a href="/components/?provider=systems&system=lime">Lime</a> / ${t("个人助手与消费应用","Personal assistants and consumer apps")} / <a href="https://design.how/systems/lime">${t("上游来源","Upstream source")}</a></li><li><a href="/components/">${t("组件预览与设计参考","Component previews and design references")}</a></li></ul>`:""}${id==="scope"?`<p><a href="${core}/blob/main/LICENSE">MIT</a> / <a href="${core}/blob/main/THIRD_PARTY_NOTICES.md">${t("第三方许可声明","Third-party notices")}</a> / <a href="${core}/blob/main/docs/local-workbench.md">${t("数据与执行说明","Data and execution details")}</a></p>`:""}</section>`).join("")}
 <section id="workflows"><h2>${t("按任务了解工作流","Explore the workflows")}</h2><p><a href="${lang==='en'?'/en':''}/ai-ui-review/">${t("AI 界面评审与截图复核","AI UI review and screenshot evidence")}</a> / <a href="${lang==='en'?'/en':''}/ai-website-design/">${t("AI 网站设计与初稿优化","AI website design and post-generation improvement")}</a></p></section><section id="faq"><h2>${t("常见问题","Frequently asked questions")}</h2>${guideFaq[lang].map(([q,a])=>`<article class="guide-answer"><h3>${q}</h3><p>${a}</p></article>`).join("")}</section></div>${wikiColumnsEnd(lang,wikiPath)}</main>
 ${wikiFooter(lang,wikiPath,wikiSections)}</div>`;
}
