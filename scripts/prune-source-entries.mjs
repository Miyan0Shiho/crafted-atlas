import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(root, '..');
const selection = JSON.parse(fs.readFileSync(path.join(project, 'src/data/source-selection.json'), 'utf8'));
const keep = new Set(selection.records.map((record) => record.id));
const entriesDir = path.join(project, 'preview/library/entries');
const archive = path.join(project, '..', '_legacy', 'crafted-atlas-pruned-entries-2026-11-30');
fs.mkdirSync(archive, { recursive: true });
let moved = 0;
for (const file of fs.readdirSync(entriesDir)) {
  if (!file.endsWith('.tsx')) continue;
  const id = file.replace(/\.tsx$/, '');
  if (keep.has(id)) continue;
  fs.renameSync(path.join(entriesDir, file), path.join(archive, file));
  moved += 1;
}
console.log('kept', keep.size, 'moved', moved);
