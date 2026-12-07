import { describe, it, expect } from 'vitest';
import { projectSchema, projectResponseSchema } from '@/lib/validation/project';
import { professionalProfileSchema } from '@/lib/validation/professional';

describe('Marketplace Zod validation', () => {
  const validUuid = '11111111-1111-4111-8111-111111111111';

  it('accepts valid French project input', () => {
    const res = projectSchema.safeParse({
      title: 'Rénovation cuisine complète',
      categoryId: validUuid,
      description: 'Dépose ancienne cuisine, plomberie, électricité et pose des nouveaux meubles.',
      city: 'Lyon',
      postalCode: '69003',
      department: 'Rhône (69)',
      region: 'Auvergne-Rhône-Alpes',
      budgetMin: 5000,
      budgetMax: 9000,
      budgetType: 'estimate',
      urgency: 'within_1_month',
      status: 'published',
    });
    expect(res.success).toBe(true);
  });

  it('rejects invalid French postal code or inverted budget range', () => {
    const res = projectSchema.safeParse({
      title: 'Rénovation cuisine',
      categoryId: validUuid,
      description: 'Description détaillée de plus de vingt caractères pour le chantier.',
      city: 'Lyon',
      postalCode: 'ABC',
      department: 'Rhône',
      region: 'Auvergne-Rhône-Alpes',
      budgetMin: 10000,
      budgetMax: 4000,
    });
    expect(res.success).toBe(false);
  });

  it('validates professional profile with SIRET and multiple categories', () => {
    const res = professionalProfileSchema.safeParse({
      businessName: 'Martin Plomberie SARL',
      businessDescription: 'Entreprise spécialisée en plomberie et chauffage en Île-de-France.',
      businessType: 'sarl',
      siret: '12345678900012',
      siren: '123456789',
      city: 'Paris',
      postalCode: '75011',
      department: 'Paris (75)',
      region: 'Île-de-France',
      categoryIds: [validUuid],
    });
    expect(res.success).toBe(true);
  });

  it('rejects short project response messages', () => {
    const res = projectResponseSchema.safeParse({
      projectId: validUuid,
      message: 'Trop court',
    });
    expect(res.success).toBe(false);
  });
});
