import type { AppState, KeyboardLayoutId } from '../types';

const STORAGE_KEY = 'keycraft_touch_typing_state_v1';

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultState(defaultLayout: KeyboardLayoutId = 'CH'): AppState {
  return {
    version: 1,
    onboardingCompleted: false,
    profile: null,
    layout: defaultLayout,
    plan: [],
    progress: {},
    xp: 0,
    streak: 0,
    lastPracticeDate: null,
    todayMinutesPracticed: 0,
    todayDate: getTodayDateString(),
    weakKeyStats: {},
    recentSessions: [],
    preferences: {
      soundEnabled: true,
      showKeyboard: true,
      showFingerColors: true,
      language: 'auto',
    },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createDefaultState();
    const today = getTodayDateString();
    const yesterday = getYesterdayDateString();

    const merged: AppState = {
      ...defaults,
      ...parsed,
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences ?? {}),
      },
      progress: parsed.progress ?? {},
      weakKeyStats: parsed.weakKeyStats ?? {},
      recentSessions: Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [],
      plan: Array.isArray(parsed.plan) ? parsed.plan : [],
    };

    // Reset daily minutes counter if day rolled over
    if (merged.todayDate !== today) {
      merged.todayDate = today;
      merged.todayMinutesPracticed = 0;
    }

    // If user missed more than 1 full day, reset active streak to 0
    if (
      merged.lastPracticeDate &&
      merged.lastPracticeDate !== today &&
      merged.lastPracticeDate !== yesterday
    ) {
      merged.streak = 0;
    }

    return merged;
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearAppState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Updates streak count when the user completes a typing session today.
 */
export function computeUpdatedStreak(
  currentStreak: number,
  lastPracticeDate: string | null
): { streak: number; lastPracticeDate: string } {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  if (lastPracticeDate === today) {
    return { streak: Math.max(1, currentStreak), lastPracticeDate: today };
  }
  if (lastPracticeDate === yesterday) {
    return { streak: currentStreak + 1, lastPracticeDate: today };
  }
  return { streak: 1, lastPracticeDate: today };
}

/**
 * Downloads the full app state as a formatted JSON backup file.
 */
export function exportStateAsJson(state: AppState): void {
  const payload = {
    app: 'KeyCraft Touch Typing',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `keycraft-backup-${getTodayDateString()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Validates and parses an imported JSON backup file.
 */
export function parseImportedBackup(jsonText: string): { ok: true; state: AppState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const candidate = (parsed.data ?? parsed) as Partial<AppState>;

    if (!candidate || typeof candidate !== 'object') {
      return { ok: false, error: 'Backup file does not contain valid KeyCraft data.' };
    }
    if (
      candidate.layout !== 'CH' &&
      candidate.layout !== 'DE' &&
      candidate.layout !== 'US'
    ) {
      return { ok: false, error: 'Invalid or missing keyboard layout in backup file.' };
    }
    if (typeof candidate.xp !== 'number' || !Array.isArray(candidate.plan)) {
      return { ok: false, error: 'Backup file is missing required progress fields.' };
    }

    const defaults = createDefaultState(candidate.layout);
    const merged: AppState = {
      ...defaults,
      ...candidate,
      preferences: {
        ...defaults.preferences,
        ...(candidate.preferences ?? {}),
      },
      progress: candidate.progress ?? {},
      weakKeyStats: candidate.weakKeyStats ?? {},
      recentSessions: Array.isArray(candidate.recentSessions) ? candidate.recentSessions : [],
    };

    return { ok: true, state: merged };
  } catch {
    return { ok: false, error: 'Could not parse JSON. Please select a valid KeyCraft backup file.' };
  }
}
