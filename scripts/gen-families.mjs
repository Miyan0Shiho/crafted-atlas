import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAMILIES, CATEGORIES, MATERIALS, BEHAVIOURS } from './family-matrix.mjs';
import { SHIPPED_FAMILIES } from './shipped-families.mjs';

const SHIPPED = new Set(SHIPPED_FAMILIES);

const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(root, '..');
const familiesDir = path.join(project, 'src/crafted/families');
const dataDir = path.join(project, 'src/data');
fs.mkdirSync(familiesDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

const records = [];
const familyMetas = [];
const missingLabels = new Set();

for (const family of FAMILIES) {
  const dir = path.join(familiesDir, family.id);
  fs.mkdirSync(dir, { recursive: true });
  const behaviors = family.behaviors.map((key) => {
    if (!BEHAVIOURS[key]) missingLabels.add(key);
    return { key, label: BEHAVIOURS[key] || key };
  });
  const materials = family.materials.map((key) => ({
    key,
    label: MATERIALS[key]?.label || key,
    en: MATERIALS[key]?.en || key,
    note: MATERIALS[key]?.note || '',
  }));
  const meta = {
    id: family.id,
    title: family.title,
    en: family.en,
    category: family.category,
    categoryTitle: CATEGORIES[family.category]?.title || family.category,
    description: family.description,
    behaviors,
    materials,
    tags: family.tags,
  };
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n');
  familyMetas.push(meta);
  if (!SHIPPED.has(family.id)) continue;
  fs.mkdirSync(path.join(project, 'docs'), { recursive: true });
  for (const behavior of behaviors) {
    for (const material of materials) {
      records.push({
        id: 'crafted--' + family.id + '--' + behavior.key + '--' + material.key,
        family: family.id,
        familyTitle: family.title,
        familyEn: family.en,
        category: family.category,
        categoryTitle: meta.categoryTitle,
        variety: behavior.key,
        varietyLabel: behavior.label,
        material: material.key,
        materialLabel: material.label,
        title: family.title + ' / ' + behavior.label,
        en: family.en + ' / ' + behavior.label,
        subtitle: material.label,
        note: family.description,
        prompt:
          '用 crafted-design 做一件「' + family.title + '」的「' + behavior.label + '」版本：' +
          family.description +
          ' 表面使用' + material.label + '（' + material.note + '）。要求可用键盘操作，支持减少动态，并在 390px 宽度下成立。',
        tags: family.tags,
        origin: 'crafted',
      });
    }
  }
}

records.sort((a, b) => a.family.localeCompare(b.family) || a.variety.localeCompare(b.variety) || a.material.localeCompare(b.material));
records.forEach((record, index) => { record.no = index + 1; });

fs.writeFileSync(path.join(dataDir, 'family-meta.json'), JSON.stringify(familyMetas, null, 2) + '\n');
fs.writeFileSync(path.join(dataDir, 'crafted-catalog.json'), JSON.stringify({ generatedAt: new Date().toISOString(), total: records.length, records }, null, 2) + '\n');

const batches = [];
const size = 5;
for (let i = 0; i < FAMILIES.length; i += size) batches.push(FAMILIES.slice(i, i + size).map((f) => f.id));
const doc = ['# Family implementation batches', '', 'Each batch is five families. One agent owns one batch. Do not edit shared files.', ''];
batches.forEach((batch, index) => {
  doc.push('## Batch ' + (index + 1), '', ...batch.map((id) => '- ' + id), '');
});
fs.writeFileSync(path.join(project, 'docs/FAMILY_BATCHES.md'), doc.join('\n'));
console.log('families', FAMILIES.length, 'editions', records.length, 'batches', batches.length);
if (missingLabels.size) console.log('missing behavior labels', [...missingLabels]);
