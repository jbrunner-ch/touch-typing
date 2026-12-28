export type KeyboardLayoutId = 'CH' | 'DE' | 'US';

export type BlindTypingLevel = 'none' | 'sometimes' | 'mostly' | 'full';

export type ImprovementGoalDays = 7 | 14 | 30;

export type DailyCommitmentMinutes = 10 | 20 | 30;

export type FingerId =
  | 'L_PINKY'
  | 'L_RING'
  | 'L_MIDDLE'
  | 'L_INDEX'
  | 'THUMB'
  | 'R_INDEX'
  | 'R_MIDDLE'
  | 'R_RING'
  | 'R_PINKY';

export interface KeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  altGrLabel?: string;
  code: string;
  finger: FingerId;
  width?: number; // unit width, default 1
  isHomeBump?: boolean; // F and J tactile bump
  isModifier?: boolean;
  modifierType?: 'shift-left' | 'shift-right' | 'backspace' | 'tab' | 'caps' | 'enter' | 'space';
}

export interface KeyboardLayoutConfig {
  id: KeyboardLayoutId;
  name: string;
  shortName: string;
  subtitle: string;
  specialKeysPreview: string[];
  homeRowKeys: string[];
  rows: KeyDef[][];
}

export interface OnboardingTestResult {
  wpm: number;
  accuracy: number;
  totalChars: number;
  correctChars: number;
  errorMap: Record<string, number>;
  fingerErrorMap: Partial<Record<FingerId, number>>;
  weakestKeys: string[];
  weakestFingers: FingerId[];
  durationSec: number;
  skipped?: boolean;
}

export interface OnboardingProfile {
  layout: KeyboardLayoutId;
  blindLevel: BlindTypingLevel;
  fingerCount: number; // 2..10
  testResult: OnboardingTestResult;
  goalDays: ImprovementGoalDays;
  dailyMinutes: DailyCommitmentMinutes;
  completedAt: string; // ISO date
}

export type LessonCategory =
  | 'home_row'
  | 'weak_keys'
  | 'top_row'
  | 'bottom_row'
  | 'special_chars'
  | 'capitalization'
  | 'speed_sprint'
  | 'mastery';

export interface LessonNode {
  id: string;
  unitIndex: number;
  unitTitle: string;
  unitDescription: string;
  order: number;
  title: string;
  subtitle: string;
  category: LessonCategory;
  focusKeys: string[];
  targetWpm: number;
  targetAccuracy: number;
  xpReward: number;
  estimatedMinutes: number;
  promptText: string;
  isBoss?: boolean;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
  lastCompletedAt?: string;
}

export interface SessionRecord {
  id: string;
  lessonId: string;
  lessonTitle: string;
  wpm: number;
  accuracy: number;
  xpEarned: number;
  durationSec: number;
  mostErrorKey: string | null;
  errorMap: Record<string, number>;
  completedAt: string;
}

export type Language = 'en' | 'de';
export type LanguagePreference = 'auto' | Language;

export interface UserPreferences {
  soundEnabled: boolean;
  showKeyboard: boolean;
  showFingerColors: boolean;
  language: LanguagePreference;
}

export interface AppState {
  version: number;
  onboardingCompleted: boolean;
  profile: OnboardingProfile | null;
  layout: KeyboardLayoutId;
  plan: LessonNode[];
  progress: Record<string, LessonProgress>;
  xp: number;
  streak: number;
  lastPracticeDate: string | null; // YYYY-MM-DD
  todayMinutesPracticed: number;
  todayDate: string; // YYYY-MM-DD
  weakKeyStats: Record<string, number>; // cumulative error counts across sessions
  recentSessions: SessionRecord[];
  preferences: UserPreferences;
}
