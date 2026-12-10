import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../dist/', import.meta.url);
for (const locale of ['', 'en/']) {
  test(`${locale || 'zh/'} resource list defers detail and tool code`, async () => {
    const html = await readFile(new URL(`resource-pages/${locale}index.html`, root), 'utf8');
    const paths = [...new Set([...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map(match => match[1]))];
    assert.ok(paths.length > 0);
    assert.doesNotMatch(paths.join('\n'), /ResourceToolPanels|CollectionsLibrary|CatalogComponentDetail|DesignMdLibrary|SystemLibrary/);
    const files = await Promise.all(paths.map(path => readFile(new URL(path, root))));
    const bytes = files.reduce((sum, file) => sum + file.length, 0);
    assert.ok(bytes < 1_150_000, `initial resource JS + CSS is ${bytes} bytes`);
    assert.match(html, /<li><a href="\/(?:en\/)?components\/\?/);
  });
}
