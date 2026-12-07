export const SUPPORTED_LOCALES = ['fr', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: SupportedLocale = 'fr';

/**
 * Single Professional Subscription Plan.
 * Business rule: Exactly one subscription plan at EUR 35.00/month.
 * Do not add Basic, Pro, Premium, or Enterprise tiers.
 */
export const PROFESSIONAL_SUBSCRIPTION_PLAN = {
  slug: 'professional',
  name: 'Professional',
  priceEur: 35.0,
  currency: 'EUR',
  billingInterval: 'month' as const,
} as const;

export interface TradeCategorySeed {
  slug: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  icon: string;
  sortOrder: number;
}

export const INITIAL_TRADE_CATEGORIES: TradeCategorySeed[] = [
  {
    slug: 'plumbing',
    nameEn: 'Plumbing',
    nameFr: 'Plomberie',
    descriptionEn: 'Pipework, leaks, bathrooms, water heaters, and sanitary installations.',
    descriptionFr: 'Tuyauterie, fuites, salles de bain, chauffe-eau et installations sanitaires.',
    icon: 'Wrench',
    sortOrder: 1,
  },
  {
    slug: 'electrical',
    nameEn: 'Electrical',
    nameFr: 'Électricité',
    descriptionEn: 'Wiring, electrical panels, lighting, EV chargers, and NF C 15-100 compliance.',
    descriptionFr: 'Câblage, tableaux électriques, éclairage, bornes de recharge et mise aux normes.',
    icon: 'Zap',
    sortOrder: 2,
  },
  {
    slug: 'painting',
    nameEn: 'Painting',
    nameFr: 'Peinture',
    descriptionEn: 'Interior and exterior painting, facade coatings, and decorative finishes.',
    descriptionFr: 'Peinture intérieure et extérieure, ravalement de façade et finitions.',
    icon: 'Paintbrush',
    sortOrder: 3,
  },
  {
    slug: 'tiling',
    nameEn: 'Tiling',
    nameFr: 'Carrelage',
    descriptionEn: 'Floor and wall tiling, natural stone, mosaics, and waterproofing.',
    descriptionFr: 'Pose de carrelage sol et mur, pierre naturelle, mosaïque et étanchéité.',
    icon: 'Grid3X3',
    sortOrder: 4,
  },
  {
    slug: 'carpentry',
    nameEn: 'Carpentry',
    nameFr: 'Menuiserie & Charpente',
    descriptionEn: 'Custom woodwork, timber framing, staircases, and cabinetry.',
    descriptionFr: 'Menuiserie sur mesure, charpente bois, escaliers et agencement.',
    icon: 'Hammer',
    sortOrder: 5,
  },
  {
    slug: 'roofing',
    nameEn: 'Roofing',
    nameFr: 'Couverture & Toiture',
    descriptionEn: 'Roofing tiles, slate, zinc work, gutters, and roof waterproofing.',
    descriptionFr: 'Couverture tuiles, ardoise, zinguerie, gouttières et étanchéité toiture.',
    icon: 'Home',
    sortOrder: 6,
  },
  {
    slug: 'masonry',
    nameEn: 'Masonry',
    nameFr: 'Maçonnerie',
    descriptionEn: 'Structural walls, foundations, extensions, concrete, and stone masonry.',
    descriptionFr: 'Gros œuvre, fondations, extensions, béton et maçonnerie pierre.',
    icon: 'BrickWall',
    sortOrder: 7,
  },
  {
    slug: 'renovation',
    nameEn: 'Renovation',
    nameFr: 'Rénovation complète',
    descriptionEn: 'Full apartment, house, kitchen, and bathroom renovation projects.',
    descriptionFr: 'Rénovation complète d’appartement, maison, cuisine et salle de bain.',
    icon: 'Building2',
    sortOrder: 8,
  },
  {
    slug: 'heating-air-conditioning',
    nameEn: 'Heating and air conditioning',
    nameFr: 'Chauffage & Climatisation',
    descriptionEn: 'Heat pumps, boilers, underfloor heating, and reversible air conditioning.',
    descriptionFr: 'Pompes à chaleur, chaudières, plancher chauffant et climatisation réversible.',
    icon: 'Thermometer',
    sortOrder: 9,
  },
  {
    slug: 'flooring',
    nameEn: 'Flooring',
    nameFr: 'Revêtements de sol',
    descriptionEn: 'Hardwood parquet, laminate, vinyl, resin, and screed preparation.',
    descriptionFr: 'Parquet massif, stratifié, sol souple, résine et ragréage.',
    icon: 'Layers',
    sortOrder: 10,
  },
  {
    slug: 'plastering-drywall',
    nameEn: 'Plastering and drywall',
    nameFr: 'Plâtrerie & Plaquisterie',
    descriptionEn: 'Partitions, false ceilings, plastering, and acoustic linings.',
    descriptionFr: 'Cloisons, faux plafonds, enduits et doublages acoustiques.',
    icon: 'SquareStack',
    sortOrder: 11,
  },
  {
    slug: 'windows-doors',
    nameEn: 'Windows and doors',
    nameFr: 'Fenêtres & Portes',
    descriptionEn: 'Double glazing, bay windows, shutters, and armoured entry doors.',
    descriptionFr: 'Double vitrage, baies vitrées, volets et portes d’entrée.',
    icon: 'DoorOpen',
    sortOrder: 12,
  },
  {
    slug: 'insulation',
    nameEn: 'Insulation',
    nameFr: 'Isolation thermique',
    descriptionEn: 'Attic, interior, and exterior thermal insulation for energy efficiency.',
    descriptionFr: 'Isolation des combles, par l’intérieur (ITI) et par l’extérieur (ITE).',
    icon: 'ShieldCheck',
    sortOrder: 13,
  },
  {
    slug: 'landscaping',
    nameEn: 'Landscaping',
    nameFr: 'Aménagement extérieur',
    descriptionEn: 'Terraces, paving, fencing, retaining walls, and garden structures.',
    descriptionFr: 'Terrasses, dallage, clôtures, murets et aménagements extérieurs.',
    icon: 'Trees',
    sortOrder: 14,
  },
  {
    slug: 'general-construction',
    nameEn: 'General construction',
    nameFr: 'Construction générale',
    descriptionEn: 'Multi-trade site coordination, new builds, and structural works.',
    descriptionFr: 'Tous corps d’état, construction neuve et coordination de chantier.',
    icon: 'HardHat',
    sortOrder: 15,
  },
];

export const FRENCH_REGIONS = [
  'Auvergne-Rhône-Alpes',
  'Bourgogne-Franche-Comté',
  'Bretagne',
  'Centre-Val de Loire',
  'Corse',
  'Grand Est',
  'Hauts-de-France',
  'Île-de-France',
  'Normandie',
  'Nouvelle-Aquitaine',
  'Occitanie',
  'Pays de la Loire',
  'Provence-Alpes-Côte d’Azur',
  'Outre-mer',
] as const;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
