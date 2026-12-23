# 悟空 AI Sprite Studio — Cloudflare Worker

This Worker is a small, private-key-safe relay for the GitHub Pages front end.

## Important

- Never put an AI API key in `index.html`, GitHub commits, screenshots, or chat messages.
- The Worker does not generate images by itself. It forwards a multipart request to the AI provider URL configured by the repository owner.
- The image provider must accept a multipart POST with fields `image` and `prompt` (and any provider-specific fields you add).
- The front end is not connected to a live model until the provider and API key are configured and an adapter for its response format is added.

## Deploy from an iPhone

1. Sign in at https://dash.cloudflare.com/ and open **Workers & Pages**.
2. Create a Worker named `goku-ai-sprite-api`.
3. Open **Edit code**, replace the starter code with `src/index.js` from this folder (or connect the GitHub repository if your Cloudflare plan supports it).
4. In Worker **Settings → Variables and Secrets**, add:
   - Variable `APP_ORIGIN` = `https://liuchaojiang8825.github.io`
   - Variable `AI_PROVIDER_URL` = the image-edit endpoint supplied by your chosen AI provider
   - Secret `AI_API_KEY` = your provider API key
5. Deploy. Test the Worker URL by opening `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health`. It should return JSON with `ok: true`.

## Routes

- `GET /health`: health check; reports whether provider settings exist, never returns the secret.
- `POST /generate-keyframe`: accepts multipart form fields `image` and `prompt`, then securely forwards them to the configured provider.

## Current limitation

The project currently has a local-only frame organizer/exporter. Choosing a provider and adapting its exact request/response format are still required before the UI can create AI keyframes or inbetween frames. Do not treat a successful Worker deployment as proof that AI generation is active.
