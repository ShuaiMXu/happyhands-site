import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined });
const gate = () => { let release; const reached = new Promise(resolve => { release = resolve; }); return { reached, release }; };

async function run(locale, scenario) {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, reducedMotion: 'reduce' });
  const data = gate(), requested = gate();
  try {
    await page.route('**/resources/v1/index.json', async route => {
      requested.release();
      const fail = await data.reached;
      if (fail) await route.fulfill({ status: 503 });
      else await route.continue();
    });
    await page.goto(`${base}/${locale}apps/portal/`, { waitUntil: 'domcontentloaded' });
    const systems = page.locator('#feed-tab-systems');
    const panel = page.locator('#feed-panel-systems');
    const staticCards = panel.locator('a.feed-item');
    const enhanced = panel.locator('[data-feed-enhanced]');
    await systems.click();
    await enhanced.waitFor({ state: "attached", timeout: 12000 });
    await requested.reached; // Library mount has started, but data has not returned.
    assert.equal(await staticCards.count(), 4);
    const quartz = staticCards.first();
    await quartz.focus();
    assert.equal(await quartz.evaluate(el => document.activeElement === el), true);
    assert.equal(await panel.getByRole('status').count(), 0, 'pending catalog must not replace usable cards');
    const response = page.waitForResponse(res => new URL(res.url()).pathname === '/resources/v1/index.json');

    if (scenario === 'switch') {
      await systems.focus();
      await systems.press('ArrowRight');
      const next = page.locator('#feed-tab-cult-ui');
      assert.equal(await next.getAttribute('aria-selected'), 'true');
      data.release(false);
      await response;
      await enhanced.locator('.archive-grid a').first().waitFor({ state: 'attached' });
      assert.equal(await next.evaluate(el => document.activeElement === el), true);
      assert.equal(await panel.isHidden(), true);
    } else if (scenario === 'failure') {
      data.release(true);
      assert.equal((await response).status(), 503);
      await enhanced.getByText(/资源加载失败|Could not load resources/).waitFor({ state: 'attached' });
      assert.equal(await quartz.isVisible(), true);
      assert.equal(await quartz.evaluate(el => document.activeElement === el), true);
      assert.match(await quartz.getAttribute('href'), /system=quartz/);
    } else {
      data.release(false);
      await response;
      await enhanced.locator('.archive-grid a').first().waitFor({ state: 'attached' });
      assert.equal(await quartz.isVisible(), true, 'do not remove the focused static card, even after ready');
      assert.equal(await quartz.evaluate(el => document.activeElement === el), true);
      const second = staticCards.nth(1);
      await quartz.press('Tab');
      assert.equal(await second.evaluate(el => document.activeElement === el), true, 'tabbing within fallback keeps it mounted');
      await systems.focus();
      await enhanced.waitFor({ state: 'visible' });
      assert.equal(await staticCards.count(), 0);
      assert.equal(await systems.evaluate(el => document.activeElement === el), true);
    }
    console.log(`${locale || 'zh/'} ${scenario}: pass`);
  } finally {
    data.release(true);
    await page.close();
  }
}

try {
  await run('', 'success');
  await run('en/', 'success');
  await run('', 'failure');
  await run('en/', 'switch');
} finally {
  await browser.close();
}
