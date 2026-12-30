# FilmAtlas

Source-backed research dossiers about how films came to exist.

## Run

`npx wrangler pages dev public`

Set `TMDB_API_KEY` as a Pages secret for production. The browser only calls `/api/search` and `/api/movie/:id`; the key is never shipped to the client.

## Deploy

Create a Cloudflare Pages project from this repository, use `public` as the output directory, add `TMDB_API_KEY` as an encrypted runtime secret, and deploy. Cloudflare Pages Functions are in `functions/`.

TMDB attribution is shown in the app. Review current TMDB API and image terms before public launch.
