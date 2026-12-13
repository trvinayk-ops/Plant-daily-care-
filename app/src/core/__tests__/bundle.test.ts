import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { applyBundle, parseBundle } from '../bundle';
import { computeToday } from '../schedule';

const sample = readFileSync('../specs/001-plant-care-app/examples/sample-import.balcony.json', 'utf8');

describe('import bundle', () => {
  it('parses the sample file and a fenced chat reply', () => {
    expect(parseBundle(sample).plants).toHaveLength(1);
    expect(parseBundle('Here you go:\n```json\n' + sample + '\n```').plants[0].ref).toBe('tulsi-railing');
  });
  it('rejects other JSON with a readable message', () => {
    expect(() => parseBundle('{"hello":1}')).toThrow(/Not a Balcony Garden import file/);
    expect(() => parseBundle('nope')).toThrow(/not valid JSON/);
  });
  it('adds plants with care, spot, photos, diagnosis and treatment, and schedules them', () => {
    const r = applyBundle(parseBundle(sample), { plants: [], spots: [] }, '2026-12-13');
    expect(r.added).toBe(1);
    const p = r.plants[0];
    expect(p.care.matchLevel).toBe('species');
    expect(p.care.prune.howTo).toMatch(/manjari/);
    expect(r.spots[0].name).toBe('West balcony');
    expect(Object.keys(r.photos)).toHaveLength(1);
    expect(r.diagnoses[0].issues[0].name).toBe('Fungal leaf spot');
    expect(p.checkOn).toBe('2026-12-20');
    const today = computeToday(r.plants, '2026-12-13').tasks.map((t) => t.type);
    expect(today).toContain('pest'); // treatment starts today
    expect(today).not.toContain('water'); // watered yesterday, winter interval 3
  });
  it('re-import updates the same plant instead of duplicating', () => {
    const b = parseBundle(sample);
    const first = applyBundle(b, { plants: [], spots: [] }, '2026-12-13');
    const second = applyBundle(b, { plants: first.plants, spots: first.spots }, '2026-12-14');
    expect(second.added).toBe(0); expect(second.updated).toBe(1);
    expect(second.plants).toHaveLength(1); expect(second.spots).toHaveLength(1);
    expect(second.plants[0].extraTasks).toHaveLength(1);
  });
});
