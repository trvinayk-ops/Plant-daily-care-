import type { CareLog, Diagnosis, Plant, Settings, Spot, Supply } from '../core/types';

export interface BackupData { plants: Plant[]; spots: Spot[]; logs: CareLog[]; diagnoses: Diagnosis[]; supplies: Supply[]; settings: Settings }
export interface BackupFile extends Omit<BackupData, 'settings'> {
  app: 'balcony-garden'; schema: 1; exportedAt: string;
  settings: Omit<Settings, 'drive'>;
  photos: Record<string, string>;
}

export function allPhotoIds(d: Pick<BackupData, 'plants' | 'logs' | 'diagnoses'>): string[] {
  const s = new Set<string>();
  d.plants.forEach((p) => p.photoIds.forEach((i) => s.add(i)));
  d.logs.forEach((l) => l.photoId && s.add(l.photoId));
  d.diagnoses.forEach((x) => x.photoId && s.add(x.photoId));
  return [...s];
}

/** Pure: build the backup JSON. `loadPhoto` returns a data URL or null. */
export async function buildBackup(d: BackupData, loadPhoto: (id: string) => Promise<string | null>, now = new Date()): Promise<string> {
  const photos: Record<string, string> = {};
  for (const id of allPhotoIds(d)) { const p = await loadPhoto(id); if (p) photos[id] = p; }
  const { drive: _drive, ...settings } = d.settings;
  const file: BackupFile = { app: 'balcony-garden', schema: 1, exportedAt: now.toISOString(), plants: d.plants, spots: d.spots, logs: d.logs, diagnoses: d.diagnoses, supplies: d.supplies, settings, photos };
  return JSON.stringify(file);
}

export function parseBackup(json: string): BackupFile {
  let f: BackupFile;
  try { f = JSON.parse(json); } catch { throw new Error('Backup file is not valid JSON.'); }
  if (f?.app !== 'balcony-garden' || f.schema !== 1 || !Array.isArray(f.plants)) throw new Error('This is not a Balcony Garden backup file.');
  return { ...f, spots: f.spots ?? [], logs: f.logs ?? [], diagnoses: f.diagnoses ?? [], supplies: f.supplies ?? [], photos: f.photos ?? {} };
}
