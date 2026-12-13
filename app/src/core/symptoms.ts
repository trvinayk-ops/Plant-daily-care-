import { ISSUES, type Issue } from '../data/issues';
import type { IndianSeason } from './season';

export interface ScoredIssue { issue: Issue; score: number; matched: string[] }

/** Rank issues by weighted symptom matches; seasonal boosts break ties. Returns issues with a positive score, best first. */
export function rankIssues(symptomIds: string[], ctx: { season?: IndianSeason } = {}, limit = 4): ScoredIssue[] {
  const set = new Set(symptomIds);
  const out: ScoredIssue[] = [];
  for (const issue of ISSUES) {
    let score = 0; const matched: string[] = []; let total = 0;
    for (const [s, w] of Object.entries(issue.symptoms)) { total += w; if (set.has(s)) { score += w; matched.push(s); } }
    if (!score) continue;
    let pct = score / total;                    // coverage of the issue's signature
    pct = 0.6 * pct + 0.4 * Math.min(1, score / 6); // reward strong, specific symptoms
    if (ctx.season === 'monsoon' && issue.monsoonBoost) pct *= 1.15;
    if (ctx.season === 'summer' && issue.summerBoost) pct *= 1.15;
    out.push({ issue, score: Math.min(1, pct), matched });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
