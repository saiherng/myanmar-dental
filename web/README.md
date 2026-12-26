# Shwe Denti — Payload CMS site

Next.js (App Router) + Payload CMS, backed by Postgres (Neon in production), deployed on Vercel.

This replaces the static `index.html` site at the repo root during the migration described in the project plan; see the root `README.md` / project history for context.

## Local development

1. `cd web && cp .env.example .env` and fill in:
   - `DATABASE_URI` — a Postgres connection string (a Neon branch/project for local dev, or any local Postgres instance)
   - `PAYLOAD_SECRET` — any long random string
2. `npm install`
3. `npm run dev`, then open `http://localhost:3000`
4. Visit `http://localhost:3000/admin` and follow the prompts to create the first admin user.

## Collections & globals

- `users` — admin accounts (auth-enabled)
- `media` — uploads (photos replacing the old inlined base64 images)

More collections (clinics, products, equipment, treatments, order-catalog, lab-orders) and globals (per-section copy) are added as the migration progresses — see the project plan for the full list.

## Deployment

Target: Vercel (app) + Neon (Postgres) + Vercel Blob or S3 (media storage). Set `DATABASE_URI` and `PAYLOAD_SECRET` as Vercel environment variables; do not commit `.env`.
