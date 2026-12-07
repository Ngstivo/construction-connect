import { isSupabaseConfigured } from '@/lib/supabase/client';
import { createClient } from '@/lib/supabase/server';
import { INITIAL_TRADE_CATEGORIES } from '@/lib/constants/marketplace';
import type {
  ProfessionalProfile,
  Project,
  TradeCategory,
} from '@/types/database';

export interface PublicProfessionalItem extends ProfessionalProfile {
  categories: { slug: string; name: string; name_fr: string }[];
  average_rating?: number | null;
  review_count?: number;
}

export interface PublicProjectItem extends Project {
  category?: { slug: string; name: string; name_fr: string } | null;
}

/**
 * Clearly labeled demonstration records used ONLY when Supabase is not configured yet
 * or when no real records exist in a fresh dev environment.
 * Never claims real business registration or verified status.
 */
const DEMO_PROFESSIONALS: PublicProfessionalItem[] = [
  {
    id: 'demo-prof-1',
    user_id: 'demo-user-1',
    business_name: 'Atelier Bâtiment Île-de-France (Démo)',
    slug: 'atelier-batiment-ile-de-france-demo',
    business_description:
      'Profil de démonstration : rénovation intérieure, plomberie et aménagement complet en Île-de-France.',
    business_type: 'sarl',
    siret: null,
    siren: null,
    business_address: null,
    city: 'Paris',
    postal_code: '75011',
    department: 'Paris (75)',
    region: 'Île-de-France',
    country: 'France',
    latitude: null,
    longitude: null,
    phone: null,
    website: null,
    years_of_experience: 12,
    insurance_status: 'not_submitted',
    verification_status: 'not_submitted',
    availability_status: 'available',
    visibility_status: 'visible',
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    categories: [
      { slug: 'renovation', name: 'Renovation', name_fr: 'Rénovation complète' },
      { slug: 'plumbing', name: 'Plumbing', name_fr: 'Plomberie' },
    ],
  },
  {
    id: 'demo-prof-2',
    user_id: 'demo-user-2',
    business_name: 'Électricité & Domotique Rhône (Démo)',
    slug: 'electricite-domotique-rhone-demo',
    business_description:
      'Profil de démonstration : mise aux normes NF C 15-100, tableaux électriques et bornes de recharge.',
    business_type: 'artisan',
    siret: null,
    siren: null,
    business_address: null,
    city: 'Lyon',
    postal_code: '69003',
    department: 'Rhône (69)',
    region: 'Auvergne-Rhône-Alpes',
    country: 'France',
    latitude: null,
    longitude: null,
    phone: null,
    website: null,
    years_of_experience: 8,
    insurance_status: 'not_submitted',
    verification_status: 'not_submitted',
    availability_status: 'available',
    visibility_status: 'visible',
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    categories: [
      { slug: 'electrical', name: 'Electrical', name_fr: 'Électricité' },
    ],
  },
  {
    id: 'demo-prof-3',
    user_id: 'demo-user-3',
    business_name: 'Couverture & Façade Atlantique (Démo)',
    slug: 'couverture-facade-atlantique-demo',
    business_description:
      'Profil de démonstration : réfection de toiture, zinguerie et isolation thermique par l’extérieur.',
    business_type: 'sas',
    siret: null,
    siren: null,
    business_address: null,
    city: 'Bordeaux',
    postal_code: '33000',
    department: 'Gironde (33)',
    region: 'Nouvelle-Aquitaine',
    country: 'France',
    latitude: null,
    longitude: null,
    phone: null,
    website: null,
    years_of_experience: 15,
    insurance_status: 'not_submitted',
    verification_status: 'not_submitted',
    availability_status: 'limited',
    visibility_status: 'visible',
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    categories: [
      { slug: 'roofing', name: 'Roofing', name_fr: 'Couverture & Toiture' },
      { slug: 'insulation', name: 'Insulation', name_fr: 'Isolation thermique' },
    ],
  },
];

