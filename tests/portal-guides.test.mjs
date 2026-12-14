import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { agentPresets, harnessPrompt, setupGuide } from '../apps/portal/agent-presets.js';
import { connectMarkup } from '../apps/portal/connect.js';
import { guideContent } from '../guide/content.ts';
import { renderPortalHtml } from '../apps/portal/render-content.js';

for (const lang of ['zh', 'en']) test(`${lang}: the footer is the single crawlable guide entry`, () => {
  const path = lang === 'en' ? 'en/apps/portal/index.html' : 'apps/portal/index.html';
  const html = renderPortalHtml(readFileSync(path, 'utf8'), lang);
  const prefix = lang === 'en' ? '/en' : '';
  const section = html.match(/<nav class="sy__guide"[^>]*>[\s\S]*?<\/nav>/)[0];
  const lists = [...section.matchAll(/<ul class="sy__guide-links">([\s\S]*?)<\/ul>/g)].map(m => m[1]);
  const guideLinks = [...lists[0].matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
  const moreLinks = [...lists[1].matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(guideLinks, ['/guide/', '/ai-website-design/', '/ai-ui-review/', '/ai-ui-review/#ai-slop', '/nonprofit-website-design/'].map(p => prefix + p).concat('/apps/setup/'));
  assert.deepEqual(moreLinks, ['https://icons.kubai.design/', 'https://collectui.com/']);
  assert.match(html, lang === 'en' ? /Review and code changes run locally/ : /审查与代码修改在本地执行/);
  assert.doesNotMatch(html, /class="workflow-links"/, 'No second guide block on the page');
  assert.match(html, /href="https:\/\/icons.kubai.design\/"/);
  assert.doesNotMatch(section, /<button|<details|<script/);
});


for (const lang of ['zh', 'en']) test(`${lang}: setup and all six prompts use the local CLI and report`, () => {
  const prefix = lang === 'en' ? '/en' : '';
  const install = `${prefix}/guide/#setup`;
  const setup = connectMarkup(lang);
  assert.equal(setupGuide(lang), install);
  assert.ok(setup.includes(`href="${install}"`));
  assert.match(setup, /id="agent-prompt"/);
  assert.match(setup, /report\.html/);
  assert.doesNotMatch(setup, /handoff-|workbench|工作台|:4190/i);
  const guide = guideContent(lang);
  assert.match(guide, /id="setup"[\s\S]*happyhands-lite-[^<]+\.tgz/);
  assert.match(guide, /id="cli"[\s\S]*pnpm harness quickstart/);
  assert.match(guide, lang === 'zh' ? /使用 Edge 时.*quickstart、capture 和 check.*--browser msedge/ : /For Edge, append --browser msedge to quickstart, capture and check/);
  assert.doesNotMatch(guide, /#workbench|pnpm workbench|工作台|:4190/);
  for (const agent of agentPresets) {
    const prompt = harnessPrompt(agent.id, lang);
    assert.ok(prompt.includes(agent.name));
    assert.ok(prompt.includes(install));
    assert.doesNotMatch(prompt, /pnpm|git clone|workbench|工作台|:4190/i);
    assert.match(prompt, /next.*report.*report\.html/);
    assert.match(prompt, /SKILL\.md/);
    assert.ok(prompt.includes(`doctor --agent ${agent.adapter ?? 'self'}`));
    assert.match(prompt, /单独确认浏览器可启动、模型已登录或配置可用|Verify browser launch and model sign-in or configuration separately/);
    assert.match(prompt, /不自动推送、合并或部署|Do not automatically push, merge or deploy/);
    if (agent.id === 'claude-code') assert.match(prompt, /--agent claude-code/);
    if (agent.id === 'dsh') assert.ok(prompt.includes(`${prefix}/guide/#dsh`));
    if (!agent.adapter) {
      assert.ok(prompt.includes(`--agent ${agent.id}`));
      assert.match(prompt, /execute --agent self.*execute-finish/);
    }
  }
});
