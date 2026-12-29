import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.SITE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch(process.env.BROWSER_PATH
  ? { executablePath: process.env.BROWSER_PATH }
  : { channel: 'chrome' });

async function checkGrid(section, width, columns, english) {
  const page = await browser.newPage({
    viewport: { width, height: 850 },
    colorScheme: english ? 'dark' : 'light',
    reducedMotion: english ? 'reduce' : 'no-preference',
  });
  const data = Promise.withResolvers();
  page.setDefaultTimeout(15000);
  let retry = section === 'systems';
  try {
    await page.route('**/resources/v1/index.json', async route => {
      if (retry) {
        retry = false;
        return route.fulfill({ status: 503 });
      }
      await data.promise;
      await route.continue();
    });
    await page.goto(base + (english ? '/en' : '') + '/components/?provider=' + section,
      { waitUntil: 'domcontentloaded' });
    const grid = page.locator('.resource-grid-skeleton');
    if (section === 'systems') {
      const button = page.getByRole('alert').getByRole('button');
      await button.waitFor();
      assert.equal(await grid.count(), 0);
      await button.click();
    }
    await grid.waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await grid.getAttribute('aria-hidden'), 'true');
    assert.equal(await grid.locator('a,button,[tabindex],input,img,iframe').count(), 0);
    assert.equal(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), columns);
    const status = page.locator('.resource-result-count');
    assert.equal(await status.innerText(), english ? 'Loading…' : '加载中…');
    const animation = await grid.locator('.resource-cover-pending').first()
      .evaluate(el => getComputedStyle(el, '::after').animationName);
    assert.equal(animation, english ? 'none' : 'resource-sweep');
    const before = await grid.locator('.resource-card-media').first().boundingBox();
    const search = page.locator('.resource-search input');
    if (section === 'systems') {
      await search.fill('Quartz');
      await page.locator('.psearch__empty').filter({ hasText: /Loading|加载中/ }).waitFor();
    }
    data.resolve();
    const card = page.locator('a.resource-card').first();
    await card.waitFor();
    assert.equal(await grid.count(), 0);
    assert.match(await status.innerText(), /[1-9]/);
    const after = await card.locator('.resource-card-media').boundingBox();
    for (const prop of ['x', 'y', 'width', 'height']) {
      assert.ok(Math.abs(before[prop] - after[prop]) < 1, section + ' cover shifted on ' + prop);
    }
    assert.ok(await page.locator('.archive-filter-trigger').first().isEnabled());
    if (section === 'systems') {
      assert.match(await card.innerText(), /Quartz/);
      assert.ok(await search.evaluate(el => el === document.activeElement));
      await search.fill('zzzz-no-resource-99312');
      await page.getByText(/没有匹配资源|No matching resources/).waitFor();
      assert.equal(await grid.count(), 0);
    }
  } finally {
    data.resolve();
    await page.close();
  }
}

async function checkCovers(home) {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const images = Promise.withResolvers();
  const data = Promise.withResolvers();
  page.setDefaultTimeout(15000);
  try {
    const covers = home ? '**/resource-covers/*.png' : '**/collections/beautiful-ui/covers/*.webp';
    await page.route(covers, async route => {
      await images.promise;
      if (home) await route.continue();
      else await route.abort();
    });
    if (home) {
      await page.route('**/resources/v1/index.json', async route => {
        await data.promise;
        await route.continue();
      });
      await page.goto(base + '/apps/portal/', { waitUntil: 'domcontentloaded' });
      await page.locator('#feed-tab-cult-ui').click();
    } else {
      await page.goto(base + '/components/?provider=cult-ui&collection=beautiful-ui', { waitUntil: 'domcontentloaded' });
    }
    const card = page.locator(home ? '#feed-panel-cult-ui a.feed-item' : 'a.resource-card').first();
    await card.locator('.resource-cover-pending').waitFor();
    await card.focus();
    images.resolve();
    await card.locator('.resource-cover-pending').waitFor({ state: 'detached' });
    if (home) assert.ok(await card.locator('img').evaluate(img => img.naturalWidth > 0));
    else await card.locator('.resource-cover-unavailable').waitFor();
    assert.ok(await card.evaluate(el => el === document.activeElement && !!el.href));
  } finally {
    images.resolve();
    data.resolve();
    await page.close();
  }
}

async function checkOfficialFallback() {
  const page = await browser.newPage();
  const upstream = Promise.withResolvers();
  page.setDefaultTimeout(15000);
  try {
    await page.route('https://developer.apple.com/**', async route => {
      await upstream.promise;
      await route.abort();
    });
    await page.goto(base + '/components/?provider=systems', { waitUntil: 'domcontentloaded' });
    const image = page.locator('img.official-system-cover[src^="https://developer.apple.com/"]');
    await image.scrollIntoViewIfNeeded();
    const original = await image.elementHandle();
    upstream.resolve();
    const fallback = page.locator('img[src="/resource-covers/systems/apple-hig.webp"]');
    await fallback.waitFor();
    await fallback.evaluate(img => img.decode());
    assert.ok(await fallback.evaluate((img, previous) => img === previous, original),
      'Switching to a local cover must preserve pending image listeners');
    await fallback.locator('..').locator('.resource-cover-pending').waitFor({ state: 'detached' });
  } finally {
    upstream.resolve();
    await page.close();
  }
}

try {
  await checkGrid('design-md', 1440, 3, false);
  await checkGrid('design-md', 480, 1, true);
  await checkGrid('systems', 725, 2, true);
  await checkGrid('cult-ui', 390, 1, false);
  await checkCovers(true);
  await checkCovers(false);
  await checkOfficialFallback();
  console.log('Resource skeletons, retry, search, focus and cover handoff passed.');
} finally {
  await browser.close();
}
