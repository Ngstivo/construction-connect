# Environment Setup

Copy `.env.example` to `.env.local` for local development and configure the following variables:

| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public | Base URL (`http://localhost:3000` locally, production URL on Vercel) |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Public | Default locale (`fr`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Supabase service role key (never expose to browser) |
| `STRIPE_SECRET_KEY` | **Server-only** | Stripe secret key (`sk_test_...` for test mode) |
| `STRIPE_WEBHOOK_SECRET` | **Server-only** | Stripe webhook signing secret (`whsec_...`) |
| `STRIPE_PRICE_PROFESSIONAL` | **Server-only** | Stripe Price ID for the single EUR 35.00/month recurring plan |
| `RESEND_API_KEY` | **Server-only** | Resend API key for transactional emails |
| `EMAIL_FROM` | **Server-only** | Verified sender address |
