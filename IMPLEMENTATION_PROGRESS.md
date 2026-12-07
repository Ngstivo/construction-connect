# Construction Connect — Implementation Progress

**Last Updated:** 2026-12-07
**Version:** 2.0

## Phase Status

| Phase | Name | Status | Notes |
| --- | --- | --- | --- |
| 0 | Workspace inspection and architecture | Done | Inspected workspace; initialized Next.js 15, TypeScript, Tailwind CSS, Vitest, Playwright, and architecture docs. |
| 1 | Foundation and visual system | Done | Design tokens, reusable UI primitives, `fr`/`en` i18n, public homepage, directory, projects, legal templates, single EUR 35 pricing page. |
| 2 | Supabase and authentication | Done | 22-table SQL schema, explicit RLS policies, private/public storage buckets, SSR auth, role-based registration, password reset. |
| 3 | Customer marketplace | Done | Customer dashboard, project CRUD, draft/publish, private attachment uploads, response comparison, saved pros, settings. |
| 4 | Professional marketplace | Done | Business profile form, multi-category selection, service areas, service listings, portfolio uploads, availability, verification upload. |
| 5 | Project discovery and matching | Done | Eligible project discovery, trade/location filters, proposal/quotation submission. |
| 6 | Messaging and notifications | Done | Conversations, Supabase Realtime messaging, unread read receipts, in-app notifications, FR/EN Resend email templates, abuse reporting. |
| 7 | EUR 35 subscriptions and billing | Done | Single EUR 35/month Stripe Checkout (customers blocked 403), Billing Portal, idempotent webhook handler, entitlements & 3-day grace period. |
| 8 | Administration and trust | Done | Admin dashboard, user suspend/restore, project & review moderation, verification review, reports queue, MRR reporting, audit logs. |
| 9 | Internationalization and refinement | Done | Complete `fr.json` and `en.json` translations, localized routes, security headers. |
| 10 | Testing and production readiness | Done (Code & Build) | `tsc --noEmit`, `vitest run` (12/12 tests), and `next build` (97/97 routes) all passed. Authenticated Supabase/Stripe E2E tests await `.env.local` credentials. |

## External Credentials Awaiting Configuration

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY` (Test mode)
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_PROFESSIONAL` (EUR 35.00/month recurring price)
- `RESEND_API_KEY`
