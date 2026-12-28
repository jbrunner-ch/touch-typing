import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  LogIn,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ONBOARDING_TEST_PASSAGES } from '../data/exercises';
import {
  FINGER_INFO,
  formatKeyDisplay,
  getFingerForChar,
  KEYBOARD_LAYOUTS,
} from '../data/keyboardLayouts';
import type {
  BlindTypingLevel,
  DailyCommitmentMinutes,
  FingerId,
  ImprovementGoalDays,
  KeyboardLayoutId,
  OnboardingProfile,
  OnboardingTestResult,
} from '../types';
import { playKeyClick, playKeyError } from '../utils/sound';
import { FINGER_NAMES, pickText, useI18n } from '../utils/i18n';
import { KeyCraftLogo } from './KeyCraftLogo';
import {
  PixelBoltIcon,
  PixelCheckIcon,
  PixelHandsDiagram,
  PixelMascot,
  PixelTargetIcon,
} from './PixelIcons';

interface OnboardingProps {
  initialLayout?: KeyboardLayoutId;
  soundEnabled: boolean;
  authUser?: User | null;
  onSignIn?: () => void;
  onBackToLanding?: () => void;
  onComplete: (profile: OnboardingProfile) => void;
}

const TOTAL_STEPS = 5;

const BLIND_OPTIONS: {
  id: BlindTypingLevel;
  title: string;
  desc: string;
  tag: string;
}[] = [
  {
    id: 'none',
    title: 'Not at all',
    desc: 'I look down at the keyboard for almost every key.',
    tag: 'STARTER',
  },
  {
    id: 'sometimes',
    title: 'Sometimes',
    desc: 'I know a few common words, but still check the keys often.',
    tag: 'BUILDING',
  },
  {
    id: 'mostly',
    title: 'Mostly blind',
    desc: 'I type letters without looking, but peek for symbols or umlauts.',
    tag: 'CONFIDENT',
  },
  {
    id: 'full',
    title: '100% blind',
    desc: 'I keep my eyes on the screen and want higher speed & accuracy.',
    tag: 'PRO FLOW',
  },
];

const FINGER_DESCRIPTIONS: Record<number, string> = {
  2: 'Two-finger hunt-and-peck — we will gently unlock all 10 fingers from F & J.',
  3: 'Index fingers plus thumb — great base to add middle and ring fingers next.',
  4: 'Four-finger freestyle — adding home-row anchors will quickly double your comfort.',
  5: 'Five-finger hybrid — we will balance both hands so neither overworks.',
  6: 'Six-finger typist — strengthening ring & pinky keys will eliminate slow reaches.',
  7: 'Seven-finger flow — just a few outer keys away from true 10-finger touch typing.',
  8: 'Eight-finger reach — almost full touch typing; let us lock in pinkies & thumbs.',
  9: 'Nine fingers active — fine-tuning your last finger for effortless symmetry.',
  10: 'Full 10-finger system — we will focus on precision, weak keys, and velocity!',
};

const GOAL_OPTIONS: {
  days: ImprovementGoalDays;
  title: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    days: 7,
    title: '7-Day Sprint',
    subtitle: 'High-focus essentials to fix bad habits and boost speed fast.',
    badge: 'INTENSE',
  },
  {
    days: 14,
    title: '14 Days',
    subtitle: 'Balanced progression across all rows, special keys, and sprints.',
    badge: 'POPULAR',
  },
  {
    days: 30,
    title: '30 Days',
    subtitle: 'Complete mastery path with deep endurance and muscle-memory drills.',
    badge: 'MASTERY',
  },
];

const DAILY_OPTIONS: { minutes: DailyCommitmentMinutes; label: string; hint: string }[] = [
  { minutes: 10, label: '10 min / day', hint: 'Casual · 2–3 lessons' },
  { minutes: 20, label: '20 min / day', hint: 'Steady · 4–5 lessons' },
  { minutes: 30, label: '30 min / day', hint: 'Turbo · 6+ lessons' },
];

