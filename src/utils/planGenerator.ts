import {
  buildWeakKeyDrill,
  getBottomRowText,
  getHomeRowAnchorText,
  getLayoutSpecialText,
  getTopRowText,
  WORD_BANK,
} from '../data/exercises';
import { KEYBOARD_LAYOUTS } from '../data/keyboardLayouts';
import type {
  KeyboardLayoutId,
  LessonNode,
  OnboardingProfile,
} from '../types';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Computes a realistic baseline WPM and skill tier from onboarding quiz + test results.
 */
function inferBaseline(profile: OnboardingProfile): {
  tier: 'beginner' | 'intermediate' | 'advanced';
  baseTargetWpm: number;
} {
  const { blindLevel, fingerCount, testResult } = profile;

  const blindScore =
    blindLevel === 'none' ? 0 : blindLevel === 'sometimes' ? 1 : blindLevel === 'mostly' ? 2 : 3;
  const fingerScore = fingerCount <= 4 ? 0 : fingerCount <= 7 ? 1 : 2;
  const wpmScore = testResult.wpm < 25 ? 0 : testResult.wpm < 48 ? 1 : 2;

  const total = blindScore + fingerScore + wpmScore;
  const tier: 'beginner' | 'intermediate' | 'advanced' =
    total <= 2 ? 'beginner' : total <= 5 ? 'intermediate' : 'advanced';

  const measuredWpm = testResult.wpm > 0 ? testResult.wpm : tier === 'beginner' ? 18 : tier === 'intermediate' ? 35 : 55;
  const baseTargetWpm = clamp(Math.round(measuredWpm * 0.92), 18, 75);

  return { tier, baseTargetWpm };
}

/**
 * Generates a personalized multi-unit Duolingo-style learning path tailored
 * to the user's keyboard layout, finger count, blind-typing skill, typing test weak keys,
 * improvement timeframe (7 / 14 / 30 days), and daily commitment.
 */
