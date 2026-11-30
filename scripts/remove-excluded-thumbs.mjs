import fs from 'node:fs';
import path from 'node:path';
const ex = JSON.parse(fs.readFileSync('scripts/excluded-source-qa.json', 'utf8'));
let removed = 0;
for (const item of ex.excluded) {
  const p = path.join('public/thumbs', item.id + '.webp');
  if (fs.existsSync(p)) { fs.unlinkSync(p); removed += 1; }
}
console.log('removed', removed, 'remaining', fs.readdirSync('public/thumbs').filter(f=>f.endsWith('.webp')).length);
