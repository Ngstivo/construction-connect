-- Construction Connect v2.0 — Row Level Security Policies
-- Every user-data table has RLS enabled with explicit SELECT, INSERT, UPDATE, DELETE policies.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_status = 'active'
  );
$$;

create or replace function public.current_professional_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.professional_profiles
  where user_id = auth.uid()
  limit 1;
$$;

create or replace function public.has_active_professional_subscription(prof_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.subscriptions
    where professional_id = prof_id
      and status in ('active', 'trialing', 'past_due')
      and (current_period_end is null or current_period_end > timezone('utc', now()) - interval '3 days')
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.professional_profiles enable row level security;
alter table public.trade_categories enable row level security;
alter table public.professional_categories enable row level security;
alter table public.service_areas enable row level security;
alter table public.service_listings enable row level security;
alter table public.projects enable row level security;
alter table public.project_attachments enable row level security;
alter table public.professional_portfolio enable row level security;
alter table public.project_responses enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.saved_professionals enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.professional_verification_documents enable row level security;
alter table public.reviews enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;
alter table public.user_notification_preferences enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.stripe_webhook_events enable row level security;

-- 1. profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid() and role in ('customer', 'professional'));

create policy "profiles_update_own_or_admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "profiles_delete_admin_only" on public.profiles
  for delete using (public.is_admin());

-- 2. professional_profiles
create policy "prof_profiles_select_public_or_owner_or_admin" on public.professional_profiles
  for select using (
    visibility_status = 'visible'
    or user_id = auth.uid()
    or public.is_admin()
  );

create policy "prof_profiles_insert_owner" on public.professional_profiles
  for insert with check (
    user_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'professional')
  );

create policy "prof_profiles_update_owner_or_admin" on public.professional_profiles
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "prof_profiles_delete_admin_only" on public.professional_profiles
  for delete using (public.is_admin());

-- 3. trade_categories
create policy "trade_categories_select_all" on public.trade_categories
  for select using (is_active = true or public.is_admin());

create policy "trade_categories_insert_admin" on public.trade_categories
  for insert with check (public.is_admin());

create policy "trade_categories_update_admin" on public.trade_categories
  for update using (public.is_admin()) with check (public.is_admin());

create policy "trade_categories_delete_admin" on public.trade_categories
  for delete using (public.is_admin());

-- 4. professional_categories
create policy "prof_categories_select_all" on public.professional_categories
  for select using (true);

create policy "prof_categories_insert_owner" on public.professional_categories
  for insert with check (professional_id = public.current_professional_id() or public.is_admin());

create policy "prof_categories_update_owner" on public.professional_categories
  for update using (professional_id = public.current_professional_id() or public.is_admin());

create policy "prof_categories_delete_owner" on public.professional_categories
  for delete using (professional_id = public.current_professional_id() or public.is_admin());

-- 5. service_areas
create policy "service_areas_select_all" on public.service_areas
  for select using (true);

create policy "service_areas_insert_owner" on public.service_areas
  for insert with check (professional_id = public.current_professional_id() or public.is_admin());

create policy "service_areas_update_owner" on public.service_areas
  for update using (professional_id = public.current_professional_id() or public.is_admin());

create policy "service_areas_delete_owner" on public.service_areas
  for delete using (professional_id = public.current_professional_id() or public.is_admin());

-- 6. service_listings
create policy "service_listings_select_public_or_owner" on public.service_listings
  for select using (
    (is_published = true and moderation_status = 'approved')
    or professional_id = public.current_professional_id()
    or public.is_admin()
  );

create policy "service_listings_insert_owner" on public.service_listings
  for insert with check (professional_id = public.current_professional_id() or public.is_admin());

create policy "service_listings_update_owner_or_admin" on public.service_listings
  for update using (professional_id = public.current_professional_id() or public.is_admin());

create policy "service_listings_delete_owner_or_admin" on public.service_listings
  for delete using (professional_id = public.current_professional_id() or public.is_admin());

-- 7. projects
create policy "projects_select_published_or_owner_or_admin" on public.projects
  for select using (
    (status = 'published' and deleted_at is null)
    or customer_id = auth.uid()
    or public.is_admin()
  );

