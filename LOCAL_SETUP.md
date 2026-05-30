# Local Development Setup

Step-by-step guide to run **Singgah Coffee** on your local machine.

---

## Prerequisites

Make sure you have the following installed:

| Tool | Version | Check |
|------|---------|-------|
| Node.js | ≥ 20 | `node -v` |
| npm | ≥ 10 | `npm -v` |
| Docker & Docker Compose | Latest | `docker compose version` |
| Git | Any | `git --version` |

---

## Step 1 — Clone the Repository

```bash
git clone https://github.com/dpalhz/singgah-coffee.git
cd singgah-coffee
```

---

## Step 2 — Install Dependencies

```bash
npm install
```

---

## Step 3 — Configure Environment Variables

Copy the example env file for local development:

```bash
cp .env.example .env.development
```

Open `.env.development` and verify the values. The defaults work with the Docker Compose setup:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/singgah_coffee_dev"
AUTH_SECRET="your-secret-here"
```

> **Note:** Next.js automatically loads `.env.development` when running `npm run dev`. Never commit real secrets.

---

## Step 4 — Start Infrastructure (PostgreSQL & Redis)

```bash
docker compose up -d
```

This starts:
- **PostgreSQL 16** on port `5432`
- **Redis 7** on port `6379`

Verify they're running:

```bash
docker compose ps
```

---

## Step 5 — Generate Prisma Client

```bash
npm run db:generate
```

---

## Step 6 — Run Database Migrations

```bash
npm run db:migrate:dev
```

This creates all tables defined in `prisma/schema.prisma`.

---

## Step 7 — Seed the Database

```bash
npm run db:seed
```

This populates the database with sample data including a default admin account:

| Field | Value |
|-------|-------|
| Email | `admin@singgahcoffee.test` |
| Password | `Password@123` |

---

## Step 8 — Start the Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:3000**.

- Public site → http://localhost:3000
- Admin panel → http://localhost:3000/admin/login

---

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix lint issues |
| `npm run format` | Format with Prettier |
| `npm run typecheck` | TypeScript type checking |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:migrate:dev` | Create/apply migrations locally |
| `npm run db:migrate:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed development data |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |
| `docker compose up -d` | Start PostgreSQL + Redis |
| `docker compose down` | Stop all containers |
| `docker compose down -v` | Stop & remove volumes (reset DB) |

---

## Troubleshooting

### Port 5432 already in use

You have another PostgreSQL instance running. Stop it or change the port in `docker-compose.yml`.

### Prisma migration errors

Reset the database and re-run:

```bash
docker compose down -v
docker compose up -d
npm run db:migrate:dev
npm run db:seed
```

### Cannot connect to database

Ensure Docker containers are healthy:

```bash
docker compose ps
docker compose logs db
```

---

## Environment Files

| File | Purpose | Loaded when |
|------|---------|-------------|
| `.env.example` | Template with placeholder values | Never (reference only) |
| `.env.development` | Local dev credentials | `npm run dev` |
| `.env.production` | Production secrets | `npm run build` / `npm run start` |

> ⚠️ Never commit `.env.development` or `.env.production` with real secrets.
