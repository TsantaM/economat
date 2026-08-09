# Economat

Personal finance tracking app. Economat helps you see the full picture of your money: where it comes from, where it goes, and how your spending changes over time.

## Goal

Economat lets a user:

- **Sign in** securely (Google authentication)
- **Record income** (source, amount, date, notes, and more)
- **Record expenses** (reason, amount, date, category, and more)
- **Track total available money** across all recorded activity
- **Understand spending habits**: when money was spent and why
- **View an expense chart** to spot periods of highest spending

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) 16 (App Router) |
| UI | [React](https://react.dev/) 19 |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) 4 |
| Components | [shadcn/ui](https://ui.shadcn.com/) (Radix) + [Lucide](https://lucide.dev/) |
| Auth | [Better Auth](https://www.better-auth.com/) (Google OAuth) |
| ORM | [Drizzle ORM](https://orm.drizzle.team/) |
| Database | [PostgreSQL](https://www.postgresql.org/) (e.g. Supabase) |
| Package manager | [pnpm](https://pnpm.io/) |

### Project structure

```
economat/
├── app/                  # Next.js App Router routes
│   ├── api/auth/         # Better Auth handler
│   ├── lib/auth.ts       # Better Auth server config
│   ├── login/            # Sign-in page
│   ├── layout.tsx
│   └── page.tsx          # Home (protected)
├── components/
│   ├── auth/             # Auth buttons / forms
│   └── ui/               # shadcn UI components
├── db/
│   ├── auth-schema.ts    # user, session, account, verification tables
│   ├── schema.ts         # App schema (domain tables)
│   ├── relations.ts
│   └── index.ts          # Drizzle client + PostgreSQL pool
├── drizzle/              # Generated migrations
├── lib/
│   ├── auth-client.ts    # Better Auth client (React)
│   └── utils.ts
└── drizzle.config.ts
```

## Prerequisites

- Node.js 20+
- pnpm 11+
- A reachable PostgreSQL database (local or hosted)
- A Google OAuth project (Client ID + Client Secret)

## Setup

```bash
pnpm install
```

## Environment variables

Create a `.env` file at the project root (never commit it):

```env
# Better Auth
BETTER_AUTH_SECRET=       # long random secret string
BETTER_AUTH_URL=http://localhost:3000

# PostgreSQL
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

### Generate `BETTER_AUTH_SECRET`

```bash
openssl rand -base64 32
```

### Configure Google OAuth

1. Create OAuth credentials in the [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Add an authorized redirect URI, for example:  
   `http://localhost:3000/api/auth/callback/google`
3. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`

## Database

Auth schema tables (`user`, `session`, `account`, `verification`) are managed with Drizzle.

```bash
# Generate a migration from the schema
pnpm db:generate

# Apply migrations
pnpm db:migrate

# Push the schema directly (handy in development)
pnpm db:push

# Explore the database with Drizzle Studio
pnpm db:studio
```

Domain tables (income, expenses, etc.) will live in `db/schema.ts`, then be migrated with the commands above.

## Run the project

```bash
# Development
pnpm dev

# Production build
pnpm build
pnpm start

# Lint
pnpm lint
```

The app is available at [http://localhost:3000](http://localhost:3000).

Without an active session, `/` redirects to `/login`. Once signed in, the home page shows the current user.

## Planned features

1. **Authentication** — Google sign-in / sign-out (already in place)
2. **Income entries** — capture source, amount, date, and details
3. **Expenses** — capture reason, amount, date, and category
4. **Overview** — balance and income / expense totals
5. **History** — filterable list of all transactions
6. **Expense chart** — time-based visualization to highlight spending peaks

## Available scripts

| Script | Description |
| --- | --- |
| `pnpm dev` | Next.js development server |
| `pnpm build` | Production build |
| `pnpm start` | Production server |
| `pnpm lint` | ESLint |
| `pnpm db:generate` | Generate Drizzle migrations |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:push` | Sync schema to the database |
| `pnpm db:studio` | Open Drizzle Studio |

## License

Private project — all rights reserved.
