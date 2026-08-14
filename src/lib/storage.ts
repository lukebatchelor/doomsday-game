const STATS_KEY = "doomsday-stats";
const SETTINGS_KEY = "doomsday-settings";

export interface StoredStats {
  correct: number;
  total: number;
  streak: number;
  best: number;
  correctTimes: number[];
}

export interface StoredSettings {
  timerEnabled: boolean;
  showWorking: boolean;
}

export const DEFAULT_STATS: StoredStats = {
  correct: 0,
  total: 0,
  streak: 0,
  best: 0,
  correctTimes: [],
};

export const DEFAULT_SETTINGS: StoredSettings = {
  timerEnabled: false,
  showWorking: true,
};

export function loadStats(): StoredStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: StoredStats): void {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function loadSettings(): StoredSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: StoredSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
