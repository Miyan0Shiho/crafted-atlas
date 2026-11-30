import type { Lang } from './i18n';

export type GroupId = 'all' | 'type' | 'surface' | 'motion' | 'response' | 'composition';

export const GROUPS: Array<{ id: GroupId; zh: string; en: string }> = [
  { id: 'all', zh: '全部', en: 'All' },
  { id: 'type', zh: '文字', en: 'Type' },
  { id: 'surface', zh: '表面', en: 'Surface' },
  { id: 'motion', zh: '动效', en: 'Motion' },
  { id: 'response', zh: '回应', en: 'Response' },
  { id: 'composition', zh: '构图', en: 'Composition' },
];

export function groupForCategory(category: string): GroupId {
  if (category === 'type') return 'type';
  if (category === 'surface' || category === 'instruments') return 'surface';
  if (category === 'motion') return 'motion';
  if (category === 'sections' || category === 'cards' || category === 'data') return 'composition';
  return 'response';
}

export function groupLabel(id: GroupId, lang: Lang) {
  const group = GROUPS.find((item) => item.id === id);
  return group ? group[lang === 'zh' ? 'zh' : 'en'] : id;
}