const DEMO_PROJECTS: PublicProjectItem[] = [
  {
    id: 'demo-proj-1',
    customer_id: 'demo-cust-1',
    category_id: 'renovation',
    title: 'Rénovation salle de bain 8 m² (Projet de démonstration)',
    description:
      'Exemple de projet : dépose baignoire, création douche à l’italienne, pose carrelage grand format et reprise plomberie.',
    city: 'Nantes',
    postal_code: '44000',
    department: 'Loire-Atlantique (44)',
    region: 'Pays de la Loire',
    country: 'France',
    latitude: null,
    longitude: null,
    budget_min: 5500,
    budget_max: 8500,
    budget_type: 'estimate',
    preferred_start_date: null,
    urgency: 'within_1_month',
    status: 'published',
    is_demo: true,
    published_at: new Date().toISOString(),
    expires_at: null,
    deleted_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: {
      slug: 'renovation',
      name: 'Renovation',
      name_fr: 'Rénovation complète',
    },
  },
  {
    id: 'demo-proj-2',
    customer_id: 'demo-cust-2',
    category_id: 'electrical',
    title: 'Remise aux normes tableau électrique T3 (Projet de démonstration)',
    description:
      'Exemple de projet : remplacement d’un tableau ancien par un tableau modulaire avec différentiels 30 mA et prise renforcée.',
    city: 'Toulouse',
    postal_code: '31000',
    department: 'Haute-Garonne (31)',
    region: 'Occitanie',
    country: 'France',
    latitude: null,
    longitude: null,
    budget_min: 1400,
    budget_max: 2400,
    budget_type: 'estimate',
    preferred_start_date: null,
    urgency: 'within_3_months',
    status: 'published',
    is_demo: true,
    published_at: new Date().toISOString(),
    expires_at: null,
    deleted_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: {
      slug: 'electrical',
      name: 'Electrical',
      name_fr: 'Électricité',
    },
  },
  {
    id: 'demo-proj-3',
    customer_id: 'demo-cust-3',
    category_id: 'insulation',
    title: 'Isolation des combles perdus 95 m² (Projet de démonstration)',
    description:
      'Exemple de projet : soufflage laine minérale ou ouate de cellulose R=7 dans combles accessibles.',
    city: 'Lille',
    postal_code: '59000',
    department: 'Nord (59)',
    region: 'Hauts-de-France',
    country: 'France',
    latitude: null,
    longitude: null,
    budget_min: 2500,
    budget_max: 4200,
    budget_type: 'estimate',
    preferred_start_date: null,
    urgency: 'flexible',
    status: 'published',
    is_demo: true,
    published_at: new Date().toISOString(),
    expires_at: null,
    deleted_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: {
      slug: 'insulation',
      name: 'Insulation',
      name_fr: 'Isolation thermique',
    },
  },
];

export async function getTradeCategories(): Promise<TradeCategory[]> {
  if (!isSupabaseConfigured()) {
    return INITIAL_TRADE_CATEGORIES.map((c, idx) => ({
      id: `cat-${idx + 1}`,
      name: c.nameEn,
      name_fr: c.nameFr,
      slug: c.slug,
      description: c.descriptionEn,
      description_fr: c.descriptionFr,
      icon: c.icon,
      parent_id: null,
      is_active: true,
      sort_order: c.sortOrder,
      created_at: '',
      updated_at: '',
    }));
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('trade_categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return INITIAL_TRADE_CATEGORIES.map((c, idx) => ({
        id: `cat-${idx + 1}`,
        name: c.nameEn,
        name_fr: c.nameFr,
        slug: c.slug,
        description: c.descriptionEn,
        description_fr: c.descriptionFr,
        icon: c.icon,
        parent_id: null,
        is_active: true,
        sort_order: c.sortOrder,
        created_at: '',
        updated_at: '',
      }));
    }

    return data;
  } catch {
    return [];
  }
}

export interface ProfessionalSearchParams {
  q?: string;
  trade?: string;
  location?: string;
  region?: string;
  availability?: string;
  page?: number;
  pageSize?: number;
}

export async function searchPublicProfessionals(
  params: ProfessionalSearchParams = {}
): Promise<{ items: PublicProfessionalItem[]; total: number; isDemoFallback: boolean }> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 12));

  if (!isSupabaseConfigured()) {
    let filtered = [...DEMO_PROFESSIONALS];
    if (params.trade) {
      filtered = filtered.filter((p) =>
        p.categories.some((c) => c.slug === params.trade)
      );
    }
    if (params.location) {
      const loc = params.location.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.city.toLowerCase().includes(loc) ||
          p.postal_code.includes(loc) ||
          p.department.toLowerCase().includes(loc) ||
          p.region.toLowerCase().includes(loc)
      );
    }
    if (params.region) {
      filtered = filtered.filter((p) => p.region === params.region);
    }
    if (params.availability) {
      filtered = filtered.filter(
        (p) => p.availability_status === params.availability
      );
    }
    if (params.q) {
      const q = params.q.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.business_name.toLowerCase().includes(q) ||
          p.business_description.toLowerCase().includes(q)
      );
    }
    return { items: filtered, total: filtered.length, isDemoFallback: true };
  }

  try {
    const supabase = await createClient();
    let query = supabase
      .from('professional_profiles')
      .select(
        `
        *,
        professional_categories (
          trade_categories (slug, name, name_fr)
        )
      `,
        { count: 'exact' }
      )
      .eq('visibility_status', 'visible');

    if (params.region) {
      query = query.eq('region', params.region);
    }
    if (params.availability) {
      query = query.eq('availability_status', params.availability);
    }
    if (params.location) {
      const loc = params.location.trim();
      query = query.or(
        `city.ilike.%${loc}%,postal_code.ilike.%${loc}%,department.ilike.%${loc}%`
      );
    }
    if (params.q) {
      const q = params.q.trim();
      query = query.or(
        `business_name.ilike.%${q}%,business_description.ilike.%${q}%`
      );
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, count, error } = await query
      .order('verification_status', { ascending: false })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error || !data || data.length === 0) {
      return {
        items: DEMO_PROFESSIONALS,
        total: DEMO_PROFESSIONALS.length,
        isDemoFallback: true,
      };
    }

    const items: PublicProfessionalItem[] = data.map((row: Record<string, unknown>) => {
      const rel = (row.professional_categories as Array<{ trade_categories: { slug: string; name: string; name_fr: string } | null }>) || [];
      const categories = rel
        .map((r) => r.trade_categories)
        .filter((c): c is { slug: string; name: string; name_fr: string } => Boolean(c));
      return {
        ...(row as unknown as ProfessionalProfile),
        categories,
      };
    });

    const filteredByTrade = params.trade
      ? items.filter((p) => p.categories.some((c) => c.slug === params.trade))
      : items;

    return {
      items: filteredByTrade,
      total: count ?? filteredByTrade.length,
      isDemoFallback: false,
    };
  } catch {
    return {
      items: DEMO_PROFESSIONALS,
      total: DEMO_PROFESSIONALS.length,
      isDemoFallback: true,
    };
  }
}

