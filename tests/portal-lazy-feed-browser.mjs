import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({executablePath: process.env.BROWSER_PATH || undefined});
try {
  for (const [width, locale] of [[1280, ''], [390, 'en/']]) {
    const page = await browser.newPage({viewport: {width, height: 800}, reducedMotion: 'reduce'});
    const requests = [], errors = [];
    page.on('request', request => requests.push(new URL(request.url()).pathname));
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/${locale}apps/portal/`, {waitUntil: 'load'});
    assert.ok(!requests.some(path => /\/assets\/ResourceToolPanels/.test(path)), 'tool module not fetched on landing');
    const setup = page.locator('#feed-tab-setup');
    const systems = page.locator('#feed-tab-systems');
    const frame = page.locator('#feed-panel-setup iframe');
    await setup.click();
    await frame.waitFor({state:'visible'});
    const node = await frame.elementHandle();
    await systems.click();
    await frame.waitFor({state:'hidden'});
    await setup.click();
    await frame.waitFor({state:'visible'});
    assert.ok(await page.evaluate(handle => handle === document.querySelector('#feed-panel-setup iframe'), node),
      'returning to setup preserves the existing iframe and its draft');
    await page.locator('#feed-tab-setup').press('Home');
    assert.equal(await page.locator('#feed-tab-design-md').getAttribute('aria-selected'), 'true');
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
