const LIFETIME_KEY = "doomsday-lifetime-stats";
const SETTINGS_KEY = "doomsday-settings";

export interface LifetimeStats {
  bestStreak: number;
  lifetimeCorrect: number;
  lifetimeTotal: number;
  sessionsCount: number;
}

export interface StoredSettings {
  timerEnabled: boolean;
  showWorking: boolean;
  leapYearHint: boolean;
}

export const DEFAULT_LIFETIME_STATS: LifetimeStats = {
  bestStreak: 0,
  lifetimeCorrect: 0,
  lifetimeTotal: 0,
  sessionsCount: 0,
};

export const DEFAULT_SETTINGS: StoredSettings = {
  timerEnabled: false,
  showWorking: true,
  leapYearHint: false,
};

export function loadLifetimeStats(): LifetimeStats {
  try {
    const raw = localStorage.getItem(LIFETIME_KEY);
    if (!raw) return { ...DEFAULT_LIFETIME_STATS };
    return { ...DEFAULT_LIFETIME_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_LIFETIME_STATS };
  }
}

export function saveLifetimeStats(stats: LifetimeStats): void {
  localStorage.setItem(LIFETIME_KEY, JSON.stringify(stats));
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
