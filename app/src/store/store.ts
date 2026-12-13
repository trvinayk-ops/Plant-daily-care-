import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CareLog, Diagnosis, Plant, Settings, Spot, Supply, TaskType, TodayTask, WeatherDay } from '../core/types';
import { addDays, today } from '../core/dates';
import { newId } from '../core/ids';
import { applyBundle, type Bundle } from '../core/bundle';
import { savePhoto, deletePhoto } from '../services/photos';
import type { BackupFile } from './backup';

export interface GardenState {
  plants: Plant[]; spots: Spot[]; logs: CareLog[]; diagnoses: Diagnosis[]; supplies: Supply[];
  settings: Settings;
  weather?: { fetchedOn: string; days: WeatherDay[] };
  lastChangeAt: string; // ISO timestamp, drives auto backup
  hydrated: boolean;

  addPlant: (p: Omit<Plant, 'id'>, photoDataUrl?: string) => Promise<string>;
  updatePlant: (id: string, patch: Partial<Plant>) => void;
  deletePlant: (id: string) => void;
  addPlantPhoto: (plantId: string, dataUrl: string, note?: string) => Promise<void>;
  completeTask: (t: TodayTask, action: 'done' | 'skipped' | 'snoozed') => void;
  markDone: (plantId: string, type: TaskType, note?: string) => void;
  addNote: (plantId: string, note: string) => void;
  addDiagnosis: (d: Omit<Diagnosis, 'id'>, photoDataUrl?: string) => Promise<string>;
  resolveDiagnosis: (id: string) => void;
  addTreatment: (plantId: string, t: { type: 'pest' | 'fertilize'; everyDays: number; forDays: number; label: string }) => void;
  importBundle: (b: Bundle) => Promise<{ added: number; updated: number }>;
  restoreBackup: (f: BackupFile) => Promise<void>;
  upsertSpot: (s: Spot) => void; deleteSpot: (id: string) => void;
  upsertSupply: (s: Supply) => void; deleteSupply: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setDrive: (patch: Partial<Settings['drive']>) => void;
  setWeather: (days: WeatherDay[]) => void;
}

const DEFAULT_SETTINGS: Settings = {
  weatherOn: true, reminderTime: '08:00', remindersOn: true,
  drive: { connected: false, autoBackup: true },
};

const DEFAULT_SUPPLIES: Supply[] = [
  { id: 'sup_cocopeat', name: 'Cocopeat block', qty: 1, unit: 'blocks (5 kg)', lowAt: 1 },
  { id: 'sup_vermi', name: 'Vermicompost', qty: 2, unit: 'kg', lowAt: 1 },
  { id: 'sup_neem', name: 'Neem oil', qty: 250, unit: 'ml', lowAt: 50 },
  { id: 'sup_soap', name: 'Liquid soap (for sprays)', qty: 1, unit: 'bottle', lowAt: 0 },
  { id: 'sup_perlite', name: 'Perlite', qty: 1, unit: 'kg', lowAt: 0 },
];

const changed = () => ({ lastChangeAt: new Date().toISOString() });

