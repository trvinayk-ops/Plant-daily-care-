import { describe, expect, it } from 'vitest';
import { computeToday, nextDue, groupByType } from '../schedule';
import { careFor } from '../match';
import { weatherAdjustment } from '../weather';
import type { Plant } from '../types';

function plant(over: Partial<Plant> = {}): Plant {
  return { id: 'p1', nickname: 'Tulsi', photoIds: [], outdoor: true, addedOn: '2026-06-01', archived: false,
    care: careFor({ scientific: 'Ocimum tenuiflorum' }), lastDone: {}, snoozedUntil: {}, extraTasks: [], ...over };
}

describe('scheduler', () => {
  it('new plant needs water on the day it is added, but not repot', () => {
    const r = computeToday([plant({ addedOn: '2026-07-10' })], '2026-07-10');
    expect(r.tasks.map((t) => t.type)).toEqual(['water']);
  });
  it('uses seasonal water interval (monsoon 4 days for tulsi)', () => {
    const p = plant({ lastDone: { water: '2026-07-01' } });
    expect(nextDue(p, 'water', '2026-07-02')).toBe('2026-07-05');
    const s = plant({ lastDone: { water: '2026-04-01' } });
    expect(nextDue(s, 'water', '2026-04-01')).toBe('2026-04-02');
  });
  it('reports overdue days and reschedules after done', () => {
    const p = plant({ lastDone: { water: '2026-04-01' } });
    const r = computeToday([p], '2026-04-04');
    expect(r.tasks[0]).toMatchObject({ type: 'water', overdueDays: 2 });
    p.lastDone.water = '2026-04-04';
    expect(computeToday([p], '2026-04-04').tasks.find((t) => t.type === 'water')).toBeUndefined();
  });
  it('snooze pushes the due date', () => {
    const p = plant({ lastDone: { water: '2026-04-01' }, snoozedUntil: { water: '2026-04-05' } });
    expect(computeToday([p], '2026-04-04').tasks.find((t) => t.type === 'water')).toBeUndefined();
    expect(computeToday([p], '2026-04-05').tasks.find((t) => t.type === 'water')).toBeDefined();
  });
  it('pauses feeding in winter for plants flagged dormant', () => {
    const p = plant({ care: careFor({ scientific: 'Epipremnum aureum' }), lastDone: { fertilize: '2026-10-01' } });
    expect(nextDue(p, 'fertilize', '2027-01-10')).toBeNull();
    expect(nextDue(p, 'fertilize', '2026-11-10')).toBe('2026-10-31');
  });
  it('rain postpones outdoor watering only', () => {
    const adj = weatherAdjustment([{ date: '2026-07-10', rainMm: 12, maxTempC: 29 }], '2026-07-10');
    const out = plant({ id: 'a' }); const inn = plant({ id: 'b', outdoor: false });
    const r = computeToday([out, inn], '2026-07-10', adj);
    expect(r.postponed.map((t) => t.plantId)).toEqual(['a']);
    expect(r.tasks.filter((t) => t.type === 'water').map((t) => t.plantId)).toEqual(['b']);
  });
  it('heat wave shortens outdoor watering interval', () => {
    const adj = weatherAdjustment([{ date: '2026-05-10', rainMm: 0, maxTempC: 41 }], '2026-05-10');
    const p = plant({ care: careFor({ scientific: 'Hibiscus rosa-sinensis' }), lastDone: { water: '2026-05-09' } });
    // hibiscus summer = 1 day -> stays 1 (min 1)
    expect(nextDue(p, 'water', '2026-05-10', adj)).toBe('2026-05-10');
    const z = plant({ care: careFor({ scientific: 'Aloe vera' }), lastDone: { water: '2026-05-04' } });
    expect(nextDue(z, 'water', '2026-05-10', adj)).toBe('2026-05-10'); // 7 -> 6 days
  });
  it('includes extra treatment tasks and diagnosis checks', () => {
    const p = plant({ addedOn: '2026-07-10', lastDone: { water: '2026-07-10' }, checkOn: '2026-07-10',
      extraTasks: [{ id: 'x', type: 'pest', everyDays: 6, label: 'Neem spray (mealybugs)', until: '2026-07-31', startOn: '2026-07-10' }] });
    const r = computeToday([p], '2026-07-10');
    expect(groupByType(r.tasks).map((g) => g.type)).toEqual(['check', 'pest']);
  });
  it('skips archived plants', () => {
    expect(computeToday([plant({ archived: true })], '2026-07-10').tasks).toHaveLength(0);
  });
});
