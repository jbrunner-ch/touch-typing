import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import { Cloud, ExternalLink, LogIn, Settings, SlidersHorizontal, Zap } from 'lucide-react';
import type { CloudSyncStatus } from '../App';
import { formatKeyDisplay, KEYBOARD_LAYOUTS } from '../data/keyboardLayouts';
import type { AppState, LessonNode } from '../types';
import {
  PixelBoltIcon,
  PixelCheckIcon,
  PixelCrownIcon,
  PixelFlameIcon,
  PixelKeyboardIcon,
  PixelLockIcon,
  PixelMascot,
  PixelPlayIcon,
  PixelStarIcon,
  PixelTargetIcon,
} from './PixelIcons';

interface LearningPathProps {
  state: AppState;
  authUser: User | null;
  syncStatus: CloudSyncStatus;
  authNotice: { message: string; standaloneUrl?: string } | null;
  onSignIn: () => void;
  onStartLesson: (lesson: LessonNode) => void;
  onStartWeakKeyDrill: () => void;
  onOpenSettings: () => void;
}

const UNIT_STYLES = [
  { bg: 'bg-[#2E241E]', border: 'border-[#D97757]', badge: 'bg-[#D97757] text-[#1C1B18]' },
  { bg: 'bg-[#1F272E]', border: 'border-[#6E9EC9]', badge: 'bg-[#6E9EC9] text-[#151412]' },
  { bg: 'bg-[#20291E]', border: 'border-[#6B9E5E]', badge: 'bg-[#6B9E5E] text-[#151412]' },
  { bg: 'bg-[#2C271C]', border: 'border-[#E0B15A]', badge: 'bg-[#E0B15A] text-[#151412]' },
];

// Gentle Duolingo-style S-curve horizontal offsets (in px)
const NODE_OFFSETS = [0, -52, -74, -40, 0, 48, 72, 42];

