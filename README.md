# FilmAtlas

Source-backed research dossiers about how films came to exist.

## Run

`npx wrangler pages dev public`

Set `TMDB_API_KEY` as a Supabase production Edge Function secret. The browser only calls the two public FilmAtlas Edge Function URLs; the key is never shipped to the client.

## Deploy

The static frontend is deployed to GitHub Pages from `public` by `.github/workflows/pages.yml`. Supabase Edge Functions live in `supabase/functions/`; Cloudflare Pages Functions remain in `functions/` for rollback and comparison.

TMDB attribution is shown in the app. Review current TMDB API and image terms before public launch.
