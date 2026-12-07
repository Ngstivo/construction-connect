# Production Launch Checklist

- [ ] Supabase project provisioned in EU region with migrations `0001`, `0002`, `0003` applied.
- [ ] `supabase/seed/seed.sql` executed (15 trade categories + single EUR 35/month Professional plan).
- [ ] Supabase Auth email confirmation enabled and redirect URLs configured for `/fr/auth/callback` and `/en/auth/callback`.
- [ ] Supabase Realtime enabled on `messages`.
- [ ] Stripe single EUR 35.00/month product & price created; webhook endpoint verified.
- [ ] Resend sending domain (SPF/DKIM/DMARC) verified for transactional emails.
- [ ] Legal templates (`/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/subscriptions`) reviewed by qualified French/EU legal counsel.
- [ ] Explicit owner approval obtained before switching Stripe from Test Mode to Live Mode.
- [ ] `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and Playwright E2E suite passing.
