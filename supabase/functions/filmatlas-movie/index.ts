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

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  const id = new URL(request.url).searchParams.get('id')?.trim();
  if (!id || !/^\d+$/.test(id)) return json({ error: 'A numeric movie id is required.' }, 400);
  const key = Deno.env.get('TMDB_API_KEY');
  if (!key) return json({ error: 'TMDB_API_KEY is not configured.' }, 503);
  const upstream = new URL(`https://api.themoviedb.org/3/movie/${encodeURIComponent(id)}`);
  upstream.searchParams.set('api_key', key);
  upstream.searchParams.set('append_to_response', 'credits,similar');
  const response = await fetch(upstream);
  return json(await response.json(), response.status, { 'Cache-Control': 'public, max-age=3600' });
});
