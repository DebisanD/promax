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

## Personalize

- Add real GitHub and LinkedIn profile URLs in `src/Portfolio.tsx` when available.
- Replace `public/Debisa-CV.html` with the final CV details. The current download is a printable HTML CV; use the browser print dialog to save it as PDF.
- Update the project descriptions and stack lists in `src/Portfolio.tsx` as the projects become ready to share.
- Set strong `POSTGRES_PASSWORD`, `ADMIN_PASSWORD`, and `SESSION_SECRET` values in `.env` before deploying. The example values are for local development only.
