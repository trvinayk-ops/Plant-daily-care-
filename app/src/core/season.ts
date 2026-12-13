import type { Season } from './types';
import { parseISODate } from './dates';

export type IndianSeason = 'summer' | 'monsoon' | 'post-monsoon' | 'winter';

/** Indian seasons (approx., most of the plains): Summer Mar-May, Monsoon Jun-Sep, Post-monsoon Oct-Nov, Winter Dec-Feb. */
export function indianSeason(date: string): IndianSeason {
  const m = parseISODate(date).getMonth() + 1;
  if (m >= 3 && m <= 5) return 'summer';
  if (m >= 6 && m <= 9) return 'monsoon';
  if (m >= 10 && m <= 11) return 'post-monsoon';
  return 'winter';
}
/** Season key used for care intervals. Post-monsoon uses summer values. */
export function careSeason(date: string): Season {
  const s = indianSeason(date);
  return s === 'post-monsoon' ? 'summer' : s;
}
export const seasonLabel: Record<IndianSeason, string> = {
  summer: 'Summer', monsoon: 'Monsoon', 'post-monsoon': 'Post-monsoon', winter: 'Winter',
};
