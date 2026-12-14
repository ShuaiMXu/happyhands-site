import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
const output = 'test-results/portal-onboarding';
await mkdir(output, { recursive: true });
const browser = await chromium.launch(process.env.BROWSER_PATH
  ? { executablePath: process.env.BROWSER_PATH }
  : { channel: process.env.BROWSER_CHANNEL || 'chrome' });

try {
  for (const [prefix, lang] of [['', 'zh'], ['/en', 'en']]) {
    for (const width of [390, 1280]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        reducedMotion: 'reduce',
        permissions: ['clipboard-read', 'clipboard-write'],
      });
      try {
        const page = await context.newPage();
        await page.goto(base + prefix + '/apps/portal/');
        const copy = page.locator('#copy-agent');
        const guide = `${prefix}/guide/`;
        page.setDefaultTimeout(15000);
        const install = page.locator('.hero-actions a');
        assert.equal(await install.getAttribute('href'), guide + '#setup');
        await page.locator('[data-agent="codex"][aria-pressed="true"]').waitFor();
        assert.ok(await copy.isVisible());
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.screenshot({ path: `${output}/${lang}-${width}.png` });

        // Inspect what the user actually pastes, not just the prompt generator.
        const agents = await page.locator('[data-agent]').evaluateAll(items => items.map(item => item.dataset.agent));
        assert.equal(agents.length, 6);
        for (const id of agents) {
          const option = page.locator(`[data-agent="${id}"]`);
          await option.click();
          assert.equal(await option.getAttribute('aria-pressed'), 'true');
          const expected = await copy.getAttribute('data-copy');
          await page.evaluate(() => navigator.clipboard.writeText('onboarding test sentinel'));
          await copy.click();
          await page.waitForFunction(text => navigator.clipboard.readText().then(value => value === text), expected);
          const copied = await page.evaluate(() => navigator.clipboard.readText());
          assert.equal(copied, expected);
          assert.ok(copied.includes('https://happyhands.cc' + guide + '#setup'));
          assert.match(copied, /next.*report.*report\.html/);
          assert.doesNotMatch(copied, /pnpm|git clone|workbench|工作台|:4190/i);
          if (id === 'dsh') assert.ok(copied.includes(guide + '#dsh'));
        }
        await install.click();
        await page.waitForURL('**' + guide + '#setup');
        assert.match(await page.locator('#setup').innerText(), /happyhands-lite-[^ ]+\.tgz/);
        const cli = await page.locator('#cli').innerText();
        assert.match(cli, /pnpm harness quickstart/);
        assert.match(cli, /pnpm harness next --run RUN/);
        assert.match(cli, /pnpm harness report --run RUN/);
        assert.match(cli, /report\.html/);
        assert.equal(await page.locator('#workbench, a[href*=":4190"]').count(), 0);

        await page.goto(base + '/apps/setup/?embedded=1&lang=' + lang);
        await page.locator('#agent-prompt').waitFor();
        assert.equal(await page.locator('#handoff-repo, #handoff-open, a[href*=":4190"]').count(), 0);
        const setupLink = page.locator('.connect-actions a').last();
        assert.equal(await setupLink.getAttribute('href'), guide + '#setup');
        const [guidePage] = await Promise.all([context.waitForEvent('page', { timeout: 15000 }), setupLink.click()]);
        await guidePage.waitForURL('**' + guide + '#setup');
        await guidePage.close();
        await page.locator('[data-agent="dsh"]').click();
        assert.match(await page.locator('#agent-prompt').inputValue(), /execute --agent self.*execute-finish/);
        console.log(`PASS ${lang} ${width}: six clipboard values, Lite install, source CLI and setup details`);
      } finally { await context.close(); }
    }
  }
} finally { await browser.close(); }