export async function getPublicProfessionalBySlug(
  slug: string
): Promise<PublicProfessionalItem | null> {
  const demoMatch = DEMO_PROFESSIONALS.find((p) => p.slug === slug);
  if (!isSupabaseConfigured()) {
    return demoMatch ?? null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('professional_profiles')
      .select(
        `
        *,
        professional_categories (
          trade_categories (slug, name, name_fr)
        )
      `
      )
      .eq('slug', slug)
      .eq('visibility_status', 'visible')
      .maybeSingle();

    if (error || !data) {
      return demoMatch ?? null;
    }

    const rel = (data.professional_categories as Array<{ trade_categories: { slug: string; name: string; name_fr: string } | null }>) || [];
    return {
      ...(data as ProfessionalProfile),
      categories: rel
        .map((r) => r.trade_categories)
        .filter((c): c is { slug: string; name: string; name_fr: string } => Boolean(c)),
    };
  } catch {
    return demoMatch ?? null;
  }
}

export interface ProjectSearchParams {
  trade?: string;
  location?: string;
  urgency?: string;
  budgetMax?: number;
  page?: number;
  pageSize?: number;
}

export async function searchPublicProjects(
  params: ProjectSearchParams = {}
): Promise<{ items: PublicProjectItem[]; total: number; isDemoFallback: boolean }> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 12));

  if (!isSupabaseConfigured()) {
    let filtered = [...DEMO_PROJECTS];
    if (params.trade) {
      filtered = filtered.filter((p) => p.category?.slug === params.trade);
    }
    if (params.location) {
      const loc = params.location.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.city.toLowerCase().includes(loc) ||
          p.postal_code.includes(loc) ||
          p.department.toLowerCase().includes(loc)
      );
    }
    if (params.urgency) {
      filtered = filtered.filter((p) => p.urgency === params.urgency);
    }
    return { items: filtered, total: filtered.length, isDemoFallback: true };
  }

  try {
    const supabase = await createClient();
    // Never select private customer details on public discovery
    let query = supabase
      .from('projects')
      .select(
        `
        id, category_id, title, description, city, postal_code, department, region, country,
        budget_min, budget_max, budget_type, preferred_start_date, urgency, status, is_demo, published_at, created_at, updated_at,
        trade_categories (slug, name, name_fr)
      `,
        { count: 'exact' }
      )
      .eq('status', 'published')
      .is('deleted_at', null);

    if (params.location) {
      const loc = params.location.trim();
      query = query.or(
        `city.ilike.%${loc}%,postal_code.ilike.%${loc}%,department.ilike.%${loc}%`
      );
    }
    if (params.urgency) {
      query = query.eq('urgency', params.urgency);
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, count, error } = await query
      .order('published_at', { ascending: false })
      .range(from, to);

    if (error || !data || data.length === 0) {
      return {
        items: DEMO_PROJECTS,
        total: DEMO_PROJECTS.length,
        isDemoFallback: true,
      };
    }

    const items: PublicProjectItem[] = data.map((row: Record<string, unknown>) => ({
      ...(row as unknown as Project),
      category: (row.trade_categories as { slug: string; name: string; name_fr: string } | null) ?? null,
    }));

    const filteredByTrade = params.trade
      ? items.filter((p) => p.category?.slug === params.trade)
      : items;

    return {
      items: filteredByTrade,
      total: count ?? filteredByTrade.length,
      isDemoFallback: false,
    };
  } catch {
    return {
      items: DEMO_PROJECTS,
      total: DEMO_PROJECTS.length,
      isDemoFallback: true,
    };
  }
}
