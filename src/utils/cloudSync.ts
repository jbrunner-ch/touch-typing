import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  AppState,
  KeyboardLayoutId,
  LessonNode,
  LessonProgress,
  OnboardingProfile,
  SessionRecord,
  UserPreferences,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { createDefaultState, getTodayDateString } from './storage';

const COLLECTION = 'typingProfiles';

export interface CloudTypingProfileDoc {
  ownerId: string;
  version: number;
  onboardingCompleted: boolean;
  layout: KeyboardLayoutId;
  xp: number;
  streak: number;
  lastPracticeDate: string;
  todayMinutesPracticed: number;
  todayDate: string;
  profileJson: string;
  planJson: string;
  progressJson: string;
  weakKeyStatsJson: string;
  recentSessionsJson: string;
  preferencesJson: string;
  updatedAt: string;
}

function safeJsonStringify(value: unknown, maxLength: number, fallback: string): string {
  const str = JSON.stringify(value);
  if (str.length <= maxLength) return str;
  return fallback;
}

export function serializeAppStateForCloud(
  uid: string,
  state: AppState
): CloudTypingProfileDoc {
  const safeSessions = state.recentSessions.slice(0, 30);
  return {
    ownerId: uid,
    version: Math.max(1, Math.floor(state.version || 1)),
    onboardingCompleted: Boolean(state.onboardingCompleted),
    layout: state.layout === 'DE' || state.layout === 'US' ? state.layout : 'CH',
    xp: Math.max(0, Math.floor(state.xp || 0)),
    streak: Math.max(0, Math.floor(state.streak || 0)),
    lastPracticeDate: state.lastPracticeDate ?? '',
    todayMinutesPracticed: Math.max(0, Number(state.todayMinutesPracticed || 0)),
    todayDate: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(state.todayDate)
      ? state.todayDate
      : getTodayDateString(),
    profileJson: safeJsonStringify(state.profile, 8000, 'null'),
    planJson: safeJsonStringify(state.plan, 32000, '[]'),
    progressJson: safeJsonStringify(state.progress, 16000, '{}'),
    weakKeyStatsJson: safeJsonStringify(state.weakKeyStats, 4000, '{}'),
    recentSessionsJson: safeJsonStringify(safeSessions, 32000, '[]'),
    preferencesJson: safeJsonStringify(state.preferences, 1000, '{}'),
    updatedAt: new Date().toISOString(),
  };
}

