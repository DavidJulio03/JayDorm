import { describe, expect, it } from 'vitest';
import {
  ETOWN_RESIDENCES,
  RESIDENCE_IDS,
  getResidenceById,
  getResidenceLabel,
  normalizePreferredResidences,
  residenceIdSchema,
} from '@/domain/residence';

describe('domain/residence: Elizabethtown College catalog', () => {
  it('exposes the 10 canonical Etown residence options with metadata', () => {
    expect(RESIDENCE_IDS).toEqual([
      'brinser',
      'founders',
      'myer',
      'ober',
      'royer',
      'schlosser',
      'hackman',
      'quads',
      'campus-houses',
      'no-preference',
    ]);
    expect(ETOWN_RESIDENCES).toHaveLength(10);

    for (const residence of ETOWN_RESIDENCES) {
      expect(residence.name.length).toBeGreaterThan(0);
      expect(residence.shortName.length).toBeGreaterThan(0);
      expect(residence.description.trim().length).toBeGreaterThan(0);
      expect(['traditional', 'apartment', 'independent', 'flexible']).toContain(residence.category);
    }
  });

  it('validates canonical residence IDs and rejects unknown values', () => {
    expect(residenceIdSchema.parse('myer')).toBe('myer');
    expect(residenceIdSchema.parse('quads')).toBe('quads');
    expect(() => residenceIdSchema.parse('unknown-hall')).toThrow();
    expect(() => residenceIdSchema.parse('')).toThrow();
  });

  it('looks up residence details and display labels by ID', () => {
    const myer = getResidenceById('myer');
    expect(myer.name).toBe('Myer Residence Hall');
    expect(myer.category).toBe('traditional');

    expect(getResidenceLabel('quads')).toBe('Schreiber Quadrangle (The Quads)');
    expect(getResidenceLabel('no-preference')).toBe('Open / No Preference');
  });

  it('normalizes preferred residences preserving order, uniqueness, and max 3 limit', () => {
    expect(normalizePreferredResidences(['myer', 'founders', 'myer'])).toEqual([
      'myer',
      'founders',
    ]);
    expect(normalizePreferredResidences(['myer', 'founders', 'brinser', 'ober'])).toEqual([
      'myer',
      'founders',
      'brinser',
    ]);
    expect(normalizePreferredResidences([])).toEqual(['no-preference']);
    expect(normalizePreferredResidences(['no-preference'])).toEqual(['no-preference']);
    expect(normalizePreferredResidences(['myer', 'no-preference', 'founders'])).toEqual([
      'myer',
      'founders',
    ]);
  });
});
