# Typographic Portrait — New Year 2027

An interactive, multilingual typographic portrait site with a left-to-right language preloader, canvas portrait engine, music, Admin Studio and shareable unique links.

## Run locally

```bash
npm run serve
```

Open http://localhost:3000 — Admin Studio is at http://localhost:3000/admin.

Default admin credentials: `dixitdevesh` / `dixitdevesh` (override with `ADMIN_USER` / `ADMIN_PASS`; note that `admin.js` sends the same defaults to the API, so change both if you change the password).

## Deploy on Vercel (recommended)

The repo is already set up for Vercel: static files are served from the CDN, `api/portraits.js` is the serverless API, and `vercel.json` handles `/admin` and the unique `/<id>` links.

### 1. Push to GitHub, then import in Vercel

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Then on https://vercel.com/new import the repository. Framework preset: **Other**. No build command is required. Every push to `main` redeploys automatically.

### 2. Or deploy straight from this folder with the CLI

```bash
npx vercel login
npx vercel --prod
```

### 3. Make unique links persist (Upstash Redis — free)

Vercel's filesystem is ephemeral, so without a database saved `/<id>` links only live in `/tmp` and disappear after a cold start. To make them permanent:

1. In the Vercel dashboard open your project → **Storage / Marketplace** → add **Upstash Redis** (free plan, no credit card).
2. Connect it to the project. Vercel adds the variables automatically. The function accepts either naming scheme:
   - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, or
   - `KV_REST_API_URL` + `KV_REST_API_TOKEN` (Vercel Marketplace Upstash / KV-style integration)
3. Redeploy (Deployments → ⋯ → Redeploy) so the function picks them up.

`api/portraits.js` uses Upstash when those variables exist and falls back to `/tmp` otherwise.

Optional environment variables: `ADMIN_USER`, `ADMIN_PASS`.

## Alternative: Render

`render.yaml` is a ready Blueprint for Render (free web service running `node local/server.js`). It works as-is, but on the free plan the instance sleeps after inactivity and its local disk is ephemeral — saved `data/portraits/*.json` links are lost on redeploy/restart unless you attach a paid persistent disk. For this project Vercel + Upstash is more reliable.

## Why the local server lives in `local/`

Vercel auto-detects a root-level `server.js` / `app.js` / `index.js` as a Node server entrypoint and runs the whole site as one function on a read-only filesystem. That makes `server.js` crash (`EROFS: read-only file system, mkdir '/var/task/data/portraits'`). Keeping the local/Render server in `local/` (and excluding it from Vercel via `.vercelignore`) lets Vercel serve the static site from the CDN and only run `api/portraits.js` as a serverless function.

**If the Vercel project was first imported while `server.js` was at the root**, Vercel saved its Framework Preset as "Node.js" and will keep failing with "No entrypoint found" after the move. Fix it once in the dashboard: Project → Settings → Build and Deployment → Framework Preset → **Other** → Save, then Redeploy. (Alternatively, delete the project and re-import the repo.)

## Notes

- Uploaded portraits are resized in the browser to max 900px JPEG, so save requests stay well under Vercel's 4.5 MB function body limit.
- Upstash free tier allows 10 MB per request, far above the config size.
- Custom domain: add it under Project → Settings → Domains in Vercel.
