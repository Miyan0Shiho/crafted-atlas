import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(root, '..');
const archive = JSON.parse(fs.readFileSync(path.join(project, 'preview/library/archive.json'), 'utf8'));

const QUOTAS = {
  reactbits: 215,
  'cult-ui': 140,
  smoothui: 150,
  magicui: 100,
  kokonut: 70,
  'motion-primitives': 25,
  motif: 30,
};
const TOTAL = Object.values(QUOTAS).reduce((a, b) => a + b, 0);

const isDemo = (i) => /demo|example/i.test(i.name) || /demo|example/i.test(i.title || '');
const score = (i) => (i.verified ? 100 : 0) + (i.thumb ? 20 : 0) + (i.tight ? 8 : 0) + (i.runs ? 4 : 0) - Math.min(i.deps || 0, 20);

function selectLibrary(lib, quota) {
  const pool = archive.items.filter((i) => i.lib === lib && i.verified && i.thumb);
  const nonDemo = pool.filter((i) => !isDemo(i)).sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
  const demo = pool.filter((i) => isDemo(i)).sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
  const buckets = new Map();
  for (const item of nonDemo) {
    if (!buckets.has(item.cat)) buckets.set(item.cat, []);
    buckets.get(item.cat).push(item);
  }
  const cats = [...buckets.keys()].sort();
  const picked = [];
  const used = new Set();
  let progress = true;
  while (picked.length < quota && progress) {
    progress = false;
    for (const cat of cats) {
      const list = buckets.get(cat);
      while (list.length && used.has(list[0].id)) list.shift();
      const next = list.shift();
      if (next && picked.length < quota) {
        picked.push(next);
        used.add(next.id);
        progress = true;
      }
    }
  }
  for (const item of demo) {
    if (picked.length >= quota) break;
    if (!used.has(item.id)) {
      picked.push(item);
      used.add(item.id);
    }
  }
  return picked;
}

const selected = Object.entries(QUOTAS).flatMap(([lib, quota]) => selectLibrary(lib, quota));

const records = selected.map((i, index) => ({
  id: i.id,
  no: index + 1,
  lib: i.lib,
  name: i.name,
  title: i.zhName || i.zh || i.title || i.name,
  en: i.title || i.name,
  description: i.zh || i.desc || '',
  descriptionEn: i.desc || '',
  category: i.cat,
  kind: i.kind,
  tags: i.tags || [],
  variants: i.variants,
  thumbSource: 'preview/library/shots/' + i.id + '.png',
  entry: 'preview/library/entries/' + i.id + '.tsx',
  source: (i.variants && i.variants[0] && i.variants[0].source) || '',
  deps: i.deps || 0,
}));

fs.mkdirSync(path.join(project, 'src/data'), { recursive: true });
fs.writeFileSync(
  path.join(project, 'src/data/source-selection.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), total: TOTAL, records }, null, 2) + '\n',
);
console.log('selected', records.length, 'of', TOTAL);
for (const lib of Object.keys(QUOTAS)) {
  console.log(lib, records.filter((r) => r.lib === lib).length);
}
const cats = {};
for (const r of records) cats[r.category] = (cats[r.category] || 0) + 1;
console.log('categories', cats);
