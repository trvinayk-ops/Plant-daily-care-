export type TaskType = 'water' | 'fertilize' | 'pest' | 'clean' | 'prune' | 'repot' | 'check';
export type Season = 'summer' | 'monsoon' | 'winter';
export type Light = 'full-sun' | 'partial-sun' | 'bright-indirect' | 'low-light';
export type MatchLevel = 'species' | 'genus' | 'family' | 'generic' | 'manual';

export interface Interval { everyDays: number; howTo: string }

export interface CareProfile {
  matchLevel: MatchLevel;
  commonName: string;
  scientificName?: string;
  family?: string;
  summary?: string;
  light: Light;
  sunHours: [number, number];
  temperature: string;
  humidity: string;
  environment: string;
  pottingMix: string;
  potSize: string;
  water: { summer: number; monsoon: number; winter: number; howTo: string; checkTip: string };
  fertilize: Interval & { product: string; pauseInWinter: boolean };
  pest: Interval & { product: string; commonPests: string[] };
  clean: Interval | null;
  prune: Interval;
  repot: Interval;
  tips: string[];
  toxicToPets: boolean | null;
  sources: { title: string; url: string }[];
}

export interface ExtraTask { id: string; type: 'pest' | 'fertilize'; everyDays: number; label: string; until: string; lastDone?: string; startOn: string }

export interface Plant {
  id: string;
  /** Stable id from an import bundle so re-imports update the same plant. */
  importRef?: string;
  nickname: string;
  photoIds: string[];
  spotId?: string;
  outdoor: boolean;
  addedOn: string;
  archived: boolean;
  care: CareProfile;
  lastDone: Partial<Record<TaskType, string>>;
  snoozedUntil: Partial<Record<TaskType, string>>;
  checkOn?: string;
  extraTasks: ExtraTask[];
}

export type Direction = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'indoor';
export interface Spot { id: string; name: string; direction: Direction; sunHours: number; outdoor: boolean }

export interface CareLog {
  id: string; plantId: string; type: TaskType | 'note' | 'photo' | 'diagnosis';
  date: string; action: 'done' | 'skipped' | 'snoozed' | 'note'; note?: string; photoId?: string;
}

export interface IssueActions { now: string[]; week: string[]; prevent: string[] }
export interface Diagnosis {
  id: string; plantId?: string; date: string; photoId?: string; note?: string; symptoms: string[];
  photoResults: { name: string; score: number; description?: string }[];
  issues: { issueId: string; name: string; score: number; actions: IssueActions; products: string[]; signs?: string[] }[];
  followUpOn: string; resolved: boolean; source?: 'claude' | 'symptoms';
}

export interface Supply { id: string; name: string; qty: number; unit: string; lowAt: number }

export interface Settings {
  city?: string; lat?: number; lon?: number;
  weatherOn: boolean;
  reminderTime: string;
  remindersOn: boolean;
  drive: { connected: boolean; email?: string; lastBackupAt?: string; autoBackup: boolean; accessToken?: string; refreshToken?: string; tokenExpiresAt?: number; lastError?: string };
}

export interface WeatherDay { date: string; rainMm: number; maxTempC: number }

export interface TodayTask {
  key: string; plantId: string; plantName: string; type: TaskType; label: string;
  dueOn: string; overdueDays: number; note?: string; extraTaskId?: string;
}
