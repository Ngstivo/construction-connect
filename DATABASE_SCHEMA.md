# Database Schema Documentation

All tables are defined in version-controlled SQL migrations under `supabase/migrations/`:

1. `202612070001_initial_schema.sql`: Core 22 tables, UUID primary keys, foreign keys, indexes, check constraints, `updated_at` triggers, and privilege-escalation guards.
2. `202612070002_rls_policies.sql`: Row Level Security enabled on all 22 tables with explicit `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies.
3. `202612070003_storage_buckets.sql`: Storage buckets (`avatars`, `professional-portfolio`, `project-attachments`, `verification-documents`) and object policies.

## Tables Summary

- `profiles`: User role (`customer`, `professional`, `admin`), language preference, account status. Protected against self-escalation to `admin`.
- `professional_profiles`: Business details, French SIRET/SIREN, geo fields, verification & availability status.
- `trade_categories` & `professional_categories`: 15 initial construction specialties with multi-category selection.
- `service_areas`: French cities, postal codes, departments, regions, coverage radius.
- `service_listings` & `professional_portfolio`: Professional services and public portfolio gallery.
- `projects` & `project_attachments`: Customer projects (draft/published/closed) and private attachments.
- `project_responses`: Professional quotations/responses (unique active initial response per professional/project).
- `conversations` & `messages`: Participant-scoped messaging with Realtime support.
- `saved_professionals`: Customer bookmarks.
- `subscription_plans` & `subscriptions`: Single `Professional` plan at EUR 35.00/month (`price_eur = 35.00` check constraint).
- `professional_verification_documents`: Private verification evidence reviewed only by admins.
- `reviews` & `reports`: Moderated reviews and abuse reports.
- `notifications` & `user_notification_preferences`: In-app notifications and email opt-in preferences.
- `admin_audit_logs`: Append-only administrative action log.
- `stripe_webhook_events`: Idempotency log keyed on unique `stripe_event_id`.
