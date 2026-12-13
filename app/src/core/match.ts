import type { CareProfile } from './types';
import { LIBRARY, type LibraryPlant } from '../data/plants';
import { familyCare } from '../data/families';
import { genericCare } from '../data/defaults';

const norm = (s: string) => s.toLowerCase().replace(/[×x]\s/g, '').replace(/\s+/g, ' ').trim();
const genusOf = (s: string) => norm(s).split(' ')[0];

/** Look up the library by scientific name: exact species/synonym, then genus. */
export function findInLibrary(scientific: string): { entry: LibraryPlant; level: 'species' | 'genus' } | null {
  const n = norm(scientific);
  if (!n) return null;
  const binomial = n.split(' ').slice(0, 2).join(' ');
  for (const e of LIBRARY) {
    const names = [e.scientific, ...(e.synonyms ?? [])].map(norm);
    if (names.some((x) => x === binomial || x === n)) return { entry: e, level: 'species' };
  }
  const g = genusOf(n);
  for (const e of LIBRARY) {
    const names = [e.scientific, ...(e.synonyms ?? [])].map(norm);
    if (names.some((x) => genusOf(x) === g)) return { entry: e, level: names.some((x) => x === g) ? 'species' : 'genus' };
  }
  return null;
}

/** Search the library by any common name or scientific name (for manual add). */
export function searchLibrary(q: string): LibraryPlant[] {
  const n = norm(q);
  if (!n) return LIBRARY;
  return LIBRARY.filter((e) => e.aliases.some((a) => a.includes(n)) || norm(e.scientific).includes(n) || (e.synonyms ?? []).some((s) => norm(s).includes(n)));
}

/** Best care profile for an identified plant: species > genus > family > generic. */
export function careFor(opts: { scientific?: string; family?: string; commonName?: string }): CareProfile {
  const common = opts.commonName || opts.scientific || 'New plant';
  if (opts.scientific) {
    const hit = findInLibrary(opts.scientific);
    if (hit) {
      const c = structuredClone(hit.entry.care);
      if (hit.level === 'genus') { c.matchLevel = 'genus'; c.scientificName = opts.scientific; c.commonName = common; }
      return c;
    }
  }
  if (opts.family) { const f = familyCare(opts.family, common, opts.scientific); if (f) return f; }
  return { ...genericCare(common), scientificName: opts.scientific, family: opts.family };
}
