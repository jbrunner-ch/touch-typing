import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Keyboard,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatKeyDisplay,
  getFingerForChar,
} from '../data/keyboardLayouts';
import type { KeyboardLayoutId, LessonNode, UserPreferences } from '../types';
import { FINGER_NAMES, pickText, useI18n } from '../utils/i18n';
import { playKeyClick, playKeyError, playLessonComplete } from '../utils/sound';
import {
  PixelBoltIcon,
  PixelMascot,
  PixelStarIcon,
  PixelTargetIcon,
} from './PixelIcons';
import { VirtualKeyboard } from './VirtualKeyboard';

export interface LessonCompletionPayload {
  lesson: LessonNode;
  wpm: number;
  accuracy: number;
  stars: 1 | 2 | 3;
  xpEarned: number;
  durationSec: number;
  mostErrorKey: string | null;
  mostErrorCount: number;
  errorMap: Record<string, number>;
}

interface TypingEngineProps {
  lesson: LessonNode;
  layout: KeyboardLayoutId;
  preferences: UserPreferences;
  hasNextLesson: boolean;
  backLabel?: string;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
  onCompleteLesson: (result: LessonCompletionPayload) => void;
  onNextLesson: () => void;
  onBackToPath: () => void;
}

export const TypingEngine: React.FC<TypingEngineProps> = ({
  lesson,
  layout,
  preferences,
  hasNextLesson,
  backLabel = 'Path',
  onUpdatePreferences,
  onCompleteLesson,
  onNextLesson,
  onBackToPath,
}) => {
  const { lang } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);
  const resolvedBackLabel =
    backLabel === 'Home' ? t('Home', 'Start') : t('Path', 'Pfad');
  const prompt = lesson.promptText;
  const [typedText, setTypedText] = useState<string>('');
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [errorMap, setErrorMap] = useState<Record<string, number>>({});
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [lastErrorCode, setLastErrorCode] = useState<string | null>(null);
  const [focused, setFocused] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [summary, setSummary] = useState<LessonCompletionPayload | null>(null);

  const shakeControls = useAnimationControls();
  const startTimeRef = useRef<number | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const lastPhysicalCodeRef = useRef<string | null>(null);
  const errorFlashTimerRef = useRef<number | null>(null);

  const resetLesson = () => {
    setTypedText('');
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setCombo(0);
    setErrorMap({});
    setPressedCode(null);
    setLastErrorCode(null);
    setElapsedSec(0);
    setSummary(null);
    startTimeRef.current = null;
    setTimeout(() => hiddenInputRef.current?.focus(), 40);
  };

  // Keep input focused when practicing
  useEffect(() => {
    if (!summary) {
      const id = window.setTimeout(() => hiddenInputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [summary]);

  // Track physical key presses for tactile VirtualKeyboard visual depression
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !summary) {
        onBackToPath();
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        resetLesson();
        return;
      }
      lastPhysicalCodeRef.current = e.code;
      setPressedCode(e.code);
    };
    const onKeyUp = () => {
      setPressedCode(null);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [summary, onBackToPath]);

  // Live WPM tick timer
  useEffect(() => {
    if (summary || !startTimeRef.current) return;
    const interval = window.setInterval(() => {
      if (startTimeRef.current) {
        setElapsedSec(Math.max(1, (Date.now() - startTimeRef.current) / 1000));
      }
    }, 300);
    return () => window.clearInterval(interval);
  }, [summary, typedText.length]);

  const finishLesson = (
    finalTyped: string,
    finalTotal: number,
    finalCorrect: number,
    finalErrorMap: Record<string, number>
  ) => {
    const durSec = startTimeRef.current
      ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      : 1;
    const minutes = Math.max(durSec / 60, 0.05);

    let matched = 0;
    for (let i = 0; i < finalTyped.length; i++) {
      if (finalTyped[i] === prompt[i]) matched++;
    }

    const wpm = Math.max(1, Math.round(matched / 5 / minutes));
    const accuracy =
      finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 100;

    let stars: 1 | 2 | 3 = 1;
    if (accuracy >= lesson.targetAccuracy && wpm >= lesson.targetWpm) {
      stars = 3;
    } else if (accuracy >= 90 && wpm >= Math.round(lesson.targetWpm * 0.8)) {
      stars = 2;
    }

    const accuracyBonus = accuracy === 100 ? 25 : accuracy >= 96 ? 15 : accuracy >= 92 ? 8 : 0;
    const speedBonus = wpm >= lesson.targetWpm ? 15 : 0;
    const xpEarned = lesson.xpReward + accuracyBonus + speedBonus;

    const sortedErrors = Object.entries(finalErrorMap).sort((a, b) => b[1] - a[1]);
    const mostErrorKey = sortedErrors.length > 0 ? sortedErrors[0][0] : null;
    const mostErrorCount = sortedErrors.length > 0 ? sortedErrors[0][1] : 0;

    const payload: LessonCompletionPayload = {
      lesson,
      wpm,
      accuracy,
      stars,
      xpEarned,
      durationSec: durSec,
      mostErrorKey,
      mostErrorCount,
      errorMap: finalErrorMap,
    };

    playLessonComplete(preferences.soundEnabled);
    setSummary(payload);
    onCompleteLesson(payload);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (summary) return;
    const nextVal = e.target.value;

    if (!startTimeRef.current && nextVal.length > 0) {
      startTimeRef.current = Date.now();
      setElapsedSec(1);
    }

    let nextTotal = totalKeystrokes;
    let nextCorrect = correctKeystrokes;
    const nextErrMap = { ...errorMap };

    if (nextVal.length > typedText.length) {
      const added = nextVal.slice(typedText.length);
      let hadError = false;

      for (let idx = 0; idx < added.length; idx++) {
        const pos = typedText.length + idx;
        if (pos >= prompt.length) break;
        const expected = prompt[pos];
        const actual = added[idx];
        nextTotal += 1;

        if (actual === expected) {
          nextCorrect += 1;
        } else {
          hadError = true;
          const k = expected.toLowerCase();
          nextErrMap[k] = (nextErrMap[k] ?? 0) + 1;
        }
      }

      setTotalKeystrokes(nextTotal);
      setCorrectKeystrokes(nextCorrect);
      setErrorMap(nextErrMap);

      if (hadError) {
        setCombo(0);
        void shakeControls.start({
          x: [0, -6, 6, -4, 4, 0],
          transition: { duration: 0.2 },
        });
        playKeyError(preferences.soundEnabled);
        if (lastPhysicalCodeRef.current) {
          setLastErrorCode(lastPhysicalCodeRef.current);
          if (errorFlashTimerRef.current) window.clearTimeout(errorFlashTimerRef.current);
          errorFlashTimerRef.current = window.setTimeout(() => setLastErrorCode(null), 220);
        }
      } else {
        setCombo((c) => c + added.length);
        playKeyClick(preferences.soundEnabled);
      }
    }

    const clamped = nextVal.slice(0, prompt.length);
    setTypedText(clamped);

    if (clamped.length >= prompt.length) {
      finishLesson(clamped, nextTotal, nextCorrect, nextErrMap);
    }
  };

  const progressPct = Math.round((typedText.length / prompt.length) * 100);
  const nextChar = typedText.length < prompt.length ? prompt[typedText.length] : null;

  const liveMetrics = useMemo(() => {
    let matched = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === prompt[i]) matched++;
    }
    const wpm =
      elapsedSec > 0 && typedText.length > 0
        ? Math.round(matched / 5 / Math.max(elapsedSec / 60, 0.05))
        : 0;
    const accuracy =
      totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
    return { wpm, accuracy };
  }, [typedText, prompt, elapsedSec, totalKeystrokes, correctKeystrokes]);

  return (
    <div className="min-h-screen bg-[#1C1B18] text-[#E8E4DC] flex flex-col">
      {/* Top Practice Bar */}
      <header className="border-b-2 border-[#3E3D37] bg-[#201F1B]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3 sm:gap-4">
          <button
            id="typing-back-btn"
            type="button"
            onClick={onBackToPath}
            className="pixel-btn pixel-btn-secondary px-3 py-1.5 text-xs shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{resolvedBackLabel}</span>
          </button>

          {/* Animated Lesson Progress Bar */}
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-pixel text-[#E8E4DC] truncate max-w-[200px] sm:max-w-none">
                {lesson.title}
              </span>
              <span className="font-mono text-[#9C978C]">
                {typedText.length}/{prompt.length} ({progressPct}%)
              </span>
            </div>
            <div className="h-3.5 bg-[#151412] border-2 border-[#3E3D37] p-0.5">
              <motion.div
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.12 }}
                className="h-full bg-[#6B9E5E]"
              />
            </div>
          </div>

          {/* Quick Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              title={t('Toggle Virtual Keyboard', 'Bildschirmtastatur ein/aus')}
              onClick={() =>
                onUpdatePreferences({ showKeyboard: !preferences.showKeyboard })
              }
              className={`pixel-btn px-2.5 py-1.5 text-xs ${
                preferences.showKeyboard ? 'pixel-btn-blue' : 'pixel-btn-secondary'
              }`}
            >
              <Keyboard className="w-4 h-4" />
            </button>
            <button
              type="button"
              title={t('Toggle Sound Effects', 'Tastentöne ein/aus')}
              onClick={() =>
                onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })
              }
              className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-xs"
            >
              {preferences.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#6B9E5E]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#9C978C]" />
              )}
            </button>
            {!summary && (
              <button
                id="typing-restart-btn"
                type="button"
                title={t('Restart Lesson', 'Lektion neu starten')}
                onClick={resetLesson}
                className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-xs"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col justify-center">
        {!summary ? (
          <div className="space-y-3.5">
            {/* Live HUD Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="pixel-card-flat px-3 py-2 bg-[#24231E] flex items-center justify-between">
                <div>
                  <div className="font-pixel text-[10px] text-[#9C978C]">LIVE WPM</div>
                  <div className="font-pixel text-lg text-[#D97757]">{liveMetrics.wpm}</div>
                </div>
                <span className="font-mono text-[11px] text-[#9C978C]">
                  {t('Goal', 'Ziel')} {lesson.targetWpm}
                </span>
              </div>

              <div className="pixel-card-flat px-3 py-2 bg-[#24231E] flex items-center justify-between">
                <div>
                  <div className="font-pixel text-[10px] text-[#9C978C]">
                    {t('ACCURACY', 'GENAUIGKEIT')}
                  </div>
                  <div
                    className={`font-pixel text-lg ${
                      liveMetrics.accuracy >= lesson.targetAccuracy
                        ? 'text-[#6B9E5E]'
                        : liveMetrics.accuracy >= 88
                          ? 'text-[#E0B15A]'
                          : 'text-[#D9534F]'
                    }`}
                  >
                    {liveMetrics.accuracy}%
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#9C978C]">
                  {t('Goal', 'Ziel')} {lesson.targetAccuracy}%
                </span>
              </div>

              <div className="pixel-card-flat px-3 py-2 bg-[#24231E] flex items-center justify-between">
                <div>
                  <div className="font-pixel text-[10px] text-[#9C978C]">COMBO</div>
                  <div className="font-pixel text-lg text-[#6E9EC9]">{combo}×</div>
                </div>
                <span className="font-mono text-[11px] text-[#9C978C]">
                  {t('Streak', 'Serie')}
                </span>
              </div>

              <div className="pixel-card-flat px-3 py-2 bg-[#24231E] flex items-center justify-between">
                <div>
                  <div className="font-pixel text-[10px] text-[#9C978C]">
                    {t('REWARD', 'BELOHNUNG')}
                  </div>
                  <div className="font-pixel text-lg text-[#E0B15A]">+{lesson.xpReward}</div>
                </div>
                <PixelBoltIcon size={18} />
              </div>
            </div>

            {/* Interactive Typing Prompt Canvas */}
            <motion.div
              animate={shakeControls}
              onClick={() => hiddenInputRef.current?.focus()}
              className={`pixel-well p-4 sm:p-5 cursor-text relative transition-colors ${
                focused ? 'border-[#D97757]' : 'border-[#3E3D37]'
              }`}
            >
              <input
                ref={hiddenInputRef}
                id="typing-engine-input"
                type="text"
                value={typedText}
                onChange={handleInputChange}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Type the displayed exercise text"
                className="sr-only"
              />

              {!focused && (
                <div className="absolute inset-0 z-10 bg-[#151412]/80 flex items-center justify-center">
                  <div className="pixel-card px-5 py-3 bg-[#262521] border-[#D97757] font-pixel text-xs sm:text-sm text-[#E8E4DC]">
                    {t('CLICK HERE TO RESUME TYPING', 'HIER KLICKEN UM WEITERZUTIPPEN')}
                  </div>
                </div>
              )}

              <div className="font-mono text-lg sm:text-xl leading-[1.85] tracking-wide select-none break-words">
                {prompt.split('').map((char, idx) => {
                  const isTyped = idx < typedText.length;
                  const isCurrent = idx === typedText.length;
                  const isCorrect = isTyped && typedText[idx] === char;

                  let cls = 'text-[#706C63]';
                  if (isTyped) {
                    cls = isCorrect
                      ? 'text-[#E8E4DC]'
                      : 'text-[#D9534F] bg-[#D9534F]/20 underline decoration-2 decoration-[#D9534F]';
                  } else if (isCurrent) {
                    cls =
                      'bg-[#D97757] text-[#1C1B18] font-bold px-[1px]';
                  }

                  return (
                    <span key={idx} className={cls}>
                      {isTyped && !isCorrect && char === ' ' ? '␣' : char}
                    </span>
                  );
                })}
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#292823] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9C978C]">
                <span>{lesson.subtitle}</span>
                <span className="font-mono text-[11px] text-[#7D796F]">
                  {t(
                    'Backspace corrects · Alt+R restarts · Esc returns',
                    'Backspace korrigiert · Alt+R Neustart · Esc Zurück'
                  )}
                </span>
              </div>
            </motion.div>

            {/* Dynamic On-Screen Virtual Keyboard */}
            {preferences.showKeyboard && (
              <VirtualKeyboard
                layout={layout}
                nextChar={nextChar}
                pressedCode={pressedCode}
                lastErrorCode={lastErrorCode}
                showFingerColors={preferences.showFingerColors}
              />
            )}
          </div>
        ) : (
          /* LESSON SUMMARY SCREEN */
          <motion.section
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-2xl mx-auto w-full pixel-card p-6 sm:p-8 bg-[#24231E] border-[#6B9E5E]"
          >
            <div className="flex flex-col items-center text-center mb-6">
              <motion.div
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="p-2.5 bg-[#151412] border-2 border-[#3E3D37] mb-4"
              >
                <PixelMascot size={64} mood={summary.stars >= 2 ? 'happy' : 'idle'} />
              </motion.div>

              <div className="flex items-center gap-2.5 mb-3">
                {[1, 2, 3].map((s) => (
                  <motion.div
                    key={s}
                    initial={{ scale: 0, rotate: -15 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.1 * s, type: 'spring', stiffness: 400, damping: 18 }}
                  >
                    <PixelStarIcon size={34} filled={summary.stars >= s} />
                  </motion.div>
                ))}
              </div>

              <h1 className="font-pixel text-2xl sm:text-3xl text-[#E8E4DC]">
                {summary.stars === 3
                  ? t('Masterful Run!', 'Meisterhafte Runde!')
                  : summary.stars === 2
                    ? t('Lesson Complete!', 'Lektion geschafft!')
                    : t('Nice Effort!', 'Gut gemacht!')}
              </h1>
              <p className="text-sm text-[#9C978C] mt-1">{summary.lesson.title}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="pixel-well p-4 text-center">
                <div className="font-pixel text-[10px] text-[#9C978C] mb-1">
                  {t('XP EARNED', 'XP ERHALTEN')}
                </div>
                <div className="font-pixel text-xl text-[#E0B15A] flex items-center justify-center gap-1">
                  <PixelBoltIcon size={16} />+{summary.xpEarned}
                </div>
              </div>

              <div className="pixel-well p-4 text-center">
                <div className="font-pixel text-[10px] text-[#9C978C] mb-1">
                  {t('SPEED', 'TEMPO')}
                </div>
                <div className="font-pixel text-xl text-[#D97757]">{summary.wpm} WPM</div>
                <div className="font-mono text-[10px] text-[#9C978C] mt-0.5">
                  {t('Target', 'Ziel')} {summary.lesson.targetWpm}
                </div>
              </div>

              <div className="pixel-well p-4 text-center">
                <div className="font-pixel text-[10px] text-[#9C978C] mb-1">
                  {t('ACCURACY', 'GENAUIGKEIT')}
                </div>
                <div className="font-pixel text-xl text-[#6B9E5E]">{summary.accuracy}%</div>
                <div className="font-mono text-[10px] text-[#9C978C] mt-0.5">
                  {t('Target', 'Ziel')} {summary.lesson.targetAccuracy}%
                </div>
              </div>

              <div className="pixel-well p-4 text-center">
                <div className="font-pixel text-[10px] text-[#9C978C] mb-1">
                  {t('TIME', 'ZEIT')}
                </div>
                <div className="font-pixel text-xl text-[#6E9EC9]">{summary.durationSec}s</div>
              </div>
            </div>

            <div className="pixel-well p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <PixelTargetIcon size={22} />
                <div>
                  <div className="font-pixel text-[10px] text-[#9C978C] uppercase">
                    {t('Most Error-Prone Key', 'Fehleranfälligste Taste')}
                  </div>
                  {summary.mostErrorKey ? (
                    <div className="text-sm text-[#E8E4DC] mt-0.5">
                      <span className="inline-block px-2 py-0.5 mr-2 bg-[#D9534F]/20 border border-[#D9534F] text-[#F2918E] font-mono font-bold">
                        {formatKeyDisplay(summary.mostErrorKey)}
                      </span>
                      <span className="text-[#9C978C]">
                        ({summary.mostErrorCount}{' '}
                        {summary.mostErrorCount === 1
                          ? t('miss', 'Fehler')
                          : t('misses', 'Fehler')}
                        {(() => {
                          const finger = getFingerForChar(layout, summary.mostErrorKey);
                          return finger ? ` · ${FINGER_NAMES[lang][finger]}` : '';
                        })()}
                        )
                      </span>
                    </div>
                  ) : (
                    <div className="text-sm text-[#8FC082] font-semibold mt-0.5">
                      {t('None — Flawless 100% Precision!', 'Keine — Perfekte 100% Genauigkeit!')}
                    </div>
                  )}
                </div>
              </div>

              {summary.stars < 3 && (
                <span className="font-mono text-xs text-[#9C978C]">
                  {t('Reach', 'Ziel:')} {summary.lesson.targetWpm} WPM &amp;{' '}
                  {summary.lesson.targetAccuracy}% {t('for 3★', 'für 3★')}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                id="summary-back-btn"
                type="button"
                onClick={onBackToPath}
                className="pixel-btn pixel-btn-secondary px-4 py-2.5 text-xs sm:text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('Back', 'Zurück')}
              </button>

              <div className="flex items-center gap-3">
                <button
                  id="summary-retry-btn"
                  type="button"
                  onClick={resetLesson}
                  className="pixel-btn pixel-btn-blue px-4 py-2.5 text-xs sm:text-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t('Retry', 'Nochmal')}
                </button>

                {hasNextLesson && (
                  <button
                    id="summary-next-btn"
                    type="button"
                    onClick={onNextLesson}
                    className="pixel-btn pixel-btn-primary px-5 py-2.5 text-xs sm:text-sm"
                  >
                    {t('Next Lesson', 'Nächste Lektion')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
};
