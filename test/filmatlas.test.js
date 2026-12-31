import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const dossiers = JSON.parse(await readFile(new URL('../research/dossiers.json', import.meta.url), 'utf8'));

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

test('Stage 2 contains exactly the three initial curated dossiers', () => {
  assert.deepEqual(Object.keys(dossiers).sort(), ['238', '33', '37233']);
  for (const dossier of Object.values(dossiers)) {
    assert.ok(dossier.sections);
    assert.ok(dossier.timeline.length > 0);
    assert.equal(dossier.claims.length, dossier.researchDepth.claimCount);
    for (const claim of dossier.claims) {
      assert.ok(['confirmed', 'reported', 'disputed'].includes(claim.status));
      assert.ok(claim.source.url.startsWith('http'));
      assert.ok(claim.source.title);
      assert.ok(claim.source.publication);
      if (claim.source.quote) assert.ok(claim.source.quote.split(/\s+/).length <= 25);
    }
  }
});

test('dossier isolation and missing-dossier message are encoded in the new renderer', async () => {
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(app, /dossiers\[String\(m\.id\)\]/);
  assert.match(app, /FilmAtlas research dossier not available yet\./);
  assert.doesNotMatch(app, /\|\|seed\.godfather/);
  assert.match(app, /TMDB budget/);
  assert.match(app, /FilmAtlas Research/);
});
