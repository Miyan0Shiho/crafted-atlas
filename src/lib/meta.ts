import rawMeta from '../data/meta.json';
import librariesRaw from '../data/libraries.json';

export const specimenMeta = rawMeta as {
  generatedAt: string;
  total: number;
  crafted: number;
  source: number;
  categories: Record<string, number>;
  libraries: Record<string, number>;
};

export const libraries = librariesRaw as Record<string, { label: string; license: string; url: string; accent: string }>;

export function formatCount(n: number) {
  return n.toLocaleString('en-US');
}
