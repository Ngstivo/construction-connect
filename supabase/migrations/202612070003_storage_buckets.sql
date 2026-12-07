-- Construction Connect v2.0 — Storage Buckets & Policies

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('professional-portfolio', 'professional-portfolio', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('project-attachments', 'project-attachments', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('verification-documents', 'verification-documents', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

-- Avatars: public read, user writes to own folder `<user_id>/...`
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "avatars_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Professional portfolio: public read, owner writes to `<user_id>/...`
create policy "portfolio_public_read" on storage.objects
  for select using (bucket_id = 'professional-portfolio');

create policy "portfolio_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'professional-portfolio'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "portfolio_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'professional-portfolio'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Project attachments: private, owner uploads to `<user_id>/...`; signed URLs served server-side
create policy "project_attachments_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'project-attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "project_attachments_owner_or_admin_read" on storage.objects
  for select using (
    bucket_id = 'project-attachments'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
  );

create policy "project_attachments_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'project-attachments'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
  );

-- Verification documents: strictly private to owner & admin
create policy "verif_docs_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'verification-documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "verif_docs_owner_or_admin_read" on storage.objects
  for select using (
    bucket_id = 'verification-documents'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
  );

create policy "verif_docs_admin_delete" on storage.objects
  for delete using (
    bucket_id = 'verification-documents'
    and public.is_admin()
  );
