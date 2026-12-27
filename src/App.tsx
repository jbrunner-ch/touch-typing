import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AnimatePresence } from 'framer-motion';
import { LearningPath } from './components/LearningPath';
import { Onboarding } from './components/Onboarding';
import { SettingsModal } from './components/SettingsModal';
import { TypingEngine, type LessonCompletionPayload } from './components/TypingEngine';
import type {
  AppState,
  DailyCommitmentMinutes,
  KeyboardLayoutId,
  LessonNode,
  OnboardingProfile,
  UserPreferences,
} from './types';
import {
  fetchProfileFromCloud,
  mergeLocalAndCloudState,
  saveProfileToCloud,
  subscribeToCloudProfile,
} from './utils/cloudSync';
import { auth, signInWithGoogle, signOutUser } from './utils/firebase';
import {
  adaptPlanForLayout,
  createWeakKeyQuickDrill,
  generateLearningPlan,
} from './utils/planGenerator';
import {
  clearAppState,
  computeUpdatedStreak,
  createDefaultState,
  getTodayDateString,
  loadAppState,
  saveAppState,
} from './utils/storage';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeLesson, setActiveLesson] = useState<LessonNode | null>(null);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  // Optional Google Sign-In & cloud sync state (zero popups or login walls)
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('local');
  const [authNotice, setAuthNotice] = useState<{
    message: string;
    standaloneUrl?: string;
  } | null>(null);

  const stateRef = useRef<AppState>(state);
  const isApplyingRemoteRef = useRef<boolean>(false);
  const cloudReadyRef = useRef<boolean>(false);

  useEffect(() => {
    stateRef.current = state;
    saveAppState(state);
  }, [state]);

  // Reset scroll position cleanly when switching views
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [state.onboardingCompleted, activeLesson?.id]);

  // Attach Firestore auth & realtime sync ONLY when a user voluntarily signs in
  useEffect(() => {
    let unsubSnapshot: (() => void) | null = null;
    let cancelled = false;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      unsubSnapshot?.();
      unsubSnapshot = null;
      cloudReadyRef.current = false;
      setAuthUser(user);

      if (!user) {
        setSyncStatus('local');
        return;
      }

      setAuthNotice(null);
      setSyncStatus('syncing');

      try {
        const cloudState = await fetchProfileFromCloud(user.uid);
        if (cancelled) return;

        if (cloudState) {
          const merged = mergeLocalAndCloudState(stateRef.current, cloudState);
          isApplyingRemoteRef.current = true;
          setState(merged);
          await saveProfileToCloud(user.uid, merged);
        } else {
          await saveProfileToCloud(user.uid, stateRef.current);
        }

        if (cancelled) return;
        cloudReadyRef.current = true;
        setSyncStatus('synced');

        unsubSnapshot = subscribeToCloudProfile(
          user.uid,
          (remoteState) => {
            if (cancelled) return;
            isApplyingRemoteRef.current = true;
            setState(remoteState);
            setSyncStatus('synced');
          },
          () => {
            if (!cancelled) setSyncStatus('error');
          }
        );
      } catch {
        if (!cancelled) {
          setSyncStatus('error');
        }
      }
    });

    return () => {
      cancelled = true;
      unsubSnapshot?.();
      unsubAuth();
    };
  }, []);

  // Debounced cloud write whenever local state changes while signed in
  useEffect(() => {
    if (!authUser || !cloudReadyRef.current) return;

    if (isApplyingRemoteRef.current) {
      isApplyingRemoteRef.current = false;
      return;
    }

    const uid = authUser.uid;
    const timer = window.setTimeout(() => {
      setSyncStatus('syncing');
      saveProfileToCloud(uid, state)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }, 650);

    return () => window.clearTimeout(timer);
  }, [state, authUser]);

  const handleSignIn = async () => {
    setAuthNotice(null);
    const outcome = await signInWithGoogle();
    if (outcome.status === 'popup_fallback') {
      setAuthNotice({
        message: outcome.message,
        standaloneUrl: outcome.standaloneUrl,
      });
    } else if (outcome.status === 'error') {
      setAuthNotice({ message: outcome.message });
    }
  };

  const handleSignOut = async () => {
    setAuthNotice(null);
    await signOutUser();
    setSyncStatus('local');
  };

  const handleCompleteOnboarding = (profile: OnboardingProfile) => {
    const plan = generateLearningPlan(profile);
    const mergedWeakKeys: Record<string, number> = { ...state.weakKeyStats };
    for (const [k, count] of Object.entries(profile.testResult.errorMap)) {
      mergedWeakKeys[k] = (mergedWeakKeys[k] ?? 0) + count;
    }

    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      profile,
      layout: profile.layout,
      plan,
      progress: {},
      weakKeyStats: mergedWeakKeys,
      todayDate: getTodayDateString(),
    }));
  };

  const handleChangeLayout = (newLayout: KeyboardLayoutId) => {
    setState((prev) => {
      const updatedProfile = prev.profile ? { ...prev.profile, layout: newLayout } : null;
      const updatedPlan = adaptPlanForLayout(prev.plan, newLayout, updatedProfile);
      return {
        ...prev,
        layout: newLayout,
        profile: updatedProfile,
        plan: updatedPlan,
      };
    });
  };

  const handleChangeDailyMinutes = (minutes: DailyCommitmentMinutes) => {
    setState((prev) => ({
      ...prev,
      profile: prev.profile ? { ...prev.profile, dailyMinutes: minutes } : null,
    }));
  };

  const handleUpdatePreferences = (prefs: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...prefs },
    }));
  };

  const handleCompleteLesson = (result: LessonCompletionPayload) => {
    setState((prev) => {
      const today = getTodayDateString();
      const { streak, lastPracticeDate } = computeUpdatedStreak(
        prev.streak,
        prev.lastPracticeDate
      );

      const isPlanLesson = prev.plan.some((l) => l.id === result.lesson.id);
      const nextProgress = { ...prev.progress };

      if (isPlanLesson) {
        const existing = nextProgress[result.lesson.id];
        nextProgress[result.lesson.id] = {
          lessonId: result.lesson.id,
          completed: true,
          stars: Math.max(existing?.stars ?? 0, result.stars) as 0 | 1 | 2 | 3,
          bestWpm: Math.max(existing?.bestWpm ?? 0, result.wpm),
          bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, result.accuracy),
          attempts: (existing?.attempts ?? 0) + 1,
          lastCompletedAt: new Date().toISOString(),
        };
      }

      const nextWeakStats = { ...prev.weakKeyStats };
      for (const [key, count] of Object.entries(result.errorMap)) {
        if (key.trim().length === 1) {
          nextWeakStats[key] = (nextWeakStats[key] ?? 0) + count;
        }
      }

      const addedMinutes = Number((result.durationSec / 60).toFixed(2));
      const todayMinutes =
        prev.todayDate === today
          ? Number((prev.todayMinutesPracticed + addedMinutes).toFixed(2))
          : addedMinutes;

      const sessionRecord = {
        id: `sess-${Date.now()}`,
        lessonId: result.lesson.id,
        lessonTitle: result.lesson.title,
        wpm: result.wpm,
        accuracy: result.accuracy,
        xpEarned: result.xpEarned,
        durationSec: result.durationSec,
        mostErrorKey: result.mostErrorKey,
        errorMap: result.errorMap,
        completedAt: new Date().toISOString(),
      };

      return {
        ...prev,
        xp: prev.xp + result.xpEarned,
        streak,
        lastPracticeDate,
        todayDate: today,
        todayMinutesPracticed: todayMinutes,
        progress: nextProgress,
        weakKeyStats: nextWeakStats,
        recentSessions: [sessionRecord, ...prev.recentSessions].slice(0, 30),
      };
    });
  };

  const nextLessonAfterActive = useMemo(() => {
    if (!activeLesson) return null;
    const idx = state.plan.findIndex((l) => l.id === activeLesson.id);
    if (idx >= 0 && idx < state.plan.length - 1) {
      return state.plan[idx + 1];
    }
    return null;
  }, [activeLesson, state.plan]);

  const handleStartWeakKeyDrill = () => {
    const drill = createWeakKeyQuickDrill(
      state.weakKeyStats,
      state.layout,
      state.profile?.testResult.wpm ?? 30
    );
    setActiveLesson(drill);
  };

  const handleImportState = (imported: AppState) => {
    setActiveLesson(null);
    setState(imported);
  };

  const handleRetakeQuiz = () => {
    setSettingsOpen(false);
    setActiveLesson(null);
    setState((prev) => ({
      ...prev,
      onboardingCompleted: false,
    }));
  };

  const handleResetAll = () => {
    clearAppState();
    setSettingsOpen(false);
    setActiveLesson(null);
    const fresh = createDefaultState('CH');
    setState(fresh);
    if (authUser) {
      saveProfileToCloud(authUser.uid, fresh).catch(() => {});
    }
  };

  // View 1: Onboarding Quiz (Guest-first, optional Sign-In button in header)
  if (!state.onboardingCompleted || state.plan.length === 0) {
    return (
      <Onboarding
        initialLayout={state.layout}
        soundEnabled={state.preferences.soundEnabled}
        authUser={authUser}
        authNotice={authNotice}
        onSignIn={handleSignIn}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  // View 2: Interactive Typing Engine
  if (activeLesson) {
    return (
      <TypingEngine
        key={activeLesson.id}
        lesson={activeLesson}
        layout={state.layout}
        preferences={state.preferences}
        hasNextLesson={Boolean(nextLessonAfterActive)}
        onUpdatePreferences={handleUpdatePreferences}
        onCompleteLesson={handleCompleteLesson}
        onNextLesson={() => {
          if (nextLessonAfterActive) {
            setActiveLesson(nextLessonAfterActive);
          } else {
            setActiveLesson(null);
          }
        }}
        onBackToPath={() => setActiveLesson(null)}
      />
    );
  }

  // View 3: Personalized Learning Path Dashboard + Settings Modal
  return (
    <>
      <LearningPath
        state={state}
        authUser={authUser}
        syncStatus={syncStatus}
        authNotice={authNotice}
        onSignIn={handleSignIn}
        onStartLesson={(lesson) => setActiveLesson(lesson)}
        onStartWeakKeyDrill={handleStartWeakKeyDrill}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <AnimatePresence>
        {settingsOpen && (
          <SettingsModal
            state={state}
            authUser={authUser}
            syncStatus={syncStatus}
            authNotice={authNotice}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onClose={() => setSettingsOpen(false)}
            onChangeLayout={handleChangeLayout}
            onChangeDailyMinutes={handleChangeDailyMinutes}
            onUpdatePreferences={handleUpdatePreferences}
            onImportState={handleImportState}
            onRetakeQuiz={handleRetakeQuiz}
            onResetAll={handleResetAll}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export default App;
