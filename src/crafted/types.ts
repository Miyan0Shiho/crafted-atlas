import type { CSSProperties } from 'react';

export type CraftedProps = {
  /** one of the five behaviour keys in the family meta */
  variant: string;
  /** one of the family's two material keys */
  tone: string;
  /** true when the visitor asked for reduced motion */
  reduced: boolean;
  /** stable number for tiny procedural differences */
  seed: number;
};

export type FamilyMeta = {
  id: string;
  title: string;
  en: string;
  category: string;
  categoryTitle: string;
  description: string;
  behaviors: { key: string; label: string }[];
  materials: { key: string; label: string; en: string; note: string }[];
  tags: string[];
};

export type MaterialStyle = CSSProperties & Record<`--c-${string}`, string>;
