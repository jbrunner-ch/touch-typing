import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Scale, ShieldCheck, FileText, X } from 'lucide-react';
import { GITHUB_REPO_URL } from './Footer';

export type LegalPageId = 'imprint' | 'privacy' | 'terms';

interface LegalModalProps {
  activePage: LegalPageId;
  onSelectPage: (page: LegalPageId) => void;
  onClose: () => void;
}

const CONTACT_EMAIL = 'swissdev.ch@gmail.com';

export const LegalModal: React.FC<LegalModalProps> = ({
  activePage,
  onSelectPage,
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const tabs: { id: LegalPageId; label: string; icon: React.ReactNode }[] = [
    { id: 'imprint', label: 'Legal Notice', icon: <Scale className="w-3.5 h-3.5" /> },
    { id: 'privacy', label: 'Privacy Policy', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'terms', label: 'Terms of Use', icon: <FileText className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D0C0A]/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col pixel-card bg-[#24231E] border-[#545249]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b-2 border-[#3E3D37] bg-[#201F1B]">
          <h2 id="legal-modal-title" className="font-pixel text-base sm:text-lg text-[#E8E4DC]">
            Legal &amp; Privacy
          </h2>
          <button
            id="close-legal-btn"
            type="button"
            onClick={onClose}
            aria-label="Close Legal dialog"
            className="pixel-btn pixel-btn-secondary p-1.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2 px-5 py-3 border-b-2 border-[#3E3D37] bg-[#1C1B18]">
          {tabs.map((tab) => {
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectPage(tab.id)}
                className={`pixel-btn px-3 py-1.5 text-[11px] ${
                  active ? 'pixel-btn-primary' : 'pixel-btn-secondary'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm text-[#D6D1C7] leading-relaxed">
          {activePage === 'imprint' && (
            <>
              <h3 className="font-pixel text-base text-[#E8E4DC]">
                Legal Notice / Imprint (Impressum)
              </h3>
              <p className="text-xs text-[#9C978C]">
                Information pursuant to Swiss Federal Act on Unfair Competition (UWG Art. 3) and EU/international transparency practices for non-commercial web applications.
              </p>

              <div className="pixel-well p-4 space-y-2 text-xs sm:text-sm">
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
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">Disclaimer of Liability</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  The operator assumes no liability for the accuracy, completeness, or up-to-dateness of the provided content. Liability claims regarding material or immaterial damage caused by the use or non-use of the information provided are excluded to the fullest extent permitted by law.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">External Links</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  References and links to third-party websites (such as GitHub or Google services) lie outside our area of responsibility. Access and use of such websites are at the user&apos;s own risk.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">Copyright</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  All source code, pixel artwork, exercises, and branding are protected by copyright and published under the KeyCraft Source-Available Non-Commercial License. Commercial reproduction or resale without written permission is prohibited.
                </p>
              </section>
            </>
          )}

          {activePage === 'privacy' && (
            <>
              <h3 className="font-pixel text-base text-[#E8E4DC]">Privacy Policy</h3>
              <p className="text-xs text-[#9C978C]">
                Last updated: December 27, 2026 · Compliant with Swiss FADP (nDSG) &amp; EU GDPR principles.
              </p>

              <div className="pixel-well p-3.5 border-[#6B9E5E] text-xs text-[#E8E4DC]">
                <strong className="text-[#8FC082]">Privacy-First Summary:</strong> You can use KeyCraft completely as a guest with zero account, zero advertising, and zero third-party tracking cookies. Cloud sync is 100% optional.
              </div>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">1. Guest Mode (Local Storage)</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  By default, your keyboard layout, onboarding results, XP, daily streaks, lesson progress, and weak-key statistics are stored strictly inside your browser&apos;s <code className="text-[#E8E4DC]">localStorage</code>. No typing progress leaves your device unless you voluntarily sign in.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">2. Optional Account &amp; Cloud Sync</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  If you choose to create an account or sign in (via Google, GitHub, or Email &amp; Password with email verification), we use <strong>Firebase Authentication</strong> and <strong>Cloud Firestore</strong> (Google Cloud Platform, hosted in <strong className="text-[#E8E4DC]">europe-west6, Zurich, Switzerland</strong>). We store only your authentication identifier (UID), email/display name provided by your chosen sign-in method, and your KeyCraft typing progress document. Access is strictly locked to your own UID via Firestore Security Rules.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">3. Hosting &amp; Fonts</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  KeyCraft is hosted on Firebase Hosting (Google). Standard server connection logs (such as IP address, browser type, and timestamp) may be processed by Google for security and reliability. Typography is loaded from Google Fonts.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">4. Cookies &amp; Analytics</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  We do <strong>not</strong> use marketing cookies, cross-site trackers, or analytics suites. Only strictly necessary browser storage is used to keep your typing progress and optional login session active.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">5. Your Rights (Access, Export &amp; Deletion)</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  Under the Swiss FADP (nDSG) and GDPR, you can export all your data as JSON anytime from <strong>Settings → Export JSON</strong>, and permanently delete your cloud data and account directly in <strong>Settings → Delete Cloud Account</strong>. For any privacy requests, contact{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#6E9EC9] hover:underline font-mono">
                    {CONTACT_EMAIL}
                  </a>.
                </p>
              </section>
            </>
          )}

          {activePage === 'terms' && (
            <>
              <h3 className="font-pixel text-base text-[#E8E4DC]">Terms of Use</h3>
              <p className="text-xs text-[#9C978C]">Last updated: December 27, 2026</p>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">1. Scope &amp; License</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  KeyCraft is provided free of charge for personal, educational, and non-commercial touch typing practice. The source code is governed by the <strong>KeyCraft Source-Available Non-Commercial License</strong>: you may not sell, resell, monetize, or host KeyCraft as a commercial product without prior written permission.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">2. User Accounts</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  Creating an account is optional. Email/password accounts must verify their email address before cloud synchronization is enabled. You are responsible for keeping your sign-in credentials secure. We reserve the right to suspend accounts involved in abuse or automated attacks.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">3. Availability &amp; Warranty</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  The service is provided &ldquo;as is&rdquo; without warranty of uninterrupted availability or fitness for a particular purpose. Please export occasional JSON backups if you wish to keep an offline copy of your training history.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-pixel text-xs text-[#E8E4DC] uppercase">4. Governing Law</h4>
                <p className="text-xs sm:text-sm text-[#9C978C]">
                  These terms are governed by the laws of Switzerland. Contact:{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#6E9EC9] hover:underline font-mono">
                    {CONTACT_EMAIL}
                  </a>.
                </p>
              </section>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
