import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = async file => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const crafted = (await read('src/data/crafted-catalog.json')).records;
const source = (await read('src/data/specimens.json')).records.filter(item => item.origin === 'source');
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4179';
const reportPath = path.join(root, 'scripts/qa-report.json');
const report = { crafted: { total: crafted.length, passed: 0, failed: [] }, source: { total: source.length, passed: 0, failed: [] } };
const retryOnly = process.argv.includes('--retry-failed');
const selectedIds = new Set((process.argv.find(arg => arg.startsWith('--ids='))?.slice(6) || '').split(',').filter(Boolean));
const sourceOnly = process.argv.includes('--source-only');
let pending = null;
if (retryOnly) {
  const prior = await read('scripts/qa-report.json');
  pending = new Set([...prior.crafted.failed, ...prior.source.failed].map(item => item.id).filter(id => !selectedIds.size || selectedIds.has(id)));
  for (const kind of ['crafted', 'source']) report[kind] = { ...prior[kind], failed: prior[kind].failed.filter(item => !pending.has(item.id)) };
}
if (sourceOnly) report.crafted = (await read('scripts/qa-report.json')).crafted;
const jobs = [...(sourceOnly ? [] : crafted).map(item => ({ kind: 'crafted', item })), ...source.map(item => ({ kind: 'source', item }))].filter(job => !pending || pending.has(job.item.id));
const viewports = [{ width: 390, height: 844 }, { width: 1280, height: 800 }];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let writes = Promise.resolve();
function saveReport() {
  const snapshot = JSON.stringify(report, null, 2) + '\n';
  writes = writes.then(() => writeFile(reportPath, snapshot));
  return writes;
}
let cursor = 0;
let complete = 0;
function deadline(promise, ms, label) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label + ' timeout after ' + ms + 'ms')), ms); })]).finally(() => clearTimeout(timer));
}
const clean = value => String(value).replaceAll(root, '<project>/').slice(0, 1800);
async function check(page, kind, item) {
  const reasons = [];
  for (const viewport of viewports) {
    const label = `${viewport.width}x${viewport.height}`;
    const errors = [];
    const onError = error => errors.push(clean(error.stack || error.message));
    page.on('pageerror', onError);
    try {
      await page.setViewportSize(viewport);
      const url = new URL(kind === 'crafted' ? '/craft-preview.html' : '/preview.html', base);
      url.searchParams.set('id', item.id);
      url.searchParams.set(kind === 'crafted' ? 'capture' : 'theme', kind === 'crafted' ? '1' : 'light');
      await page.goto(url.href, { waitUntil: 'commit', timeout: 20000 });
      await page.waitForFunction(() => window.__PREVIEW_STATUS__ && window.__PREVIEW_STATUS__.status !== 'loading', undefined, { timeout: 45000, polling: 250 });
      // Crafted's outer effect can signal mounted while React.lazy still shows its fallback.
      if (kind === 'crafted') await page.waitForFunction(() => !document.body.textContent.includes('LOADING SPECIMEN…'), undefined, { timeout: 45000, polling: 250 });
      await page.waitForTimeout(500);
      const state = await deadline(page.evaluate(() => ({ status: window.__PREVIEW_STATUS__?.status, errors: window.__PREVIEW_STATUS__?.errors || [], width: document.documentElement.scrollWidth, viewport: innerWidth })), 8000, 'read preview state');
      if (state.status !== 'mounted') reasons.push(`${label}: status=${state.status}; ${state.errors.map(clean).join(' | ')}`);
      else if (state.errors.length) reasons.push(`${label}: status errors: ${state.errors.map(clean).join(' | ')}`);
      if (state.width > state.viewport) reasons.push(`${label}: horizontal overflow ${state.width} > ${state.viewport}`);
    } catch (error) {
      reasons.push(`${label}: ${clean(error.message)}`);
    } finally {
      page.off('pageerror', onError);
    }
    for (const error of new Set(errors)) reasons.push(`${label}: pageerror: ${error}`);
    await deadline(page.goto('about:blank', { timeout: 5000, waitUntil: 'commit' }), 6000, 'reset page').catch(() => {});
  }
  return [...new Set(reasons)].join('\n');
}
async function worker() {
  const context = await browser.newContext();
  let page = await context.newPage();
  while (cursor < jobs.length) {
    const { kind, item } = jobs[cursor++];
    let reason;
    try { reason = await deadline(check(page, kind, item), 150000, 'edition check'); }
    catch (error) { reason = clean(error.message); await deadline(page.close(), 5000, 'close page').catch(() => {}); page = await context.newPage(); }
    if (reason) console.log('FAIL', item.id, reason.slice(0, 180));
    if (reason) report[kind].failed.push({ id: item.id, reason });
    else report[kind].passed++;
    complete++;
    if (complete % 25 === 0 || complete === jobs.length) {
      await saveReport();
      console.log(`${complete}/${jobs.length} checked; crafted ${report.crafted.passed} passed / ${report.crafted.failed.length} failed; source ${report.source.passed} passed / ${report.source.failed.length} failed`);
    }
  }
  await context.close();
}
try { await Promise.all(Array.from({ length: 5 }, worker)); }
finally { await browser.close(); }
for (const result of Object.values(report)) result.failed.sort((a, b) => a.id.localeCompare(b.id));
await saveReport();
console.log(JSON.stringify({ crafted: { total: report.crafted.total, passed: report.crafted.passed, failed: report.crafted.failed.length }, source: { total: report.source.total, passed: report.source.passed, failed: report.source.failed.length } }, null, 2));
console.log(`Report: ${reportPath}`);
process.exitCode = report.crafted.failed.length || report.source.failed.length ? 1 : 0;
