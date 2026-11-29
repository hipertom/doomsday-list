# Doomsday Watchlist

A personal catch-up watchlist for **Avengers: Doomsday** (cinema visit: Wed 16 Dec 2026, 21:00). It's a mobile-first timeline of the 19 titles to watch, with the cinema visit as the finish line.

- Statuses (`To Watch`, `In Progress`, `Needs Rewatch`, `Recently Watched`) are stored in Upstash Redis, so they stay in sync across devices.
- Anyone with the link can view the list. Changing a status requires a PIN, entered once per device.
- Posters come from TMDB.
- Filters and sort order are remembered per device in a cookie.

## Stack

Next.js 16 (App Router, Cache Components), Tailwind CSS v4, Upstash Redis, Vitest.

| Path | What |
| --- | --- |
| `src/data/watchlist.ts` | The (final) list, the cinema date and the TMDB ids |
| `src/lib/` | Filters, progress, auth tokens, storage, TMDB fetching |
| `src/app/api/` | `GET /api/status`, `PATCH /api/status/[id]`, `POST`/`DELETE /api/auth` |
| `src/components/` | UI |

Only status overrides are stored (Redis hash `watchlist:status`). An item without a stored status uses the status from `watchlist.ts`.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in TMDB_API_KEY, EDIT_PIN, AUTH_SECRET
npm run dev
```

Without Redis env vars the app uses in-memory storage, and statuses reset when the server restarts. To use the real database locally, run `npx vercel link` and then `npx vercel env pull .env.local`.

```bash
npm test           # unit tests
npm run typecheck
npm run lint
npm run build
```

## Deploy (Vercel)

1. Import the GitHub repo as a new Vercel project.
2. Go to **Storage → Marketplace → Upstash (Redis)**, create a free database and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. Under **Settings → Environment Variables**, add `TMDB_API_KEY`, `EDIT_PIN` and `AUTH_SECRET`.
4. Redeploy.

Changing `EDIT_PIN` signs out every device.

---

Posters and artwork via [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB. It is a personal fan project and is not affiliated with Marvel Studios or Disney.
