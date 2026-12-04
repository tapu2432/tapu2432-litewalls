# LITEWALLS Main Website — Netlify

1. Replace `YOUR-RENDER-SERVICE.onrender.com` in `config.js` with your deployed Render API hostname.
2. Create a Netlify site with Base directory `website`, no build command, and Publish directory `.`.
3. Deploy. The page fetches the public feed and subscribes to the API Server-Sent Events stream for live updates.

The API must allow public GET access to `/api/public/feed` and `/api/events`. The bundled Express backend already adds permissive CORS headers to these public-read endpoints. Do not add any Supabase secret key to this directory.
