import { describe, expect, it } from 'vitest';
import { specimens, specimenMeta, libraries } from '../../src/lib/specimens';
describe('specimen manifest contract', () => {
  it('contains 1100 unique records with the declared origin totals', () => {
    expect(specimens).toHaveLength(1100);
    expect(new Set(specimens.map(r => r.id)).size).toBe(1100);
    for (const [origin, count] of [['crafted', 370], ['source', 730]] as const) {
      expect(specimens.filter(r => r.origin === origin)).toHaveLength(count);
      expect(specimenMeta[origin]).toBe(count);
    }
    expect(specimenMeta.total).toBe(1100);
  });
  it('provides thumbnail, preview, license and searchable text for every record', () => {
    for (const record of specimens) for (const field of ['thumb', 'preview', 'license', 'search'] as const) {
      expect(record[field], `${record.id}.${field}`).toEqual(expect.any(String));
      expect(record[field].trim(), `${record.id}.${field}`).not.toBe('');
    }
  });
  it('retains seven source libraries with accurate counts', () => {
    const source = specimens.filter(r => r.origin === 'source');
    expect(Object.keys(libraries)).toHaveLength(7);
    expect(new Set(source.map(r => r.library))).toEqual(new Set(Object.keys(libraries)));
    for (const key of Object.keys(libraries)) expect(source.filter(r => r.library === key)).toHaveLength(specimenMeta.libraries[key]);
  });
  it('has 37 crafted families with ten editions each', () => {
    const counts = new Map<string, number>();
    for (const r of specimens.filter(r => r.origin === 'crafted')) counts.set(r.family, (counts.get(r.family) ?? 0) + 1);
    expect(counts.size).toBe(37);
    for (const [family, count] of counts) expect(count, family).toBe(10);
  });
});
