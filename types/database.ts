export type UserRole = 'customer' | 'professional' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'deactivated';
export type SupportedLocale = 'fr' | 'en';

export type BusinessType =
  | 'artisan'
  | 'auto_entrepreneur'
  | 'sarl'
  | 'sas'
  | 'eurl'
  | 'other';

export type InsuranceStatus = 'not_submitted' | 'declared' | 'verified' | 'expired';
export type VerificationStatus =
  | 'not_submitted'
  | 'pending'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'expired';
export type AvailabilityStatus = 'available' | 'limited' | 'unavailable';
export type VisibilityStatus = 'visible' | 'hidden' | 'suspended';

export type ProjectStatus =
  | 'draft'
  | 'published'
  | 'in_progress'
  | 'closed'
  | 'expired'
  | 'removed';

export type ProjectUrgency =
  | 'urgent'
  | 'within_1_month'
  | 'within_3_months'
  | 'flexible';

export type BudgetType = 'fixed' | 'estimate' | 'hourly';
export type PriceType = 'fixed' | 'hourly' | 'daily' | 'quote';
export type ResponseStatus =
  | 'pending'
  | 'shortlisted'
  | 'accepted'
  | 'declined'
  | 'withdrawn';

export type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'unpaid'
  | 'incomplete'
  | 'incomplete_expired';

export type ReportReason =
  | 'spam'
  | 'fraud'
  | 'inappropriate'
  | 'misrepresentation'
  | 'harassment'
  | 'other';

export type ReportStatus = 'pending' | 'under_review' | 'resolved' | 'dismissed';

export interface Profile {
  id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  preferred_language: SupportedLocale;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface ProfessionalProfile {
  id: string;
  user_id: string;
  business_name: string;
  slug: string;
  business_description: string;
  business_type: BusinessType;
  siret: string | null;
  siren: string | null;
  business_address: string | null;
  city: string;
  postal_code: string;
  department: string;
  region: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  website: string | null;
  years_of_experience: number | null;
  insurance_status: InsuranceStatus;
  verification_status: VerificationStatus;
  availability_status: AvailabilityStatus;
  visibility_status: VisibilityStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface TradeCategory {
  id: string;
  name: string;
  name_fr: string;
  slug: string;
  description: string;
  description_fr: string;
  icon: string;
  parent_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceArea {
  id: string;
  professional_id: string;
  city: string;
  postal_code: string | null;
  department: string;
  region: string;
  coverage_radius_km: number;
  created_at: string;
}

export interface ServiceListing {
  id: string;
  professional_id: string;
  category_id: string;
  title: string;
  description: string;
  starting_price: number | null;
  price_type: PriceType;
  is_published: boolean;
  moderation_status: 'approved' | 'flagged' | 'removed';
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  customer_id: string;
  category_id: string;
  title: string;
  description: string;
  city: string;
  postal_code: string;
  department: string;
  region: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  budget_min: number | null;
  budget_max: number | null;
  budget_type: BudgetType;
  preferred_start_date: string | null;
  urgency: ProjectUrgency;
  status: ProjectStatus;
  is_demo: boolean;
  published_at: string | null;
  expires_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectAttachment {
  id: string;
  project_id: string;
  uploaded_by: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  created_at: string;
}

export interface ProfessionalPortfolioItem {
  id: string;
  professional_id: string;
  title: string;
  description: string;
  storage_path: string;
  is_public: boolean;
  created_at: string;
}

export interface ProjectResponse {
  id: string;
  project_id: string;
  professional_id: string;
  message: string;
  proposed_price: number | null;
  estimated_duration: string | null;
  status: ResponseStatus;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  project_id: string | null;
  customer_id: string;
  professional_id: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  price_eur: number;
  billing_interval: 'month';
  features: string[];
  is_active: boolean;
  stripe_price_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  professional_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan_id: string;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface VerificationDocument {
  id: string;
  professional_id: string;
  document_type:
    | 'siret_extract'
    | 'decennale_insurance'
    | 'rc_pro_insurance'
    | 'qualification'
    | 'other';
  storage_path: string;
  review_status: VerificationStatus;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  customer_id: string;
  professional_id: string;
  project_id: string;
  rating: number;
  comment: string;
  status: 'pending' | 'published' | 'hidden' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id: string | null;
  reported_project_id: string | null;
  reported_listing_id: string | null;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  admin_notes: string | null;
  created_at: string;
  resolved_at: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  related_entity_type: string | null;
  related_entity_id: string | null;
  read_at: string | null;
  created_at: string;
}

export interface UserNotificationPreferences {
  id: string;
  user_id: string;
  email_messages: boolean;
  email_project_responses: boolean;
  email_marketing: boolean;
  push_enabled: boolean;
  updated_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}