function safeParse<T>(json: string | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

export function deserializeCloudDocToAppState(
  raw: Partial<CloudTypingProfileDoc>
): AppState {
  const layout: KeyboardLayoutId =
    raw.layout === 'DE' || raw.layout === 'US' ? raw.layout : 'CH';
  const defaults = createDefaultState(layout);
  const today = getTodayDateString();

  const profile = safeParse<OnboardingProfile | null>(raw.profileJson, null);
  const plan = safeParse<LessonNode[]>(raw.planJson, []);
  const progress = safeParse<Record<string, LessonProgress>>(raw.progressJson, {});
  const weakKeyStats = safeParse<Record<string, number>>(raw.weakKeyStatsJson, {});
  const recentSessions = safeParse<SessionRecord[]>(raw.recentSessionsJson, []);
  const prefs = safeParse<Partial<UserPreferences>>(raw.preferencesJson, {});

  const docToday = raw.todayDate || today;
  const todayMinutes =
    docToday === today ? Math.max(0, Number(raw.todayMinutesPracticed || 0)) : 0;

  return {
    ...defaults,
    version: raw.version ?? 1,
    onboardingCompleted: Boolean(raw.onboardingCompleted && plan.length > 0),
    profile,
    layout,
    plan,
    progress,
    xp: Math.max(0, Number(raw.xp || 0)),
    streak: Math.max(0, Number(raw.streak || 0)),
    lastPracticeDate: raw.lastPracticeDate ? raw.lastPracticeDate : null,
    todayMinutesPracticed: todayMinutes,
    todayDate: today,
    weakKeyStats,
    recentSessions,
    preferences: {
      ...defaults.preferences,
      ...prefs,
    },
  };
}

/**
 * Non-destructively merges local guest progress with existing cloud progress
 * when the user signs in, preserving higher XP, streaks, stars, and best WPMs.
 */
export function mergeLocalAndCloudState(local: AppState, cloud: AppState): AppState {
  if (!local.onboardingCompleted && cloud.onboardingCompleted) {
    return cloud;
  }
  if (local.onboardingCompleted && !cloud.onboardingCompleted) {
    return local;
  }

  // Both have progress: prefer cloud plan/profile if cloud has more XP, else local
  const preferCloudBase = cloud.xp >= local.xp;
  const base = preferCloudBase ? cloud : local;
  const other = preferCloudBase ? local : cloud;

  const mergedProgress: Record<string, LessonProgress> = { ...other.progress };
  for (const [id, prog] of Object.entries(base.progress)) {
    const existing = mergedProgress[id];
    if (!existing) {
      mergedProgress[id] = prog;
    } else {
      mergedProgress[id] = {
        lessonId: id,
        completed: existing.completed || prog.completed,
        stars: Math.max(existing.stars, prog.stars) as 0 | 1 | 2 | 3,
        bestWpm: Math.max(existing.bestWpm, prog.bestWpm),
        bestAccuracy: Math.max(existing.bestAccuracy, prog.bestAccuracy),
        attempts: Math.max(existing.attempts, prog.attempts),
        lastCompletedAt:
          (prog.lastCompletedAt ?? '') >= (existing.lastCompletedAt ?? '')
            ? prog.lastCompletedAt
            : existing.lastCompletedAt,
      };
    }
  }

  const mergedWeakKeys: Record<string, number> = { ...other.weakKeyStats };
  for (const [k, count] of Object.entries(base.weakKeyStats)) {
    mergedWeakKeys[k] = Math.max(mergedWeakKeys[k] ?? 0, count);
  }

  const seenSessions = new Set<string>();
  const mergedSessions: SessionRecord[] = [];
  for (const s of [...base.recentSessions, ...other.recentSessions]) {
    if (!seenSessions.has(s.id)) {
      seenSessions.add(s.id);
      mergedSessions.push(s);
    }
  }
  mergedSessions.sort((a, b) => b.completedAt.localeCompare(a.completedAt));

  const latestPracticeDate =
    (base.lastPracticeDate ?? '') >= (other.lastPracticeDate ?? '')
      ? base.lastPracticeDate
      : other.lastPracticeDate;

  return {
    ...base,
    xp: Math.max(base.xp, other.xp),
    streak: Math.max(base.streak, other.streak),
    lastPracticeDate: latestPracticeDate,
    todayMinutesPracticed: Math.max(
      base.todayMinutesPracticed,
      other.todayMinutesPracticed
    ),
    progress: mergedProgress,
    weakKeyStats: mergedWeakKeys,
    recentSessions: mergedSessions.slice(0, 30),
  };
}

export async function fetchProfileFromCloud(uid: string): Promise<AppState | null> {
  const path = `${COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, COLLECTION, uid));
    if (!snap.exists()) return null;
    return deserializeCloudDocToAppState(snap.data() as Partial<CloudTypingProfileDoc>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveProfileToCloud(uid: string, state: AppState): Promise<void> {
  const path = `${COLLECTION}/${uid}`;
  try {
    const payload = serializeAppStateForCloud(uid, state);
    await setDoc(doc(db, COLLECTION, uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteProfileFromCloud(uid: string): Promise<void> {
  const path = `${COLLECTION}/${uid}`;
  try {
    await deleteDoc(doc(db, COLLECTION, uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeToCloudProfile(
  uid: string,
  onRemoteState: (remote: AppState) => void,
  onSyncError: (err: unknown) => void
): Unsubscribe {
  const path = `${COLLECTION}/${uid}`;
  return onSnapshot(
    doc(db, COLLECTION, uid),
    (snap) => {
      if (!snap.exists()) return;
      // Ignore local pending writes so we don't loop on our own saves
      if (snap.metadata.hasPendingWrites) return;
      const remoteState = deserializeCloudDocToAppState(
        snap.data() as Partial<CloudTypingProfileDoc>
      );
      onRemoteState(remoteState);
    },
    (err) => {
      onSyncError(err);
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch {
        // Already logged as structured FirestoreErrorInfo
      }
    }
  );
}
