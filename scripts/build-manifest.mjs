import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(root, '..');
const dataDir = path.join(project, 'src/data');
const crafted = JSON.parse(fs.readFileSync(path.join(dataDir, 'crafted-catalog.json'), 'utf8'));
const source = JSON.parse(fs.readFileSync(path.join(dataDir, 'source-selection.json'), 'utf8'));

const CATEGORY_LABELS = {
  actions: '操作', inputs: '输入', navigation: '导航', overlays: '弹层', feedback: '反馈',
  data: '数据', cards: '卡片', sections: '区块', ai: 'AI 界面', type: '文字',
  motion: '动效', surface: '表面', instruments: '仪器',
};
const SOURCE_CATEGORY = {
  button: 'actions', form: 'inputs', nav: 'navigation', overlay: 'overlays', feedback: 'feedback',
  data: 'data', display: 'cards', layout: 'sections', ai: 'ai', text: 'type', motion: 'motion',
  media: 'surface', backdrop: 'surface', other: 'sections',
};
const LIBRARIES = {
  reactbits: { label: 'React Bits', license: 'MIT + Commons Clause', url: 'https://reactbits.dev', accent: '#ff4a1c' },
  'cult-ui': { label: 'Cult UI', license: 'MIT', url: 'https://www.cult-ui.com', accent: '#111111' },
  smoothui: { label: 'SmoothUI', license: 'MIT', url: 'https://smoothui.dev', accent: '#2b6cff' },
  magicui: { label: 'Magic UI', license: 'MIT', url: 'https://magicui.design', accent: '#7c3aed' },
  kokonut: { label: 'Kokonut UI', license: 'MIT', url: 'https://kokonutui.com', accent: '#0f766e' },
  'motion-primitives': { label: 'Motion Primitives', license: 'MIT', url: 'https://motion-primitives.com', accent: '#111111' },
  motif: { label: 'Motif', license: 'MIT', url: 'https://motif.sweetretry.com', accent: '#b45309' },
};

const craftedRecords = crafted.records.map((r) => ({
  ...r,
  origin: 'crafted',
  originLabel: 'CRAFTED',
  categoryLabel: CATEGORY_LABELS[r.category] || r.category,
  thumb: '/thumbs/' + r.id + '.webp',
  preview: '/craft-preview.html?id=' + encodeURIComponent(r.id),
  license: 'MIT (this site)',
  sourceUrl: '',
  library: '',
  libraryLabel: 'CRAFTED ATLAS',
  search: [r.title, r.en, r.note, r.familyTitle, r.varietyLabel, r.materialLabel, ...(r.tags || [])].join(' '),
}));

const sourceRecords = source.records.map((r) => {
  const category = SOURCE_CATEGORY[r.category] || 'sections';
  const lib = LIBRARIES[r.lib] || { label: r.lib, license: 'see source', url: '', accent: '#111' };
  return {
    id: r.id,
    no: 0,
    origin: 'source',
    originLabel: 'REWRITTEN',
    family: 'source-' + r.lib,
    familyTitle: r.name,
    familyEn: r.en,
    category,
    categoryTitle: CATEGORY_LABELS[category] || category,
    variety: 'source',
    varietyLabel: r.kind || '组件',
    material: r.lib,
    materialLabel: lib.label,
    title: r.title || r.en || r.name,
    en: r.en || r.name,
    subtitle: lib.label,
    note: r.description || r.descriptionEn || '',
    prompt: '把 ' + lib.label + ' 的「' + (r.en || r.name) + '」重写为 CRAFTED ATLAS 的标本：保留原有交互，替换为本站 token、字体和表面，补齐键盘、减少动态与 390px 适配。',
    tags: r.tags || [],
    thumb: '/thumbs/' + r.id + '.webp',
    preview: '/preview.html?id=' + encodeURIComponent(r.id),
    license: lib.license,
    sourceUrl: lib.url,
    library: r.lib,
    libraryLabel: lib.label,
    deps: r.deps || 0,
    search: [r.title, r.en, r.description, r.descriptionEn, r.name, lib.label, ...(r.tags || [])].join(' '),
  };
});

const combined = [...craftedRecords, ...sourceRecords];
// Group by category, then interleave crafted and rewritten so the atlas never
// opens with a wall of one origin.
const ORDER = ['actions','inputs','navigation','overlays','feedback','data','cards','sections','ai','type','motion','surface','instruments'];
const grouped = new Map();
for (const record of combined) {
  if (!grouped.has(record.category)) grouped.set(record.category, []);
  grouped.get(record.category).push(record);
}
const ordered = [];
for (const category of [...ORDER, ...[...grouped.keys()].filter((key) => !ORDER.includes(key))]) {
  const list = grouped.get(category);
  if (!list) continue;
  const craftedList = list.filter((r) => r.origin === 'crafted').sort((a, b) => a.title.localeCompare(b.title));
  const sourceList = list.filter((r) => r.origin === 'source').sort((a, b) => a.title.localeCompare(b.title));
  let ci = 0;
  let si = 0;
  while (ci < craftedList.length || si < sourceList.length) {
    if (ci < craftedList.length) ordered.push(craftedList[ci++]);
    if (si < sourceList.length) ordered.push(sourceList[si++]);
  }
}
ordered.forEach((record, index) => { record.no = index + 1; });
const all = ordered;

const counts = {
  total: all.length,
  crafted: all.filter((r) => r.origin === 'crafted').length,
  source: all.filter((r) => r.origin === 'source').length,
  categories: Object.fromEntries(Object.keys(CATEGORY_LABELS).map((key) => [key, all.filter((r) => r.category === key).length])),
  libraries: Object.fromEntries(Object.keys(LIBRARIES).map((key) => [key, all.filter((r) => r.library === key).length])),
};
const meta = { generatedAt: new Date().toISOString(), ...counts };
fs.writeFileSync(path.join(dataDir, 'specimens.json'), JSON.stringify({ meta, records: all }, null, 2) + '\n');
fs.writeFileSync(path.join(dataDir, 'libraries.json'), JSON.stringify(LIBRARIES, null, 2) + '\n');
console.log(JSON.stringify(meta, null, 2));
