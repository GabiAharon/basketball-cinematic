// Cloudflare Pages answers a Range request for a static file with the whole file (200), and Safari on
// iPhone refuses to play a video without a real 206 answer. The four clips are about 5 MB each, so the
// requested part is cut here.
export async function onRequest({ request, env }) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  const plain = new Headers(request.headers);
  plain.delete('Range');
  if (!range || request.method !== 'GET' || (!range[1] && !range[2])) {
    const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: plain }));
    const out = new Response(res.body, res);
    if ((out.headers.get('Content-Type') || '').startsWith('video/')) out.headers.set('Accept-Ranges', 'bytes');
    return out;
  }
  // a part must never be answered with 304, so the conditional headers go too
  for (const h of ['If-None-Match', 'If-Modified-Since', 'If-Range']) plain.delete(h);
  const res = await env.ASSETS.fetch(new Request(request.url, { headers: plain }));
  if (res.status !== 200 || !(res.headers.get('Content-Type') || '').startsWith('video/')) return res;
  const file = await res.arrayBuffer();
  const size = file.byteLength;
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  const headers = new Headers(res.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(file.slice(start, end + 1), { status: 206, headers });
}
