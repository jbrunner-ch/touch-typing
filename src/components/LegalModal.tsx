import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Scale, ShieldCheck, X } from 'lucide-react';
import { LegalContent } from './LegalPage';

export type LegalPageId = 'imprint' | 'privacy' | 'terms';

interface LegalModalProps {
  activePage: LegalPageId;
  onSelectPage: (page: LegalPageId) => void;
  onClose: () => void;
}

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

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm text-[#D6D1C7] leading-relaxed">
          <LegalContent activePage={activePage} />
        </div>
      </motion.div>
    </div>
  );
};
