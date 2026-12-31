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
  assert.match(html, /class="brand" href="\/filmatlas\/"/);
  assert.doesNotMatch(html, /class="brand" href="\/"/);
  assert.match(html, /href="https:\/\/apps\.ebmapps\.cc\/"[^>]*>← EBM Apps<\/a>/);
});

test('proxy reads the key from the server environment', async () => {
  const source = await readFile(new URL('../functions/api/search.js', import.meta.url), 'utf8');
  assert.match(source, /env\.TMDB_API_KEY/);
  assert.match(source, /api\.themoviedb\.org/);
});

test('curated catalog contains all ten approved dossiers', () => {
  assert.deepEqual(Object.keys(dossiers).sort(), ['11901', '11975', '238', '33', '37233', '429', '578', '829', '881', '984']);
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

test('new dossier batch covers the requested research sections and remains isolated by TMDB ID', () => {
  for (const id of ['11901', '984', '429', '881', '11975', '829', '578']) {
    const dossier = dossiers[id];
    assert.equal(String(dossier.tmdbId), id);
    assert.ok(dossier.sections.sourceMaterial);
    assert.ok(dossier.sections.development);
    assert.ok(dossier.sections.production);
    assert.ok(dossier.timeline.length > 0);
    assert.ok(dossier.claims.every((claim) => claim.films.some((film) => String(film.tmdbId) === id)));
  }
  assert.notEqual(dossiers['11901'].claims[0].id, dossiers['984'].claims[0].id);
  assert.notEqual(dossiers['984'].claims[0].id, dossiers['429'].claims[0].id);
});

test('dossier isolation and missing-dossier message are encoded in the new renderer', async () => {
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(app, /dossiers\[String\(m\.id\)\]/);
  assert.match(app, /FilmAtlas research dossier not available yet\./);
  assert.doesNotMatch(app, /\|\|seed\.godfather/);
  assert.match(app, /TMDB budget/);
  assert.match(app, /FilmAtlas Research/);
});

test('movie search filters and ranks results and preserves dossier routing', async () => {
  const fn = await readFile(new URL('../supabase/functions/filmatlas-search/index.ts', import.meta.url), 'utf8');
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(fn, /rankMovies/);
  assert.match(fn, /slice\(0, 8\)/);
  assert.match(fn, /movie\.media_type === 'movie'/);
  assert.match(fn, /comparable === needle/);
  assert.match(fn, /comparable\.startsWith/);
  assert.match(fn, /findIndex/);
  assert.match(fn, /comparable === needle/);
  assert.match(app, /Search results/);
  assert.match(app, /Open movie/);
  assert.match(app, /data-id/);
  assert.match(app, /loadLive\(x\.dataset\.id\)/);
  assert.match(app, /No movies found/);
  assert.match(app, /cache:'no-store'/);
});
