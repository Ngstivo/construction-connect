# Testing Guide

## Unit & Validation Tests (Vitest)

Runs without external credentials:
```bash
npm run test
```
Covers:
- `tests/unit/entitlements.test.ts`: EUR 35/month subscription entitlements, 3-day `past_due` grace period, cancellation at period end, and expired restriction.
- `tests/unit/marketplace.test.ts`: Single EUR 35 plan invariant, 15 trade categories, `fr`/`en` locales.
- `tests/unit/validation.test.ts`: Project Zod schema, French 5-digit postal code, budget range, professional SIRET/SIREN validation.

## Typecheck, Lint, and Production Build

```bash
npm run typecheck
npm run lint
npm run build
```

## End-to-End & Responsive Tests (Playwright)

```bash
npx playwright install chromium
npm run test:e2e
```
Authenticated E2E tests (registration, project publishing, Realtime messaging, Stripe EUR 35 test checkout, admin verification) require `.env.local` configured with Supabase and Stripe Test Mode credentials.
