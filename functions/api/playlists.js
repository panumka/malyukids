// Cloudflare Pages Function: GET /api/playlists
// Keeps songs and clips up to date between deployments. Visitors' browsers
// talk only to our own domain here, not to YouTube.
import { fetchPlaylists } from "../../shared/playlists.mjs";

const CACHE_SECONDS = 3600;

export const onRequestGet = async ({ request, env, waitUntil }) => {
  const cache = caches.default;
  const cacheKey = new URL("/api/playlists", request.url).href;
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  try {
    const response = Response.json(await fetchPlaylists(env), {
      headers: { "Cache-Control": `public, max-age=${CACHE_SECONDS}` },
    });
    waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch {
    return Response.json(
      { error: "Playlists unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
};
