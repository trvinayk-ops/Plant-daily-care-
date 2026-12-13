/**
 * "Import from Claude" bundle: one JSON file with photos + identification + care + health for one or more plants.
 * Spec: specs/001-plant-care-app/contracts/import-bundle.md
 */
import { z } from 'zod';
import type { CareLog, CareProfile, Diagnosis, Plant, Spot, TaskType } from './types';
import { careFor } from './match';
import { addDays } from './dates';
import { newId } from './ids';
import { SUN_RANGE } from '../data/defaults';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const interval = z.object({ everyDays: z.number().int().min(0), howTo: z.string().optional() });
const actions = z.object({ now: z.array(z.string()).default([]), week: z.array(z.string()).default([]), prevent: z.array(z.string()).default([]) });

export const CareSchema = z.object({
  summary: z.string().optional(),
  light: z.enum(['full-sun', 'partial-sun', 'bright-indirect', 'low-light']).optional(),
  sunHours: z.tuple([z.number(), z.number()]).optional(),
  temperature: z.string().optional(), humidity: z.string().optional(), environment: z.string().optional(),
  pottingMix: z.string().optional(), potSize: z.string().optional(),
  water: z.object({ summer: z.number().int().min(1), monsoon: z.number().int().min(1), winter: z.number().int().min(1), howTo: z.string().optional(), checkTip: z.string().optional() }).optional(),
  fertilize: interval.extend({ product: z.string().optional(), pauseInWinter: z.boolean().optional() }).optional(),
  pest: interval.extend({ product: z.string().optional(), commonPests: z.array(z.string()).optional() }).optional(),
  clean: interval.nullable().optional(),
  prune: interval.optional(),
  repot: interval.optional(),
  tips: z.array(z.string()).optional(),
  toxicToPets: z.boolean().nullable().optional(),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).optional(),
});

const TaskTypeEnum = z.enum(['water', 'fertilize', 'pest', 'clean', 'prune', 'repot']);

export const BundlePlantSchema = z.object({
  ref: z.string().min(1),
  nickname: z.string().optional(),
  outdoor: z.boolean().default(true),
  spot: z.string().optional(),
  photos: z.array(z.object({ data: z.string().startsWith('data:image/'), takenOn: isoDate.optional(), caption: z.string().optional() })).default([]),
  identification: z.object({
    commonName: z.string(), scientificName: z.string().optional(), family: z.string().optional(),
    confidence: z.number().min(0).max(1).optional(),
    alternatives: z.array(z.object({ commonName: z.string(), scientificName: z.string().optional() })).default([]),
    notes: z.string().optional(),
  }),
  care: CareSchema.default({}),
  lastDone: z.partialRecord(TaskTypeEnum, isoDate).default({}),
  health: z.object({
    status: z.enum(['healthy', 'attention', 'sick']),
    summary: z.string().optional(),
    issues: z.array(z.object({ name: z.string(), likelihood: z.number().min(0).max(1).default(0.5), signs: z.array(z.string()).default([]), actions: actions, products: z.array(z.string()).default([]) })).default([]),
    recheckInDays: z.number().int().min(1).optional(),
    treatment: z.object({ type: z.enum(['pest', 'fertilize']), everyDays: z.number().int().min(1), forDays: z.number().int().min(1), label: z.string() }).optional(),
  }).optional(),
});

export const BundleSchema = z.object({
  format: z.literal('balcony-garden-import'),
  version: z.literal(1),
  createdAt: z.string().optional(),
  source: z.string().optional(),
  plants: z.array(BundlePlantSchema).min(1),
});
export type Bundle = z.infer<typeof BundleSchema>;
export type BundlePlant = z.infer<typeof BundlePlantSchema>;

/** Parse text (a whole file, or a chat reply containing a ```json block). Throws a readable Error. */
export function parseBundle(text: string): Bundle {
  let raw = text.trim();
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) raw = fence[1].trim();
  if (!raw.startsWith('{')) { const i = raw.indexOf('{'); const j = raw.lastIndexOf('}'); if (i >= 0 && j > i) raw = raw.slice(i, j + 1); }
  let json: unknown;
  try { json = JSON.parse(raw); } catch { throw new Error('This file is not valid JSON.'); }
  const r = BundleSchema.safeParse(json);
  if (!r.success) {
    const first = r.error.issues[0];
    throw new Error(`Not a Balcony Garden import file: ${first.path.join('.') || 'file'}: ${first.message}`);
  }
  return r.data;
}

