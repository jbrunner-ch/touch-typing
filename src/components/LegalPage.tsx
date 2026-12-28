import React from 'react';
import { ArrowLeft, ExternalLink, FileText, Scale, ShieldCheck } from 'lucide-react';
import { pickText, useI18n } from '../utils/i18n';
import { Footer, GITHUB_REPO_URL } from './Footer';
import { KeyCraftLogo } from './KeyCraftLogo';
import type { LegalPageId } from './LegalModal';

const CONTACT_EMAIL = 'swissdev.ch@gmail.com';

interface LegalContentProps {
  activePage: LegalPageId;
}

export const LegalContent: React.FC<LegalContentProps> = ({ activePage }) => {
  const { lang } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  if (activePage === 'imprint') {
    return (
      <>
        <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">
          {t('Legal Notice / Imprint', 'Impressum')}
        </h1>
        <p className="text-xs text-[#9C978C]">
          {t(
            'Information pursuant to Swiss Federal Act on Unfair Competition (UWG Art. 3) and EU/international transparency practices for non-commercial web applications.',
            'Angaben gemäss Schweizer Bundesgesetz gegen den unlauteren Wettbewerb (UWG Art. 3) sowie internationaler Transparenzstandards für nicht-kommerzielle Webanwendungen.'
          )}
        </p>

        <div className="pixel-well p-4 space-y-2.5 text-xs sm:text-sm">
          <div>
            <span className="font-pixel text-[11px] text-[#E0B15A] block mb-0.5">
              {t('PROJECT / OPERATOR', 'PROJEKT / BETREIBER')}
            </span>
            <span>
              {t(
                'KeyCraft — operated by SwissDev (Independent Non-Commercial Project)',
                'KeyCraft — betrieben von SwissDev (Unabhängiges nicht-kommerzielles Projekt)'
              )}
            </span>
          </div>
          <div>
            <span className="font-pixel text-[11px] text-[#E0B15A] block mb-0.5">
              {t('LOCATION', 'STANDORT')}
            </span>
            <span>{t('Switzerland', 'Schweiz')}</span>
          </div>
          <div>
            <span className="font-pixel text-[11px] text-[#E0B15A] block mb-0.5">
              {t('CONTACT E-MAIL', 'KONTAKT E-MAIL')}
            </span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-[#6E9EC9] hover:underline font-mono"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <div>
            <span className="font-pixel text-[11px] text-[#E0B15A] block mb-0.5">
              {t('SOURCE CODE & ISSUES', 'QUELLCODE & FEEDBACK')}
            </span>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#6E9EC9] hover:underline font-mono"
            >
              github.com/jbrunner-ch/touch-typing
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
            {t('Disclaimer of Liability', 'Haftungsausschluss')}
          </h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            {t(
              'The operator assumes no liability for the accuracy, completeness, or up-to-dateness of the provided content. Liability claims regarding material or immaterial damage caused by the use or non-use of the information provided are excluded to the fullest extent permitted by law.',
              'Der Betreiber übernimmt keinerlei Gewähr hinsichtlich der inhaltlichen Richtigkeit, Genauigkeit, Aktualität oder Vollständigkeit der Informationen. Haftungsansprüche wegen Schäden materieller oder immaterieller Art aus dem Zugriff oder der Nutzung werden im gesetzlich zulässigen Umfang ausgeschlossen.'
            )}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
            {t('Copyright', 'Urheberrecht')}
          </h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            {t(
              'All Rights Reserved. The source code, pixel artwork, exercises, and design are publicly viewable on GitHub for transparency only. Copying, modifying, redistributing, or reusing any part of this project without explicit prior written permission is strictly prohibited.',
              'Alle Rechte vorbehalten. Quellcode, Pixel-Grafiken, Übungen und Design sind auf GitHub ausschliesslich zur Einsicht sichtbar. Kopieren, Verändern, Weiterverarbeiten oder Weiterverbreiten ohne ausdrückliche vorherige schriftliche Erlaubnis ist untersagt.'
            )}
          </p>
        </section>
      </>
    );
  }

  if (activePage === 'privacy') {
    return (
      <>
        <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">
          {t('Privacy Policy', 'Datenschutzerklärung')}
        </h1>
        <p className="text-xs text-[#9C978C]">
          {t(
            'Last updated: December 28, 2026 · Compliant with Swiss FADP (nDSG) & EU GDPR principles.',
            'Stand: 28. Dezember 2026 · Gemäss Schweizer Datenschutzgesetz (nDSG) & EU-DSGVO-Grundsätzen.'
          )}
        </p>

        <div className="pixel-well p-3.5 border-[#6B9E5E] text-xs text-[#E8E4DC]">
          <strong className="text-[#8FC082]">
            {t('Privacy-First Summary:', 'Kurzfassung:')}
          </strong>{' '}
          {t(
            'You can use KeyCraft completely as a guest with zero account, zero advertising, and zero third-party tracking cookies. Cloud sync is 100% optional.',
            'Du kannst KeyCraft komplett als Gast ohne Konto, ohne Werbung und ohne Tracking-Cookies nutzen. Cloud-Sync ist zu 100% freiwillig.'
          )}
        </div>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
            {t('1. Guest Mode (Local Storage)', '1. Gastmodus (Lokaler Speicher)')}
          </h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            {t(
              'By default, your keyboard layout, onboarding results, XP, daily streaks, lesson progress, and weak-key statistics are stored strictly inside your browser localStorage. No typing progress leaves your device unless you voluntarily sign in.',
              'Standardmässig werden Tastaturlayout, Testergebnisse, XP, Serien, Lektionsfortschritte und Schwachstellen ausschliesslich lokal im localStorage deines Browsers gespeichert.'
            )}
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
            {t('2. Automatic Language Detection (IP Country Lookup)', '2. Automatische Spracherkennung (IP-Landesabfrage)')}
          </h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            {t(
              'When language is set to "Auto (IP)", KeyCraft performs a one-time country-code lookup via GeoJS (get.geojs.io) to choose German (CH/DE/AT/LI) or English. Your IP address is never stored by KeyCraft; only the 2-letter country code is cached locally, and you can override the language anytime in Settings.',
              'Bei der Einstellung „Auto (IP)“ fragt KeyCraft einmalig den Ländercode über GeoJS (get.geojs.io) ab, um automatisch Deutsch (CH/DE/AT/LI) oder Englisch auszuwählen. Deine IP-Adresse wird von KeyCraft nicht gespeichert; du kannst die Sprache jederzeit manuell in den Einstellungen festlegen.'
            )}
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
            {t('3. Optional Account & Cloud Sync', '3. Optionales Konto & Cloud-Sync')}
          </h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            {t(
              'If you choose to sign in (Google, GitHub, or Email & Password with email verification), we use Firebase Authentication and Cloud Firestore (hosted in europe-west6, Zurich, Switzerland). Access is strictly locked to your own UID via Firestore Security Rules.',
              'Wenn du dich optional anmeldest (Google, GitHub oder E-Mail/Passwort mit E-Mail-Bestätigung), nutzen wir Firebase Authentication und Cloud Firestore (Standort europe-west6, Zürich, Schweiz). Der Zugriff ist per Firestore Security Rules strikt auf deine eigene Nutzer-ID beschränkt.'
            )}
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
            {t('4. Your Rights (Export & Deletion)', '4. Deine Rechte (Export & Löschung)')}
          </h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            {t(
              'You can export all your data as JSON anytime in Settings → Account & Data, or permanently delete your cloud account with one click. Privacy inquiries:',
              'Du kannst deine Daten jederzeit unter Einstellungen → Konto & Daten als JSON exportieren oder dein Cloud-Konto direkt löschen. Kontakt:'
            )}{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#6E9EC9] hover:underline font-mono">
              {CONTACT_EMAIL}
            </a>.
          </p>
        </section>
      </>
    );
  }

  return (
    <>
      <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">
        {t('Terms of Use', 'Nutzungsbedingungen')}
      </h1>
      <p className="text-xs text-[#9C978C]">
        {t('Last updated: December 28, 2026', 'Stand: 28. Dezember 2026')}
      </p>

      <section className="space-y-1.5">
        <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
          {t('1. Scope & License', '1. Geltungsbereich & Lizenz')}
        </h2>
        <p className="text-xs sm:text-sm text-[#9C978C]">
          {t(
            'The hosted KeyCraft web application is free to use for personal touch typing practice. The source code on GitHub is All Rights Reserved (View-Only): you may inspect the code, but you may not copy, modify, redistribute, or reuse it without explicit prior written permission.',
            'Die gehostete KeyCraft-Webanwendung ist kostenlos für persönliches 10-Finger-Training nutzbar. Der Quellcode auf GitHub steht unter „All Rights Reserved (View-Only)“: Einsichtnahme ist erlaubt, Kopieren, Verändern oder Weiterverarbeiten ohne ausdrückliche vorherige schriftliche Erlaubnis ist untersagt.'
          )}
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
          {t('2. User Accounts', '2. Nutzerkonten')}
        </h2>
        <p className="text-xs sm:text-sm text-[#9C978C]">
          {t(
            'Creating an account is optional. Email/password accounts must verify their email address before cloud synchronization is enabled.',
            'Ein Konto ist freiwillig. E-Mail/Passwort-Konten müssen vor der Cloud-Synchronisation ihre E-Mail-Adresse bestätigen.'
          )}
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">
          {t('3. Governing Law', '3. Anwendbares Recht')}
        </h2>
        <p className="text-xs sm:text-sm text-[#9C978C]">
          {t(
            'These terms are governed by the laws of Switzerland. Contact:',
            'Es gilt Schweizer Recht. Kontakt:'
          )}{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#6E9EC9] hover:underline font-mono">
            {CONTACT_EMAIL}
          </a>.
        </p>
      </section>
    </>
  );
};

interface LegalPageProps {
  activePage: LegalPageId;
  onSelectPage: (page: LegalPageId) => void;
  onBackHome: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({
  activePage,
  onSelectPage,
  onBackHome,
}) => {
  const { lang } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  const tabs: { id: LegalPageId; label: string; icon: React.ReactNode }[] = [
    { id: 'privacy', label: t('Privacy Policy', 'Datenschutz'), icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'terms', label: t('Terms of Use', 'Nutzungsbedingungen'), icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'imprint', label: t('Legal Notice', 'Impressum'), icon: <Scale className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#1C1B18] text-[#E8E4DC]">
      <header className="w-full border-b-2 border-[#3E3D37] bg-[#201F1B]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer"
            aria-label="Back to KeyCraft"
          >
            <KeyCraftLogo size="md" />
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="pixel-btn pixel-btn-secondary px-3.5 py-2 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('Back to App', 'Zurück zur App')}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap gap-2 mb-5">
          {tabs.map((tab) => {
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectPage(tab.id)}
                className={`pixel-btn px-3.5 py-2 text-xs ${
                  active ? 'pixel-btn-primary' : 'pixel-btn-secondary'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        <article className="pixel-card p-6 sm:p-8 bg-[#24231E] space-y-4 text-sm text-[#D6D1C7] leading-relaxed">
          <LegalContent activePage={activePage} />
        </article>
      </main>

      <Footer onOpenLegal={onSelectPage} />
    </div>
  );
};
