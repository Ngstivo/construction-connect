-- Construction Connect v2.0 — Production-Safe Seed Data
-- Seeds the 15 initial trade categories and the single EUR 35.00/month Professional plan.

insert into public.trade_categories (slug, name, name_fr, description, description_fr, icon, sort_order)
values
  ('plumbing', 'Plumbing', 'Plomberie', 'Pipework, leaks, bathrooms, water heaters, and sanitary installations.', 'Tuyauterie, fuites, salles de bain, chauffe-eau et installations sanitaires.', 'Wrench', 1),
  ('electrical', 'Electrical', 'Électricité', 'Wiring, electrical panels, lighting, EV chargers, and NF C 15-100 compliance.', 'Câblage, tableaux électriques, éclairage, bornes de recharge et mise aux normes.', 'Zap', 2),
  ('painting', 'Painting', 'Peinture', 'Interior and exterior painting, facade coatings, and decorative finishes.', 'Peinture intérieure et extérieure, ravalement de façade et finitions.', 'Paintbrush', 3),
  ('tiling', 'Tiling', 'Carrelage', 'Floor and wall tiling, natural stone, mosaics, and waterproofing.', 'Pose de carrelage sol et mur, pierre naturelle, mosaïque et étanchéité.', 'Grid3X3', 4),
  ('carpentry', 'Carpentry', 'Menuiserie & Charpente', 'Custom woodwork, timber framing, staircases, and cabinetry.', 'Menuiserie sur mesure, charpente bois, escaliers et agencement.', 'Hammer', 5),
  ('roofing', 'Roofing', 'Couverture & Toiture', 'Roofing tiles, slate, zinc work, gutters, and roof waterproofing.', 'Couverture tuiles, ardoise, zinguerie, gouttières et étanchéité toiture.', 'Home', 6),
  ('masonry', 'Masonry', 'Maçonnerie', 'Structural walls, foundations, extensions, concrete, and stone masonry.', 'Gros œuvre, fondations, extensions, béton et maçonnerie pierre.', 'BrickWall', 7),
  ('renovation', 'Renovation', 'Rénovation complète', 'Full apartment, house, kitchen, and bathroom renovation projects.', 'Rénovation complète d’appartement, maison, cuisine et salle de bain.', 'Building2', 8),
  ('heating-air-conditioning', 'Heating and air conditioning', 'Chauffage & Climatisation', 'Heat pumps, boilers, underfloor heating, and reversible air conditioning.', 'Pompes à chaleur, chaudières, plancher chauffant et climatisation réversible.', 'Thermometer', 9),
  ('flooring', 'Flooring', 'Revêtements de sol', 'Hardwood parquet, laminate, vinyl, resin, and screed preparation.', 'Parquet massif, stratifié, sol souple, résine et ragréage.', 'Layers', 10),
  ('plastering-drywall', 'Plastering and drywall', 'Plâtrerie & Plaquisterie', 'Partitions, false ceilings, plastering, and acoustic linings.', 'Cloisons, faux plafonds, enduits et doublages acoustiques.', 'SquareStack', 11),
  ('windows-doors', 'Windows and doors', 'Fenêtres & Portes', 'Double glazing, bay windows, shutters, and armoured entry doors.', 'Double vitrage, baies vitrées, volets et portes d’entrée.', 'DoorOpen', 12),
  ('insulation', 'Insulation', 'Isolation thermique', 'Attic, interior, and exterior thermal insulation for energy efficiency.', 'Isolation des combles, par l’intérieur (ITI) et par l’extérieur (ITE).', 'ShieldCheck', 13),
  ('landscaping', 'Landscaping', 'Aménagement extérieur', 'Terraces, paving, fencing, retaining walls, and garden structures.', 'Terrasses, dallage, clôtures, murets et aménagements extérieurs.', 'Trees', 14),
  ('general-construction', 'General construction', 'Construction générale', 'Multi-trade site coordination, new builds, and structural works.', 'Tous corps d’état, construction neuve et coordination de chantier.', 'HardHat', 15)
on conflict (slug) do update set
  name = excluded.name,
  name_fr = excluded.name_fr,
  description = excluded.description,
  description_fr = excluded.description_fr,
  icon = excluded.icon,
  sort_order = excluded.sort_order;

-- Seed exactly ONE active Professional subscription plan at EUR 35.00/month
insert into public.subscription_plans (name, slug, price_eur, billing_interval, features, is_active)
values (
  'Professional',
  'professional',
  35.00,
  'month',
  '[
    "Professional business profile",
    "Multiple construction categories",
    "Multiple service areas",
    "Professional service listings",
    "Portfolio and project photographs",
    "Access to eligible customer project opportunities",
    "Submit quotations and responses",
    "Communicate directly with customers",
    "Enhanced directory visibility",
    "Business activity statistics",
    "Professional dashboard",
    "Availability management",
    "Verification application",
    "Notifications",
    "Subscription and billing management"
  ]'::jsonb,
  true
)
on conflict (slug) do update set
  name = excluded.name,
  price_eur = 35.00,
  billing_interval = 'month',
  features = excluded.features,
  is_active = true;
