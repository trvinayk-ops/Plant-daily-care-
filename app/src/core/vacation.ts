import type { Plant } from './types';
import { computeToday, TASK_LABELS } from './schedule';
import { addDays } from './dates';

/** Simulates the schedule day by day (assuming each task is done on its day) to build a checklist for a helper. */
export function vacationPlan(plants: Plant[], start: string, days: number) {
  let sim = structuredClone(plants);
  const out: { date: string; items: string[] }[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(start, i);
    const { tasks } = computeToday(sim, date);
    const items = tasks.filter((t) => t.type === 'water' || t.type === 'check' || t.extraTaskId).map((t) => `${t.plantName}: ${t.extraTaskId ? t.label : TASK_LABELS[t.type]}`);
    out.push({ date, items });
    sim = sim.map((p) => ({ ...p, lastDone: { ...p.lastDone, ...(tasks.some((t) => t.plantId === p.id && t.type === 'water') ? { water: date } : {}) }, checkOn: undefined,
      extraTasks: p.extraTasks.map((x) => (tasks.some((t) => t.extraTaskId === x.id) ? { ...x, lastDone: date } : x)) }));
  }
  return out;
}

