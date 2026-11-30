export type Origin = 'crafted' | 'source';

export type Specimen = {
  id: string;
  no: number;
  origin: Origin;
  originLabel: string;
  family: string;
  familyTitle: string;
  familyEn: string;
  category: string;
  categoryTitle: string;
  variety: string;
  varietyLabel: string;
  material: string;
  materialLabel: string;
  title: string;
  en: string;
  subtitle: string;
  note: string;
  prompt: string;
  tags: string[];
  thumb: string;
  preview: string;
  license: string;
  sourceUrl: string;
  library: string;
  libraryLabel: string;
  deps?: number;
  search: string;
};

export type SpecimenMeta = {
  total: number;
  crafted: number;
  source: number;
  categories: Record<string, number>;
  libraries: Record<string, number>;
  generatedAt: string;
};