create policy "projects_insert_customer" on public.projects
  for insert with check (
    customer_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role in ('customer', 'admin') and account_status = 'active')
  );

create policy "projects_update_owner_or_admin" on public.projects
  for update using (customer_id = auth.uid() or public.is_admin())
  with check (customer_id = auth.uid() or public.is_admin());

create policy "projects_delete_owner_or_admin" on public.projects
  for delete using (customer_id = auth.uid() or public.is_admin());

-- 8. project_attachments
create policy "project_attachments_select_authorized" on public.project_attachments
  for select using (
    uploaded_by = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.customer_id = auth.uid()
    )
    or exists (
      select 1 from public.project_responses pr
      where pr.project_id = project_attachments.project_id
        and pr.professional_id = public.current_professional_id()
    )
  );

create policy "project_attachments_insert_owner" on public.project_attachments
  for insert with check (
    uploaded_by = auth.uid()
    and exists (select 1 from public.projects p where p.id = project_id and p.customer_id = auth.uid())
  );

create policy "project_attachments_update_owner" on public.project_attachments
  for update using (uploaded_by = auth.uid() or public.is_admin());

create policy "project_attachments_delete_owner_or_admin" on public.project_attachments
  for delete using (uploaded_by = auth.uid() or public.is_admin());

-- 9. professional_portfolio
create policy "prof_portfolio_select_public_or_owner" on public.professional_portfolio
  for select using (
    is_public = true
    or professional_id = public.current_professional_id()
    or public.is_admin()
  );

create policy "prof_portfolio_insert_owner" on public.professional_portfolio
  for insert with check (professional_id = public.current_professional_id() or public.is_admin());

create policy "prof_portfolio_update_owner" on public.professional_portfolio
  for update using (professional_id = public.current_professional_id() or public.is_admin());

create policy "prof_portfolio_delete_owner" on public.professional_portfolio
  for delete using (professional_id = public.current_professional_id() or public.is_admin());

-- 10. project_responses
create policy "project_responses_select_participants_or_admin" on public.project_responses
  for select using (
    professional_id = public.current_professional_id()
    or exists (select 1 from public.projects p where p.id = project_id and p.customer_id = auth.uid())
    or public.is_admin()
  );

create policy "project_responses_insert_eligible_professional" on public.project_responses
  for insert with check (
    professional_id = public.current_professional_id()
    and public.has_active_professional_subscription(professional_id)
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published' and p.deleted_at is null
    )
  );

create policy "project_responses_update_participants" on public.project_responses
  for update using (
    professional_id = public.current_professional_id()
    or exists (select 1 from public.projects p where p.id = project_id and p.customer_id = auth.uid())
    or public.is_admin()
  );

create policy "project_responses_delete_owner_or_admin" on public.project_responses
  for delete using (
    professional_id = public.current_professional_id()
    or public.is_admin()
  );

-- 11. conversations
create policy "conversations_select_participants" on public.conversations
  for select using (
    customer_id = auth.uid()
    or professional_id = public.current_professional_id()
    or public.is_admin()
  );

create policy "conversations_insert_participants" on public.conversations
  for insert with check (
    customer_id = auth.uid()
    or professional_id = public.current_professional_id()
  );

create policy "conversations_update_participants" on public.conversations
  for update using (
    customer_id = auth.uid()
    or professional_id = public.current_professional_id()
    or public.is_admin()
  );

create policy "conversations_delete_admin" on public.conversations
  for delete using (public.is_admin());

-- 12. messages
create policy "messages_select_participants" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.customer_id = auth.uid() or c.professional_id = public.current_professional_id())
    )
    or public.is_admin()
  );

create policy "messages_insert_participants" on public.messages
  for insert with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.customer_id = auth.uid() or c.professional_id = public.current_professional_id())
    )
  );

create policy "messages_update_read_receipt" on public.messages
  for update using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.customer_id = auth.uid() or c.professional_id = public.current_professional_id())
    )
  );

create policy "messages_delete_admin" on public.messages
  for delete using (public.is_admin());

-- 13. saved_professionals
create policy "saved_professionals_select_own" on public.saved_professionals
  for select using (customer_id = auth.uid() or public.is_admin());

create policy "saved_professionals_insert_own" on public.saved_professionals
  for insert with check (customer_id = auth.uid());

