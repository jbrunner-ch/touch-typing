import React from 'react';
import { Star } from 'lucide-react';
import { pickText, useI18n } from '../utils/i18n';
import type { LegalPageId } from './LegalModal';
import { KeyCraftLogo } from './KeyCraftLogo';

export const GITHUB_REPO_URL = 'https://github.com/swissdev-ch/touch-typing';

interface FooterProps {
  onOpenLegal: (page: LegalPageId) => void;
  compact?: boolean;
}

const CURRENT_YEAR = 2026;

export const Footer: React.FC<FooterProps> = ({ onOpenLegal, compact = false }) => {
  const { lang } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  return (
    <footer
      className={`w-full border-t-2 border-[#3E3D37] bg-[#191815] text-[#9C978C] ${
        compact ? 'py-3' : 'py-6 mt-10'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
          <KeyCraftLogo size="sm" />
          <span className="hidden sm:inline text-[#3E3D37]">|</span>
          <span className="text-xs text-[#9C978C]">
            © {CURRENT_YEAR} SwissDev · {t('All rights reserved', 'Alle Rechte vorbehalten')}
          </span>
        </div>

        <nav
          aria-label="Legal navigation"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs"
        >
          <button
            id="footer-imprint-btn"
            type="button"
            onClick={() => onOpenLegal('imprint')}
            className="hover:text-[#E8E4DC] underline-offset-4 hover:underline cursor-pointer transition-colors"
          >
            {t('Legal Notice (Imprint)', 'Impressum')}
          </button>
          <button
            id="footer-privacy-btn"
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="hover:text-[#E8E4DC] underline-offset-4 hover:underline cursor-pointer transition-colors"
          >
            {t('Privacy Policy', 'Datenschutz')}
          </button>
          <button
            id="footer-terms-btn"
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="hover:text-[#E8E4DC] underline-offset-4 hover:underline cursor-pointer transition-colors"
          >
            {t('Terms of Use', 'Nutzungsbedingungen')}
          </button>
        </nav>

        <a
          id="footer-github-link"
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#262521] border-2 border-[#3E3D37] hover:border-[#E0B15A] text-[#E8E4DC] text-xs font-pixel transition-colors shadow-[0_2px_0_#141310]"
          title={t(
            'View source on GitHub and give it a star!',
            'Quellcode auf GitHub ansehen & Stern geben!'
          )}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="shrink-0"
          >
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
          <span>{t('Star on GitHub', 'Stern auf GitHub')}</span>
          <Star className="w-3.5 h-3.5 text-[#E0B15A] fill-[#E0B15A]" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
};
