export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Fetch static asset from Pages
    const response = await env.ASSETS.fetch(request);

    // Clone response and set cache headers
    const cached = new Response(response.body, response);
    // HTML must revalidate so page changes show on the next visit; other files keep 1 day.
    const isHtml = (response.headers.get("Content-Type") || "").includes("text/html");
    cached.headers.set("Cache-Control", isHtml ? "public, max-age=0, must-revalidate" : "public, max-age=86400");

    return cached;
  }
};
