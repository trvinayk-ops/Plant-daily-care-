import type { Plant, TaskType, TodayTask } from './types';
import { addDays, diffDays, maxDate, prettyDate } from './dates';
import { careSeason } from './season';
import type { WeatherAdjustment } from './weather';

export const TASK_LABELS: Record<TaskType, string> = {
  water: 'Water', fertilize: 'Add manure / feed', pest: 'Spray pest control', clean: 'Clean leaves (shampoo)',
  prune: 'Prune', repot: 'Repot', check: 'Check on problem',
};
export const TASK_ORDER: TaskType[] = ['water', 'check', 'pest', 'fertilize', 'clean', 'prune', 'repot'];

/** Interval in days for a task type on a date (0 = not scheduled). */
export function intervalFor(plant: Plant, type: TaskType, date: string, adj?: WeatherAdjustment): number {
  const c = plant.care;
  const season = careSeason(date);
  switch (type) {
    case 'water': {
      let n = c.water[season];
      if (adj && plant.outdoor && adj.shortenWaterBy > 0) n = Math.max(1, n - adj.shortenWaterBy);
      return n;
    }
    case 'fertilize': return season === 'winter' && c.fertilize.pauseInWinter ? 0 : c.fertilize.everyDays;
    case 'pest': return c.pest.everyDays;
    case 'clean': return c.clean?.everyDays ?? 0;
    case 'prune': return c.prune.everyDays;
    case 'repot': return c.repot.everyDays;
    case 'check': return 0;
  }
}

/** Next due date for a task, or null when it isn't scheduled. Never-done tasks are due from the day the plant was added,
 *  except long-cycle tasks (repot, prune, fertilize) which count from the add date so a new plant isn't asked to repot on day one. */
export function nextDue(plant: Plant, type: TaskType, date: string, adj?: WeatherAdjustment): string | null {
  if (type === 'check') return plant.checkOn ?? null;
  const n = intervalFor(plant, type, date, adj);
  if (!n || n <= 0) return null;
  const last = plant.lastDone[type];
  const base = last ? addDays(last, n) : type === 'water' ? plant.addedOn : addDays(plant.addedOn, n);
  return maxDate(base, plant.snoozedUntil[type]);
}

export interface TodayResult { tasks: TodayTask[]; postponed: TodayTask[]; upcoming: TodayTask[] }

/** Compute what's due today (including overdue), what weather postponed, and what's coming in the next 3 days. */
export function computeToday(plants: Plant[], date: string, adj?: WeatherAdjustment): TodayResult {
  const tasks: TodayTask[] = []; const postponed: TodayTask[] = []; const upcoming: TodayTask[] = [];
  for (const p of plants) {
    if (p.archived) continue;
    for (const type of TASK_ORDER) {
      const due = nextDue(p, type, date, adj);
      if (!due) continue;
      const overdueDays = diffDays(date, due);
      const t: TodayTask = { key: `${p.id}:${type}`, plantId: p.id, plantName: p.nickname, type, label: TASK_LABELS[type], dueOn: due, overdueDays };
      if (overdueDays >= 0) {
        if (type === 'water' && p.outdoor && adj?.postponeOutdoorWater) { postponed.push({ ...t, note: adj.reason }); continue; }
        if (type === 'water' && adj?.shortenWaterBy && p.outdoor) t.note = adj.reason;
        tasks.push(t);
      } else if (overdueDays >= -3) upcoming.push(t);
    }
    for (const x of p.extraTasks) {
      if (date > x.until || date < x.startOn) continue;
      const due = x.lastDone ? addDays(x.lastDone, x.everyDays) : x.startOn;
      const od = diffDays(date, due);
      const t: TodayTask = { key: `${p.id}:x:${x.id}`, plantId: p.id, plantName: p.nickname, type: x.type, label: x.label, dueOn: due, overdueDays: od, extraTaskId: x.id, note: `Treatment until ${prettyDate(x.until, date)}` };
      if (od >= 0) tasks.push(t); else if (od >= -3) upcoming.push(t);
    }
  }
  const byOrder = (a: TodayTask, b: TodayTask) => TASK_ORDER.indexOf(a.type) - TASK_ORDER.indexOf(b.type) || b.overdueDays - a.overdueDays || a.plantName.localeCompare(b.plantName);
  tasks.sort(byOrder); upcoming.sort((a, b) => a.dueOn.localeCompare(b.dueOn) || byOrder(a, b));
  return { tasks, postponed, upcoming };
}

export function groupByType(tasks: TodayTask[]): { type: TaskType; tasks: TodayTask[] }[] {
  const out: { type: TaskType; tasks: TodayTask[] }[] = [];
  for (const type of TASK_ORDER) { const ts = tasks.filter((t) => t.type === type); if (ts.length) out.push({ type, tasks: ts }); }
  return out;
}
