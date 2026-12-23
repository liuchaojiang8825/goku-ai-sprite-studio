export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.APP_ORIGIN || "https://liuchaojiang8825.github.io";
    const cors = {
      "Access-Control-Allow-Origin": origin === allowedOrigin ? origin : allowedOrigin,
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({ ok: true, service: "goku-sprite-worker", providerConfigured: Boolean(env.AI_PROVIDER_URL && env.AI_API_KEY) }, { headers: cors });
    }

    if (url.pathname !== "/generate-keyframe" || request.method !== "POST") {
      return Response.json({ error: "Not found" }, { status: 404, headers: cors });
    }

    if (origin && origin !== allowedOrigin) {
      return Response.json({ error: "Origin not allowed" }, { status: 403, headers: cors });
    }
    if (!env.AI_PROVIDER_URL || !env.AI_API_KEY) {
      return Response.json({ error: "AI provider is not configured yet. Set AI_PROVIDER_URL and AI_API_KEY as Worker variables/secrets." }, { status: 503, headers: cors });
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.toLowerCase().includes("multipart/form-data")) {
      return Response.json({ error: "Expected multipart/form-data with image and prompt fields." }, { status: 400, headers: cors });
    }

    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 20 * 1024 * 1024) {
      return Response.json({ error: "Image request is too large (20 MB limit)." }, { status: 413, headers: cors });
    }

    try {
      const form = await request.formData();
      const image = form.get("image");
      const prompt = form.get("prompt");
      if (!(image instanceof File) || typeof prompt !== "string" || !prompt.trim()) {
        return Response.json({ error: "Both image and prompt are required." }, { status: 400, headers: cors });
      }

      // The provider URL is configured by the owner; the API key remains in Worker Secrets.
      const upstream = await fetch(env.AI_PROVIDER_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.AI_API_KEY}` },
        body: form
      });

      const body = await upstream.text();
      const responseHeaders = new Headers(cors);
      responseHeaders.set("Content-Type", upstream.headers.get("Content-Type") || "application/json");
      return new Response(body, { status: upstream.status, headers: responseHeaders });
    } catch (error) {
      return Response.json({ error: "The generation request could not be completed." }, { status: 502, headers: cors });
    }
  }
};
