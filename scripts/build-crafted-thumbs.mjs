import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/crafted-catalog.json'), 'utf8'));
const outDir = path.join(root, 'public/thumbs');
fs.mkdirSync(outDir, { recursive: true });
const only = process.argv[2];
const records = only ? catalog.records.filter((r) => r.id === only) : catalog.records.filter((r) => !fs.existsSync(path.join(outDir, r.id + '.webp')));
const base = 'http://127.0.0.1:4179/craft-preview.html?id=';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const concurrency = 4;
const failures = [];
let done = 0;

async function worker(slice) {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1 });
  page.on('pageerror', (error) => failures.push({ id: 'pageerror', message: error.message }));
  for (const record of slice) {
    const target = path.join(outDir, record.id + '.png');
    try {
      await page.goto(base + encodeURIComponent(record.id) + '&capture=1', { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForFunction(() => window.__PREVIEW_STATUS__ && window.__PREVIEW_STATUS__.status !== 'loading', { timeout: 12000 });
      const status = await page.evaluate(() => window.__PREVIEW_STATUS__.status);
      if (status !== 'mounted') throw new Error('status ' + status + ' ' + JSON.stringify(await page.evaluate(() => window.__PREVIEW_STATUS__.errors)));
      await page.waitForTimeout(1800);
      await page.screenshot({ path: target, fullPage: false });
      done += 1;
      if (done % 25 === 0) console.log('captured', done, '/', records.length);
    } catch (error) {
      failures.push({ id: record.id, message: String(error).slice(0, 300) });
    }
  }
  await page.close();
}

const chunks = Array.from({ length: concurrency }, () => []);
records.forEach((record, index) => chunks[index % concurrency].push(record));
await Promise.all(chunks.map((slice) => worker(slice)));
await browser.close();
fs.writeFileSync(path.join(root, 'scripts/crafted-shot-failures.json'), JSON.stringify({ total: records.length, captured: done, failures }, null, 2) + '\n');
console.log('done', done, 'failures', failures.length);
console.log(failures.slice(0, 10));
