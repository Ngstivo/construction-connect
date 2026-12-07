# Construction Connect — Project Architecture

## Overview

Construction Connect is a two-sided construction and renovation services marketplace for France, built with Next.js App Router (TypeScript), Supabase (PostgreSQL, Auth, RLS, Storage, Realtime), Stripe Billing (single EUR 35/month Professional subscription), and `next-intl` (`fr` default, `en` supported).

## Directory Structure

```
app/
  [locale]/
    (marketing)/        # Public pages: /, /professionals, /professionals/[slug], /projects, /pricing, /how-it-works, /categories, /faq, /contact, /legal/*
    (auth)/             # /login, /register, /forgot-password, /reset-password, /auth/callback
    (customer)/         # /customer/* (free customer workspace)
    (professional)/     # /professional/* (business profile, projects, responses, billing)
    (admin)/            # /admin/* (restricted to server-verified admin role)
  api/
    health/             # Health check endpoint
    stripe/
      checkout/         # Server-side Stripe Checkout session creation (EUR 35/month, professionals only)
      portal/           # Server-side Stripe Billing Portal session creation
      webhook/          # Idempotent Stripe webhook handler with signature verification
    storage/
      signed-url/       # Authorized signed URL generation for private project attachments & verification docs
    reports/            # Content/user abuse reporting endpoint
components/
  ui/                   # Reusable shadcn/ui primitives
  layout/               # Header, Footer, LocaleSwitcher, DashboardShell, MobileNav
  marketplace/          # ProfessionalCard, ProjectCard, SearchFilters, CategoryGrid, PricingCard
  forms/                # ProjectForm, ProfessionalProfileForm, AuthForms, VerificationUploadForm
  messaging/            # ConversationList, MessageThread, RealtimeMessageListener
  dashboard/            # StatsCards, RevenueChart, EmptyState, SkeletonLoaders
lib/
  supabase/             # client.ts, server.ts, admin.ts (service-role, server-only), middleware.ts
  stripe/               # client.ts, config.ts, webhook-handlers.ts
  email/                # resend.ts, templates.ts (FR/EN)
  permissions/          # roles.ts, entitlements.ts
  validation/           # auth.ts, project.ts, professional.ts, messaging.ts
  i18n/                 # routing.ts, request.ts
  constants/            # marketplace.ts (single EUR 35 plan, 15 trade categories, French regions)
messages/
  fr.json               # French translations (default)
  en.json               # English translations
supabase/
  migrations/           # Version-controlled SQL migrations with RLS and indexes
  seed/                 # Seed scripts for categories, single EUR 35 plan, and clearly labeled demo data
types/
  database.ts           # Generated/typed Supabase PostgreSQL schema types
tests/
  unit/                 # Vitest unit tests
  integration/          # Vitest integration & security policy tests
  e2e/                  # Playwright end-to-end & responsive tests
```

## Security & Financial Invariants

1. **Zero Customer Fees:** Customers never pay to register, browse, post projects, contact professionals, or compare quotations. Customer accounts are blocked server-side from Stripe Checkout.
2. **Single Professional Plan:** Exactly one subscription plan exists (`Professional`, EUR 35.00/month). No Basic, Pro, Premium, or Enterprise tiers.
3. **Server-Side Authorization:** Every protected route, Server Action, and API route validates the authenticated user and role via Supabase SSR + PostgreSQL RLS.
4. **Private Data Protection:** Customer exact addresses and contact details are never exposed on public project discovery pages; private attachments and verification documents use private Supabase Storage buckets with authorized signed URLs.
5. **Trusted Webhooks:** Stripe webhook signatures are verified server-side and recorded in `stripe_webhook_events` for idempotent processing.
