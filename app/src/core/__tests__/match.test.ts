import { describe, expect, it } from 'vitest';
import { careFor, findInLibrary, searchLibrary } from '../match';
import { indianSeason } from '../season';
import { rankIssues } from '../symptoms';
import { LIBRARY } from '../../data/plants';

describe('library matching', () => {
  it('matches species, synonyms and genus', () => {
    expect(findInLibrary('Ocimum sanctum L.')?.entry.id).toBe('tulsi');
    expect(findInLibrary('Sansevieria trifasciata')?.entry.id).toBe('snake-plant');
    expect(findInLibrary('Rosa indica')?.entry.id).toBe('rose');
    expect(careFor({ scientific: 'Mentha piperita' }).matchLevel).toBe('genus');
  });
  it('falls back to family, then generic', () => {
    expect(careFor({ scientific: 'Echeveria elegans', family: 'Crassulaceae' }).matchLevel).toBe('family');
    expect(careFor({ scientific: 'Foo bar', family: 'Nonexistentaceae' }).matchLevel).toBe('generic');
  });
  it('searches by Hindi names', () => {
    expect(searchLibrary('pudina')[0].id).toBe('mint');
    expect(searchLibrary('gudhal')[0].id).toBe('hibiscus');
  });
  it('library entries are complete', () => {
    for (const p of LIBRARY) {
      expect(p.care.water.summer, p.id).toBeGreaterThan(0);
      expect(p.care.pottingMix.length, p.id).toBeGreaterThan(5);
    }
    expect(new Set(LIBRARY.map((p) => p.id)).size).toBe(LIBRARY.length);
  });
});

describe('seasons and symptoms', () => {
  it('maps months to Indian seasons', () => {
    expect(indianSeason('2026-04-15')).toBe('summer');
    expect(indianSeason('2026-08-01')).toBe('monsoon');
    expect(indianSeason('2026-10-20')).toBe('post-monsoon');
    expect(indianSeason('2026-12-13')).toBe('winter');
  });
  it('ranks mealybugs top for cottony clusters', () => {
    expect(rankIssues(['cotton', 'sticky'])[0].issue.id).toBe('mealybug');
  });
  it('ranks overwatering top for wet wilting + mushy stem', () => {
    expect(rankIssues(['wilting-wet', 'mushy-stem', 'yellow-all'], { season: 'monsoon' })[0].issue.id).toBe('overwater');
  });
});
