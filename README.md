# Debisa Daricha Daba | Portfolio

Personal portfolio built with React, TypeScript, Vite, Tailwind CSS, Express, and PostgreSQL.

## Requirements

- Node.js 22 or newer
- Docker Desktop with Docker Compose

## Local development

```powershell
Copy-Item .env.example .env
npm install
docker compose up -d db
npm run dev:all
```

Open `http://localhost:5175`. Vite proxies `/api` requests to the Express API on port 4000. The contact form stores submissions in PostgreSQL.

Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and a random `SESSION_SECRET` in `.env` before starting the API. Sign in at `http://localhost:5175/admin` to read contact messages. Admin sessions are stored in PostgreSQL and expire after eight hours. Set `COOKIE_SECURE=true` when serving the API through HTTPS.

To run the API and database in containers instead, use `docker compose up --build` and start the frontend separately with `npm run dev`.

## Production build

```powershell
npm run build
```

The frontend output is written to `dist/`; the API output is written to `server/dist/`.

## Free cloud deployment (Render + Neon PostgreSQL)

This project runs as a single full-stack Node service (serving the built React `dist/` frontend, `/admin` portal, and `/api/*` endpoints) backed by a free PostgreSQL database:

1. **Create a free PostgreSQL database** on [Neon](https://neon.tech) (no expiration on the free tier) and copy its connection string (`DATABASE_URL`).
2. **Deploy on [Render](https://render.com)** (New **Web Service** or **Blueprint** using `render.yaml`) connected to `https://github.com/DebisanD/promax`:
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm run start:api`
   - **Environment Variables:**
     - `NODE_ENV=production`
     - `COOKIE_SECURE=true`
     - `DATABASE_SSL=true`
     - `DATABASE_URL=<your-neon-connection-string>`
     - `ADMIN_USERNAME=debisadaricha3@gmail.com`
     - `ADMIN_PASSWORD=<your-admin-password>`
     - `SESSION_SECRET=<random-32+-char-string>`

The API automatically creates the `contact_messages` and `user_sessions` tables on startup.

## Free Vercel deployment (Frontend + Serverless API)

`vercel.json` and `api/index.ts` allow deploying both the Vite frontend and Express `/api/*` routes directly on Vercel:

1. Connect `https://github.com/DebisanD/promax` in Vercel (or rename/add `debisa-daricha.vercel.app` under **Settings → Domains**).
2. Add your Environment Variables in Vercel (**Settings → Environment Variables**):
   - `DATABASE_URL` = *(your Neon PostgreSQL connection string)*
   - `DATABASE_SSL` = `true`
   - `ADMIN_USERNAME` = `debisadaricha3@gmail.com`
   - `ADMIN_PASSWORD` = `<your-admin-password>`
   - `SESSION_SECRET` = `<random-32+-char-string>`
3. Redeploy so `/`, `/admin`, `/api/contact`, `/api/health`, and `/api/admin/*` are all live on Vercel.

## Personalize

- Add real GitHub and LinkedIn profile URLs in `src/Portfolio.tsx` when available.
- Replace `public/Debisa-CV.html` with the final CV details. The current download is a printable HTML CV; use the browser print dialog to save it as PDF.
- Update the project descriptions and stack lists in `src/Portfolio.tsx` as the projects become ready to share.
- Set strong `POSTGRES_PASSWORD`, `ADMIN_PASSWORD`, and `SESSION_SECRET` values in `.env` before deploying. The example values are for local development only.
