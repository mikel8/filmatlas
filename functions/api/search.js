export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const query = url.searchParams.get('query')?.trim();
  if (!query) return Response.json({ results: [] });
  if (!env.TMDB_API_KEY) return Response.json({ error: 'TMDB_API_KEY is not configured.' }, { status: 503 });
  const upstream = new URL('https://api.themoviedb.org/3/search/movie');
  upstream.searchParams.set('api_key', env.TMDB_API_KEY);
  upstream.searchParams.set('query', query);
  upstream.searchParams.set('include_adult', 'false');
  const response = await fetch(upstream);
  return Response.json(await response.json(), { status: response.status, headers: { 'Cache-Control': 'public, max-age=300' } });
}
