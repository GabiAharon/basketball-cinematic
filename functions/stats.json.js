// Cloudflare Pages: /stats.json always serves the numbers the daily GitHub Action commits to master,
// so the site stays up to date without a new deploy. If GitHub is unreachable, the copy that was
// deployed with the site is served instead.
const SOURCE = 'https://raw.githubusercontent.com/GabiAharon/basketball-cinematic/master/stats.json';

export async function onRequestGet({ request, env }) {
  try {
    const res = await fetch(SOURCE, { cf: { cacheTtl: 600, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const text = await res.text();
      JSON.parse(text);
      return new Response(text, {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Stats-Source': 'github',
        },
      });
    }
  } catch (e) { /* fall through to the deployed copy */ }
  return env.ASSETS.fetch(new URL('/stats.json', request.url));
}