export const Onboarding: React.FC<OnboardingProps> = ({
  initialLayout = 'CH',
  soundEnabled,
  authUser,
  onSignIn,
  onBackToLanding,
  onComplete,
}) => {
  const { lang } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  const [step, setStep] = useState<number>(1);
  const [layout, setLayout] = useState<KeyboardLayoutId>(initialLayout);
  const [blindLevel, setBlindLevel] = useState<BlindTypingLevel>('sometimes');
  const [fingerCount, setFingerCount] = useState<number>(6);
  const [goalDays, setGoalDays] = useState<ImprovementGoalDays>(14);
  const [dailyMinutes, setDailyMinutes] = useState<DailyCommitmentMinutes>(20);

  // Step 4: Practical Typing Test state
  const [testDuration, setTestDuration] = useState<30 | 45>(30);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [testStatus, setTestStatus] = useState<'ready' | 'running' | 'finished'>('ready');
  const [typedText, setTypedText] = useState<string>('');
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [errorMap, setErrorMap] = useState<Record<string, number>>({});
  const [fingerErrorMap, setFingerErrorMap] = useState<Partial<Record<FingerId, number>>>({});
  const [testResult, setTestResult] = useState<OnboardingTestResult | null>(null);
  const [testFocused, setTestFocused] = useState<boolean>(false);

  const shakeControls = useAnimationControls();
  const startTimeRef = useRef<number | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);

  const passage = ONBOARDING_TEST_PASSAGES[layout];

  const resetTest = (newDuration?: 30 | 45) => {
    const dur = newDuration ?? testDuration;
    setTestDuration(dur);
    setTimeLeft(dur);
    setTestStatus('ready');
    setTypedText('');
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setErrorMap({});
    setFingerErrorMap({});
    setTestResult(null);
    startTimeRef.current = null;
    setTimeout(() => hiddenInputRef.current?.focus(), 40);
  };

  const handleSelectLayout = (nextLayout: KeyboardLayoutId) => {
    setLayout(nextLayout);
    if (testStatus !== 'running') {
      setTypedText('');
      setTotalKeystrokes(0);
      setCorrectKeystrokes(0);
      setErrorMap({});
      setFingerErrorMap({});
      setTestResult(null);
      setTestStatus('ready');
      setTimeLeft(testDuration);
      startTimeRef.current = null;
    }
  };

  // Focus input when entering Step 4
  useEffect(() => {
    if (step === 4 && testStatus !== 'finished') {
      const id = setTimeout(() => hiddenInputRef.current?.focus(), 120);
      return () => clearTimeout(id);
    }
  }, [step, testStatus]);

  const finalizeTest = (skipped = false) => {
    const elapsedSec = startTimeRef.current
      ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      : testDuration;

    if (skipped) {
      const estWpm =
        blindLevel === 'full' ? 52 : blindLevel === 'mostly' ? 38 : blindLevel === 'sometimes' ? 24 : 16;
      const estimated: OnboardingTestResult = {
        wpm: estWpm,
        accuracy: 92,
        totalChars: 0,
        correctChars: 0,
        errorMap: {},
        fingerErrorMap: {},
        weakestKeys: [],
        weakestFingers: [],
        durationSec: 0,
        skipped: true,
      };
      setTestResult(estimated);
      setTestStatus('finished');
      return;
    }

    const minutes = Math.max(elapsedSec / 60, 0.08);
    // Count correctly matched characters in typedText
    let matchedChars = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === passage[i]) matchedChars++;
    }
    const wpm = Math.max(0, Math.round(matchedChars / 5 / minutes));
    const accuracy =
      totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;

    const weakestKeys = Object.entries(errorMap)
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => k)
      .slice(0, 5);

    const weakestFingers = (Object.entries(fingerErrorMap) as [FingerId, number][])
      .sort((a, b) => b[1] - a[1])
      .map(([f]) => f)
      .slice(0, 3);

    setTestResult({
      wpm,
      accuracy,
      totalChars: totalKeystrokes,
      correctChars: correctKeystrokes,
      errorMap,
      fingerErrorMap,
      weakestKeys,
      weakestFingers,
      durationSec: elapsedSec,
      skipped: false,
    });
    setTestStatus('finished');
  };

  // Countdown timer during active test
  useEffect(() => {
    if (testStatus !== 'running') return;
    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const remaining = Math.max(0, testDuration - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        finalizeTest(false);
      }
    }, 200);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testStatus, testDuration, typedText, totalKeystrokes, correctKeystrokes, errorMap, fingerErrorMap]);

  const handleTestInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (testStatus === 'finished') return;
    const nextVal = e.target.value;

    if (testStatus === 'ready' && nextVal.length > 0) {
      startTimeRef.current = Date.now();
      setTestStatus('running');
    }

    // Handle newly appended character(s)
    if (nextVal.length > typedText.length) {
      const added = nextVal.slice(typedText.length);
      let newTotal = totalKeystrokes;
      let newCorrect = correctKeystrokes;
      const nextErrMap = { ...errorMap };
      const nextFingerErr = { ...fingerErrorMap };
      let hadError = false;

      for (let idx = 0; idx < added.length; idx++) {
        const pos = typedText.length + idx;
        if (pos >= passage.length) break;
        const expected = passage[pos];
        const actual = added[idx];
        newTotal += 1;

        if (actual === expected) {
          newCorrect += 1;
        } else {
          hadError = true;
          const keyLabel = expected.toLowerCase();
          nextErrMap[keyLabel] = (nextErrMap[keyLabel] ?? 0) + 1;
          const finger = getFingerForChar(layout, expected);
          if (finger) {
            nextFingerErr[finger] = (nextFingerErr[finger] ?? 0) + 1;
          }
        }
      }

      setTotalKeystrokes(newTotal);
      setCorrectKeystrokes(newCorrect);
      setErrorMap(nextErrMap);
      setFingerErrorMap(nextFingerErr);

      if (hadError) {
        playKeyError(soundEnabled);
        void shakeControls.start({
          x: [0, -5, 5, -3, 3, 0],
          transition: { duration: 0.2 },
        });
      } else {
        playKeyClick(soundEnabled);
      }
    }

    const clamped = nextVal.slice(0, passage.length);
    setTypedText(clamped);

    if (clamped.length >= passage.length) {
      finalizeTest(false);
    }
  };

  const liveStats = useMemo(() => {
    const elapsedSec = Math.max(1, testDuration - timeLeft);
    let matched = 0;
    for (let i = 0; i < typedText.length; i++) {
      if (typedText[i] === passage[i]) matched++;
    }
    const wpm =
      testStatus === 'ready'
        ? 0
        : Math.round(matched / 5 / Math.max(elapsedSec / 60, 0.05));
    const acc =
      totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
    return { wpm, acc };
  }, [typedText, passage, totalKeystrokes, correctKeystrokes, testStatus, testDuration, timeLeft]);

  const handleFinishOnboarding = () => {
    const finalResult: OnboardingTestResult =
      testResult ?? {
        wpm: blindLevel === 'full' ? 50 : blindLevel === 'mostly' ? 35 : 22,
        accuracy: 92,
        totalChars: 0,
        correctChars: 0,
        errorMap: {},
        fingerErrorMap: {},
        weakestKeys: [],
        weakestFingers: [],
        durationSec: 0,
        skipped: true,
      };

    const profile: OnboardingProfile = {
      layout,
      blindLevel,
      fingerCount,
      testResult: finalResult,
      goalDays,
      dailyMinutes,
      completedAt: new Date().toISOString(),
    };
    onComplete(profile);
  };

  const mascotMood =
    step === 4 && testStatus === 'running'
      ? 'focused'
      : step === 5 || (step === 4 && testStatus === 'finished')
        ? 'happy'
        : 'idle';

  const mascotSpeech = [
    t(
      'Welcome to KeyCraft! First, pick the keyboard sitting on your desk.',
      'Willkommen bei KeyCraft! Wähle zuerst dein Tastaturlayout.'
    ),
    t(
      'Be honest — this helps me tune your home-row guidance and pacing.',
      'Sei ehrlich — so passe ich Grundreihen-Übungen und Tempo perfekt an.'
    ),
    t(
      'Tap the number of fingers you currently use to type.',
      'Wähle aus, mit wie vielen Fingern du aktuell tippst.'
    ),
    testStatus === 'finished'
      ? t(
          'Diagnostic complete! I mapped out your exact speed and weak keys.',
          'Diagnose fertig! Ich habe dein Tempo und deine Schwachstellen erkannt.'
        )
      : t(
          `Type naturally for ${testDuration}s so I can measure your WPM & error keys.`,
          `Tippe einfach ${testDuration}s lang, damit ich WPM & Fehler-Tasten messen kann.`
        ),
    t(
      'Pick your pace! I will generate your personal pixel training path.',
      'Wähle dein Ziel! Ich erstelle deinen persönlichen Lernpfad.'
    ),
  ][step - 1];

  return (
    <div className="min-h-screen bg-[#1C1B18] text-[#E8E4DC] flex flex-col">
      {/* Top Onboarding Header + Stepped Progress Bar */}
      <header className="w-full border-b-2 border-[#3E3D37] bg-[#201F1B]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          {onBackToLanding ? (
            <button
              type="button"
              onClick={onBackToLanding}
              className="shrink-0 cursor-pointer"
              aria-label="Back to KeyCraft Home"
            >
              <KeyCraftLogo size="md" />
            </button>
          ) : (
            <KeyCraftLogo size="md" className="shrink-0" />
          )}

          {/* Pixel Segmented Progress Bar */}
          <div className="flex-1 flex items-center gap-1.5" aria-label={`Step ${step} of ${TOTAL_STEPS}`}>
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
              const s = idx + 1;
              const isDone = s < step;
              const isCurrent = s === step;
              return (
                <div
                  key={s}
                  className="flex-1 h-3.5 bg-[#151412] border-2 border-[#3E3D37] overflow-hidden"
                >
                  <motion.div
                    initial={false}
                    animate={{ width: isDone ? '100%' : isCurrent ? '60%' : '0%' }}
                    transition={{ duration: 0.25 }}
                    className={`h-full ${isDone ? 'bg-[#6B9E5E]' : 'bg-[#D97757]'}`}
                  />
                </div>
              );
            })}
          </div>

          <span className="font-pixel text-xs text-[#9C978C] shrink-0">
            {step}/{TOTAL_STEPS}
          </span>

          {onSignIn && !authUser && (
            <button
              id="onboarding-signin-btn"
              type="button"
              onClick={onSignIn}
              title={t(
                'Optional: Sign in to restore or sync your progress',
                'Optional: Anmelden, um Fortschritte zu synchronisieren'
              )}
              className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-[11px] shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 text-[#D97757]" />
              <span className="hidden sm:inline">{t('Sign In', 'Anmelden')}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col justify-between">
        <div>
          {/* Pixel Mascot Greeting Strip */}
          <div className="flex items-center gap-3.5 mb-4">
            <motion.div
              key={mascotMood}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="shrink-0 p-1 bg-[#262521] border-2 border-[#3E3D37]"
            >
              <PixelMascot size={42} mood={mascotMood} />
            </motion.div>
            <div className="relative pixel-card-flat px-3.5 py-2.5 bg-[#262521] flex-1">
              <p className="text-sm text-[#E8E4DC] leading-snug">{mascotSpeech}</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* STEP 1: KEYBOARD LAYOUT */}
            {step === 1 && (
              <motion.section
                key="step-1"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC] mb-1">
                  Choose Your Keyboard Layout
                </h1>
                <p className="text-sm text-[#9C978C] mb-5">
                  Your virtual keyboard, umlauts, and lessons will match your physical keys. Layout can be changed anytime later in Settings.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {(['CH', 'DE', 'US'] as KeyboardLayoutId[]).map((id) => {
                    const cfg = KEYBOARD_LAYOUTS[id];
                    const selected = layout === id;
                    return (
                      <button
                        key={id}
                        id={`layout-option-${id.toLowerCase()}`}
                        type="button"
                        onClick={() => handleSelectLayout(id)}
                        className={`text-left p-4 flex flex-col justify-between gap-4 ${
                          selected ? 'pixel-option-selected' : 'pixel-option'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-pixel text-xs px-2 py-0.5 bg-[#1C1B18] border border-[#3E3D37] text-[#E0B15A]">
                              {id}
                            </span>
                            {id === 'CH' && (
                              <span className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#6B9E5E]/20 border border-[#6B9E5E] text-[#8FC082]">
                                DEFAULT
                              </span>
                            )}
                          </div>
                          <h2 className="font-pixel text-base text-[#E8E4DC] mb-1">{cfg.name}</h2>
                          <p className="text-xs text-[#9C978C] leading-relaxed">{cfg.subtitle}</p>
                        </div>

                        {/* Live Special Keys Preview */}
                        <div>
                          <div className="font-pixel text-[10px] text-[#9C978C] uppercase mb-1.5">
                            Signature Keys
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {cfg.specialKeysPreview.map((keyLabel) => (
                              <span
                                key={keyLabel}
                                className={`px-2 py-1 font-mono text-xs font-semibold border-2 ${
                                  selected
                                    ? 'bg-[#D97757]/20 border-[#D97757] text-[#F5B098]'
                                    : 'bg-[#1C1B18] border-[#3E3D37] text-[#E8E4DC]'
                                }`}
                              >
                                {keyLabel}
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live Mini Preview of Selected Layout Home + Top Row */}
                <div className="pixel-card p-4 bg-[#201F1B]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-pixel text-xs text-[#9C978C] uppercase">
                      Live Key Preview — {KEYBOARD_LAYOUTS[layout].name}
                    </span>
                    <span className="font-mono text-xs text-[#E0B15A]">
                      Home Row: {KEYBOARD_LAYOUTS[layout].homeRowKeys.join(' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-1.5 overflow-x-auto pb-1">
                    {[1, 2].map((rowIdx) => (
                      <div key={rowIdx} className="flex gap-1 min-w-[540px]">
                        {KEYBOARD_LAYOUTS[layout].rows[rowIdx]
                          .filter((k) => !k.isModifier)
                          .map((k) => {
                            const isSpecial = ['ü', 'ö', 'ä', 'ß', 'z', 'y', ';', "'", '[', ']'].includes(
                              k.label
                            );
                            return (
                              <div
                                key={k.id}
                                className={`flex-1 h-10 border-2 flex flex-col items-center justify-center relative font-mono text-xs ${
                                  k.isHomeBump
                                    ? 'bg-[#2E2A22] border-[#E0B15A] text-[#E8E4DC]'
                                    : isSpecial
                                      ? 'bg-[#2E2521] border-[#D97757] text-[#F5B098]'
                                      : 'bg-[#262521] border-[#3E3D37] text-[#9C978C]'
                                }`}
                              >
                                {k.shiftLabel &&
                                  k.shiftLabel.toLowerCase() !== k.label.toLowerCase() && (
                                    <span className="absolute top-0.5 right-1 text-[9px] text-[#9C978C]">
                                      {k.shiftLabel}
                                    </span>
                                  )}
                                <span className="font-bold">{k.label.toUpperCase()}</span>
                                {k.isHomeBump && (
                                  <span className="absolute bottom-1 w-3 h-[2px] bg-[#E0B15A]" />
                                )}
                              </div>
                            );
                          })}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.section>
            )}

            {/* STEP 2: BLIND TYPING LEVEL */}
            {step === 2 && (
              <motion.section
                key="step-2"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC] mb-1">
                  Can you type without looking at the keyboard?
                </h1>
                <p className="text-sm text-[#9C978C] mb-5">
                  This sets how much home-row anchor training your plan starts with.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {BLIND_OPTIONS.map((opt) => {
                    const selected = blindLevel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        id={`blind-option-${opt.id}`}
                        type="button"
                        onClick={() => setBlindLevel(opt.id)}
                        className={`text-left p-5 flex items-start justify-between gap-3 ${
                          selected ? 'pixel-option-selected' : 'pixel-option'
                        }`}
                      >
                        <div>
                          <div className="inline-block font-pixel text-[10px] px-2 py-0.5 mb-2 bg-[#1C1B18] border border-[#3E3D37] text-[#6E9EC9]">
                            {opt.tag}
                          </div>
                          <h2 className="font-pixel text-base text-[#E8E4DC] mb-1">{opt.title}</h2>
                          <p className="text-xs sm:text-sm text-[#9C978C] leading-relaxed">
                            {opt.desc}
                          </p>
                        </div>
                        <div
                          className={`w-6 h-6 shrink-0 border-2 flex items-center justify-center mt-1 ${
                            selected
                              ? 'bg-[#D97757] border-[#F5B098] text-[#1C1B18]'
                              : 'bg-[#1C1B18] border-[#3E3D37]'
                          }`}
                        >
                          {selected && <PixelCheckIcon size={14} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            )}

            {/* STEP 3: FINGER COUNT */}
            {step === 3 && (
              <motion.section
                key="step-3"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC] mb-1">
                  How many fingers do you currently use?
                </h1>
                <p className="text-sm text-[#9C978C] mb-5">
                  Select from 2 fingers up to all 10 fingers.
                </p>

                <div className="pixel-card p-6 bg-[#201F1B] flex flex-col items-center">
                  {/* Visual 10-Finger Pixel Hands */}
                  <div className="mb-5 p-4 bg-[#151412] border-2 border-[#3E3D37] w-full flex flex-col items-center">
                    <PixelHandsDiagram fingerCount={fingerCount} />
                    <div className="mt-3 font-pixel text-lg text-[#D97757]">
                      {fingerCount} {fingerCount === 1 ? 'FINGER' : 'FINGERS'}
                    </div>
                  </div>

                  {/* Interactive 2..10 Selector Grid */}
                  <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 w-full mb-5">
                    {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                      const active = fingerCount === num;
                      return (
                        <button
                          key={num}
                          id={`finger-count-${num}`}
                          type="button"
                          onClick={() => setFingerCount(num)}
                          className={`py-3 font-pixel text-base ${
                            active
                              ? 'pixel-btn-primary'
                              : 'pixel-btn-secondary'
                          } pixel-btn`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-sm text-[#9C978C] text-center max-w-xl">
                    {FINGER_DESCRIPTIONS[fingerCount]}
                  </p>
                </div>
              </motion.section>
            )}

            {/* STEP 4: PRACTICAL TYPING TEST */}
            {step === 4 && (
              <motion.section
                key="step-4"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18 }}
              >
                <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
                  <div>
                    <h1 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC] mb-1">
                      Quick Practical Typing Test
                    </h1>
                    <p className="text-sm text-[#9C978C]">
                      Tailored for <span className="text-[#E8E4DC] font-semibold">{KEYBOARD_LAYOUTS[layout].name}</span>. Measures your real WPM, accuracy, and error-prone keys.
                    </p>
                  </div>

                  {/* Duration Toggle (30s / 45s) */}
                  {testStatus === 'ready' && (
                    <div className="flex items-center gap-1.5">
                      {([30, 45] as const).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => resetTest(sec)}
                          className={`px-3 py-1.5 font-pixel text-xs border-2 cursor-pointer ${
                            testDuration === sec
                              ? 'bg-[#6E9EC9] text-[#151412] border-[#93BEE3]'
                              : 'bg-[#262521] text-[#9C978C] border-[#3E3D37] hover:text-[#E8E4DC]'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live Metrics Strip */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="pixel-card-flat p-3 bg-[#201F1B] flex items-center justify-between">
                    <span className="font-pixel text-[11px] text-[#9C978C]">TIME</span>
                    <span
                      className={`font-pixel text-lg flex items-center gap-1.5 ${
                        timeLeft <= 5 && testStatus === 'running'
                          ? 'text-[#D9534F]'
                          : 'text-[#6E9EC9]'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      {timeLeft}s
                    </span>
                  </div>
                  <div className="pixel-card-flat p-3 bg-[#201F1B] flex items-center justify-between">
                    <span className="font-pixel text-[11px] text-[#9C978C]">WPM</span>
                    <span className="font-pixel text-lg text-[#D97757]">
                      {testResult ? testResult.wpm : liveStats.wpm}
                    </span>
                  </div>
                  <div className="pixel-card-flat p-3 bg-[#201F1B] flex items-center justify-between">
                    <span className="font-pixel text-[11px] text-[#9C978C]">ACC</span>
                    <span className="font-pixel text-lg text-[#6B9E5E]">
                      {testResult ? testResult.accuracy : liveStats.acc}%
                    </span>
                  </div>
                </div>

                {testStatus !== 'finished' ? (
                  <>
                    {/* Interactive Typing Stage */}
                    <motion.div
                      animate={shakeControls}
                      onClick={() => hiddenInputRef.current?.focus()}
                      className={`pixel-well p-4 sm:p-5 cursor-text relative transition-colors ${
                        testFocused ? 'border-[#D97757]' : 'border-[#3E3D37]'
                      }`}
                    >
                      <input
                        ref={hiddenInputRef}
                        id="onboarding-typing-input"
                        type="text"
                        value={typedText}
                        onChange={handleTestInputChange}
                        onFocus={() => setTestFocused(true)}
                        onBlur={() => setTestFocused(false)}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        aria-label="Practical typing test input"
                        className="sr-only"
                      />

                      <div className="font-mono text-base sm:text-lg leading-loose tracking-wide select-none break-words">
                        {passage.split('').map((char, i) => {
                          const isTyped = i < typedText.length;
                          const isCurrent = i === typedText.length;
                          const isCorrect = isTyped && typedText[i] === char;

                          let cls = 'text-[#757065]';
                          if (isTyped) {
                            cls = isCorrect
                              ? 'text-[#E8E4DC]'
                              : 'text-[#D9534F] bg-[#D9534F]/20 underline decoration-[#D9534F]';
                          } else if (isCurrent) {
                            cls =
                              'bg-[#D97757] text-[#1C1B18] font-bold px-[1px]';
                          }

                          return (
                            <span key={i} className={cls}>
                              {isTyped && !isCorrect && char === ' ' ? '␣' : char}
                            </span>
                          );
                        })}
                      </div>

                      {testStatus === 'ready' && (
                        <div className="mt-4 pt-3 border-t border-[#2B2924] flex items-center justify-between text-xs text-[#9C978C]">
                          <span className="font-pixel text-[#E0B15A]">
                            {testFocused
                              ? t(
                                  'START TYPING NOW — TIMER BEGINS ON FIRST KEY',
                                  'JETZT TIPPEN — TIMER STARTET BEI ERSTER TASTE'
                                )
                              : t(
                                  'CLICK HERE TO FOCUS & START TYPING',
                                  'HIER KLICKEN & LOSLEGEN'
                                )}
                          </span>
                          <span className="font-mono">
                            {passage.length} {t('chars', 'Zeichen')}
                          </span>
                        </div>
                      )}
                    </motion.div>

                    {/* Action Bar under test */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {testStatus === 'running' && (
                          <button
                            type="button"
                            onClick={() => resetTest()}
                            className="pixel-btn pixel-btn-secondary px-3 py-1.5 text-xs"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            {t('Restart', 'Neu starten')}
                          </button>
                        )}
                        {testStatus === 'running' && typedText.length >= 20 && (
                          <button
                            type="button"
                            onClick={() => finalizeTest(false)}
                            className="pixel-btn pixel-btn-blue px-3 py-1.5 text-xs"
                          >
                            {t('Finish Early', 'Vorzeitig beenden')}
                          </button>
                        )}
                      </div>

                      <button
                        id="skip-typing-test-btn"
                        type="button"
                        onClick={() => finalizeTest(true)}
                        className="text-xs font-pixel text-[#9C978C] hover:text-[#E8E4DC] underline cursor-pointer"
                      >
                        {t('Skip Test (Use Estimate)', 'Test überspringen (Schätzung)')}
                      </button>
                    </div>
                  </>
                ) : (
                  /* Diagnostic Summary Card */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="pixel-card p-5 sm:p-6 bg-[#24231E]"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2.5">
                        <PixelTargetIcon size={24} />
                        <h2 className="font-pixel text-lg text-[#E8E4DC]">
                          {testResult?.skipped
                            ? t('Estimated Baseline Ready', 'Geschätzte Basis bereit')
                            : t('Typing Diagnostic Complete', 'Tipp-Diagnose abgeschlossen')}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => resetTest()}
                        className="pixel-btn pixel-btn-secondary px-3 py-1.5 text-xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {t('Retake', 'Wiederholen')}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="pixel-well p-4">
                        <div className="font-pixel text-[11px] text-[#9C978C] mb-2">
                          {t('MOST ERROR-PRONE KEYS', 'FEHLERANFÄLLIGSTE TASTEN')}
                        </div>
                        {testResult && testResult.weakestKeys.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {testResult.weakestKeys.map((k) => (
                              <span
                                key={k}
                                className="px-2.5 py-1 bg-[#D9534F]/20 border-2 border-[#D9534F] text-[#F2918E] font-mono text-sm font-bold"
                              >
                                {formatKeyDisplay(k)}{' '}
                                <span className="text-xs opacity-80">
                                  ×{testResult.errorMap[k]}
                                </span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-[#6B9E5E] font-medium">
                            {testResult?.skipped
                              ? t(
                                  'We will detect weak keys automatically during your first lesson.',
                                  'Schwachstellen erkennen wir automatisch in deiner ersten Lektion.'
                                )
                              : t(
                                  'Zero weak keys detected — ultra clean precision!',
                                  'Keine Fehler erkannt — extrem sauber getippt!'
                                )}
                          </p>
                        )}
                      </div>

                      <div className="pixel-well p-4">
                        <div className="font-pixel text-[11px] text-[#9C978C] mb-2">
                          {t('FINGERS TO STRENGTHEN', 'FINGER ZUM TRAINIEREN')}
                        </div>
                        {testResult && testResult.weakestFingers.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {testResult.weakestFingers.map((f) => (
                              <span
                                key={f}
                                className="px-2.5 py-1 bg-[#262521] border-2 text-xs font-pixel text-[#E8E4DC]"
                                style={{ borderColor: FINGER_INFO[f].color }}
                              >
                                {FINGER_NAMES[lang][f]}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-[#9C978C]">
                            {t(
                              'Balanced finger distribution across home row & outer reaches.',
                              'Ausgewogene Fingerverteilung auf der gesamten Tastatur.'
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.section>
            )}

            {/* STEP 5: IMPROVEMENT GOAL & DAILY COMMITMENT */}
            {step === 5 && (
              <motion.section
                key="step-5"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18 }}
              >
                <h1 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC] mb-1">
                  {t('How fast do you want to improve?', 'Wie schnell möchtest du besser werden?')}
                </h1>
                <p className="text-sm text-[#9C978C] mb-5">
                  {t(
                    'Choose your target timeframe and daily practice rhythm.',
                    'Wähle deinen Zielzeitraum und dein tägliches Pensum.'
                  )}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {GOAL_OPTIONS.map((g) => {
                    const selected = goalDays === g.days;
                    return (
                      <button
                        key={g.days}
                        id={`goal-days-${g.days}`}
                        type="button"
                        onClick={() => setGoalDays(g.days)}
                        className={`text-left p-4 flex flex-col justify-between gap-3 ${
                          selected ? 'pixel-option-selected' : 'pixel-option'
                        }`}
                      >
                        <div>
                          <span className="inline-block font-pixel text-[10px] px-2 py-0.5 mb-2 bg-[#1C1B18] border border-[#3E3D37] text-[#E0B15A]">
                            {g.badge}
                          </span>
                          <h2 className="font-pixel text-lg text-[#E8E4DC] mb-1">
                            {g.days === 7
                              ? t('7-Day Sprint', '7-Tage-Sprint')
                              : g.days === 14
                                ? t('14 Days', '14 Tage')
                                : t('30 Days', '30 Tage')}
                          </h2>
                          <p className="text-xs text-[#9C978C] leading-relaxed">{g.subtitle}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Daily Commitment Selector */}
                <div className="mb-6">
                  <h2 className="font-pixel text-xs uppercase tracking-wider text-[#9C978C] mb-2.5">
                    {t('Daily Commitment', 'Tägliches Pensum')}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {DAILY_OPTIONS.map((d) => {
                      const selected = dailyMinutes === d.minutes;
                      return (
                        <button
                          key={d.minutes}
                          id={`daily-minutes-${d.minutes}`}
                          type="button"
                          onClick={() => setDailyMinutes(d.minutes)}
                          className={`p-3.5 text-left ${
                            selected ? 'pixel-option-selected' : 'pixel-option'
                          }`}
                        >
                          <div className="font-pixel text-sm text-[#E8E4DC]">
                            {d.minutes} {t('min / day', 'Min / Tag')}
                          </div>
                          <div className="text-xs text-[#9C978C] mt-0.5">{d.hint}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Plan Preview Card */}
                <div className="pixel-card p-4 bg-[#201F1B] border-[#6B9E5E]">
                  <div className="flex items-center gap-2 font-pixel text-xs text-[#8FC082] uppercase mb-2">
                    <PixelBoltIcon size={16} />
                    <span>{t('Your Custom Blueprint', 'Dein persönlicher Plan')}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="pixel-well p-2.5">
                      <div className="text-[#9C978C] mb-0.5">Layout</div>
                      <div className="font-pixel text-[#E8E4DC]">
                        {KEYBOARD_LAYOUTS[layout].shortName}
                      </div>
                    </div>
                    <div className="pixel-well p-2.5">
                      <div className="text-[#9C978C] mb-0.5">{t('Baseline', 'Basis')}</div>
                      <div className="font-pixel text-[#D97757]">
                        {testResult?.wpm ?? 25} WPM · {testResult?.accuracy ?? 92}%
                      </div>
                    </div>
                    <div className="pixel-well p-2.5">
                      <div className="text-[#9C978C] mb-0.5">{t('Schedule', 'Plan')}</div>
                      <div className="font-pixel text-[#6E9EC9]">
                        {goalDays}d · {dailyMinutes}m
                      </div>
                    </div>
                    <div className="pixel-well p-2.5">
                      <div className="text-[#9C978C] mb-0.5">
                        {t('Weak-Key Focus', 'Fokus-Tasten')}
                      </div>
                      <div className="font-mono font-bold text-[#E0B15A] truncate">
                        {testResult && testResult.weakestKeys.length > 0
                          ? testResult.weakestKeys.slice(0, 3).map(formatKeyDisplay).join(' ')
                          : t('Home Row + Flow', 'Grundreihe + Flow')}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation Bar */}
        <footer className="mt-8 pt-4 border-t-2 border-[#3E3D37] flex items-center justify-between gap-3">
          <div>
            {step > 1 ? (
              <button
                id="onboarding-back-btn"
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="pixel-btn pixel-btn-secondary px-4 py-2.5 text-xs sm:text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('Back', 'Zurück')}
              </button>
            ) : (
              onBackToLanding && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="pixel-btn pixel-btn-secondary px-4 py-2.5 text-xs sm:text-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('Home', 'Start')}
                </button>
              )
            )}
          </div>

          <div>
            {step < TOTAL_STEPS ? (
              <button
                id="onboarding-next-btn"
                type="button"
                disabled={step === 4 && testStatus !== 'finished'}
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                className="pixel-btn pixel-btn-primary px-6 py-2.5 text-xs sm:text-sm"
              >
                {step === 4 && testStatus !== 'finished'
                  ? t('Complete or Skip Test', 'Test abschliessen oder überspringen')
                  : t('Continue', 'Weiter')}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                id="onboarding-finish-btn"
                type="button"
                onClick={handleFinishOnboarding}
                className="pixel-btn pixel-btn-sage px-6 py-3 text-xs sm:text-sm"
              >
                <Sparkles className="w-4 h-4" />
                {t('Build My Training Path', 'Lernpfad erstellen')}
              </button>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
};
