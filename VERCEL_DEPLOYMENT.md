# Vercel Deployment Guide

1. **Import Repository** into Vercel (`Framework Preset: Next.js`).
2. **Configure Environment Variables** in Vercel Project Settings (Production & Preview):
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_DEFAULT_LOCALE=fr`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `STRIPE_SECRET_KEY` (use Test key for staging; Live key only after explicit owner approval)
   - `STRIPE_WEBHOOK_SECRET`
   - `STRIPE_PRICE_PROFESSIONAL`
   - `RESEND_API_KEY`
   - `EMAIL_FROM`
3. **Deploy & Verify:**
   - Run `GET /api/health` to confirm `supabaseConfigured` and `stripeConfigured`.
   - Verify security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).

## Rollback Instructions

1. In Vercel -> Deployments, select the previous known-good deployment and click **Promote to Production**.
2. Database migrations are additive by design; never run destructive `DROP` statements without a verified backup.
