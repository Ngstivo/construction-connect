-- Construction Connect v2.0 — Initial PostgreSQL Schema
-- Requires pgcrypto / uuid-ossp (enabled by default in Supabase)

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. profiles (references auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'professional', 'admin')),
  first_name text not null default '',
  last_name text not null default '',
  email text not null,
  phone text,
  avatar_url text,
  preferred_language text not null default 'fr' check (preferred_language in ('fr', 'en')),
  account_status text not null default 'active' check (account_status in ('active', 'suspended', 'deactivated')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_status on public.profiles(account_status);
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Prevent non-admin users from escalating their own role or account_status
create or replace function public.prevent_profile_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  if auth.uid() is null then
    -- Service role / trigger context
    return new;
  end if;

  select role into caller_role from public.profiles where id = auth.uid();

  if caller_role is distinct from 'admin' then
    if new.role is distinct from old.role then
      raise exception 'Only administrators can change user roles.';
    end if;
    if new.account_status is distinct from old.account_status and new.account_status = 'active' and old.account_status = 'suspended' then
      raise exception 'Only administrators can restore a suspended account.';
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_profiles_prevent_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_privilege_escalation();

-- Automatically create profile on auth.users signup (only allowing customer or professional; never admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role text;
  requested_lang text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'customer');
  if requested_role in ('customer', 'professional') then
    safe_role := requested_role;
  else
    safe_role := 'customer';
  end if;

  requested_lang := coalesce(new.raw_user_meta_data->>'preferred_language', 'fr');
  if requested_lang not in ('fr', 'en') then
    requested_lang := 'fr';
  end if;

  insert into public.profiles (
    id,
    role,
    first_name,
    last_name,
    email,
    preferred_language
  ) values (
    new.id,
    safe_role,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', ''),
    coalesce(new.email, ''),
    requested_lang
  )
  on conflict (id) do nothing;

  insert into public.user_notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- 2. professional_profiles
create table if not exists public.professional_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null,
  slug text not null unique,
  business_description text not null default '',
  business_type text not null default 'artisan' check (business_type in ('artisan', 'auto_entrepreneur', 'sarl', 'sas', 'eurl', 'other')),
  siret text,
  siren text,
  business_address text,
  city text not null,
  postal_code text not null,
  department text not null,
  region text not null,
  country text not null default 'France',
  latitude double precision,
  longitude double precision,
  phone text,
  website text,
  years_of_experience integer check (years_of_experience is null or years_of_experience >= 0),
  insurance_status text not null default 'not_submitted' check (insurance_status in ('not_submitted', 'declared', 'verified', 'expired')),
  verification_status text not null default 'not_submitted' check (verification_status in ('not_submitted', 'pending', 'under_review', 'approved', 'rejected', 'expired')),
  availability_status text not null default 'available' check (availability_status in ('available', 'limited', 'unavailable')),
  visibility_status text not null default 'visible' check (visibility_status in ('visible', 'hidden', 'suspended')),
  is_demo boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_prof_profiles_city on public.professional_profiles(city);
create index if not exists idx_prof_profiles_postal on public.professional_profiles(postal_code);
create index if not exists idx_prof_profiles_department on public.professional_profiles(department);
create index if not exists idx_prof_profiles_region on public.professional_profiles(region);
create index if not exists idx_prof_profiles_visibility on public.professional_profiles(visibility_status, availability_status);
create trigger trg_prof_profiles_updated_at before update on public.professional_profiles
  for each row execute function public.set_updated_at();

-- Prevent non-admin users from self-approving verification_status or visibility_status=suspended
create or replace function public.protect_professional_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  if auth.uid() is null then
    return new;
  end if;

  select role into caller_role from public.profiles where id = auth.uid();

  if caller_role is distinct from 'admin' then
    if new.verification_status is distinct from old.verification_status then
      -- Owners may only transition from not_submitted/rejected to pending when submitting docs
      if not (new.verification_status = 'pending' and old.verification_status in ('not_submitted', 'rejected')) then
        raise exception 'Only administrators can change verification status.';
      end if;
    end if;
    if old.visibility_status = 'suspended' and new.visibility_status is distinct from 'suspended' then
      raise exception 'Only administrators can unsuspend a business profile.';
    end if;
    if new.visibility_status = 'suspended' then
      raise exception 'Only administrators can set suspended visibility.';
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_prof_profiles_protect_admin
  before update on public.professional_profiles
  for each row execute function public.protect_professional_admin_fields();

-- 3. trade_categories
create table if not exists public.trade_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_fr text not null,
  slug text not null unique,
  description text not null default '',
  description_fr text not null default '',
  icon text not null default 'Wrench',
  parent_id uuid references public.trade_categories(id) on delete set null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_trade_categories_parent on public.trade_categories(parent_id);
create index if not exists idx_trade_categories_active_sort on public.trade_categories(is_active, sort_order);
create trigger trg_trade_categories_updated_at before update on public.trade_categories
  for each row execute function public.set_updated_at();

-- 4. professional_categories
create table if not exists public.professional_categories (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  category_id uuid not null references public.trade_categories(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (professional_id, category_id)
);

create index if not exists idx_prof_cats_prof on public.professional_categories(professional_id);
create index if not exists idx_prof_cats_cat on public.professional_categories(category_id);

-- 5. service_areas
create table if not exists public.service_areas (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  city text not null,
  postal_code text,
  department text not null,
  region text not null,
  coverage_radius_km integer not null default 30 check (coverage_radius_km > 0 and coverage_radius_km <= 500),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_service_areas_prof on public.service_areas(professional_id);
create index if not exists idx_service_areas_geo on public.service_areas(department, region, city);

-- 6. service_listings
create table if not exists public.service_listings (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  category_id uuid not null references public.trade_categories(id) on delete restrict,
  title text not null,
  description text not null,
  starting_price numeric(10,2) check (starting_price is null or starting_price >= 0),
  price_type text not null default 'quote' check (price_type in ('fixed', 'hourly', 'daily', 'quote')),
  is_published boolean not null default true,
  moderation_status text not null default 'approved' check (moderation_status in ('approved', 'flagged', 'removed')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_service_listings_prof on public.service_listings(professional_id);
create index if not exists idx_service_listings_cat on public.service_listings(category_id);
create trigger trg_service_listings_updated_at before update on public.service_listings
  for each row execute function public.set_updated_at();

-- 7. projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.trade_categories(id) on delete restrict,
  title text not null,
  description text not null,
  city text not null,
  postal_code text not null,
  department text not null,
  region text not null,
  country text not null default 'France',
  latitude double precision,
  longitude double precision,
  budget_min numeric(12,2) check (budget_min is null or budget_min >= 0),
  budget_max numeric(12,2) check (budget_max is null or budget_max >= 0),
  budget_type text not null default 'estimate' check (budget_type in ('fixed', 'estimate', 'hourly')),
  preferred_start_date date,
  urgency text not null default 'flexible' check (urgency in ('urgent', 'within_1_month', 'within_3_months', 'flexible')),
  status text not null default 'draft' check (status in ('draft', 'published', 'in_progress', 'closed', 'expired', 'removed')),
  is_demo boolean not null default false,
  published_at timestamptz,
  expires_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint chk_project_budget_range check (budget_min is null or budget_max is null or budget_max >= budget_min)
);

create index if not exists idx_projects_customer on public.projects(customer_id);
create index if not exists idx_projects_category on public.projects(category_id);
create index if not exists idx_projects_status_published on public.projects(status, published_at desc);
create index if not exists idx_projects_geo on public.projects(region, department, postal_code, city);
create trigger trg_projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

-- 8. project_attachments
create table if not exists public.project_attachments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size integer not null check (file_size > 0 and file_size <= 10485760),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_project_attachments_project on public.project_attachments(project_id);

-- 9. professional_portfolio
create table if not exists public.professional_portfolio (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  title text not null,
  description text default '',
  storage_path text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_prof_portfolio_prof on public.professional_portfolio(professional_id);

-- 10. project_responses
create table if not exists public.project_responses (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  message text not null,
  proposed_price numeric(12,2) check (proposed_price is null or proposed_price >= 0),
  estimated_duration text,
  status text not null default 'pending' check (status in ('pending', 'shortlisted', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_project_responses_project on public.project_responses(project_id);
create index if not exists idx_project_responses_prof on public.project_responses(professional_id);
-- Prevent duplicate active initial responses from the same professional on the same project
create unique index if not exists idx_project_responses_unique_active
  on public.project_responses(project_id, professional_id)
  where status in ('pending', 'shortlisted', 'accepted');
create trigger trg_project_responses_updated_at before update on public.project_responses
  for each row execute function public.set_updated_at();

-- 11. conversations
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete set null,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_conversations_customer on public.conversations(customer_id);
create index if not exists idx_conversations_prof on public.conversations(professional_id);
create unique index if not exists idx_conversations_unique_pair
  on public.conversations(customer_id, professional_id, coalesce(project_id, '00000000-0000-0000-0000-000000000000'::uuid));
create trigger trg_conversations_updated_at before update on public.conversations
  for each row execute function public.set_updated_at();

-- 12. messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0 and char_length(body) <= 5000),
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_messages_conversation_created on public.messages(conversation_id, created_at asc);

-- 13. saved_professionals
create table if not exists public.saved_professionals (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (customer_id, professional_id)
);

create index if not exists idx_saved_profs_customer on public.saved_professionals(customer_id);

-- 14. subscription_plans (single Professional plan at EUR 35.00/month)
create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  price_eur numeric(10,2) not null check (price_eur = 35.00),
  billing_interval text not null default 'month' check (billing_interval = 'month'),
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  stripe_price_id text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_subscription_plans_updated_at before update on public.subscription_plans
  for each row execute function public.set_updated_at();

-- 15. subscriptions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null unique references public.professional_profiles(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan_id uuid not null references public.subscription_plans(id) on delete restrict,
  status text not null default 'incomplete' check (status in ('trialing', 'active', 'past_due', 'canceled', 'unpaid', 'incomplete', 'incomplete_expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_subscriptions_status on public.subscriptions(status);
create index if not exists idx_subscriptions_stripe_cust on public.subscriptions(stripe_customer_id);
create trigger trg_subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- 16. professional_verification_documents
create table if not exists public.professional_verification_documents (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  document_type text not null check (document_type in ('siret_extract', 'decennale_insurance', 'rc_pro_insurance', 'qualification', 'other')),
  storage_path text not null,
  review_status text not null default 'pending' check (review_status in ('pending', 'under_review', 'approved', 'rejected', 'expired')),
  admin_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_verif_docs_prof on public.professional_verification_documents(professional_id);
create index if not exists idx_verif_docs_status on public.professional_verification_documents(review_status);

-- 17. reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null check (char_length(trim(comment)) >= 10 and char_length(comment) <= 2000),
  status text not null default 'pending' check (status in ('pending', 'published', 'hidden', 'rejected')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (customer_id, project_id, professional_id)
);

create index if not exists idx_reviews_prof_status on public.reviews(professional_id, status);
create trigger trg_reviews_updated_at before update on public.reviews
  for each row execute function public.set_updated_at();

-- 18. reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete set null,
  reported_project_id uuid references public.projects(id) on delete set null,
  reported_listing_id uuid references public.service_listings(id) on delete set null,
  reason text not null check (reason in ('spam', 'fraud', 'inappropriate', 'misrepresentation', 'harassment', 'other')),
  description text not null,
  status text not null default 'pending' check (status in ('pending', 'under_review', 'resolved', 'dismissed')),
  admin_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  resolved_at timestamptz
);

create index if not exists idx_reports_status on public.reports(status, created_at desc);

-- 19. notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  related_entity_type text,
  related_entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_unread on public.notifications(user_id, read_at, created_at desc);

-- 20. user_notification_preferences
create table if not exists public.user_notification_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  email_messages boolean not null default true,
  email_project_responses boolean not null default true,
  email_marketing boolean not null default false,
  push_enabled boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_user_notif_prefs_updated_at before update on public.user_notification_preferences
  for each row execute function public.set_updated_at();

-- Attach auth.users trigger after user_notification_preferences exists
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 21. admin_audit_logs (append-only)
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id) on delete restrict,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_admin_audit_logs_created on public.admin_audit_logs(created_at desc);

-- 22. stripe_webhook_events (idempotent webhook processing)
create table if not exists public.stripe_webhook_events (
  id uuid primary key default gen_random_uuid(),
  stripe_event_id text not null unique,
  event_type text not null,
  processed_at timestamptz not null default timezone('utc', now()),
  processing_status text not null default 'processed' check (processing_status in ('processed', 'failed', 'ignored'))
);
