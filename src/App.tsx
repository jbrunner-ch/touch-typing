import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AnimatePresence } from 'framer-motion';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { LearningPath } from './components/LearningPath';
import { LegalModal, type LegalPageId } from './components/LegalModal';
import { LegalPage } from './components/LegalPage';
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
  deleteProfileFromCloud,
  fetchProfileFromCloud,
  mergeLocalAndCloudState,
  saveProfileToCloud,
  subscribeToCloudProfile,
} from './utils/cloudSync';
import {
  auth,
  deleteCurrentAuthUser,
  isUserVerifiedForSync,
  signOutUser,
} from './utils/firebase';
import {
  countryToLanguage,
  detectCountryByIP,
  getCachedGeoCountry,
  LanguageProvider,
} from './utils/i18n';
import {
  adaptPlanForLayout,
  createQuickStarterLesson,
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

function getLegalPageFromPath(pathname: string): LegalPageId | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/privacy' || clean === '/privacy-policy') return 'privacy';
  if (clean === '/terms' || clean === '/terms-of-use') return 'terms';
  if (clean === '/imprint' || clean === '/legal-notice' || clean === '/impressum') return 'imprint';
  return null;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [detectedCountry, setDetectedCountry] = useState<string | null>(() =>
    getCachedGeoCountry()
  );
  const [appView, setAppView] = useState<'landing' | 'onboarding' | 'dashboard'>(() => {
    const initial = loadAppState();
    return initial.onboardingCompleted && initial.plan.length > 0 ? 'dashboard' : 'landing';
  });
  const [activeLesson, setActiveLesson] = useState<LessonNode | null>(null);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [legalPage, setLegalPage] = useState<LegalPageId | null>(null);
  const [standaloneLegalPage, setStandaloneLegalPage] = useState<LegalPageId | null>(() =>
    typeof window !== 'undefined' ? getLegalPageFromPath(window.location.pathname) : null
  );

  // Automatic one-time IP country lookup when language preference is 'auto'
  useEffect(() => {
    let active = true;
    if ((state.preferences.language ?? 'auto') === 'auto' && !detectedCountry) {
      detectCountryByIP().then((code) => {
        if (active && code) setDetectedCountry(code);
      });
    }
    return () => {
      active = false;
    };
  }, [state.preferences.language, detectedCountry]);

  const resolvedLang = useMemo(() => {
    const pref = state.preferences.language ?? 'auto';
    if (pref === 'en' || pref === 'de') return pref;
    return countryToLanguage(detectedCountry);
  }, [state.preferences.language, detectedCountry]);

  useEffect(() => {
    document.documentElement.lang = resolvedLang;
  }, [resolvedLang]);

  const setLanguagePreference = useCallback((pref: 'auto' | 'en' | 'de') => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, language: pref },
    }));
  }, []);

  const i18nValue = useMemo(
    () => ({
      lang: resolvedLang,
      preference: state.preferences.language ?? 'auto',
      detectedCountry,
      setLanguagePreference,
    }),
    [resolvedLang, state.preferences.language, detectedCountry, setLanguagePreference]
  );

  // Sync browser Back/Forward with standalone legal routes
  useEffect(() => {
    const onPopState = () => {
      setStandaloneLegalPage(getLegalPageFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToLegalPage = useCallback((page: LegalPageId) => {
    const targetPath = `/${page}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setLegalPage(null);
    setStandaloneLegalPage(page);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigateHome = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setStandaloneLegalPage(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Optional auth & cloud sync state (guest-first, zero automatic popups)
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authVersion, setAuthVersion] = useState<number>(0);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('local');

  const stateRef = useRef<AppState>(state);
  const isApplyingRemoteRef = useRef<boolean>(false);
  const cloudReadyRef = useRef<boolean>(false);

  const needsEmailVerification = Boolean(
    authUser && !isUserVerifiedForSync(authUser)
  );

  useEffect(() => {
    stateRef.current = state;
    saveAppState(state);
  }, [state]);

  // Reset scroll position cleanly when switching views
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [appView, state.onboardingCompleted, activeLesson?.id]);

  // Attach Firestore sync ONLY when a user voluntarily signs in AND is verified
  useEffect(() => {
    let unsubSnapshot: (() => void) | null = null;
    let cancelled = false;

    const connectCloudForUser = async (user: User) => {
      unsubSnapshot?.();
      unsubSnapshot = null;
      cloudReadyRef.current = false;

      if (!isUserVerifiedForSync(user)) {
        setSyncStatus('local');
        return;
      }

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
        if (!cancelled) setSyncStatus('error');
      }
    };

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      if (!user) {
        unsubSnapshot?.();
        unsubSnapshot = null;
        cloudReadyRef.current = false;
        setSyncStatus('local');
        return;
      }
      void connectCloudForUser(user);
    });

    return () => {
      cancelled = true;
      unsubSnapshot?.();
      unsubAuth();
    };
  }, [authVersion]);

  // Debounced cloud write whenever local state changes while signed in & verified
  useEffect(() => {
    if (!authUser || !isUserVerifiedForSync(authUser) || !cloudReadyRef.current) {
      return;
    }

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

  const handleOpenAuth = useCallback(() => {
    setAuthModalOpen(true);
  }, []);

  const handleVerifiedRefresh = useCallback(() => {
    setAuthVersion((v) => v + 1);
  }, []);

  const handleSignOut = async () => {
    await signOutUser();
    setSyncStatus('local');
  };

  const handleDeleteCloudAccount = async (): Promise<{ ok: boolean; message: string }> => {
    if (!authUser) return { ok: false, message: 'No signed-in account found.' };
    try {
      if (isUserVerifiedForSync(authUser)) {
        await deleteProfileFromCloud(authUser.uid);
      }
      const res = await deleteCurrentAuthUser();
      if (res.ok) {
        setSyncStatus('local');
      }
      return res;
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Could not delete cloud account.',
      };
    }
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
    setAppView('dashboard');
  };

  const handleStartQuizFromLanding = (selectedLayout: KeyboardLayoutId) => {
    setState((prev) => ({ ...prev, layout: selectedLayout }));
    setAppView('onboarding');
  };

  const handleStartQuickLessonFromLanding = (selectedLayout: KeyboardLayoutId) => {
    setState((prev) => ({ ...prev, layout: selectedLayout }));
    setActiveLesson(createQuickStarterLesson(selectedLayout));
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
    if (imported.onboardingCompleted && imported.plan.length > 0) {
      setAppView('dashboard');
    }
  };

  const handleRetakeQuiz = () => {
    setSettingsOpen(false);
    setActiveLesson(null);
    setState((prev) => ({
      ...prev,
      onboardingCompleted: false,
    }));
    setAppView('onboarding');
  };

  const handleResetAll = () => {
    clearAppState();
    setSettingsOpen(false);
    setActiveLesson(null);
    const fresh = createDefaultState('CH');
    setState(fresh);
    setAppView('landing');
    if (authUser && isUserVerifiedForSync(authUser)) {
      saveProfileToCloud(authUser.uid, fresh).catch(() => {});
    }
  };

  const hasExistingPlan = state.onboardingCompleted && state.plan.length > 0;

  const sharedModals = (
    <>
      <AnimatePresence>
        {authModalOpen && (
          <AuthModal
            authUser={authUser}
            needsEmailVerification={needsEmailVerification}
            onVerifiedRefresh={handleVerifiedRefresh}
            onOpenLegalPrivacy={() => {
              setAuthModalOpen(false);
              setLegalPage('privacy');
            }}
            onClose={() => setAuthModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {legalPage && (
          <LegalModal
            activePage={legalPage}
            onSelectPage={setLegalPage}
            onClose={() => setLegalPage(null)}
          />
        )}
      </AnimatePresence>
    </>
  );

  const renderActiveView = () => {
    if (standaloneLegalPage) {
      return (
        <LegalPage
          activePage={standaloneLegalPage}
          onSelectPage={navigateToLegalPage}
          onBackHome={navigateHome}
        />
      );
    }

    if (activeLesson) {
      const isFromLanding = !hasExistingPlan || appView === 'landing';
      return (
        <>
          <TypingEngine
            key={activeLesson.id}
            lesson={activeLesson}
            layout={state.layout}
            preferences={state.preferences}
            hasNextLesson={Boolean(nextLessonAfterActive)}
            backLabel={isFromLanding ? 'Home' : 'Path'}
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
          {sharedModals}
        </>
      );
    }

    if (appView === 'landing') {
      return (
        <div className="min-h-screen flex flex-col bg-[#1C1B18]">
          <div className="flex-1">
            <LandingPage
              initialLayout={state.layout}
              authUser={authUser}
              hasExistingPlan={hasExistingPlan}
              onStartQuiz={handleStartQuizFromLanding}
              onStartQuickLesson={handleStartQuickLessonFromLanding}
              onResumeDashboard={hasExistingPlan ? () => setAppView('dashboard') : undefined}
              onOpenAuth={handleOpenAuth}
            />
          </div>
          <Footer onOpenLegal={navigateToLegalPage} />
          {sharedModals}
        </div>
      );
    }

    if (appView === 'onboarding' || !hasExistingPlan) {
      return (
        <div className="min-h-screen flex flex-col bg-[#1C1B18]">
          <div className="flex-1">
            <Onboarding
              initialLayout={state.layout}
              soundEnabled={state.preferences.soundEnabled}
              authUser={authUser}
              onSignIn={handleOpenAuth}
              onBackToLanding={() => setAppView('landing')}
              onComplete={handleCompleteOnboarding}
            />
          </div>
          <Footer onOpenLegal={navigateToLegalPage} compact />
          {sharedModals}
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col bg-[#1C1B18]">
        <div className="flex-1">
          <LearningPath
            state={state}
            authUser={authUser}
            syncStatus={syncStatus}
            onSignIn={handleOpenAuth}
            onGoHome={() => setAppView('landing')}
            onStartLesson={(lesson) => setActiveLesson(lesson)}
            onStartWeakKeyDrill={handleStartWeakKeyDrill}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        </div>

        <Footer onOpenLegal={navigateToLegalPage} />

        <AnimatePresence>
          {settingsOpen && (
            <SettingsModal
              state={state}
              authUser={authUser}
              needsEmailVerification={needsEmailVerification}
              syncStatus={syncStatus}
              onOpenAuth={handleOpenAuth}
              onSignOut={handleSignOut}
              onDeleteCloudAccount={handleDeleteCloudAccount}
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

        {sharedModals}
      </div>
    );
  };

  return <LanguageProvider value={i18nValue}>{renderActiveView()}</LanguageProvider>;
}

export default App;
