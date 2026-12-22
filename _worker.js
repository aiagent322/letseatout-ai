export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Fetch static asset from Pages
    const response = await env.ASSETS.fetch(request);

    // Clone response and set cache headers
    const cached = new Response(response.body, response);
    // HTML must revalidate so page changes show on the next visit; other files keep 1 day.
    // Judged by path, because a 304 reply carries no Content-Type.
    const isHtml = /(\/|\.html|\/[^/.]*)$/.test(url.pathname);
    cached.headers.set("Cache-Control", isHtml ? "no-cache" : "public, max-age=86400");

    return cached;
  }
};