/** Merge Claude's (possibly partial) care onto the library/family/generic profile. */
export function mergeCare(p: BundlePlant): CareProfile {
  const id = p.identification;
  const base = careFor({ scientific: id.scientificName, family: id.family, commonName: id.commonName });
  const c = p.care;
  const light = c.light ?? base.light;
  return {
    ...base,
    matchLevel: base.matchLevel,
    commonName: id.commonName, scientificName: id.scientificName ?? base.scientificName, family: id.family ?? base.family,
    summary: c.summary ?? base.summary,
    light, sunHours: c.sunHours ?? (c.light ? SUN_RANGE[light] : base.sunHours),
    temperature: c.temperature ?? base.temperature, humidity: c.humidity ?? base.humidity, environment: c.environment ?? base.environment,
    pottingMix: c.pottingMix ?? base.pottingMix, potSize: c.potSize ?? base.potSize,
    water: { ...base.water, ...stripUndef(c.water ?? {}) },
    fertilize: { ...base.fertilize, ...stripUndef(c.fertilize ?? {}) },
    pest: { ...base.pest, ...stripUndef(c.pest ?? {}) },
    clean: c.clean === null ? null : c.clean ? { everyDays: c.clean.everyDays, howTo: c.clean.howTo ?? base.clean?.howTo ?? '' } : base.clean,
    prune: { ...base.prune, ...stripUndef(c.prune ?? {}) },
    repot: { ...base.repot, ...stripUndef(c.repot ?? {}) },
    tips: c.tips ?? base.tips,
    toxicToPets: c.toxicToPets !== undefined ? c.toxicToPets : base.toxicToPets,
    sources: [...(c.sources ?? []), { title: 'Imported from Claude', url: '' }],
  } as CareProfile;
}
function stripUndef<T extends object>(o: T): Partial<T> { return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>; }

export interface ImportResult {
  plants: Plant[]; spots: Spot[]; diagnoses: Diagnosis[]; logs: CareLog[];
  photos: Record<string, string>; added: number; updated: number;
}

/** Pure: apply a bundle to existing data. Plants are matched by `importRef`, so re-importing updates them. */
export function applyBundle(bundle: Bundle, existing: { plants: Plant[]; spots: Spot[] }, todayISO: string): ImportResult {
  const plants = existing.plants.map((p) => ({ ...p }));
  const spots = [...existing.spots];
  const diagnoses: Diagnosis[] = []; const logs: CareLog[] = []; const photos: Record<string, string> = {};
  let added = 0, updated = 0;
  for (const bp of bundle.plants) {
    let spotId: string | undefined;
    if (bp.spot) {
      let s = spots.find((x) => x.name.toLowerCase() === bp.spot!.toLowerCase());
      if (!s) { s = { id: newId('s_'), name: bp.spot, direction: bp.outdoor ? 'E' : 'indoor', sunHours: bp.outdoor ? 4 : 0, outdoor: bp.outdoor }; spots.push(s); }
      spotId = s.id;
    }
    const photoIds = bp.photos.map((ph) => { const id = newId('ph_'); photos[id] = ph.data; return id; });
    const care = mergeCare(bp);
    let plant = plants.find((p) => p.importRef === bp.ref);
    if (plant) {
      plant.care = care; plant.photoIds = [...plant.photoIds, ...photoIds]; plant.outdoor = bp.outdoor;
      if (spotId) plant.spotId = spotId; if (bp.nickname) plant.nickname = bp.nickname;
      plant.lastDone = { ...plant.lastDone, ...bp.lastDone };
      updated++;
    } else {
      plant = { id: newId('p_'), importRef: bp.ref, nickname: bp.nickname || bp.identification.commonName, photoIds, spotId, outdoor: bp.outdoor,
        addedOn: todayISO, archived: false, care, lastDone: { ...bp.lastDone } as Partial<Record<TaskType, string>>, snoozedUntil: {}, extraTasks: [] };
      plants.push(plant); added++;
    }
    for (const pid of photoIds) logs.push({ id: newId('l_'), plantId: plant.id, type: 'photo', date: todayISO, action: 'note', photoId: pid, note: 'Imported from Claude' });
    const h = bp.health;
    if (h && h.status !== 'healthy' && h.issues.length) {
      const followUpOn = addDays(todayISO, h.recheckInDays ?? 7);
      diagnoses.push({ id: newId('d_'), plantId: plant.id, date: todayISO, photoId: photoIds[0], note: h.summary, symptoms: [], photoResults: [],
        issues: h.issues.map((i) => ({ issueId: 'claude', name: i.name, score: i.likelihood, actions: i.actions, products: i.products, signs: i.signs })),
        followUpOn, resolved: false, source: 'claude' });
      plant.checkOn = followUpOn;
      if (h.treatment) plant.extraTasks = [...plant.extraTasks.filter((x) => x.label !== h.treatment!.label),
        { id: newId('x_'), type: h.treatment.type, everyDays: h.treatment.everyDays, label: h.treatment.label, startOn: todayISO, until: addDays(todayISO, h.treatment.forDays) }];
      logs.push({ id: newId('l_'), plantId: plant.id, type: 'diagnosis', date: todayISO, action: 'note', note: `Claude: ${h.issues[0].name}` });
    }
  }
  return { plants, spots, diagnoses, logs, photos, added, updated };
}
