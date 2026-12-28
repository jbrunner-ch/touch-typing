import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Keyboard,
  LogIn,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { KEYBOARD_LAYOUTS } from '../data/keyboardLayouts';
import type { KeyboardLayoutId } from '../types';
import { pickText, useI18n } from '../utils/i18n';
import { KeyCraftLogo } from './KeyCraftLogo';
import {
  PixelBoltIcon,
  PixelCheckIcon,
  PixelFlameIcon,
  PixelHandsDiagram,
  PixelMascot,
  PixelPlayIcon,
  PixelStarIcon,
  PixelTargetIcon,
} from './PixelIcons';

interface LandingPageProps {
  initialLayout: KeyboardLayoutId;
  authUser: User | null;
  hasExistingPlan: boolean;
  onStartQuiz: (selectedLayout: KeyboardLayoutId) => void;
  onStartQuickLesson: (selectedLayout: KeyboardLayoutId) => void;
  onResumeDashboard?: () => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  initialLayout,
  authUser,
  hasExistingPlan,
  onStartQuiz,
  onStartQuickLesson,
  onResumeDashboard,
  onOpenAuth,
}) => {
  const { lang, setLanguagePreference } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  const [selectedLayout, setSelectedLayout] = useState<KeyboardLayoutId>(initialLayout);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const layoutCfg = KEYBOARD_LAYOUTS[selectedLayout];

  const features = [
    {
      badge: 'CH · DE · US',
      title: t('Real Physical Layouts', 'Echte Tastaturlayouts'),
      desc: t(
        'Native Swiss QWERTZ (é/ö, à/ä, è/ü, ç), German QWERTZ (ö, ä, ü, ß), and US QWERTY with opposite-hand Shift guides.',
        'Schweizer QWERTZ (é/ö, à/ä, è/ü, ç), Deutsches QWERTZ (ö, ä, ü, ß) und US-QWERTY inklusive Shift-Führung.'
      ),
      accent: '#D97757',
    },
    {
      badge: t('10-FINGER GUIDE', '10-FINGER-GUIDE'),
      title: t('Dynamic Virtual Keyboard', 'Virtuelle Tastatur'),
      desc: t(
        'Every next key lights up live with its exact finger zone, F & J tactile home-row bumps, and 10-finger pixel hands.',
        'Jede nächste Taste leuchtet live mit Fingerzone, F/J-Fühlmarkierungen und 10-Finger-Handgrafik auf.'
      ),
      accent: '#6E9EC9',
    },
    {
      badge: t('ADAPTIVE PATH', 'ADAPTIVER PFAD'),
      title: t('Duolingo-Style Progression', 'Strukturierter Lernpfad'),
      desc: t(
        'Your onboarding typing test detects weak keys and fingers, then builds a custom 7-, 14-, or 30-day training path.',
        'Der Einstufungstest erkennt deine Schwachstellen und erstellt deinen persönlichen 7-, 14- oder 30-Tage-Plan.'
      ),
      accent: '#6B9E5E',
    },
    {
      badge: t('ZERO FRICTION', 'OHNE HÜRDEN'),
      title: t('Guest-First & Optional Sync', 'Sofort starten, optional syncen'),
      desc: t(
        'Start typing in 2 seconds with zero login wall, zero ads, and zero tracking cookies. Optional Google, GitHub, or Email sync.',
        'Starte sofort als Gast ohne Login-Zwang, Werbung oder Tracking-Cookies. Optionaler Cloud-Sync über Google, GitHub oder E-Mail.'
      ),
      accent: '#E0B15A',
    },
  ];

  const faqItems = [
    {
      q: t(
        'Do I need to create an account to use KeyCraft?',
        'Muss ich ein Konto erstellen, um KeyCraft zu nutzen?'
      ),
      a: t(
        'No. KeyCraft is 100% guest-first with zero popups or login walls. Your XP, streaks, and personalized plan save automatically in your browser. You can optionally sign in later to sync across devices.',
        'Nein. KeyCraft funktioniert komplett als Gast ohne Popups oder Login-Zwang. Dein Fortschritt wird automatisch lokal im Browser gespeichert. Optional kannst du dich später für Cloud-Sync anmelden.'
      ),
    },
    {
      q: t(
        'Does KeyCraft support Swiss (CH) and German (DE) QWERTZ keyboards?',
        'Unterstützt KeyCraft Schweizer (CH) und Deutsche (DE) QWERTZ-Tastaturen?'
      ),
      a: t(
        'Yes! Swiss QWERTZ (CH) is supported out of the box—including é/ö, à/ä, è/ü, and ç—alongside German QWERTZ (ö, ä, ü, ß) and US QWERTY. You can switch layouts anytime in Settings.',
        'Ja! Schweizer QWERTZ (CH) inkl. é/ö, à/ä, è/ü und ç, Deutsches QWERTZ (ö, ä, ü, ß) sowie US-QWERTY werden nativ unterstützt und lassen sich jederzeit in den Einstellungen wechseln.'
      ),
    },
    {
      q: t(
        'How does the personalized 10-finger learning path work?',
        'Wie funktioniert der personalisierte 10-Finger-Lernpfad?'
      ),
      a: t(
        'A 2-minute onboarding quiz checks your layout, blind-typing comfort, finger count, and a short 30-second typing test. KeyCraft maps your weakest keys and fingers to generate targeted drills and speed sprints.',
        'Ein kurzes 2-Minuten-Quiz prüft dein Layout, deine Fingeranzahl und macht einen 30-Sekunden-Tipptest. Daraus erstellt KeyCraft gezielte Übungen für deine schwächsten Tasten und Speed-Sprints.'
      ),
    },
    {
      q: t(
        'Is KeyCraft really free without ads or tracking?',
        'Ist KeyCraft wirklich kostenlos ohne Werbung oder Tracking?'
      ),
      a: t(
        'Yes. KeyCraft is free for personal touch typing practice, with zero ads and zero marketing trackers. Optional cloud sync is hosted in Zurich, Switzerland (europe-west6).',
        'Ja. KeyCraft ist komplett kostenlos für den persönlichen Gebrauch — ohne Werbung und ohne Marketing-Tracker. Der optionale Cloud-Sync läuft in Zürich, Schweiz (europe-west6).'
      ),
    },
  ];

  return (
    <div className="bg-[#1C1B18] text-[#E8E4DC] flex flex-col">
      {/* Clean Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#3E3D37] bg-[#201F1B]/95 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <KeyCraftLogo size="md" />

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-xs font-pixel text-[#9C978C]"
          >
            <a href="#features" className="hover:text-[#E8E4DC] transition-colors">
              {t('FEATURES', 'FUNKTIONEN')}
            </a>
            <a href="#layouts" className="hover:text-[#E8E4DC] transition-colors">
              {t('LAYOUTS', 'LAYOUTS')}
            </a>
            <a href="#faq" className="hover:text-[#E8E4DC] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Compact Language Toggle */}
            <button
              id="landing-lang-toggle"
              type="button"
              onClick={() => setLanguagePreference(lang === 'de' ? 'en' : 'de')}
              title={t('Switch language to German', 'Sprache auf Englisch wechseln')}
              className="px-2.5 py-1.5 bg-[#262521] border border-[#3E3D37] hover:border-[#D97757] font-pixel text-[10px] text-[#E8E4DC] cursor-pointer transition-colors"
            >
              {lang === 'de' ? 'DE' : 'EN'}
            </button>

            {!authUser && (
              <button
                id="landing-signin-btn"
                type="button"
                onClick={onOpenAuth}
                className="pixel-btn pixel-btn-secondary px-2.5 py-1.5 text-[11px]"
              >
                <LogIn className="w-3.5 h-3.5 text-[#D97757]" />
                <span className="hidden sm:inline">{t('Sign In', 'Anmelden')}</span>
              </button>
            )}

            {hasExistingPlan && onResumeDashboard ? (
              <button
                id="landing-resume-btn"
                type="button"
                onClick={onResumeDashboard}
                className="pixel-btn pixel-btn-sage px-3.5 py-1.5 text-[11px]"
              >
                <PixelPlayIcon size={12} />
                {t('My Path', 'Mein Pfad')}
              </button>
            ) : (
              <button
                id="landing-nav-start-btn"
                type="button"
                onClick={() => onStartQuiz(selectedLayout)}
                className="pixel-btn pixel-btn-primary px-3.5 py-1.5 text-[11px]"
              >
                {t('Start Free', 'Kostenlos starten')}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#262521] border-2 border-[#3E3D37] font-pixel text-[10px] sm:text-[11px] text-[#E0B15A]">
                <PixelFlameIcon size={14} active />
                <span>
                  {t(
                    '10-FINGER TOUCH TYPING · ZERO LOGIN WALL',
                    '10-FINGER-SYSTEM · SOFORT OHNE LOGIN STARTEN'
                  )}
                </span>
              </div>

              <h1 className="font-pixel text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] text-[#E8E4DC]">
                {lang === 'de' ? (
                  <>
                    Lerne das <span className="text-[#D97757]">10-Finger-System</span> mit einem klaren Pixel-Pfad
                  </>
                ) : (
                  <>
                    Master <span className="text-[#D97757]">10-Finger Typing</span> With a Tactile Pixel Path
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-[#9C978C] leading-relaxed max-w-xl">
                {t(
                  'Stop looking down at your keyboard. KeyCraft builds a personalized Duolingo-style training path tailored to your physical layout (Swiss CH, German DE, or US), detects your weakest keys, and guides all 10 fingers in real time.',
                  'Tippe endlich blind und entspannt. KeyCraft erstellt deinen persönlichen Lernpfad passend zu deiner Tastatur (Schweiz CH, Deutschland DE oder US), erkennt deine schwächsten Tasten und führt alle 10 Finger in Echtzeit.'
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  id="landing-start-quiz-btn"
                  type="button"
                  onClick={() => onStartQuiz(selectedLayout)}
                  className="pixel-btn pixel-btn-primary px-5 sm:px-6 py-3.5 text-xs sm:text-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  {t('Take 2-Min Quiz & Build Plan', '2-Min-Quiz & Plan erstellen')}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="landing-quick-lesson-btn"
                  type="button"
                  onClick={() => onStartQuickLesson(selectedLayout)}
                  className="pixel-btn pixel-btn-sage px-5 py-3.5 text-xs sm:text-sm"
                >
                  <PixelPlayIcon size={14} />
                  {t('Start Quick Lesson Now', 'Sofort Lektion starten')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-[#9C978C]">
                <span className="inline-flex items-center gap-1.5">
                  <PixelCheckIcon size={14} className="text-[#6B9E5E]" />
                  {t('100% Free & Ad-Free', '100% kostenlos & werbefrei')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <PixelCheckIcon size={14} className="text-[#6B9E5E]" />
                  {t('Works Instantly in Browser', 'Direkt im Browser nutzbar')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6E9EC9]" />
                  {t('Optional Swiss-Hosted Sync', 'Optionaler Sync in der Schweiz')}
                </span>
              </div>
            </div>

            {/* Hero Interactive Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:col-span-5"
            >
              <div className="pixel-card p-5 bg-[#24231E] space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#3E3D37]">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1 bg-[#151412] border-2 border-[#3E3D37]">
                      <PixelMascot size={36} mood="happy" />
                    </div>
                    <div>
                      <div className="font-pixel text-xs text-[#E8E4DC]">COACH BYTE</div>
                      <div className="text-[11px] text-[#9C978C]">
                        {t('Ready on', 'Bereit auf')} {layoutCfg.shortName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#151412] border border-[#3E3D37] font-pixel text-[11px] text-[#E0B15A]">
                      <PixelBoltIcon size={13} /> +60 XP
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#151412] border border-[#3E3D37] font-pixel text-[11px] text-[#D97757]">
                      <PixelFlameIcon size={13} active /> 7d
                    </span>
                  </div>
                </div>

                <div className="pixel-well p-4 font-mono text-sm sm:text-base leading-relaxed">
                  <span className="text-[#E8E4DC]">steady rhythm </span>
                  <span className="bg-[#D97757] text-[#1C1B18] font-bold px-0.5">b</span>
                  <span className="text-[#706C63]">eats rushing on the home row</span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="pixel-well p-2.5 text-center">
                    <div className="flex justify-center gap-0.5 mb-1">
                      <PixelStarIcon size={12} filled />
                      <PixelStarIcon size={12} filled />
                      <PixelStarIcon size={12} filled />
                    </div>
                    <div className="font-pixel text-[10px] text-[#8FC082]">
                      {t('LVL 1 DONE', 'LVL 1 FERTIG')}
                    </div>
                    <div className="text-[11px] text-[#9C978C] truncate">
                      {t('F & J Anchors', 'F & J Anker')}
                    </div>
                  </div>

                  <div className="pixel-well p-2.5 text-center border-[#D97757]">
                    <div className="font-pixel text-[10px] text-[#D97757] mb-1">
                      {t('CURRENT', 'AKTUELL')}
                    </div>
                    <div className="font-pixel text-[10px] text-[#E8E4DC]">LVL 2</div>
                    <div className="text-[11px] text-[#9C978C] truncate">
                      {t('Weak-Key Fix', 'Schwachstellen')}
                    </div>
                  </div>

                  <div className="pixel-well p-2.5 text-center">
                    <div className="font-pixel text-[10px] text-[#6E9EC9] mb-1">
                      {t('UP NEXT', 'DANACH')}
                    </div>
                    <div className="font-pixel text-[10px] text-[#9C978C]">LVL 3</div>
                    <div className="text-[11px] text-[#9C978C] truncate">
                      {selectedLayout === 'CH'
                        ? 'Swiss é/ö/ä'
                        : selectedLayout === 'DE'
                          ? 'Umlaute & ß'
                          : 'US Symbols'}
                    </div>
                  </div>
                </div>

                <div className="pixel-well p-3 flex flex-col items-center">
                  <PixelHandsDiagram activeFingers={['L_INDEX']} compact />
                  <div className="mt-1.5 font-pixel text-[10px] text-[#9C978C]">
                    {t('NEXT KEY', 'NÄCHSTE TASTE')}: <span className="text-[#D97757]">B</span> ·{' '}
                    <span className="text-[#6E9EC9]">
                      {t('LEFT INDEX', 'LINKER ZEIGEFINGER')}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* INTERACTIVE LAYOUT PREVIEW */}
        <section id="layouts" className="border-y-2 border-[#3E3D37] bg-[#201F1B] py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <div className="font-pixel text-[11px] text-[#D97757] uppercase mb-1">
                  {t('PICK YOUR PHYSICAL KEYBOARD', 'WÄHLE DEINE TASTATUR')}
                </div>
                <h2 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC]">
                  {t(
                    'Built for Swiss, German & US Layouts',
                    'Entwickelt für Schweiz (CH), Deutschland (DE) & US'
                  )}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['CH', 'DE', 'US'] as KeyboardLayoutId[]).map((id) => {
                  const active = selectedLayout === id;
                  return (
                    <button
                      key={id}
                      id={`landing-layout-${id.toLowerCase()}`}
                      type="button"
                      onClick={() => setSelectedLayout(id)}
                      className={`pixel-btn px-3.5 py-2 text-xs ${
                        active ? 'pixel-btn-primary' : 'pixel-btn-secondary'
                      }`}
                    >
                      <Keyboard className="w-3.5 h-3.5" />
                      {KEYBOARD_LAYOUTS[id].shortName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pixel-card p-5 bg-[#191815]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-pixel text-sm sm:text-base text-[#E8E4DC]">
                    {layoutCfg.name}
                  </h3>
                  <p className="text-xs text-[#9C978C] mt-0.5">{layoutCfg.subtitle}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {layoutCfg.specialKeysPreview.map((keyLabel) => (
                    <span
                      key={keyLabel}
                      className="px-2 py-1 bg-[#2E2521] border-2 border-[#D97757] font-mono text-xs font-bold text-[#F5B098]"
                    >
                      {keyLabel}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 overflow-x-auto pb-1">
                {[1, 2].map((rowIdx) => (
                  <div key={rowIdx} className="flex gap-1.5 min-w-[560px]">
                    {layoutCfg.rows[rowIdx]
                      .filter((k) => !k.isModifier)
                      .map((k) => {
                        const isSpecial = ['ü', 'ö', 'ä', 'ß', 'z', 'y', ';', "'", '[', ']'].includes(
                          k.label
                        );
                        return (
                          <div
                            key={k.id}
                            className={`flex-1 h-11 border-2 flex flex-col items-center justify-center relative font-mono text-xs ${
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
                              <span className="absolute bottom-1 w-3.5 h-[2px] bg-[#E0B15A]" />
                            )}
                          </div>
                        );
                      })}
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-[#2E2D28] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#9C978C]">
                  {t(
                    'Gold bars mark the tactile bumps on F and J.',
                    'Goldene Balken markieren die Fühlpunkte auf F und J.'
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => onStartQuickLesson(selectedLayout)}
                  className="pixel-btn pixel-btn-blue px-4 py-2 text-xs"
                >
                  <Zap className="w-3.5 h-3.5" />
                  {t(
                    `Try ${layoutCfg.shortName} Home Row Lesson`,
                    `${layoutCfg.shortName} Grundreihe direkt testen`
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE GRID */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="mb-7">
            <div className="font-pixel text-[11px] text-[#6B9E5E] uppercase mb-1">
              {t('WHAT KEYCRAFT CAN DO', 'WAS KEYCRAFT KANN')}
            </div>
            <h2 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC]">
              {t(
                'Everything You Need to Type Without Looking',
                'Alles, was du fürs Blindschreiben brauchst'
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feat) => (
              <article
                key={feat.title}
                className="pixel-card p-5 bg-[#24231E] flex flex-col justify-between gap-3"
              >
                <div>
                  <span
                    className="inline-block font-pixel text-[10px] px-2 py-0.5 mb-3 bg-[#151412] border-2"
                    style={{ borderColor: feat.accent, color: feat.accent }}
                  >
                    {feat.badge}
                  </span>
                  <h3 className="font-pixel text-sm sm:text-base text-[#E8E4DC] mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9C978C] leading-relaxed">{feat.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-14">
          <div className="pixel-card p-6 sm:p-7 bg-[#24231E]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <div className="font-pixel text-[11px] text-[#6E9EC9] uppercase mb-1">
                  {t('HOW IT WORKS', 'SO FUNKTIONIERT ES')}
                </div>
                <h2 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">
                  {t(
                    'From Hunt-and-Peck to Blind 10-Finger Fluency',
                    'Vom Suchsystem zum flüssigen 10-Finger-Tippen'
                  )}
                </h2>
              </div>
              <PixelTargetIcon size={26} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="pixel-well p-4">
                <div className="font-pixel text-xs text-[#D97757] mb-1.5">
                  {t('01 · QUICK DIAGNOSTIC', '01 · KURZ-DIAGNOSE')}
                </div>
                <p className="text-xs sm:text-sm text-[#9C978C] leading-relaxed">
                  {t(
                    'Pick your layout, take a 30-second typing test, and let KeyCraft pinpoint your exact WPM, accuracy, and error-prone fingers.',
                    'Wähle dein Layout, absolviere einen 30-Sekunden-Test und erkenne genau deine WPM, Genauigkeit und fehleranfälligen Finger.'
                  )}
                </p>
              </div>
              <div className="pixel-well p-4">
                <div className="font-pixel text-xs text-[#6B9E5E] mb-1.5">
                  {t('02 · FOLLOW YOUR PATH', '02 · LERNPFAD FOLGEN')}
                </div>
                <p className="text-xs sm:text-sm text-[#9C978C] leading-relaxed">
                  {t(
                    'Unlock bite-sized pixel lessons—home row anchors, weak-key rehab, umlauts/symbols, Shift control, and speed sprints.',
                    'Meistere kompakte Lektionen: Grundreihe, Schwachstellen-Drills, Umlaute/Sonderzeichen, Shift-Technik und Speed-Sprints.'
                  )}
                </p>
              </div>
              <div className="pixel-well p-4">
                <div className="font-pixel text-xs text-[#E0B15A] mb-1.5">
                  {t('03 · TRACK & SYNC', '03 · FORTSCHRITT & SYNC')}
                </div>
                <p className="text-xs sm:text-sm text-[#9C978C] leading-relaxed">
                  {t(
                    'Earn pixel stars, keep your daily flame streak alive, export JSON backups, or optionally sign in to sync across devices.',
                    'Sammle Sterne, halte deine Tages-Serie aktiv, exportiere JSON-Backups oder melde dich optional für Cloud-Sync an.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 pb-12">
          <div className="mb-5 text-center">
            <div className="font-pixel text-[11px] text-[#E0B15A] uppercase mb-1">
              {t('FREQUENTLY ASKED QUESTIONS', 'HÄUFIGE FRAGEN')}
            </div>
            <h2 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC]">
              {t('Quick Answers Before You Type', 'Kurz erklärt')}
            </h2>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="pixel-card-flat bg-[#24231E]">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-4 sm:px-5 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#2B2924] transition-colors"
                  >
                    <h3 className="font-pixel text-xs sm:text-sm text-[#E8E4DC]">{item.q}</h3>
                    <ChevronDown
                      className={`w-4 h-4 text-[#D97757] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 pt-1 text-xs sm:text-sm text-[#9C978C] leading-relaxed border-t border-[#3E3D37]/60">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
          <div className="pixel-card p-6 sm:p-8 bg-[#28241F] border-[#D97757] text-center space-y-4">
            <h2 className="font-pixel text-xl sm:text-2xl text-[#E8E4DC]">
              {t('Ready to Build Real Muscle Memory?', 'Bereit für echtes Muskelgedächtnis?')}
            </h2>
            <p className="text-xs sm:text-sm text-[#9C978C] max-w-lg mx-auto">
              {t(
                'Take the 2-minute placement quiz for a tailored plan, or jump straight into a hands-on home-row lesson right now.',
                'Mach das 2-Minuten-Quiz für deinen persönlichen Plan oder starte sofort eine Grundreihen-Lektion.'
              )}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartQuiz(selectedLayout)}
                className="pixel-btn pixel-btn-primary px-6 py-3 text-xs sm:text-sm"
              >
                <Sparkles className="w-4 h-4" />
                {t('Start Onboarding Quiz', 'Einstufungs-Quiz starten')}
              </button>
              <button
                type="button"
                onClick={() => onStartQuickLesson(selectedLayout)}
                className="pixel-btn pixel-btn-secondary px-5 py-3 text-xs sm:text-sm"
              >
                <PixelPlayIcon size={14} />
                {t('Try a Quick Lesson', 'Kurzlektion testen')}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
