import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, before, after } from 'node:test';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const project = process.cwd();
let server;
before(async () => { server = await createServer({ configFile: false, root: project, server: { middlewareMode: true }, appType: 'custom' }); });
after(async () => { await server?.close(); });
const load = (name) => server.ssrLoadModule(`/dist/library/shared/ui/${name}.tsx`);
async function files(dir) { const entries = await readdir(dir, { withFileTypes: true }); return (await Promise.all(entries.map(x => x.isDirectory() ? files(path.join(dir, x.name)) : path.join(dir, x.name)))).flat(); }

test('all vendor shared UI imports resolve to the requested public exports', async () => {
  const wanted = new Map();
  for (const file of await files(path.join(project, 'dist/library/vendor'))) {
    if (!/\.[jt]sx?$/.test(file)) continue;
    const source = await readFile(file, 'utf8');
    const pattern = /\bimport\s+(?:type\s+)?\{([^}]+)\}\s+from\s+["']@\/components\/ui\/([^/"']+)["']/g;
    for (const match of source.matchAll(pattern)) {
      const names = wanted.get(match[2]) ?? new Set();
      for (const piece of match[1].split(',')) {
        if (!piece.trim() || /^\s*type\s/.test(piece)) continue;
        const name = piece.trim().split(/\s+as\s+/)[0];
        if (name.endsWith('Props') || name.endsWith('Api')) continue;
        names.add(name);
      }
      wanted.set(match[2], names);
    }
  }
  assert.ok(wanted.size >= 30, `discovered ${wanted.size} shared UI modules`);
  for (const [name, exports] of wanted) {
    const module = await load(name);
    for (const entry of exports) assert.ok(module[entry], `${name} must export ${entry}`);
  }
});

test('Button preserves native props and asChild link semantics', async () => {
  const { Button } = await load('button');
  const disabled = renderToStaticMarkup(React.createElement(Button, { disabled: true, 'aria-label': 'Save', size: 'sm' }, 'Save'));
  assert.match(disabled, /<button/);
  assert.match(disabled, /disabled=""/);
  assert.match(disabled, /aria-label="Save"/);
  assert.doesNotMatch(disabled, /size="sm"/);
  const link = renderToStaticMarkup(React.createElement(Button, { asChild: true }, React.createElement('a', { href: '/example' }, 'Open')));
  assert.match(link, /^<a /);
  assert.match(link, /href="\/example"/);
});

test('controlled form primitives expose accessible values and states', async () => {
  const { Switch } = await load('switch');
  const { Checkbox } = await load('checkbox');
  const { Slider } = await load('slider');
  const { Progress } = await load('progress');
  assert.match(renderToStaticMarkup(React.createElement(Switch, { checked: true, 'aria-label': 'Enabled' })), /role="switch"[^>]*aria-checked="true"/);
  assert.match(renderToStaticMarkup(React.createElement(Checkbox, { checked: 'indeterminate', 'aria-label': 'Include' })), /aria-checked="mixed"/);
  const slider = renderToStaticMarkup(React.createElement(Slider, { value: [20, 80], max: 100, 'aria-label': 'Range' }));
  assert.equal((slider.match(/role="slider"/g) ?? []).length, 2);
  // Radix assigns thumb indexes on mount. SSR already exposes the range bounds.
  assert.match(slider, /aria-valuemin="0"/);
  assert.match(slider, /aria-valuemax="100"/);
  assert.match(slider, /left:20%;right:20%/);
  assert.match(renderToStaticMarkup(React.createElement(Progress, { value: 37 })), /aria-valuenow="37"/);
});

test('accordion and tabs preserve their controlled selection semantics', async () => {
  const { Accordion, AccordionItem, AccordionTrigger, AccordionContent } = await load('accordion');
  const accordion = renderToStaticMarkup(React.createElement(Accordion, { type: 'single', value: 'first' }, React.createElement(AccordionItem, { value: 'first' }, React.createElement(AccordionTrigger, null, 'Details'), React.createElement(AccordionContent, null, 'Visible detail'))));
  assert.match(accordion, /aria-expanded="true"/);
  assert.match(accordion, /Visible detail/);
  const { Tabs, TabsList, TabsTrigger, TabsContent } = await load('tabs');
  const tabs = renderToStaticMarkup(React.createElement(Tabs, { value: 'one' }, React.createElement(TabsList, null, React.createElement(TabsTrigger, { value: 'one' }, 'One')), React.createElement(TabsContent, { value: 'one' }, 'Active panel')));
  assert.match(tabs, /role="tablist"/);
  assert.match(tabs, /aria-selected="true"/);
  assert.match(tabs, /role="tabpanel"/);
});


test('calendar renders selectable days with range selection semantics', async () => {
  const { Calendar } = await load('calendar');
  const calendar = renderToStaticMarkup(React.createElement(Calendar, { mode: 'range', month: new Date(2026, 10, 1), selected: { from: new Date(2026, 10, 10), to: new Date(2026, 10, 12) }, onSelect() {} }));
  assert.match(calendar, /role="grid"/);
  assert.match(calendar, /aria-selected="true"/);
  assert.match(calendar, /data-range-start="true"/);
  assert.match(calendar, /data-range-end="true"/);
});

test('field errors deduplicate messages and retain alert semantics', async () => {
  const { FieldError } = await load('field');
  const errors = renderToStaticMarkup(React.createElement(FieldError, { errors: [{message:'Required'}, {message:'Required'}, {message:'Use a valid email'}] }));
  assert.match(errors, /role="alert"/);
  assert.equal((errors.match(/Required/g) ?? []).length, 1);
  assert.match(errors, /Use a valid email/);
  assert.equal(renderToStaticMarkup(React.createElement(FieldError, { errors: [] })), '');
});

test('all shared hook modules expose the source API', async () => {
  for (const [name, entry] of [['useClickOutside','default'],['usePreventScroll','usePreventScroll'],['use-hover-capable','useHoverCapable'],['use-auto-resize-textarea','useAutoResizeTextarea'],['use-scroll-focus','useMessageFocus']]) {
    const module = await server.ssrLoadModule(`/dist/library/shared/hooks/${name}.${name.startsWith('use-') ? 'ts' : 'tsx'}`);
    assert.equal(typeof module[entry], 'function', `${name} exports ${entry}`);
  }
});
