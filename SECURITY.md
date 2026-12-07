# Security Architecture

## Authentication & Authorization

- Supabase SSR (`@supabase/ssr`) validates user sessions on the server for every protected route (`/customer/*`, `/professional/*`, `/admin/*`) and API route.
- `middleware.ts` redirects unauthenticated users away from protected routes.
- `lib/permissions/roles.ts` enforces role checks server-side (`requireRole`).

## Database & Privilege Escalation Protection

- **Row Level Security (RLS):** Enabled on all 22 tables.
- **Role Protection:** `trg_profiles_prevent_escalation` prevents any non-admin from changing `profiles.role` or unsuspending accounts. `handle_new_user()` only accepts `customer` or `professional` on signup.
- **Verification Protection:** `trg_prof_profiles_protect_admin` prevents professionals from self-approving `verification_status`.
- **Service Role Isolation:** `lib/supabase/admin.ts` imports `server-only` and is never exposed to browser bundles.

## Stripe & Financial Security

- Customers are explicitly blocked (`403 Forbidden`) in `app/api/stripe/checkout/route.ts`.
- Only the server-configured `STRIPE_PRICE_PROFESSIONAL` (EUR 35/month) is used; client prices are never accepted.
- `app/api/stripe/webhook/route.ts` verifies `stripe-signature` using `STRIPE_WEBHOOK_SECRET` and processes events idempotently via `stripe_webhook_events`.

## Storage & Private Data

- `project-attachments` and `verification-documents` are private buckets accessed only via authorized server-side signed URLs (`app/api/storage/signed-url/route.ts`).
- Public project listings never expose customer street addresses, emails, or phone numbers.
