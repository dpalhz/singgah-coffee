# Singgah Coffee — Website & Admin CMS

**Singgah Coffee** is a full-featured web platform for a specialty coffee shop & eatery. It combines a beautiful public-facing website with a powerful admin content management system — all in a single Next.js monolith.

## What is this?

This platform serves two audiences:

1. **Customers** — A fast, elegant landing page showcasing the menu, live music schedule, upcoming events, gallery, workspace info, reservations, and more.
2. **Shop Owners** — A fully-featured admin dashboard to manage menus, events, live music schedules, reservations, room bookings, landing page widgets, and site settings — without writing code.

### Key Features

- 🏠 **Customisable Landing Page** — Widget-based homepage with multiple template variants per section (hero, category bar, highlights, featured menu, music/events, gallery, CTA).
- 🍽️ **Menu Management** — Categories, items, pricing, discount support, and featured items.
- 🎵 **Live Music Scheduling** — Recurring weekly schedules and special one-off performances.
- 📅 **Event Management** — Create, publish, and display upcoming events with rich descriptions.
- 📋 **Reservation System** — Online reservation form with WhatsApp integration.
- 🖼️ **Gallery & Rooms** — Showcase ambience photos and manage workspaces/rooms.
- 🔐 **Admin Auth** — Secure credentials-based authentication for admin routes.
- ⚡ **Performance** — Server-side rendering, optimised images, motion animations.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + SCSS modules |
| Database | PostgreSQL 16 |
| ORM | Prisma 7 |
| Auth | NextAuth / Auth.js (credentials) |
| Validation | Zod |
| Editor | Tiptap (rich text) |
| Containerisation | Docker Compose |
| Cache | Redis 7 |

## Project Structure

```
src/
├── app/             # Next.js routes (public + admin + API)
├── components/      # UI components (admin, landing, site, tiptap, ui)
├── hooks/           # Custom React hooks
├── lib/             # Business logic, data access, i18n, utilities
└── styles/          # Global SCSS variables & keyframes
prisma/
├── schema.prisma    # Database schema
├── seed.ts          # Development seed data
└── migrations/      # SQL migration history
docs/                # Architecture & design documents
```

## Public Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page (widget-based) |
| `/menu` | Full menu with categories |
| `/live-music` | Live music schedule |
| `/events` | Upcoming events |
| `/reservation` | Reservation form |
| `/work-space` | Co-working spaces / rooms |
| `/gallery` | Photo gallery |
| `/contact` | Location & contact info |
| `/about` | About the café |
| `/promos` | Active promotions |
| `/faq` | Frequently asked questions |

## Admin Routes

All admin routes are behind `/admin` and protected by authentication.

| Route | Description |
|-------|-------------|
| `/admin/dashboard` | Overview & calendar |
| `/admin/menu` | Menu CRUD |
| `/admin/live-music` | Music schedule management |
| `/admin/events` | Event CRUD |
| `/admin/reservations` | Reservation management |
| `/admin/settings` | Site settings & landing page config |

## Getting Started

For detailed local development setup instructions, see **[docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md)**.

Quick start:

```bash
npm install
cp .env.example .env.development
docker compose up -d
npm run db:generate
npm run db:migrate:dev
npm run db:seed
npm run dev
```

## Notes

- Reservation data is persisted to the database first, then the user is redirected to WhatsApp.
- Images are stored as file URLs; cloud storage (Cloudinary/Supabase) planned for production.
- Public pages only display active/published data.
- The landing page is fully widget-based — each section can be enabled/disabled and styled via templates from the admin panel.