export function generateLearningPlan(profile: OnboardingProfile): LessonNode[] {
  const { layout, testResult, goalDays, dailyMinutes } = profile;
  const { tier, baseTargetWpm } = inferBaseline(profile);
  const layoutCfg = KEYBOARD_LAYOUTS[layout];
  const rightHomeKey = layout === 'US' ? ';' : 'ö';
  const specialKeysLabel =
    layout === 'CH'
      ? 'Swiss Umlauts & Accents (ö/é, ä/à, ü/è, ç)'
      : layout === 'DE'
        ? 'German Umlauts & Eszett (ö, ä, ü, ß)'
        : 'US Punctuation & Brackets (; \' [ ] /)';
  const specialFocusKeys =
    layout === 'CH'
      ? ['ö', 'é', 'ä', 'à', 'ü', 'è', 'ç']
      : layout === 'DE'
        ? ['ö', 'ä', 'ü', 'ß']
        : [';', "'", '[', ']', '/'];

  const weakKeys = testResult.weakestKeys.filter((k) => k !== ' ').slice(0, 5);
  const hasWeakKeys = weakKeys.length > 0;
  const estLessonMin = dailyMinutes === 10 ? 3 : dailyMinutes === 20 ? 4 : 5;

  const lessons: LessonNode[] = [];
  let order = 0;

  const pushLesson = (node: Omit<LessonNode, 'order'>) => {
    order += 1;
    lessons.push({ ...node, order });
  };

  // --- UNIT 1: Home Row Anchors & Finger Posture ---
  const unit1Title =
    tier === 'beginner'
      ? 'Unit 1: Home Row Foundations'
      : 'Unit 1: Home Row Calibration';
  const unit1Desc =
    tier === 'beginner'
      ? `Build 10-finger anchors on F & J and master ${layoutCfg.homeRowKeys.slice(0, 4).join('')} / ${layoutCfg.homeRowKeys.slice(4).join('')}.`
      : `Lock in zero-look home row posture on ${layoutCfg.shortName} before pushing speed.`;

  pushLesson({
    id: 'u1-home-anchors',
    unitIndex: 1,
    unitTitle: unit1Title,
    unitDescription: unit1Desc,
    title: 'F & J Tactile Anchors',
    subtitle: `Rest all 8 fingers on asdf / jkl${rightHomeKey} without peeking.`,
    category: 'home_row',
    focusKeys: ['f', 'j', 'a', 's', 'd', 'k', 'l', rightHomeKey],
    targetWpm: clamp(baseTargetWpm, 18, 60),
    targetAccuracy: 94,
    xpReward: 50,
    estimatedMinutes: estLessonMin,
    promptText: getHomeRowAnchorText(layout, 'intro'),
  });

  if (tier === 'beginner' || goalDays >= 14) {
    pushLesson({
      id: 'u1-home-flow',
      unitIndex: 1,
      unitTitle: unit1Title,
      unitDescription: unit1Desc,
      title: 'Home Row Rhythm Flow',
      subtitle: 'Link left and right hand transitions into real English words.',
      category: 'home_row',
      focusKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
      targetWpm: clamp(baseTargetWpm + 3, 20, 65),
      targetAccuracy: 95,
      xpReward: 60,
      estimatedMinutes: estLessonMin,
      promptText: getHomeRowAnchorText(layout, 'words'),
    });
  }

  // --- UNIT 2: Targeted Weak-Key Rehab (Dynamic from Practical Test!) ---
  const unit2Title = hasWeakKeys
    ? 'Unit 2: Targeted Precision Fix'
    : 'Unit 2: Accuracy & Row Reaches';
  const unit2Desc = hasWeakKeys
    ? `Custom drills targeting your test weak spots: ${weakKeys.map((k) => k.toUpperCase()).join(', ')}.`
    : 'Strengthen upper and lower row reaches with disciplined finger return.';

  if (hasWeakKeys) {
    pushLesson({
      id: 'u2-weak-keys-1',
      unitIndex: 2,
      unitTitle: unit2Title,
      unitDescription: unit2Desc,
      title: `Weak-Key Rehab: ${weakKeys.slice(0, 3).map((k) => k.toUpperCase()).join(' · ')}`,
      subtitle: 'Eliminate hesitation on the exact keys that caused errors in your test.',
      category: 'weak_keys',
      focusKeys: weakKeys,
      targetWpm: clamp(baseTargetWpm + 2, 20, 65),
      targetAccuracy: 95,
      xpReward: 75,
      estimatedMinutes: estLessonMin,
      promptText: buildWeakKeyDrill(weakKeys, layout),
    });
  }

  pushLesson({
    id: 'u2-top-row',
    unitIndex: 2,
    unitTitle: unit2Title,
    unitDescription: unit2Desc,
    title: 'Upper Row Reaches',
    subtitle: layout === 'US' ? 'Reach smoothly up to Q W E R T Y U I O P.' : 'Reach smoothly up to Q W E R T Z U I O P.',
    category: 'top_row',
    focusKeys: layout === 'US' ? ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'] : ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p'],
    targetWpm: clamp(baseTargetWpm + 4, 22, 70),
    targetAccuracy: 94,
    xpReward: 65,
    estimatedMinutes: estLessonMin,
    promptText: getTopRowText(layout),
  });

  pushLesson({
    id: 'u2-bottom-row',
    unitIndex: 2,
    unitTitle: unit2Title,
    unitDescription: unit2Desc,
    title: 'Bottom Row Control',
    subtitle:
      layout === 'US'
        ? 'Master Z X C V B N M without shifting your wrists.'
        : 'Master Y X C V B N M and keep Z/Y muscle memory crisp.',
    category: 'bottom_row',
    focusKeys: layout === 'US' ? ['z', 'x', 'c', 'v', 'b', 'n', 'm'] : ['y', 'x', 'c', 'v', 'b', 'n', 'm'],
    targetWpm: clamp(baseTargetWpm + 5, 24, 72),
    targetAccuracy: 94,
    xpReward: 65,
    estimatedMinutes: estLessonMin,
    promptText: getBottomRowText(layout),
  });

  // --- UNIT 3: Layout Signature Keys & Opposite-Hand Shift ---
  const unit3Title = `Unit 3: ${layoutCfg.shortName} Mastery`;
  const unit3Desc = `Command ${specialKeysLabel} and clean opposite-hand Shift control.`;

  pushLesson({
    id: 'u3-layout-special-1',
    unitIndex: 3,
    unitTitle: unit3Title,
    unitDescription: unit3Desc,
    title:
      layout === 'CH'
        ? 'Swiss Umlauts & Accents I'
        : layout === 'DE'
          ? 'German Umlauts & ß I'
          : 'US Symbols & Punctuation I',
    subtitle: `Train right-pinky accuracy on ${specialFocusKeys.slice(0, 4).join(' ')}.`,
    category: 'special_chars',
    focusKeys: specialFocusKeys.slice(0, 4),
    targetWpm: clamp(baseTargetWpm + 4, 22, 68),
    targetAccuracy: 93,
    xpReward: 80,
    estimatedMinutes: estLessonMin,
    promptText: getLayoutSpecialText(layout, 1),
  });

  if (goalDays >= 14 || dailyMinutes >= 20) {
    pushLesson({
      id: 'u3-layout-special-2',
      unitIndex: 3,
      unitTitle: unit3Title,
      unitDescription: unit3Desc,
      title:
        layout === 'CH'
          ? 'Swiss Umlauts & Accents II'
          : layout === 'DE'
            ? 'German Umlauts & ß II'
            : 'US Symbols & Code Flow II',
      subtitle: 'Type natural sentences mixing layout-specific characters at full rhythm.',
      category: 'special_chars',
      focusKeys: specialFocusKeys,
      targetWpm: clamp(baseTargetWpm + 6, 25, 72),
      targetAccuracy: 94,
      xpReward: 85,
      estimatedMinutes: estLessonMin,
      promptText: getLayoutSpecialText(layout, 2),
    });
  }

  pushLesson({
    id: 'u3-shift-control',
    unitIndex: 3,
    unitTitle: unit3Title,
    unitDescription: unit3Desc,
    title: 'Opposite-Hand Shift Drill',
    subtitle: 'Use Right Shift for left-hand capitals and Left Shift for right-hand capitals.',
    category: 'capitalization',
    focusKeys: ['Shift', '.', ',', ':'],
    targetWpm: clamp(baseTargetWpm + 7, 26, 76),
    targetAccuracy: 95,
    xpReward: 80,
    estimatedMinutes: estLessonMin,
    promptText: `${WORD_BANK.capitalizationSentences[0]} ${WORD_BANK.capitalizationSentences[2]}`,
  });

  // --- UNIT 4: Speed Sprints & Mastery Boss ---
  const unit4Title =
    goalDays === 7
      ? 'Unit 4: 7-Day Speed Sprint'
      : goalDays === 14
        ? 'Unit 4: Velocity & Endurance'
        : 'Unit 4: 30-Day Fluency Mastery';
  const unit4Desc = 'Push cadence, look-ahead reading, and clean high-WPM endurance.';

  pushLesson({
    id: 'u4-speed-sprint-1',
    unitIndex: 4,
    unitTitle: unit4Title,
    unitDescription: unit4Desc,
    title: 'Cadence & Look-Ahead Sprint',
    subtitle: 'Keep an even metronome tempo while reading two words ahead.',
    category: 'speed_sprint',
    focusKeys: ['WPM', 'Flow'],
    targetWpm: clamp(baseTargetWpm + 10, 28, 82),
    targetAccuracy: 95,
    xpReward: 95,
    estimatedMinutes: estLessonMin,
    promptText: WORD_BANK.speedSprintPassages[0],
  });

  if (goalDays >= 14) {
    pushLesson({
      id: 'u4-speed-sprint-2',
      unitIndex: 4,
      unitTitle: unit4Title,
      unitDescription: unit4Desc,
      title: 'Zero-Hesitation Burst',
      subtitle: 'Light finger lift and zero peeking through a dense paragraph.',
      category: 'speed_sprint',
      focusKeys: ['WPM', '96% Acc'],
      targetWpm: clamp(baseTargetWpm + 13, 32, 88),
      targetAccuracy: 96,
      xpReward: 110,
      estimatedMinutes: estLessonMin,
      promptText: WORD_BANK.speedSprintPassages[1],
    });
  }

  if (goalDays === 30) {
    pushLesson({
      id: 'u4-endurance-mix',
      unitIndex: 4,
      unitTitle: unit4Title,
      unitDescription: unit4Desc,
      title: 'Full-Board Endurance',
      subtitle: 'Combine capitals, punctuation, and layout specials without losing speed.',
      category: 'mastery',
      focusKeys: ['All Rows', 'Shift'],
      targetWpm: clamp(baseTargetWpm + 15, 34, 92),
      targetAccuracy: 96,
      xpReward: 120,
      estimatedMinutes: estLessonMin + 1,
      promptText: `${WORD_BANK.capitalizationSentences[1]} ${WORD_BANK.capitalizationSentences[3]}`,
    });
  }

  pushLesson({
    id: 'u4-final-boss',
    unitIndex: 4,
    unitTitle: unit4Title,
    unitDescription: unit4Desc,
    title: 'Mastery Trial Boss',
    subtitle: `Prove your ${goalDays}-day progress with high accuracy and top speed.`,
    category: 'mastery',
    focusKeys: ['Boss', `${clamp(baseTargetWpm + 16, 35, 95)} WPM`],
    targetWpm: clamp(baseTargetWpm + 16, 35, 95),
    targetAccuracy: 96,
    xpReward: 150,
    estimatedMinutes: estLessonMin + 1,
    promptText: WORD_BANK.speedSprintPassages[2],
    isBoss: true,
  });

  return lessons;
}

