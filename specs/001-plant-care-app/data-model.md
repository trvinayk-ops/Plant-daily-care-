# Data model

All dates are local calendar dates `YYYY-MM-DD` unless noted. IDs are random strings.

```ts
type TaskType = 'water' | 'fertilize' | 'pest' | 'clean' | 'prune' | 'repot' | 'check';
type Season = 'summer' | 'monsoon' | 'winter';   // post-monsoon uses summer values

interface CareProfile {
  matchLevel: 'species' | 'genus' | 'family' | 'generic' | 'manual';
  commonName: string; scientificName?: string; family?: string; summary?: string;
  light: 'full-sun' | 'partial-sun' | 'bright-indirect' | 'low-light';
  sunHours: [number, number];            // ideal direct sun hours range
  temperature: string; humidity: string; environment: string;
  pottingMix: string; potSize: string;
  water: { summer: number; monsoon: number; winter: number; howTo: string; checkTip: string }; // days
  fertilize: { everyDays: number; product: string; howTo: string; pauseInWinter: boolean };
  pest: { everyDays: number; product: string; howTo: string; commonPests: string[] };
  clean: { everyDays: number; howTo: string } | null;   // leaf shampoo / wipe
  prune: { everyDays: number; howTo: string };
  repot: { everyDays: number; howTo: string };
  tips: string[]; toxicToPets: boolean | null; sources: { title: string; url: string }[];
}

interface Plant {
  importRef?: string;                   // bundle `ref`, so re-imports update the same plant
  id: string; nickname: string; photoIds: string[]; spotId?: string; outdoor: boolean;
  addedOn: string; archived: boolean; care: CareProfile;
  lastDone: Partial<Record<TaskType, string>>;
  snoozedUntil: Partial<Record<TaskType, string>>;
  checkOn?: string;                      // follow-up from a diagnosis
  extraTasks: { id: string; type: 'pest' | 'fertilize'; everyDays: number; label: string; until: string }[];
}

interface Spot { id: string; name: string; direction: 'N'|'NE'|'E'|'SE'|'S'|'SW'|'W'|'NW'|'indoor'; sunHours: number; outdoor: boolean; }

interface CareLog { id: string; plantId: string; type: TaskType | 'note' | 'photo'; date: string; action: 'done'|'skipped'|'snoozed'|'note'; note?: string; photoId?: string; }

interface Diagnosis {
  id: string; plantId?: string; date: string; photoId?: string; note?: string; symptoms: string[];
  photoResults: { name: string; score: number; description?: string }[];
  issues: { issueId: string; name: string; score: number; actions: { now: string[]; week: string[]; prevent: string[] } }[];
  followUpOn: string; resolved: boolean;
}

interface Supply { id: string; name: string; qty: number; unit: string; lowAt: number; }

interface Settings {
  plantnetKey?: string; city?: string; lat?: number; lon?: number; weatherOn: boolean;
  reminderTime: string; /* "08:00" */ remindersOn: boolean;
  drive: { connected: boolean; email?: string; lastBackupAt?: string; autoBackup: boolean };
}

interface BackupFile { schema: 1; exportedAt: string; app: 'balcony-garden';
  plants: Plant[]; spots: Spot[]; logs: CareLog[]; diagnoses: Diagnosis[]; supplies: Supply[];
  settings: Omit<Settings, 'plantnetKey' | 'drive'>; photos: Record<string, string /* data URL */>; }
```

## Due task rule
`intervalDays = care.water[season]` for water, else the task's `everyDays` (0 or null = never).
`due = lastDone + intervalDays` (if never done: `addedOn`, so new plants show today);
`effectiveDue = max(due, snoozedUntil)`; due if `effectiveDue <= today`; `overdueDays = today - effectiveDue`.
