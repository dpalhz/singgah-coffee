# Singgah Coffee Website & Admin CMS

A minimalist, elegant, scalable Next.js website and admin CMS for Singgah Coffee & Eatery.

## Stack

- Next.js 16.2.1 App Router
- TypeScript
- Tailwind CSS v4
- Prisma ORM
- PostgreSQL
- NextAuth/Auth.js credentials auth
- Zod validation

## Environment Strategy

This project separates development and production environment files:

```bash
.env.development
.env.production
.env.example
```

Next.js automatically loads `.env.development` in `npm run dev` and `.env.production` during production build/start. Never commit real production secrets.

## Setup

```bash
npm install
cp .env.example .env.development
docker compose up -d db
npm run db:generate
npm run db:migrate:dev
npm run db:seed
npm run dev
```

Default seeded admin:

```text
email: admin@singgahcoffee.test
password: Password@123
```

## Important Commands

```bash
npm run dev              # development server
npm run build            # production build
npm run start            # run production server
docker compose up -d db  # start local postgres
docker compose down      # stop local postgres
npm run db:migrate:dev   # create/apply local migration
npm run db:migrate:deploy# apply migrations in production
npm run db:seed          # seed dummy data
npm run db:studio        # Prisma Studio
```

## Main Routes

Public:

```text
/
/about
/menu
/live-music
/events
/reservation
/work-space
/map
/social-media
/contact
/gallery
/promos
/faq
```

Admin:

```text
/admin/login
/admin/dashboard
/admin/menu
/admin/live-music
/admin/events
/admin/reservations
/admin/settings
```

## Notes

- Reservation data is saved first, then redirected to WhatsApp.
- 3D map is embed-based for MVP.
- Images are stored as URLs for now; integrate Cloudinary/Supabase Storage later.
- Public pages read only active/published data.
- Admin routes are protected by credentials auth.

## UI Reference

- Button, sizing, and color palette guidelines: [`docs/ui-guidelines.md`](docs/ui-guidelines.md)
