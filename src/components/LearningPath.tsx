import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import { Cloud, LogIn, Settings, Zap } from 'lucide-react';
import type { CloudSyncStatus } from '../App';
import { formatKeyDisplay, KEYBOARD_LAYOUTS } from '../data/keyboardLayouts';
import type { AppState, LessonNode } from '../types';
import { pickText, useI18n } from '../utils/i18n';
import { KeyCraftLogo } from './KeyCraftLogo';
import {
  PixelBoltIcon,
  PixelCheckIcon,
  PixelCrownIcon,
  PixelFlameIcon,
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
  onSignIn: () => void;
  onGoHome?: () => void;
  onStartLesson: (lesson: LessonNode) => void;
  onStartWeakKeyDrill: () => void;
  onOpenSettings: () => void;
}

// Gentle, calm S-curve offsets for a clean vertical spine
const NODE_OFFSETS = [0, -24, 0, 24];

export const LearningPath: React.FC<LearningPathProps> = ({
  state,
  authUser,
  syncStatus,
  onSignIn,
  onGoHome,
  onStartLesson,
  onStartWeakKeyDrill,
  onOpenSettings,
}) => {
  const { lang } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  const { plan, progress, xp, streak, layout, profile, weakKeyStats, recentSessions } = state;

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

  const units = useMemo(() => {
    const map = new Map<
      number,
      { index: number; title: string; description: string; lessons: LessonNode[] }
    >();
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
      ? t('7-Day Sprint', '7-Tage-Sprint')
      : profile?.goalDays === 30
        ? t('30-Day Mastery', '30-Tage-Meisterplan')
        : t('14-Day Plan', '14-Tage-Plan');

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
      {/* Streamlined Top HUD Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#3E3D37] bg-[#201F1B]/95 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          {/* Left: Static Wordmark + Layout Chip */}
          <div className="flex items-center gap-3">
            {onGoHome ? (
              <button
                type="button"
                onClick={onGoHome}
                className="cursor-pointer"
                aria-label="KeyCraft Home"
              >
                <KeyCraftLogo size="md" />
              </button>
            ) : (
              <KeyCraftLogo size="md" />
            )}
            <button
              type="button"
              onClick={onOpenSettings}
              title={t('Change keyboard layout', 'Tastaturlayout ändern')}
              className="hidden sm:inline-flex items-center px-2 py-0.5 bg-[#262521] border border-[#3E3D37] hover:border-[#D97757] font-pixel text-[10px] text-[#9C978C] hover:text-[#E8E4DC] cursor-pointer transition-colors"
            >
              {KEYBOARD_LAYOUTS[layout].shortName}
            </button>
          </div>

          {/* Right: Compact Stats + Account + Settings */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#262521] border border-[#3E3D37]"
              title={t('Daily streak', 'Tägliche Serie')}
            >
              <PixelFlameIcon size={16} active={streak > 0} />
              <span className="font-pixel text-xs text-[#E8E4DC]">{streak}</span>
            </div>

            <div
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#262521] border border-[#3E3D37]"
              title={t('Total XP', 'Gesamt-XP')}
            >
              <PixelBoltIcon size={15} />
              <span className="font-pixel text-xs text-[#E0B15A]">{xp}</span>
            </div>

            {authUser ? (
              <button
                id="hud-account-btn"
                type="button"
                onClick={onOpenSettings}
                title={`${authUser.email ?? ''} (${syncStatus})`}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#262521] border border-[#3E3D37] hover:border-[#6B9E5E] text-xs cursor-pointer transition-colors"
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
                <span className="font-pixel text-[10px] text-[#E8E4DC] max-w-[80px] truncate">
                  {(authUser.displayName || authUser.email || 'Sync').split(' ')[0]}
                </span>
              </button>
            ) : (
              <button
                id="hud-signin-btn"
                type="button"
                onClick={onSignIn}
                className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-[11px]"
              >
                <LogIn className="w-3.5 h-3.5 text-[#D97757]" />
                <span className="hidden md:inline">{t('Sign In', 'Anmelden')}</span>
              </button>
            )}

            <button
              id="open-settings-btn"
              type="button"
              onClick={onOpenSettings}
              aria-label={t('Open Settings', 'Einstellungen öffnen')}
              className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-[11px]"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">{t('Settings', 'Einstellungen')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Clean Goal Progress Header */}
        <section className="pixel-card p-4 sm:p-5 mb-8 bg-[#24231E]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-pixel text-[10px] px-2 py-0.5 bg-[#D97757] text-[#1C1B18]">
                  {goalLabel}
                </span>
                <span className="font-mono text-xs text-[#9C978C]">
                  {t('Day', 'Tag')} {daysSinceStart}/{profile?.goalDays ?? 14}
                </span>
              </div>
              <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">
                {allCompleted
                  ? t('Training Path Mastered!', 'Lernpfad gemeistert!')
                  : t('Your Touch Typing Path', 'Dein 10-Finger-Lernpfad')}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="font-pixel text-xs sm:text-sm text-[#8FC082]">
                  {completedCount} / {plan.length} {t('LESSONS', 'LEKTIONEN')}
                </div>
                <div className="text-[11px] text-[#9C978C]">
                  {planProgressPct}% {t('complete', 'abgeschlossen')}
                </div>
              </div>
              {currentLesson && (
                <button
                  id="hero-continue-btn"
                  type="button"
                  onClick={() => onStartLesson(currentLesson)}
                  className="pixel-btn pixel-btn-primary px-4 py-2.5 text-xs"
                >
                  <PixelPlayIcon size={13} />
                  {allCompleted ? t('Replay', 'Wiederholen') : t('Continue', 'Weiter')}
                </button>
              )}
            </div>
          </div>

          <div className="h-3.5 bg-[#151412] border-2 border-[#3E3D37] p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(planProgressPct, 3)}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="h-full bg-[#6B9E5E]"
            />
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT / CENTER: CALM, UNCLUTTERED VERTICAL PATH (NO LOUD COLORED BLOCKS) */}
          <div className="lg:col-span-8 space-y-8">
            {units.map((unit) => {
              const unitDoneCount = unit.lessons.filter((l) => progress[l.id]?.completed).length;
              return (
                <section key={unit.index}>
                  {/* Subtle, Unified Unit Divider Line */}
                  <div className="flex items-center gap-3 mb-6">
                    <span className="font-pixel text-[10px] px-2 py-0.5 bg-[#262521] border border-[#3E3D37] text-[#9C978C] shrink-0">
                      {t('UNIT', 'ABSCHNITT')} {unit.index}
                    </span>
                    <h2 className="font-pixel text-sm sm:text-base text-[#E8E4DC] truncate">
                      {unit.title.replace(/^Unit \d+:\s*/i, '')}
                    </h2>
                    <span className="flex-1 h-[2px] bg-[#2F2D28]" aria-hidden="true" />
                    <span className="font-mono text-[11px] text-[#7D796F] shrink-0">
                      {unitDoneCount}/{unit.lessons.length}
                    </span>
                  </div>

                  {/* Clean Vertical Node Spine */}
                  <div className="flex flex-col items-center">
                    {unit.lessons.map((lesson, idxInUnit) => {
                      const status = getNodeStatus(lesson);
                      const lessonProg = progress[lesson.id];
                      const isSelected = selectedLessonId === lesson.id;
                      const offsetX = NODE_OFFSETS[(lesson.order - 1) % NODE_OFFSETS.length];
                      const isLastInUnit = idxInUnit === unit.lessons.length - 1;

                      return (
                        <div key={lesson.id} className="flex flex-col items-center w-full">
                          <div
                            style={{ transform: `translateX(${offsetX}px)` }}
                            className="relative flex flex-col items-center max-sm:transform-none!"
                          >
                            {status === 'current' && (
                              <motion.div
                                animate={{ y: [0, -3, 0] }}
                                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                                className="mb-2 px-2.5 py-0.5 bg-[#E8E4DC] text-[#1C1B18] border-2 border-[#D97757] font-pixel text-[10px] tracking-wider shadow-[0_2px_0_#8F432A]"
                              >
                                {t('START', 'START')}
                              </motion.div>
                            )}

                            <button
                              id={`lesson-node-${lesson.id}`}
                              type="button"
                              onClick={() => setSelectedLessonId(isSelected ? null : lesson.id)}
                              className={`relative w-18 h-18 flex flex-col items-center justify-center border-2 cursor-pointer transition-transform active:translate-y-[3px] ${
                                status === 'completed'
                                  ? 'bg-[#6B9E5E] border-[#96C78A] text-[#151412] shadow-[0_5px_0_#3E6135] active:shadow-[0_2px_0_#3E6135]'
                                  : status === 'current'
                                    ? 'bg-[#D97757] border-[#F5B098] text-[#1C1B18] shadow-[0_5px_0_#8F432A] active:shadow-[0_2px_0_#8F432A]'
                                    : 'bg-[#262521] border-[#3E3D37] text-[#6B675E] shadow-[0_5px_0_#141310] active:shadow-[0_2px_0_#141310]'
                              } ${isSelected ? 'ring-2 ring-offset-2 ring-offset-[#1C1B18] ring-[#E0B15A]' : ''}`}
                              aria-label={`${lesson.title} (${status})`}
                            >
                              {lesson.isBoss ? (
                                <PixelCrownIcon size={24} />
                              ) : status === 'completed' ? (
                                <PixelCheckIcon size={24} />
                              ) : status === 'current' ? (
                                <PixelPlayIcon size={22} />
                              ) : (
                                <PixelLockIcon size={20} />
                              )}
                              <span
                                className={`mt-0.5 font-pixel text-[9px] ${
                                  status === 'locked' ? 'text-[#6B675E]' : 'text-[#1C1B18]/85'
                                }`}
                              >
                                {lesson.order}
                              </span>
                            </button>

                            <div className="mt-2 flex items-center gap-1">
                              {[1, 2, 3].map((starNum) => (
                                <PixelStarIcon
                                  key={starNum}
                                  size={14}
                                  filled={(lessonProg?.stars ?? 0) >= starNum}
                                />
                              ))}
                            </div>

                            <div className="mt-1 text-center max-w-[240px]">
                              <div
                                className={`font-pixel text-xs leading-snug ${
                                  status === 'locked' ? 'text-[#7D796F]' : 'text-[#E8E4DC]'
                                }`}
                              >
                                {lesson.title}
                              </div>
                              {lessonProg?.completed && (
                                <div className="mt-0.5 font-mono text-[10px] text-[#8FC082]">
                                  {lessonProg.bestWpm} WPM · {lessonProg.bestAccuracy}%
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Expandable Lesson Card */}
                          <AnimatePresence>
                            {isSelected && (
                              <motion.div
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.14 }}
                                className="mt-3.5 w-full max-w-md pixel-card p-4 bg-[#262521] border-[#D97757]"
                              >
                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                  <div>
                                    <span className="font-pixel text-[10px] text-[#E0B15A]">
                                      {t('LESSON', 'LEKTION')} {lesson.order} · +{lesson.xpReward} XP
                                    </span>
                                    <h3 className="font-pixel text-sm sm:text-base text-[#E8E4DC] mt-0.5">
                                      {lesson.title}
                                    </h3>
                                  </div>
                                  <span className="font-mono text-[11px] text-[#6E9EC9] shrink-0">
                                    {lesson.targetWpm} WPM · {lesson.targetAccuracy}%
                                  </span>
                                </div>

                                <p className="text-xs text-[#9C978C] mb-3.5">{lesson.subtitle}</p>

                                {status === 'locked' ? (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs text-[#9C978C]">
                                      {t(
                                        'Finish previous lessons to unlock.',
                                        'Schliesse vorherige Lektionen ab.'
                                      )}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onStartLesson(lesson)}
                                      className="pixel-btn pixel-btn-secondary px-3 py-2 text-[11px] shrink-0"
                                    >
                                      {t('Try Early', 'Vorab testen')}
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    id={`start-lesson-btn-${lesson.id}`}
                                    type="button"
                                    onClick={() => onStartLesson(lesson)}
                                    className={`w-full pixel-btn py-2.5 text-xs ${
                                      status === 'completed'
                                        ? 'pixel-btn-sage'
                                        : 'pixel-btn-primary'
                                    }`}
                                  >
                                    <PixelPlayIcon size={13} />
                                    {status === 'completed'
                                      ? t('Practice Again', 'Nochmal üben')
                                      : `${t('Start Lesson', 'Lektion starten')} (+${lesson.xpReward} XP)`}
                                  </button>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Subtle Vertical Track Dots */}
                          {!isLastInUnit && (
                            <div className="my-2.5 flex flex-col items-center gap-1.5" aria-hidden="true">
                              <span
                                className={`w-1.5 h-1.5 ${
                                  status === 'completed' ? 'bg-[#6B9E5E]' : 'bg-[#3E3D37]'
                                }`}
                              />
                              <span
                                className={`w-1.5 h-1.5 ${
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

          {/* RIGHT SIDEBAR: STREAMLINED COACH, STATS & WEAK KEYS */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
            <div className="pixel-card p-4 bg-[#24231E]">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-1.5 bg-[#151412] border border-[#3E3D37] shrink-0">
                  <PixelMascot size={42} mood={allCompleted ? 'happy' : 'idle'} />
                </div>
                <div>
                  <div className="font-pixel text-[11px] text-[#D97757]">COACH BYTE</div>
                  <p className="text-xs text-[#E8E4DC] leading-snug mt-0.5">
                    {allCompleted
                      ? t(
                          'Path mastered! Replay any level or drill your weak keys.',
                          'Pfad gemeistert! Wiederhole ein Level oder trainiere Schwachstellen.'
                        )
                      : streak > 0
                        ? t(
                            `${streak}-day streak active! Keep your eyes on the screen.`,
                            `${streak}-Tage-Serie aktiv! Behalte den Blick auf dem Bildschirm.`
                          )
                        : t(
                            'Finish one lesson today to start your flame streak.',
                            'Schliesse heute eine Lektion ab, um deine Serie zu starten.'
                          )}
                  </p>
                </div>
              </div>

              <div className="pixel-well p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-pixel text-[10px] text-[#9C978C]">
                    {t('DAILY GOAL', 'TAGESZIEL')}
                  </span>
                  <span className="font-mono text-[#E0B15A] text-xs font-semibold">
                    {state.todayMinutesPracticed.toFixed(1)} / {dailyGoalMin} min
                  </span>
                </div>
                <div className="h-2.5 bg-[#262521] border border-[#3E3D37]">
                  <div
                    className="h-full bg-[#E0B15A] transition-all duration-300"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pixel-card p-4 bg-[#24231E]">
              <h2 className="font-pixel text-[11px] uppercase text-[#9C978C] mb-3">
                {t('Stats', 'Statistiken')}
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="pixel-well p-3">
                  <div className="text-[11px] text-[#9C978C]">{t('Best WPM', 'Beste WPM')}</div>
                  <div className="font-pixel text-lg text-[#D97757] mt-0.5">{bestWpm}</div>
                </div>
                <div className="pixel-well p-3">
                  <div className="text-[11px] text-[#9C978C]">{t('Accuracy', 'Genauigkeit')}</div>
                  <div className="font-pixel text-lg text-[#6B9E5E] mt-0.5">
                    {avgAccuracy > 0 ? `${avgAccuracy}%` : '—'}
                  </div>
                </div>
              </div>
            </div>

            <div className="pixel-card p-4 bg-[#24231E]">
              <div className="flex items-center gap-2 mb-2.5">
                <PixelTargetIcon size={16} />
                <h2 className="font-pixel text-[11px] uppercase text-[#E8E4DC]">
                  {t('Weak Keys', 'Schwachstellen')}
                </h2>
              </div>

              {topWeakKeys.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mb-3.5">
                  {topWeakKeys.map(([k, count]) => (
                    <span
                      key={k}
                      className="px-2 py-0.5 bg-[#D9534F]/15 border border-[#D9534F]/80 text-[#F2918E] font-mono text-xs font-bold"
                    >
                      {formatKeyDisplay(k)}{' '}
                      <span className="text-[10px] opacity-80">×{count}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#9C978C] mb-3.5">
                  {t(
                    'No weak keys logged yet. Run a quick drill anytime.',
                    'Noch keine Schwachstellen erkannt. Starte jederzeit eine Kurzübung.'
                  )}
                </p>
              )}

              <button
                id="quick-weak-drill-btn"
                type="button"
                onClick={onStartWeakKeyDrill}
                className="w-full pixel-btn pixel-btn-blue py-2 text-xs"
              >
                <Zap className="w-3.5 h-3.5" />
                {t('Practice Weak Keys', 'Schwachstellen üben')}
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
