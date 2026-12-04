# LITEWALLS — Supabase + Netlify deployment

This project keeps the existing React Admin UI and Express API. The API persists the complete site state in Supabase Postgres and uploads image assets to Supabase Storage. The Express API is a persistent Render web service; Netlify hosts the Admin UI. This is deliberate: the current API uses Express middleware and a long-lived Server-Sent Events stream (`/api/events`), so it must not be deployed as a static-only Netlify site.

## 1. Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Project Settings → API, copy the Project URL and **service_role** secret key.
4. Keep the service role key only in Render environment variables. Never put it in Vite `VITE_*` variables or browser code.

## 2. Deploy API on Render
1. Create a new Web Service from this repository (or upload this project to a Git repository). Set Root Directory to this `admin` project directory.
2. Build command: `npm install && npm run build`
3. Start command: `npm run start:server`
4. Add environment variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=wallpaper-assets`, `SESSION_SECRET` (long random value), `NODE_ENV=production`. Optionally set `ADMIN_PASSCODE` to a strong initial admin passcode.
5. Deploy and test `https://YOUR-RENDER-SERVICE.onrender.com/api/public/feed`. It should return JSON.

## 3. Deploy Admin UI on Netlify
1. Create a Netlify site from the same repository. Set Base directory to the admin project directory, Build command `npm run build`, Publish directory `dist`.
2. In `netlify.toml`, replace `YOUR-RENDER-SERVICE.onrender.com` with the actual Render hostname. Commit and redeploy. The `/api/*` proxy keeps the existing Admin UI API paths working.
3. Open the Netlify Admin URL. Set an admin passcode if `ADMIN_PASSCODE` was not configured, or log in with the configured passcode.

## 4. Deploy Main Website on Netlify
1. Create a second Netlify site using the `website` directory as the Base directory. Publish directory is `.`; no build command is required.
2. In `website/config.js`, replace `YOUR-RENDER-SERVICE.onrender.com` with the same Render hostname (include `https://`).
3. Deploy. The Main Website reads `/api/public/feed` and listens to `/api/events` on the API service.

## 5. Live updates and images
- Admin mutations continue to use the existing API routes and trigger the existing SSE events.
- The main site fetches the public feed and refreshes after `wallpaper_added`, `wallpaper_updated`, `wallpaper_deleted`, and `state_updated` events.
- Image uploads are stored in the public `wallpaper-assets` bucket; only the server can upload using the service-role key.
- The database stores the full app state in one private JSONB row to preserve the existing nested Admin data model without changing the UI components.

## Important operational notes
- Use a paid/always-on Render instance for production if you need instant event-stream availability; free instances may sleep, causing delayed first connection.
- This setup provides near-real-time updates via the existing SSE feed. It does not require exposing Supabase credentials in the browser.
- Back up the `litewalls_app_state` row and Storage bucket.
- The current upload endpoint enforces a 20 MB maximum per image.
- The `store.json` file is retained only as a local-development fallback when Supabase environment variables are absent. Production data is persisted in Supabase.