export const LearningPath: React.FC<LearningPathProps> = ({
  state,
  authUser,
  syncStatus,
  authNotice,
  onSignIn,
  onStartLesson,
  onStartWeakKeyDrill,
  onOpenSettings,
}) => {
  const { plan, progress, xp, streak, layout, profile, weakKeyStats, recentSessions } = state;

  // Determine first uncompleted lesson as the "Current" node
  const currentLessonId = useMemo(() => {
    const firstIncomplete = plan.find((l) => !progress[l.id]?.completed);
    return firstIncomplete ? firstIncomplete.id : plan[plan.length - 1]?.id ?? null;
  }, [plan, progress]);

  const currentLesson = useMemo(
    () => plan.find((l) => l.id === currentLessonId) ?? plan[0] ?? null,
    [plan, currentLessonId]
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(currentLessonId);

  const completedCount = useMemo(
    () => plan.filter((l) => progress[l.id]?.completed).length,
    [plan, progress]
  );

  const totalStars = useMemo(
    () =>
      plan.reduce((acc, l) => acc + (progress[l.id]?.stars ?? 0), 0),
    [plan, progress]
  );

  const planProgressPct = plan.length > 0 ? Math.round((completedCount / plan.length) * 100) : 0;

  const dailyGoalMin = profile?.dailyMinutes ?? 20;
  const dailyPct = Math.min(100, Math.round((state.todayMinutesPracticed / dailyGoalMin) * 100));

  const bestWpm = useMemo(() => {
    const lessonMax = Object.values(progress).reduce((m, p) => Math.max(m, p.bestWpm), 0);
    const sessionMax = recentSessions.reduce((m, s) => Math.max(m, s.wpm), 0);
    const testWpm = profile?.testResult.wpm ?? 0;
    return Math.max(lessonMax, sessionMax, testWpm);
  }, [progress, recentSessions, profile]);

  const avgAccuracy = useMemo(() => {
    if (recentSessions.length === 0) return profile?.testResult.accuracy ?? 0;
    const sum = recentSessions.slice(0, 10).reduce((acc, s) => acc + s.accuracy, 0);
    return Math.round(sum / Math.min(10, recentSessions.length));
  }, [recentSessions, profile]);

  const topWeakKeys = useMemo(() => {
    return Object.entries(weakKeyStats)
      .filter(([k, count]) => k.trim().length === 1 && count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [weakKeyStats]);

  // Group plan lessons by unitIndex
  const units = useMemo(() => {
    const map = new Map<number, { index: number; title: string; description: string; lessons: LessonNode[] }>();
    for (const lesson of plan) {
      const existing = map.get(lesson.unitIndex);
      if (existing) {
        existing.lessons.push(lesson);
      } else {
        map.set(lesson.unitIndex, {
          index: lesson.unitIndex,
          title: lesson.unitTitle,
          description: lesson.unitDescription,
          lessons: [lesson],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.index - b.index);
  }, [plan]);

  const getNodeStatus = (lesson: LessonNode): 'completed' | 'current' | 'locked' => {
    if (progress[lesson.id]?.completed) return 'completed';
    if (lesson.id === currentLessonId) return 'current';
    return 'locked';
  };

  const goalLabel =
    profile?.goalDays === 7
      ? '7-Day Sprint'
      : profile?.goalDays === 30
        ? '30-Day Mastery'
        : '14-Day Plan';

  const daysSinceStart = useMemo(() => {
    if (!profile?.completedAt) return 1;
    const todayTs = new Date(`${state.todayDate}T23:59:59`).getTime();
    const startTs = new Date(profile.completedAt).getTime();
    const diffMs = Math.max(0, todayTs - startTs);
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, Math.min(profile.goalDays, days));
  }, [profile, state.todayDate]);

  const allCompleted = plan.length > 0 && completedCount === plan.length;

  return (
    <div className="min-h-screen bg-[#1C1B18] text-[#E8E4DC] flex flex-col">
      {/* Top Gamified HUD Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#3E3D37] bg-[#201F1B]/95 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <PixelKeyboardIcon size={24} />
            <span className="font-pixel font-bold text-base sm:text-lg tracking-wider text-[#E8E4DC]">
              KEYCRAFT
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              title="Change keyboard layout"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-[#262521] border-2 border-[#3E3D37] hover:border-[#D97757] font-pixel text-[11px] text-[#E0B15A] cursor-pointer transition-colors"
            >
              {KEYBOARD_LAYOUTS[layout].shortName}
            </button>
          </div>

          {/* Right HUD Stats & Settings */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Badge */}
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#262521] border-2 border-[#3E3D37]"
              title="Daily practice streak"
            >
              <PixelFlameIcon size={18} active={streak > 0} />
              <span className="font-pixel text-xs sm:text-sm text-[#E8E4DC]">{streak}</span>
              <span className="hidden md:inline font-pixel text-[10px] text-[#9C978C]">DAY</span>
            </div>

            {/* XP Badge */}
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#262521] border-2 border-[#3E3D37]"
              title="Total Experience Points"
            >
              <PixelBoltIcon size={17} />
              <span className="font-pixel text-xs sm:text-sm text-[#E0B15A]">{xp}</span>
              <span className="hidden md:inline font-pixel text-[10px] text-[#9C978C]">XP</span>
            </div>

            {/* Stars Badge */}
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-[#262521] border-2 border-[#3E3D37]"
              title="Stars earned"
            >
              <PixelStarIcon size={16} filled />
              <span className="font-pixel text-xs sm:text-sm text-[#E8E4DC]">
                {totalStars}/{plan.length * 3}
              </span>
            </div>

            {/* Optional Account Sync Button (Non-intrusive, zero popups) */}
            {authUser ? (
              <button
                id="hud-account-btn"
                type="button"
                onClick={onOpenSettings}
                title={`Signed in as ${authUser.email ?? 'user'} (${syncStatus})`}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#262521] border-2 border-[#3E3D37] hover:border-[#6B9E5E] text-xs cursor-pointer transition-colors"
              >
                <Cloud
                  className={`w-3.5 h-3.5 ${
                    syncStatus === 'synced'
                      ? 'text-[#6B9E5E]'
                      : syncStatus === 'syncing'
                        ? 'text-[#6E9EC9]'
                        : 'text-[#E0B15A]'
                  }`}
                />
                <span className="font-pixel text-[11px] text-[#E8E4DC] max-w-[90px] truncate">
                  {(authUser.displayName || authUser.email || 'Synced').split(' ')[0]}
                </span>
              </button>
            ) : (
              <button
                id="hud-signin-btn"
                type="button"
                onClick={onSignIn}
                title="Optional: Sign in with Google to sync progress across devices"
                className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-xs"
              >
                <LogIn className="w-3.5 h-3.5 text-[#D97757]" />
                <span className="hidden md:inline">Sign In</span>
              </button>
            )}

            {/* Settings Button */}
            <button
              id="open-settings-btn"
              type="button"
              onClick={onOpenSettings}
              aria-label="Open Settings"
              className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-xs"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {authNotice && (
          <div
            role="status"
            className="mb-4 pixel-card-flat px-4 py-2.5 bg-[#24231E] border-[#E0B15A] flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span className="text-[#E8E4DC]">{authNotice.message}</span>
            {authNotice.standaloneUrl && (
              <a
                href={authNotice.standaloneUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-pixel text-[11px] text-[#E0B15A] underline"
              >
                Open in Browser to Sign In
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}
        {/* Goal Timeframe Progress Banner */}
        <section className="pixel-card p-4 sm:p-5 mb-7 bg-[#24231E]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-pixel text-[11px] px-2 py-0.5 bg-[#D97757] text-[#1C1B18]">
                  {goalLabel}
                </span>
                <span className="font-pixel text-xs text-[#9C978C]">
                  Day {daysSinceStart} of {profile?.goalDays ?? 14}
                </span>
              </div>
              <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">
                {allCompleted
                  ? 'Training Path Mastered!'
                  : 'Your Personalized Touch Typing Path'}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="font-pixel text-sm text-[#6B9E5E]">
                  {completedCount} / {plan.length} LESSONS
                </div>
                <div className="text-xs text-[#9C978C]">{planProgressPct}% complete</div>
              </div>
              {currentLesson && (
                <button
                  id="hero-continue-btn"
                  type="button"
                  onClick={() => onStartLesson(currentLesson)}
                  className="pixel-btn pixel-btn-primary px-4 py-2.5 text-xs sm:text-sm"
                >
                  <PixelPlayIcon size={14} />
                  {allCompleted ? 'Replay Final' : 'Continue'}
                </button>
              )}
            </div>
          </div>

          {/* Crisp Pixel Progress Bar */}
          <div className="h-4 bg-[#151412] border-2 border-[#3E3D37] p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(planProgressPct, 3)}%` }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="h-full bg-[#6B9E5E] relative"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-[#8FC082]" />
            </motion.div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT / CENTER: VERTICAL DUOLINGO-STYLE PIXEL PATH */}
          <div className="lg:col-span-8 space-y-8">
            {units.map((unit, uIdx) => {
              const style = UNIT_STYLES[uIdx % UNIT_STYLES.length];
              return (
                <section key={unit.index} className="space-y-6">
                  {/* Unit Header Banner */}
                  <div className={`border-2 ${style.border} ${style.bg} p-4 shadow-[0_4px_0_#141310]`}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`font-pixel text-[11px] px-2 py-0.5 ${style.badge}`}>
                        UNIT {unit.index}
                      </span>
                      <span className="font-mono text-xs text-[#9C978C]">
                        {unit.lessons.filter((l) => progress[l.id]?.completed).length}/
                        {unit.lessons.length} done
                      </span>
                    </div>
                    <h2 className="font-pixel text-base sm:text-lg text-[#E8E4DC]">
                      {unit.title.replace(/^Unit \d+:\s*/i, '')}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#9C978C] mt-0.5">{unit.description}</p>
                  </div>

                  {/* Stepped Vertical S-Curve Nodes */}
                  <div className="flex flex-col items-center py-2">
                    {unit.lessons.map((lesson, idxInUnit) => {
                      const status = getNodeStatus(lesson);
                      const lessonProg = progress[lesson.id];
                      const isSelected = selectedLessonId === lesson.id;
                      const offsetX = NODE_OFFSETS[(lesson.order - 1) % NODE_OFFSETS.length];
                      const isLastInUnit = idxInUnit === unit.lessons.length - 1;

                      return (
                        <div
                          key={lesson.id}
                          className="flex flex-col items-center w-full"
                        >
                          {/* Node + Label Wrapper with responsive horizontal wave */}
                          <div
                            style={{ transform: `translateX(${offsetX}px)` }}
                            className="relative flex flex-col items-center max-sm:transform-none!"
                          >
                            {/* Floating START Callout above Current Node */}
                            {status === 'current' && (
                              <motion.div
                                animate={{ y: [0, -4, 0] }}
                                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                                className="mb-2 px-3 py-1 bg-[#E8E4DC] text-[#1C1B18] border-2 border-[#D97757] font-pixel text-[11px] tracking-wider shadow-[0_3px_0_#8F432A]"
                              >
                                START HERE
                              </motion.div>
                            )}

                            {/* Tactile Pixel Path Node Button */}
                            <button
                              id={`lesson-node-${lesson.id}`}
                              type="button"
                              onClick={() =>
                                setSelectedLessonId(isSelected ? null : lesson.id)
                              }
                              className={`relative w-20 h-20 flex flex-col items-center justify-center border-3 cursor-pointer transition-transform active:translate-y-[4px] ${
                                status === 'completed'
                                  ? 'bg-[#6B9E5E] border-[#96C78A] text-[#151412] shadow-[0_6px_0_#3E6135] active:shadow-[0_2px_0_#3E6135]'
                                  : status === 'current'
                                    ? 'bg-[#D97757] border-[#F5B098] text-[#1C1B18] shadow-[0_6px_0_#8F432A] active:shadow-[0_2px_0_#8F432A]'
                                    : 'bg-[#262521] border-[#3E3D37] text-[#6B675E] shadow-[0_6px_0_#141310] active:shadow-[0_2px_0_#141310]'
                              } ${isSelected ? 'ring-2 ring-offset-2 ring-offset-[#1C1B18] ring-[#E0B15A]' : ''}`}
                              aria-label={`${lesson.title} (${status})`}
                            >
                              {lesson.isBoss ? (
                                <PixelCrownIcon size={28} />
                              ) : status === 'completed' ? (
                                <PixelCheckIcon size={28} />
                              ) : status === 'current' ? (
                                <PixelPlayIcon size={26} />
                              ) : (
                                <PixelLockIcon size={24} />
                              )}

                              <span
                                className={`mt-1 font-pixel text-[9px] tracking-wider ${
                                  status === 'locked' ? 'text-[#6B675E]' : 'text-[#1C1B18]/85'
                                }`}
                              >
                                LVL {lesson.order}
                              </span>
                            </button>

                            {/* Pixel Stars Row under Node */}
                            <div className="mt-2.5 flex items-center gap-1">
                              {[1, 2, 3].map((starNum) => (
                                <PixelStarIcon
                                  key={starNum}
                                  size={16}
                                  filled={(lessonProg?.stars ?? 0) >= starNum}
                                />
                              ))}
                            </div>

                            {/* Compact Node Title & Meta */}
                            <div className="mt-1 text-center max-w-[230px]">
                              <div
                                className={`font-pixel text-xs sm:text-sm leading-tight ${
                                  status === 'locked' ? 'text-[#7D796F]' : 'text-[#E8E4DC]'
                                }`}
                              >
                                {lesson.title}
                              </div>
                              {lessonProg?.completed && (
                                <div className="mt-0.5 font-mono text-[11px] text-[#8FC082]">
                                  Best: {lessonProg.bestWpm} WPM · {lessonProg.bestAccuracy}%
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Expandable Tactile Lesson Detail & Launch Card */}
                          <AnimatePresence>
                            {isSelected && (
                              <motion.div
                                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                                transition={{ duration: 0.15 }}
                                className="mt-4 w-full max-w-md pixel-card p-4 bg-[#262521] border-[#D97757]"
                              >
                                <div className="flex items-start justify-between gap-3 mb-2">
                                  <div>
                                    <span className="font-pixel text-[10px] text-[#E0B15A] uppercase">
                                      Lesson {lesson.order} · +{lesson.xpReward} XP · ~{lesson.estimatedMinutes} min
                                    </span>
                                    <h3 className="font-pixel text-base text-[#E8E4DC] mt-0.5">
                                      {lesson.title}
                                    </h3>
                                  </div>
                                  <span
                                    className={`font-pixel text-[10px] px-2 py-0.5 border ${
                                      status === 'completed'
                                        ? 'border-[#6B9E5E] text-[#8FC082] bg-[#6B9E5E]/15'
                                        : status === 'current'
                                          ? 'border-[#D97757] text-[#F5B098] bg-[#D97757]/15'
                                          : 'border-[#3E3D37] text-[#9C978C] bg-[#1C1B18]'
                                    }`}
                                  >
                                    {status.toUpperCase()}
                                  </span>
                                </div>

                                <p className="text-xs sm:text-sm text-[#9C978C] mb-3">
                                  {lesson.subtitle}
                                </p>

                                {/* Focus Keys + Targets */}
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[#3E3D37]">
                                  <div className="flex flex-wrap gap-1">
                                    {lesson.focusKeys.slice(0, 6).map((fk) => (
                                      <span
                                        key={fk}
                                        className="px-2 py-0.5 bg-[#151412] border border-[#3E3D37] font-mono text-xs text-[#E8E4DC]"
                                      >
                                        {fk}
                                      </span>
                                    ))}
                                  </div>
                                  <span className="font-mono text-xs text-[#6E9EC9]">
                                    Goal: {lesson.targetWpm} WPM · {lesson.targetAccuracy}%
                                  </span>
                                </div>

                                {status === 'locked' ? (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs text-[#9C978C]">
                                      Complete previous lessons to unlock on the path.
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onStartLesson(lesson)}
                                      className="pixel-btn pixel-btn-secondary px-3 py-2 text-[11px] shrink-0"
                                    >
                                      Try Early
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    id={`start-lesson-btn-${lesson.id}`}
                                    type="button"
                                    onClick={() => onStartLesson(lesson)}
                                    className={`w-full pixel-btn py-2.5 text-xs sm:text-sm ${
                                      status === 'completed'
                                        ? 'pixel-btn-sage'
                                        : 'pixel-btn-primary'
                                    }`}
                                  >
                                    <PixelPlayIcon size={14} />
                                    {status === 'completed'
                                      ? 'Practice Again for 3 Stars'
                                      : `Start Lesson (+${lesson.xpReward} XP)`}
                                  </button>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Stepped Pixel Connector between Nodes */}
                          {!isLastInUnit && (
                            <div className="my-3 flex flex-col items-center gap-1.5" aria-hidden="true">
                              <span
                                className={`w-2 h-2 ${
                                  status === 'completed' ? 'bg-[#6B9E5E]' : 'bg-[#3E3D37]'
                                }`}
                              />
                              <span
                                className={`w-2 h-2 ${
                                  status === 'completed' ? 'bg-[#6B9E5E]' : 'bg-[#3E3D37]'
                                }`}
                              />
                              <span
                                className={`w-2 h-2 ${
                                  status === 'completed' ? 'bg-[#6B9E5E]' : 'bg-[#3E3D37]'
                                }`}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* RIGHT SIDEBAR: MASCOT COACH, DAILY GOAL, STATS & WEAK KEYS */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-22">
            {/* Mascot Coach Card */}
            <div className="pixel-card p-4 bg-[#24231E]">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-1.5 bg-[#151412] border-2 border-[#3E3D37] shrink-0">
                  <PixelMascot size={46} mood={allCompleted ? 'happy' : 'idle'} />
                </div>
                <div>
                  <div className="font-pixel text-xs text-[#D97757]">COACH BYTE</div>
                  <p className="text-xs text-[#E8E4DC] leading-snug mt-0.5">
                    {allCompleted
                      ? 'Incredible! Replay any level to chase 3 pixel stars or drill your weak keys.'
                      : streak > 0
                        ? `${streak}-day streak alive! Keep your eyes off the keys for steady gains.`
                        : 'Complete one lesson today to ignite your pixel flame streak!'}
                  </p>
                </div>
              </div>

              {/* Daily Goal Meter */}
              <div className="pixel-well p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-pixel text-[11px] text-[#9C978C]">DAILY GOAL</span>
                  <span className="font-mono text-[#E0B15A] font-semibold">
                    {state.todayMinutesPracticed.toFixed(1)} / {dailyGoalMin} min
                  </span>
                </div>
                <div className="h-3 bg-[#262521] border border-[#3E3D37]">
                  <div
                    className="h-full bg-[#E0B15A] transition-all duration-300"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Key Performance Snapshot */}
            <div className="pixel-card p-4 bg-[#24231E]">
              <h2 className="font-pixel text-xs uppercase text-[#9C978C] mb-3">
                Typing Telemetry
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="pixel-well p-3">
                  <div className="text-[11px] text-[#9C978C]">Best WPM</div>
                  <div className="font-pixel text-xl text-[#D97757] mt-0.5">{bestWpm}</div>
                </div>
                <div className="pixel-well p-3">
                  <div className="text-[11px] text-[#9C978C]">Avg Accuracy</div>
                  <div className="font-pixel text-xl text-[#6B9E5E] mt-0.5">
                    {avgAccuracy > 0 ? `${avgAccuracy}%` : '—'}
                  </div>
                </div>
                <div className="pixel-well p-3">
                  <div className="text-[11px] text-[#9C978C]">Baseline WPM</div>
                  <div className="font-pixel text-lg text-[#6E9EC9] mt-0.5">
                    {profile?.testResult.wpm ?? '—'}
                  </div>
                </div>
                <div className="pixel-well p-3">
                  <div className="text-[11px] text-[#9C978C]">Sessions</div>
                  <div className="font-pixel text-lg text-[#E8E4DC] mt-0.5">
                    {recentSessions.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Weak Keys Radar + Instant Custom Drill */}
            <div className="pixel-card p-4 bg-[#24231E]">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <PixelTargetIcon size={18} />
                  <h2 className="font-pixel text-xs uppercase text-[#E8E4DC]">
                    Weak-Key Radar
                  </h2>
                </div>
                <span className="font-mono text-[10px] text-[#9C978C]">LIVE</span>
              </div>

              {topWeakKeys.length > 0 ? (
                <>
                  <p className="text-xs text-[#9C978C] mb-3">
                    Keys with the most typos across your test and lessons:
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {topWeakKeys.map(([k, count]) => (
                      <span
                        key={k}
                        className="px-2.5 py-1 bg-[#D9534F]/15 border-2 border-[#D9534F]/80 text-[#F2918E] font-mono text-xs font-bold"
                      >
                        {formatKeyDisplay(k)}{' '}
                        <span className="text-[10px] opacity-80">×{count}</span>
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#9C978C] mb-4">
                  No major weak keys logged yet. Run a quick precision drill anytime to stay sharp!
                </p>
              )}

              <button
                id="quick-weak-drill-btn"
                type="button"
                onClick={onStartWeakKeyDrill}
                className="w-full pixel-btn pixel-btn-blue py-2.5 text-xs"
              >
                <Zap className="w-4 h-4" />
                Quick Drill Weak Keys
              </button>
            </div>

            {/* Layout Quick Info */}
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full pixel-option p-3.5 flex items-center justify-between text-left"
            >
              <div>
                <div className="font-pixel text-[10px] text-[#9C978C] uppercase">
                  Active Layout
                </div>
                <div className="font-pixel text-sm text-[#E8E4DC] mt-0.5">
                  {KEYBOARD_LAYOUTS[layout].name}
                </div>
              </div>
              <SlidersHorizontal className="w-4 h-4 text-[#D97757]" />
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
};
