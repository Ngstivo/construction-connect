# Construction Connect (v2.0)

A full-stack, two-sided construction and renovation services marketplace for France.

## Business Model

- **Customers:** 100% free to register, search professionals, publish projects, compare quotations, and message professionals.
- **Professionals:** Single all-inclusive monthly subscription at **EUR 35.00/month** via Stripe Billing (no Basic/Pro/Enterprise tiers, no project commissions).
- **Languages:** French (`fr`, default) and English (`en`).

## Tech Stack

- **Frontend:** Next.js App Router (TypeScript), Tailwind CSS, shadcn/ui primitives, `next-intl`, React Hook Form, Zod, Lucide React
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, Auth, Storage, Realtime)
- **Payments:** Stripe Billing (Checkout, Billing Portal, idempotent webhooks)
- **Email:** Resend (French & English transactional templates)
- **Testing:** Vitest (unit/integration), Playwright (E2E & responsive)

## Quick Start

1. Copy `.env.example` to `.env.local` and fill in your Supabase, Stripe (Test mode), and Resend keys.
2. Apply SQL migrations in `supabase/migrations/` and seed `supabase/seed/seed.sql`.
3. Install dependencies and run the dev server:
   ```bash
   npm install
   npm run dev
   ```

## Documentation Index

- [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- [SECURITY.md](./SECURITY.md)
- [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)
- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- [STRIPE_SETUP.md](./STRIPE_SETUP.md)
- [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)
- [TESTING_GUIDE.md](./TESTING_GUIDE.md)
- [PRODUCTION_LAUNCH_CHECKLIST.md](./PRODUCTION_LAUNCH_CHECKLIST.md)
- [IMPLEMENTATION_PROGRESS.md](./IMPLEMENTATION_PROGRESS.md)