export const useGarden = create<GardenState>()(
  persist(
    (set, get) => ({
      plants: [], spots: [], logs: [], diagnoses: [], supplies: DEFAULT_SUPPLIES,
      settings: DEFAULT_SETTINGS, lastChangeAt: new Date(0).toISOString(), hydrated: false,

      addPlant: async (p, photoDataUrl) => {
        const id = newId('p_');
        const photoIds = [...p.photoIds];
        if (photoDataUrl) { const ph = newId('ph_'); await savePhoto(ph, photoDataUrl); photoIds.unshift(ph); }
        set((s) => ({ plants: [...s.plants, { ...p, id, photoIds }], ...changed() }));
        return id;
      },
      updatePlant: (id, patch) => set((s) => ({ plants: s.plants.map((p) => (p.id === id ? { ...p, ...patch } : p)), ...changed() })),
      deletePlant: (id) => {
        const p = get().plants.find((x) => x.id === id);
        p?.photoIds.forEach((ph) => deletePhoto(ph).catch(() => {}));
        set((s) => ({ plants: s.plants.filter((x) => x.id !== id), logs: s.logs.filter((l) => l.plantId !== id), diagnoses: s.diagnoses.filter((d) => d.plantId !== id), ...changed() }));
      },
      addPlantPhoto: async (plantId, dataUrl, note) => {
        const ph = newId('ph_'); await savePhoto(ph, dataUrl);
        set((s) => ({
          plants: s.plants.map((p) => (p.id === plantId ? { ...p, photoIds: [ph, ...p.photoIds] } : p)),
          logs: [...s.logs, { id: newId('l_'), plantId, type: 'photo', date: today(), action: 'note', photoId: ph, note }], ...changed(),
        }));
      },
      completeTask: (t, action) => {
        const d = today();
        set((s) => ({
          plants: s.plants.map((p) => {
            if (p.id !== t.plantId) return p;
            if (t.extraTaskId) {
              if (action === 'snoozed') return { ...p, extraTasks: p.extraTasks.map((x) => (x.id === t.extraTaskId ? { ...x, lastDone: addDays(d, 1 - x.everyDays) } : x)) };
              return { ...p, extraTasks: p.extraTasks.map((x) => (x.id === t.extraTaskId ? { ...x, lastDone: d } : x)) };
            }
            if (t.type === 'check') return action === 'snoozed' ? { ...p, checkOn: addDays(d, 1) } : { ...p, checkOn: undefined };
            if (action === 'snoozed') return { ...p, snoozedUntil: { ...p.snoozedUntil, [t.type]: addDays(d, 1) } };
            // done or skipped both restart the interval from today
            const snoozedUntil = { ...p.snoozedUntil }; delete snoozedUntil[t.type];
            return { ...p, lastDone: { ...p.lastDone, [t.type]: d }, snoozedUntil };
          }),
          logs: [...s.logs, { id: newId('l_'), plantId: t.plantId, type: t.type, date: d, action, note: t.extraTaskId ? t.label : undefined }],
          ...changed(),
        }));
      },
      markDone: (plantId, type, note) => {
        const d = today();
        set((s) => ({
          plants: s.plants.map((p) => (p.id === plantId ? { ...p, lastDone: { ...p.lastDone, [type]: d } } : p)),
          logs: [...s.logs, { id: newId('l_'), plantId, type, date: d, action: 'done', note }], ...changed(),
        }));
      },
      addNote: (plantId, note) => set((s) => ({ logs: [...s.logs, { id: newId('l_'), plantId, type: 'note', date: today(), action: 'note', note }], ...changed() })),
      addDiagnosis: async (d, photoDataUrl) => {
        const id = newId('d_');
        let photoId = d.photoId;
        if (photoDataUrl) { photoId = newId('ph_'); await savePhoto(photoId, photoDataUrl); }
        set((s) => ({
          diagnoses: [...s.diagnoses, { ...d, id, photoId }],
          plants: d.plantId ? s.plants.map((p) => (p.id === d.plantId ? { ...p, checkOn: d.followUpOn, photoIds: photoId && photoDataUrl ? [...p.photoIds, photoId] : p.photoIds } : p)) : s.plants,
          logs: d.plantId ? [...s.logs, { id: newId('l_'), plantId: d.plantId, type: 'diagnosis', date: d.date, action: 'note', note: d.issues[0]?.name ?? 'Diagnosis', photoId }] : s.logs,
          ...changed(),
        }));
        return id;
      },
      resolveDiagnosis: (id) => set((s) => {
        const d = s.diagnoses.find((x) => x.id === id);
        return {
          diagnoses: s.diagnoses.map((x) => (x.id === id ? { ...x, resolved: true } : x)),
          plants: d?.plantId ? s.plants.map((p) => (p.id === d.plantId ? { ...p, checkOn: undefined } : p)) : s.plants, ...changed(),
        };
      }),
      addTreatment: (plantId, t) => {
        const d = today();
        set((s) => ({
          plants: s.plants.map((p) => (p.id === plantId ? { ...p, extraTasks: [...p.extraTasks.filter((x) => x.label !== t.label), { id: newId('x_'), type: t.type, everyDays: t.everyDays, label: t.label, startOn: d, until: addDays(d, t.forDays) }] } : p)),
          ...changed(),
        }));
      },
      importBundle: async (b) => {
        const s = get();
        const r = applyBundle(b, { plants: s.plants, spots: s.spots }, today());
        for (const [id, data] of Object.entries(r.photos)) await savePhoto(id, data);
        set((st) => ({ plants: r.plants, spots: r.spots, diagnoses: [...st.diagnoses, ...r.diagnoses], logs: [...st.logs, ...r.logs], ...changed() }));
        return { added: r.added, updated: r.updated };
      },
      restoreBackup: async (f) => {
        for (const [id, data] of Object.entries(f.photos)) await savePhoto(id, data);
        set((s) => ({
          plants: f.plants, spots: f.spots, logs: f.logs, diagnoses: f.diagnoses, supplies: f.supplies,
          settings: { ...s.settings, ...f.settings, drive: s.settings.drive }, ...changed(),
        }));
      },
      upsertSpot: (sp) => set((s) => ({ spots: s.spots.some((x) => x.id === sp.id) ? s.spots.map((x) => (x.id === sp.id ? sp : x)) : [...s.spots, sp], ...changed() })),
      deleteSpot: (id) => set((s) => ({ spots: s.spots.filter((x) => x.id !== id), plants: s.plants.map((p) => (p.spotId === id ? { ...p, spotId: undefined } : p)), ...changed() })),
      upsertSupply: (sp) => set((s) => ({ supplies: s.supplies.some((x) => x.id === sp.id) ? s.supplies.map((x) => (x.id === sp.id ? sp : x)) : [...s.supplies, sp], ...changed() })),
      deleteSupply: (id) => set((s) => ({ supplies: s.supplies.filter((x) => x.id !== id), ...changed() })),
      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch }, ...changed() })),
      setDrive: (patch) => set((s) => ({ settings: { ...s.settings, drive: { ...s.settings.drive, ...patch } } })),
      setWeather: (days) => set({ weather: { fetchedOn: today(), days } }),
    }),
    {
      name: 'balcony-garden',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated: _h, ...rest }) => rest,
      onRehydrateStorage: () => () => { useGarden.setState({ hydrated: true }); },
    },
  ),
);
