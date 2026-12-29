// Serves the static build and adds security headers. No storage, no logging of user input, no outbound requests.
const HEADERS = {
  "content-security-policy": "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "permissions-policy": "geolocation=(), microphone=()",
  "x-robots-tag": "noindex",
  "strict-transport-security": "max-age=31536000",
};

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { ...HEADERS, allow: "GET, HEAD" } });
    const url = new URL(request.url);
    const isCase = /^\/case\/demo-\d{4,6}\/?$/i.test(url.pathname);
    // The asset layer serves clean URLs, so ask it for /case rather than /case.html.
    const res = await env.ASSETS.fetch(isCase ? new Request(new URL("/case", url), request) : request);
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(HEADERS)) out.headers.set(k, v);
    return out;
  },
};