create policy "saved_professionals_update_own" on public.saved_professionals
  for update using (customer_id = auth.uid());

create policy "saved_professionals_delete_own" on public.saved_professionals
  for delete using (customer_id = auth.uid() or public.is_admin());

-- 14. subscription_plans
create policy "subscription_plans_select_all" on public.subscription_plans
  for select using (is_active = true or public.is_admin());

create policy "subscription_plans_admin_insert" on public.subscription_plans
  for insert with check (public.is_admin());

create policy "subscription_plans_admin_update" on public.subscription_plans
  for update using (public.is_admin());

create policy "subscription_plans_admin_delete" on public.subscription_plans
  for delete using (public.is_admin());

-- 15. subscriptions (mutations only via service_role / Stripe webhook)
create policy "subscriptions_select_own_or_admin" on public.subscriptions
  for select using (
    professional_id = public.current_professional_id()
    or public.is_admin()
  );

-- 16. professional_verification_documents (private)
create policy "verif_docs_select_owner_or_admin" on public.professional_verification_documents
  for select using (
    professional_id = public.current_professional_id()
    or public.is_admin()
  );

create policy "verif_docs_insert_owner" on public.professional_verification_documents
  for insert with check (professional_id = public.current_professional_id());

create policy "verif_docs_update_admin" on public.professional_verification_documents
  for update using (public.is_admin());

create policy "verif_docs_delete_owner_or_admin" on public.professional_verification_documents
  for delete using (
    (professional_id = public.current_professional_id() and review_status = 'pending')
    or public.is_admin()
  );

-- 17. reviews
create policy "reviews_select_published_or_participant_or_admin" on public.reviews
  for select using (
    status = 'published'
    or customer_id = auth.uid()
    or professional_id = public.current_professional_id()
    or public.is_admin()
  );

create policy "reviews_insert_legitimate_customer" on public.reviews
  for insert with check (
    customer_id = auth.uid()
    and exists (
      select 1 from public.projects p
      join public.project_responses pr on pr.project_id = p.id
      where p.id = project_id
        and p.customer_id = auth.uid()
        and pr.professional_id = reviews.professional_id
        and pr.status in ('accepted', 'shortlisted')
    )
  );

create policy "reviews_update_admin" on public.reviews
  for update using (public.is_admin());

create policy "reviews_delete_admin" on public.reviews
  for delete using (public.is_admin());

-- 18. reports
create policy "reports_select_own_or_admin" on public.reports
  for select using (reporter_id = auth.uid() or public.is_admin());

create policy "reports_insert_authenticated" on public.reports
  for insert with check (reporter_id = auth.uid());

create policy "reports_update_admin" on public.reports
  for update using (public.is_admin());

create policy "reports_delete_admin" on public.reports
  for delete using (public.is_admin());

-- 19. notifications
create policy "notifications_select_own" on public.notifications
  for select using (user_id = auth.uid() or public.is_admin());

create policy "notifications_insert_admin" on public.notifications
  for insert with check (public.is_admin());

create policy "notifications_update_own" on public.notifications
  for update using (user_id = auth.uid() or public.is_admin());

create policy "notifications_delete_own" on public.notifications
  for delete using (user_id = auth.uid() or public.is_admin());

-- 20. user_notification_preferences
create policy "notif_prefs_select_own" on public.user_notification_preferences
  for select using (user_id = auth.uid() or public.is_admin());

create policy "notif_prefs_insert_own" on public.user_notification_preferences
  for insert with check (user_id = auth.uid());

create policy "notif_prefs_update_own" on public.user_notification_preferences
  for update using (user_id = auth.uid());

create policy "notif_prefs_delete_own" on public.user_notification_preferences
  for delete using (user_id = auth.uid() or public.is_admin());

-- 21. admin_audit_logs
create policy "admin_audit_logs_select_admin" on public.admin_audit_logs
  for select using (public.is_admin());

create policy "admin_audit_logs_insert_admin" on public.admin_audit_logs
  for insert with check (public.is_admin() and admin_id = auth.uid());

-- 22. stripe_webhook_events (service_role only, admin read)
create policy "stripe_webhook_events_select_admin" on public.stripe_webhook_events
  for select using (public.is_admin());
