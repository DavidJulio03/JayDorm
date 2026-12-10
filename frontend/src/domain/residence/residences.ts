import { z } from 'zod';

export const RESIDENCE_IDS = [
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
] as const;

export type ResidenceId = (typeof RESIDENCE_IDS)[number];
export type ResidenceCategory = 'traditional' | 'apartment' | 'independent' | 'flexible';

export interface ResidenceHall {
  id: ResidenceId;
  name: string;
  shortName: string;
  category: ResidenceCategory;
  description: string;
}

export const residenceIdSchema = z.enum(RESIDENCE_IDS);

export const ETOWN_RESIDENCES: readonly ResidenceHall[] = [
  {
    id: 'brinser',
    name: 'Brinser Residence Hall',
    shortName: 'Brinser Hall',
    category: 'traditional',
    description: 'Traditional coed rooms and select upperclassmen suite options.',
  },
  {
    id: 'founders',
    name: 'Founders Residence Hall',
    shortName: 'Founders Hall',
    category: 'traditional',
    description: 'Central residence hall with community lounges and living-learning floors.',
  },
  {
    id: 'myer',
    name: 'Myer Residence Hall',
    shortName: 'Myer Hall',
    category: 'traditional',
    description: 'Scenic views overlooking The Dell with close-knit hall culture.',
  },
  {
    id: 'ober',
    name: 'Ober Residence Hall',
    shortName: 'Ober Hall',
    category: 'traditional',
    description: 'Classic undergraduate hall near core academic buildings.',
  },
  {
    id: 'royer',
    name: 'Royer Residence Hall',
    shortName: 'Royer Hall',
    category: 'traditional',
    description: 'Traditional undergraduate hall with quiet and social floor options.',
  },
  {
    id: 'schlosser',
    name: 'Schlosser Residence Hall',
    shortName: 'Schlosser Hall',
    category: 'traditional',
    description: 'Welcoming first-year and honors community living spaces.',
  },
  {
    id: 'hackman',
    name: 'Vera Hackman Apartments',
    shortName: 'Vera Hackman',
    category: 'apartment',
    description: 'Upperclassmen apartments with full kitchens and shared living spaces.',
  },
  {
    id: 'quads',
    name: 'Schreiber Quadrangle (The Quads)',
    shortName: 'The Quads',
    category: 'apartment',
    description: 'Townhouse-style independent living units for upperclassmen groups.',
  },
  {
    id: 'campus-houses',
    name: 'Campus Houses',
    shortName: 'Campus Houses',
    category: 'independent',
    description: 'College-owned furnished houses offering independent residential living.',
  },
  {
    id: 'no-preference',
    name: 'Open / No Preference',
    shortName: 'No Preference',
    category: 'flexible',
    description: 'Flexible on campus housing placement and open to roommate suggestions.',
  },
];

const RESIDENCE_MAP: ReadonlyMap<ResidenceId, ResidenceHall> = new Map(
  ETOWN_RESIDENCES.map((residence) => [residence.id, residence]),
);

export function getResidenceById(id: ResidenceId): ResidenceHall {
  const residence = RESIDENCE_MAP.get(id);
  if (!residence) {
    throw new Error(`Unknown Elizabethtown College residence: ${id}`);
  }
  return residence;
}

export function getResidenceLabel(id: ResidenceId): string {
  return getResidenceById(id).name;
}

export function normalizePreferredResidences(ids: readonly ResidenceId[]): ResidenceId[] {
  const specificUnique: ResidenceId[] = [];
  for (const id of ids) {
    if (id !== 'no-preference' && !specificUnique.includes(id)) {
      specificUnique.push(id);
    }
    if (specificUnique.length === 3) {
      break;
    }
  }
  return specificUnique.length > 0 ? specificUnique : ['no-preference'];
}
