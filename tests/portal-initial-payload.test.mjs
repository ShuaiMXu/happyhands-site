import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import test from 'node:test';

for (const locale of ['', 'en/']) {
  test(`${locale || 'zh/'} portal keeps heavy interactive resources out of the initial payload`, async () => {
    const root = new URL('../dist/', import.meta.url);
    const html = await readFile(new URL(`${locale}apps/portal/index.html`, root), 'utf8');
    const paths = [...new Set([...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(match => match[1]))];
    assert.ok(paths.length > 0);
    assert.ok(!paths.some(path => /ResourceToolPanels|ResourceDirectory/.test(path)));
    const bytes = (await Promise.all(paths.map(path => stat(new URL(path.slice(1), root)))))
      .reduce((sum, file) => sum + file.size, 0);
    assert.ok(bytes < 350_000, `initial JS + CSS is ${bytes} bytes`);
    assert.match(html, /class="feed-item/);
  });
}
