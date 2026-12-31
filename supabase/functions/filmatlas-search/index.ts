const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

function json(body: unknown, status = 200, extra: HeadersInit = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json', ...extra },
  });
}

function rankMovies(results: any[], query: string) {
  const normalize = (value: string) => value.toLocaleLowerCase().replace(/\s+/g, ' ').trim();
  const needle = normalize(query).replace(/^the /, '');
  return results
    .filter((movie) => movie && movie.id && movie.title && (!movie.media_type || movie.media_type === 'movie'))
    .filter((movie) => {
      const title = normalize(movie.title);
      const comparable = title.replace(/^the /, '');
      return comparable === needle || (comparable.startsWith(`${needle} `) && /^[0-9:(]/.test(comparable.slice(needle.length).trim()));
    })
    .sort((a, b) => {
      const score = (movie: any) => {
        const title = normalize(movie.title);
        const comparable = title.replace(/^the /, '');
        let value = comparable === needle ? 1000 : comparable.startsWith(needle) ? 800 : comparable.includes(needle) ? 600 : 0;
        if (title.startsWith('the ')) value += 25;
        if (movie.poster_path) value += 30;
        if (movie.release_date) value += 20;
        return value + Math.min(Number(movie.popularity) || 0, 50) / 100;
      };
      return score(b) - score(a);
    })
    .filter((movie, index, list) => list.findIndex((item) => item.id === movie.id) === index)
    .slice(0, 8);
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  const query = new URL(request.url).searchParams.get('query')?.trim();
  if (!query) return json({ results: [] });
  const key = Deno.env.get('TMDB_API_KEY');
  if (!key) return json({ error: 'TMDB_API_KEY is not configured.' }, 503);
  const upstream = new URL('https://api.themoviedb.org/3/search/movie');
  upstream.searchParams.set('api_key', key);
  upstream.searchParams.set('query', query);
  upstream.searchParams.set('include_adult', 'false');
  const response = await fetch(upstream);
  const payload = await response.json();
  if (!response.ok) return json(payload, response.status, { 'Cache-Control': 'public, max-age=300' });
  return json({ ...payload, results: rankMovies(payload.results || [], query) }, 200, { 'Cache-Control': 'public, max-age=300' });
});
