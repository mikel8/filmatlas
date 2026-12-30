export async function onRequestGet({ request, env, params }) {
  if (!env.TMDB_API_KEY) return Response.json({ error: 'TMDB_API_KEY is not configured.' }, { status: 503 });
  const upstream = new URL(`https://api.themoviedb.org/3/movie/${encodeURIComponent(params.id)}`);
  upstream.searchParams.set('api_key', env.TMDB_API_KEY);
  upstream.searchParams.set('append_to_response', 'credits,similar');
  const response = await fetch(upstream);
  return Response.json(await response.json(), { status: response.status, headers: { 'Cache-Control': 'public, max-age=3600' } });
}
