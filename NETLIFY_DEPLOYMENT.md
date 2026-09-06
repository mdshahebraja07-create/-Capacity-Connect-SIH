# Deploying Capacity Connect to Netlify

Capacity Connect is pre-configured with full Netlify support. The frontend Vite React application builds to `dist/`, and the Express backend is automatically served via Netlify Functions at `/.netlify/functions/api` with seamless `/api/*` redirects configured in `netlify.toml`.

---

## Quick Deployment Steps

### Option A: Deploy via GitHub / GitLab / Bitbucket (Recommended)

1. **Push your repository** to GitHub, GitLab, or Bitbucket.
2. Log in to [Netlify](https://app.netlify.com).
3. Click **Add new site** > **Import an existing project**.
4. Select your Git repository.
5. Netlify will auto-detect the configuration from `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
6. Click **Deploy site**.

---

### Option B: Deploy via Netlify CLI

Run the following in your local terminal:

```bash
# Install Netlify CLI globally (if not already installed)
npm install -g netlify-cli

# Log in to your Netlify account
netlify login

# Initialize and link site
netlify init

# Build and deploy to production
npm run build
netlify deploy --prod
```

---

## Environment Variables Configuration

In your Netlify site dashboard, go to **Site configuration** > **Environment variables** > **Add a variable**:

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | Recommended | Random secret string for signing trainee & trainer JWT tokens. |
| `DATABASE_URL` | Optional | External PostgreSQL connection URL (e.g. Supabase, Neon, AWS RDS, Railway, ElephantSQL). If omitted, the embedded PostgreSQL engine initializes in `/tmp`. |
| `GEMINI_API_KEY` | Optional | Google Gemini API key for real-time generative AI quiz generation and mentoring. If omitted, built-in intelligent algorithmic fallback generation is used. |
| `NODE_VERSION` | Set by config (`20`) | Node version 20. |

---

## Routing & Functions Architecture

- **Static Frontend**: Compiled into `dist/` and served globally through Netlify's high-speed CDN.
- **Serverless API**: `netlify/functions/api.ts` handles all `/api/*` calls using `serverless-http` wrapper around the Express server.
- **Uploads & Notes**: Uploads and documents are handled efficiently in storage with support for PDF note extraction and video lecture previews.
