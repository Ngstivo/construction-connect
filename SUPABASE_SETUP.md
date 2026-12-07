# Supabase Setup Guide

1. **Create a Supabase Project** (EU region such as `eu-west-3` Paris or `eu-central-1` Frankfurt recommended for French/EU GDPR residency).
2. **Apply Database Migrations** in order via Supabase CLI (`supabase db push`) or the SQL Editor:
   - `supabase/migrations/202612070001_initial_schema.sql`
   - `supabase/migrations/202612070002_rls_policies.sql`
   - `supabase/migrations/202612070003_storage_buckets.sql`
3. **Run Seed Data:**
   - Execute `supabase/seed/seed.sql` to create the 15 trade categories and the single `Professional` EUR 35.00/month subscription plan.
4. **Configure Authentication Redirect URLs:**
   - Site URL: `https://your-domain.com` (or `http://localhost:3000` locally)
   - Additional Redirect URLs:
     - `https://your-domain.com/fr/auth/callback`
     - `https://your-domain.com/en/auth/callback`
     - `http://localhost:3000/fr/auth/callback`
     - `http://localhost:3000/en/auth/callback`
5. **Enable Email Confirmation** in Authentication -> Providers -> Email.
6. **Enable Realtime** on the `messages` table in Database -> Replication.
7. **Create First Admin User:**
   - Register a normal account, then in the Supabase SQL Editor (trusted server-side operation) run:
     ```sql
     update public.profiles set role = 'admin' where email = 'admin@your-domain.com';
     ```
