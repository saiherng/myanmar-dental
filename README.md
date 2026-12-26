# Shwe Denti — Payload CMS site

Next.js (App Router) + Payload CMS, backed by Postgres (Neon in production), deployed on Vercel.

This replaces the static `index.html` site this repo used to serve from its root; that old site is kept for reference under `legacy/`.

## Local development

1. `cp .env.example .env` and fill in:
   - `DATABASE_URI` — a Postgres connection string (a Neon branch/project for local dev, or any local Postgres instance)
   - `PAYLOAD_SECRET` — any long random string
2. `npm install`
3. `npm run dev`, then open `http://localhost:3000`
4. Visit `http://localhost:3000/admin` and follow the prompts to create the first admin user.

## Collections & globals

- `users` — admin accounts (auth-enabled)
- `media` — uploads
- `pages` — each page's layout, built from content blocks (hero, scanner, lab crown, product tiles, treatments, clinics, trading catalog, lab order form, about)
- `clinics`, `products`, `equipment`, `materials`, `order-catalog` — the site's growing-list content
- `lab-orders`, `contact-messages` — submissions from the site's two forms
- `header`, `footer` — shared site chrome
- `notifications` — who gets emailed when a lab order or contact message comes in

## Deployment

Target: Vercel (app) + Neon (Postgres) + Vercel Blob (media storage). Set `DATABASE_URI`, `PAYLOAD_SECRET`, `RESEND_*`, and `SITE_URL` as Vercel environment variables; connect a Vercel Blob store to the project for `BLOB_READ_WRITE_TOKEN`. Do not commit `.env`.