/**
 * Updates layout-dependent lessons in an existing plan when the user switches
 * keyboard layouts in Settings, preserving all lesson IDs and completed progress.
 */
export function adaptPlanForLayout(
  existingPlan: LessonNode[],
  newLayout: KeyboardLayoutId,
  profile: OnboardingProfile | null
): LessonNode[] {
  if (!profile) return existingPlan;
  const fresh = generateLearningPlan({ ...profile, layout: newLayout });
  const freshById = new Map(fresh.map((l) => [l.id, l]));

  return existingPlan.map((lesson) => {
    const updated = freshById.get(lesson.id);
    if (!updated) return lesson;
    return {
      ...lesson,
      unitTitle: updated.unitTitle,
      unitDescription: updated.unitDescription,
      title: updated.title,
      subtitle: updated.subtitle,
      focusKeys: updated.focusKeys,
      promptText: updated.promptText,
    };
  });
}

/**
 * Generates an on-demand Quick Drill lesson targeting the user's current top weak keys.
 */
export function createWeakKeyQuickDrill(
  weakKeyStats: Record<string, number>,
  layout: KeyboardLayoutId,
  baselineWpm: number
): LessonNode {
  const sorted = Object.entries(weakKeyStats)
    .filter(([k, count]) => k.trim().length === 1 && count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k)
    .slice(0, 5);

  const keys = sorted.length > 0 ? sorted : layout === 'US' ? ['p', 'z', ';'] : ['p', 'y', 'ö'];

  return {
    id: `quick-drill-${Date.now()}`,
    unitIndex: 0,
    unitTitle: 'Targeted Practice',
    unitDescription: 'Dynamic weak-key drill generated from your recent typing errors.',
    order: 0,
    title: `Weak-Key Drill: ${keys.slice(0, 4).map((k) => k.toUpperCase()).join(' · ')}`,
    subtitle: 'Focused accuracy session on your highest-error keys.',
    category: 'weak_keys',
    focusKeys: keys,
    targetWpm: clamp(baselineWpm || 30, 20, 75),
    targetAccuracy: 95,
    xpReward: 60,
    estimatedMinutes: 2,
    promptText: buildWeakKeyDrill(keys, layout),
  };
}

/**
 * Creates an instant zero-setup Home Row starter lesson directly from the Landing Page.
 */
export function createQuickStarterLesson(layout: KeyboardLayoutId): LessonNode {
  const rightHomeKey = layout === 'US' ? ';' : 'ö';
  const layoutName = KEYBOARD_LAYOUTS[layout].shortName;
  return {
    id: `quick-starter-${layout.toLowerCase()}`,
    unitIndex: 0,
    unitTitle: 'Quick Practice',
    unitDescription: `Instant 10-finger home-row warm-up on ${layoutName}.`,
    order: 0,
    title: `Quick Start: ${layoutName} Home Row`,
    subtitle: `Anchor your fingers on asdf / jkl${rightHomeKey} with tactile bumps on F & J.`,
    category: 'home_row',
    focusKeys: ['f', 'j', 'a', 's', 'd', 'k', 'l', rightHomeKey],
    targetWpm: 24,
    targetAccuracy: 94,
    xpReward: 50,
    estimatedMinutes: 2,
    promptText: getHomeRowAnchorText(layout, 'intro'),
  };
}

