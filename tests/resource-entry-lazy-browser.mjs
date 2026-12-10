import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined });
const toolChunk = /\/assets\/ResourceToolPanels-[^/]+\.js$/;

try {
  for (const [width, locale] of [[1280, ''], [390, 'en/']]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    const requests = [], errors = [];
    page.on('request', request => requests.push(new URL(request.url()).pathname));
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/${locale}components/?provider=cult-ui`, { waitUntil: 'load' });
    const nav = page.locator('nav.catalog-resource-navigation');
    const tools = nav.locator('a[href$="provider=review"]');
    const list = nav.locator('a[href$="provider=cult-ui"]');
    await tools.waitFor();
    assert.equal(requests.filter(path => toolChunk.test(path)).length, 0);
    assert.equal(await page.locator('.resource-tool-panel iframe').count(), 0);
    await tools.focus();
    await tools.press('Enter');
    const frame = page.locator('iframe[data-review-shell]');
    await frame.waitFor({ state: 'visible' });
    const original = await frame.elementHandle();
    assert.equal(requests.filter(path => toolChunk.test(path)).length, 1);
    await list.click();
    await frame.waitFor({ state: 'hidden' });
    await tools.click();
    await frame.waitFor({ state: 'visible' });
    assert.ok(await page.evaluate(node => node === document.querySelector('iframe[data-review-shell]'), original));
    assert.deepEqual(errors, []);
    await page.close();
  }

  const blocked = await browser.newPage();
  await blocked.route(toolChunk, route => route.abort('failed'));
  await blocked.goto(`${base}/components/?provider=review`);
  await blocked.getByRole('status').filter({ hasText: '嵌入工具未能加载' }).waitFor();
  assert.match(await blocked.getByRole('link', { name: '直接打开工具' }).getAttribute('href'), /beautiful-preview\/\?lang=zh&mode=review/);
  await blocked.close();
} finally {
  await browser.close();
}
