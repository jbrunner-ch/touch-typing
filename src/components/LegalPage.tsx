import React from 'react';
import { ArrowLeft, ExternalLink, FileText, Scale, ShieldCheck } from 'lucide-react';
import { Footer, GITHUB_REPO_URL } from './Footer';
import { KeyCraftLogo } from './KeyCraftLogo';
import type { LegalPageId } from './LegalModal';

const CONTACT_EMAIL = 'swissdev.ch@gmail.com';

interface LegalContentProps {
  activePage: LegalPageId;
}

export const LegalContent: React.FC<LegalContentProps> = ({ activePage }) => {
  if (activePage === 'imprint') {
    return (
      <>
        <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">
          Legal Notice / Imprint (Impressum)
        </h1>
        <p className="text-xs text-[#9C978C]">
          Information pursuant to Swiss Federal Act on Unfair Competition (UWG Art. 3) and EU/international transparency practices for non-commercial web applications.
        </p>

        <div className="pixel-well p-4 space-y-2.5 text-xs sm:text-sm">
          <div>
            <span className="font-pixel text-[11px] text-[#E0B15A] block mb-0.5">
              PROJECT / OPERATOR
            </span>
            <span>KeyCraft — operated by SwissDev (Independent Non-Commercial Project)</span>
          </div>
          <div>
            <span className="font-pixel text-[11px] text-[#E0B15A] block mb-0.5">
              LOCATION
            </span>
            <span>Switzerland</span>
          </div>
          <div>
            <span className="font-pixel text-[11px] text-[#E0B15A] block mb-0.5">
              CONTACT E-MAIL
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
              SOURCE CODE &amp; ISSUES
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
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">Disclaimer of Liability</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            The operator assumes no liability for the accuracy, completeness, or up-to-dateness of the provided content. Liability claims regarding material or immaterial damage caused by the use or non-use of the information provided are excluded to the fullest extent permitted by law.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">External Links</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            References and links to third-party websites (such as GitHub or Google services) lie outside our area of responsibility. Access and use of such websites are at the user&apos;s own risk.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">Copyright</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            All Rights Reserved. The source code, pixel artwork, exercises, and design are publicly viewable on GitHub for transparency only. Copying, modifying, redistributing, or reusing any part of this project without explicit prior written permission is strictly prohibited.
          </p>
        </section>
      </>
    );
  }

  if (activePage === 'privacy') {
    return (
      <>
        <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">Privacy Policy</h1>
        <p className="text-xs text-[#9C978C]">
          Last updated: December 28, 2026 · Compliant with Swiss FADP (nDSG) &amp; EU GDPR principles.
        </p>

        <div className="pixel-well p-3.5 border-[#6B9E5E] text-xs text-[#E8E4DC]">
          <strong className="text-[#8FC082]">Privacy-First Summary:</strong> You can use KeyCraft completely as a guest with zero account, zero advertising, and zero third-party tracking cookies. Cloud sync is 100% optional.
        </div>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">1. Guest Mode (Local Storage)</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            By default, your keyboard layout, onboarding results, XP, daily streaks, lesson progress, and weak-key statistics are stored strictly inside your browser&apos;s <code className="text-[#E8E4DC]">localStorage</code>. No typing progress leaves your device unless you voluntarily sign in.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">2. Optional Account &amp; Cloud Sync</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            If you choose to create an account or sign in (via Google, GitHub, or Email &amp; Password with email verification), we use <strong>Firebase Authentication</strong> and <strong>Cloud Firestore</strong> (Google Cloud Platform, hosted in <strong className="text-[#E8E4DC]">europe-west6, Zurich, Switzerland</strong>). We store only your authentication identifier (UID), email/display name provided by your chosen sign-in method, and your KeyCraft typing progress document. Access is strictly locked to your own UID via Firestore Security Rules.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">3. Hosting &amp; Fonts</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            KeyCraft is hosted on Firebase Hosting (Google). Standard server connection logs (such as IP address, browser type, and timestamp) may be processed by Google for security and reliability. Typography is loaded from Google Fonts.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">4. Cookies &amp; Analytics</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            We do <strong>not</strong> use marketing cookies, cross-site trackers, or analytics suites. Only strictly necessary browser storage is used to keep your typing progress and optional login session active.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">5. Your Rights (Access, Export &amp; Deletion)</h2>
          <p className="text-xs sm:text-sm text-[#9C978C]">
            Under the Swiss FADP (nDSG) and GDPR, you can export all your data as JSON anytime from <strong>Settings → Export JSON</strong>, and permanently delete your cloud data and account directly in <strong>Settings → Delete Cloud Account</strong>. For any privacy requests, contact{' '}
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
      <h1 className="font-pixel text-lg sm:text-xl text-[#E8E4DC]">Terms of Use</h1>
      <p className="text-xs text-[#9C978C]">Last updated: December 28, 2026</p>

      <section className="space-y-1.5">
        <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">1. Scope &amp; License</h2>
        <p className="text-xs sm:text-sm text-[#9C978C]">
          The hosted KeyCraft web application is free to use for personal touch typing practice. The source code on GitHub is <strong>All Rights Reserved (View-Only)</strong>: you may inspect the code, but you may not copy, modify, redistribute, or reuse it without explicit prior written permission.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">2. User Accounts</h2>
        <p className="text-xs sm:text-sm text-[#9C978C]">
          Creating an account is optional. Email/password accounts must verify their email address before cloud synchronization is enabled. You are responsible for keeping your sign-in credentials secure. We reserve the right to suspend accounts involved in abuse or automated attacks.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">3. Availability &amp; Warranty</h2>
        <p className="text-xs sm:text-sm text-[#9C978C]">
          The service is provided &ldquo;as is&rdquo; without warranty of uninterrupted availability or fitness for a particular purpose. Please export occasional JSON backups if you wish to keep an offline copy of your training history.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="font-pixel text-xs text-[#E8E4DC] uppercase">4. Governing Law</h2>
        <p className="text-xs sm:text-sm text-[#9C978C]">
          These terms are governed by the laws of Switzerland. Contact:{' '}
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
  const tabs: { id: LegalPageId; label: string; icon: React.ReactNode }[] = [
    { id: 'privacy', label: 'Privacy Policy', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'terms', label: 'Terms of Use', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'imprint', label: 'Legal Notice', icon: <Scale className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#1C1B18] text-[#E8E4DC]">
      <header className="w-full border-b-2 border-[#3E3D37] bg-[#201F1B]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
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
            Back to App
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
