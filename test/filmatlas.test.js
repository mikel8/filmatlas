import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('vertical slice keeps TMDB key server-side and exposes the dossier states', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(html, /filmatlas-search\?query=/);
  assert.match(html, /filmatlas-movie\?id=/);
  assert.match(html, /confirmed/);
  assert.match(html, /reported/);
  assert.match(html, /disputed/);
  assert.match(html, /localStorage/);
  assert.doesNotMatch(html, /TMDB_API_KEY/);
});

test('proxy reads the key from the server environment', async () => {
  const source = await readFile(new URL('../functions/api/search.js', import.meta.url), 'utf8');
  assert.match(source, /env\.TMDB_API_KEY/);
  assert.match(source, /api\.themoviedb\.org/);
});
