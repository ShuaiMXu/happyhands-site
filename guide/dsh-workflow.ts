export function dshWorkflowContent(lang:'zh'|'en') {
 const zh=lang==='zh';
 const steps=zh ? [
  '在 DSH 中打开可访问 HappyHands 和目标项目的会话，提供预览地址及一个用户任务。安装轻量 Skill 时，在命令末尾加 --agent dsh。',
  '复制接入详情中的 DSH 提示词。先读取项目规范和实际命令，采集原始截图，再确定问题和修改范围。',
  '由 DSH 修改时，用 execute --agent self 准备隔离工作副本，在其中修改并检查，再用 execute-finish 记录结果。--agent dsh 仅用于安装。',
  '预览修改后的工作副本，复拍相同状态并独立复核，最后由你接受或拒绝。截图、计划和结果保存在同一份审阅记录。'
 ] : [
  'Open a DSH session with access to HappyHands and the target project. Provide a working preview and one user task. Append --agent dsh when installing the lightweight Skill.',
  'Copy the DSH prompt from Setup details. Read project rules and inspect real commands, capture originals, then confirm the finding and scope.',
  'For DSH edits, use execute --agent self to prepare the isolated worktree, edit and check there, then record the result with execute-finish. Use --agent dsh only for installation.',
  'Preview the changed worktree, recapture matching states and obtain independent review. You accept or reject the result. Retain the same evidence, plan and review record.'
 ];
 const prefix=zh?'':'/en';
 return `<ol>${steps.map(step=>`<li>${step}</li>`).join('')}</ol>
 <p>${zh?'诊断和复核需使用与修改阶段不同的视觉模型，可通过 Codex CLI、Claude Code 或已配置的 API 调用。DSH 负责调度，不能据此宣称全程仅由 DeepSeek 执行。':'Use a vision model different from the editing model for diagnosis and review via Codex CLI, Claude Code or a configured API. DSH coordinates the workflow; this does not establish a DeepSeek-only execution loop.'}</p>
 <p><a href="${prefix}/components/?provider=setup&amp;agent=dsh">${zh?'复制 DSH 提示词':'Copy the DSH prompt'}</a> / <a href="https://github.com/ShuaiMXu/happyhands/blob/main/docs/${zh?'dsh.zh-CN.md':'dsh.md'}">${zh?'完整调用说明':'Full DSH workflow'}</a></p>
 <h3>${zh?'终端调用（可选）':'Optional terminal use'}</h3>
 <pre><code>dsh --help\ndsh headless --help\ndsh headless --json - &lt; review-request.txt</code></pre>
 <p>${zh?'先按所用 DSH 版本配置命令和模型凭据，review-request.txt 为本次任务请求。桌面端已登录不等于 headless 已配置；本机 0.2.2-rc.1 的 headless 默认不读取桌面托管凭据。本机试运行因缺少凭据停止，尚未验证 DSH 完整修复闭环。':'Configure the command and model credentials for your DSH version first; review-request.txt contains your task. Desktop sign-in does not configure headless authentication. The inspected 0.2.2-rc.1 headless profile does not read managed desktop credentials by default. The local smoke attempt stopped on missing credentials; the full DSH repair loop remains unverified.'}</p>`;
}
