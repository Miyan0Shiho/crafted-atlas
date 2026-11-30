import raw from '../data/specimens.json';
import librariesRaw from '../data/libraries.json';
import type { Specimen, SpecimenMeta } from './types';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const withBase = (path: string) => (path.startsWith('/') ? BASE + path : path);

export const specimens = (raw.records as Specimen[]).map((record) => ({
  ...record,
  thumb: withBase(record.thumb),
  preview: withBase(record.preview),
}));
export const specimenMeta = raw.meta as SpecimenMeta;
export const libraries = librariesRaw as Record<string, { label: string; license: string; url: string; accent: string }>;

export const byId = new Map(specimens.map((record) => [record.id, record]));

export function getSpecimen(id: string | undefined): Specimen | undefined {
  return id ? byId.get(id) : undefined;
}

export function neighbours(id: string) {
  const index = specimens.findIndex((record) => record.id === id);
  if (index < 0) return { prev: undefined, next: undefined };
  return {
    prev: specimens[(index - 1 + specimens.length) % specimens.length],
    next: specimens[(index + 1) % specimens.length],
  };
}

export const HOME_FEATURED = [
  'crafted--type-variable-type--weight--paper',
  'crafted--surface-glass--lens--noir',
  'crafted--motion-reorder-list--drag--paper',
];

export const ROUTE_IDS = [
  'crafted--type-variable-type--weight--paper',
  'crafted--type-kinetic-text--pointer--paper',
  'crafted--surface-glass--lens--noir',
  'crafted--surface-dither--threshold--dither',
  'crafted--surface-grain--film--noir',
  'crafted--motion-reorder-list--drag--paper',
  'crafted--motion-carousel--snap--signal',
  'crafted--overlays-command--palette--noir',
  'crafted--instruments-radial-picker--orbit--signal',
  'crafted--instruments-glass-lens--lens--noir',
];

export const routeSpecimens = ROUTE_IDS.map(getSpecimen).filter(Boolean) as Specimen[];
export const featuredSpecimens = HOME_FEATURED.map(getSpecimen).filter(Boolean) as Specimen[];

export function formatCount(n: number) {
  return n.toLocaleString('en-US');
}
