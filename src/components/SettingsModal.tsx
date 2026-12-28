import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'framer-motion';
import {
  Cloud,
  CloudOff,
  Download,
  Globe,
  Keyboard,
  LogIn,
  LogOut,
  MailCheck,
  RefreshCw,
  Sliders,
  Trash2,
  Upload,
  UserX,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CloudSyncStatus } from '../App';
import { KEYBOARD_LAYOUTS } from '../data/keyboardLayouts';
import type {
  AppState,
  DailyCommitmentMinutes,
  KeyboardLayoutId,
  LanguagePreference,
  UserPreferences,
} from '../types';
import { pickText, useI18n } from '../utils/i18n';
import { exportStateAsJson, parseImportedBackup } from '../utils/storage';

type SettingsTab = 'general' | 'practice' | 'account';

interface SettingsModalProps {
  state: AppState;
  authUser: User | null;
  needsEmailVerification: boolean;
  syncStatus: CloudSyncStatus;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onDeleteCloudAccount: () => Promise<{ ok: boolean; message: string }>;
  onClose: () => void;
  onChangeLayout: (layout: KeyboardLayoutId) => void;
  onChangeDailyMinutes: (minutes: DailyCommitmentMinutes) => void;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
  onImportState: (newState: AppState) => void;
  onRetakeQuiz: () => void;
  onResetAll: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  state,
  authUser,
  needsEmailVerification,
  syncStatus,
  onOpenAuth,
  onSignOut,
  onDeleteCloudAccount,
  onClose,
  onChangeLayout,
  onChangeDailyMinutes,
  onUpdatePreferences,
  onImportState,
  onRetakeQuiz,
  onResetAll,
}) => {
  const { lang, preference, detectedCountry, setLanguagePreference } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [importStatus, setImportStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );
  const [deleteStatus, setDeleteStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseImportedBackup(text);
      if (result.ok) {
        onImportState(result.state);
        setImportStatus({
          type: 'ok',
          msg: t('Backup restored successfully!', 'Backup erfolgreich wiederhergestellt!'),
        });
      } else {
        setImportStatus({ type: 'err', msg: result.error });
      }
    };
    reader.onerror = () => {
      setImportStatus({
        type: 'err',
        msg: t('Failed to read selected file.', 'Datei konnte nicht gelesen werden.'),
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: t('General', 'Allgemein'), icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'practice', label: t('Practice', 'Übungen'), icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'account', label: t('Account & Data', 'Konto & Daten'), icon: <Cloud className="w-3.5 h-3.5" /> },
  ];

  const langOptions: { id: LanguagePreference; label: string; sub: string }[] = [
    {
      id: 'auto',
      label: t('Auto (IP)', 'Auto (IP)'),
      sub: detectedCountry
        ? `${t('Detected', 'Erkannt')}: ${detectedCountry} (${lang.toUpperCase()})`
        : t('Matches location', 'Nach Standort'),
    },
    { id: 'en', label: 'English', sub: 'EN' },
    { id: 'de', label: 'Deutsch', sub: 'DE' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D0C0A]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.15 }}
        className="w-full max-w-lg max-h-[88vh] flex flex-col pixel-card bg-[#24231E] border-[#545249]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b-2 border-[#3E3D37] bg-[#201F1B]">
          <h2 id="settings-modal-title" className="font-pixel text-base text-[#E8E4DC]">
            {t('Settings', 'Einstellungen')}
          </h2>
          <button
            id="close-settings-btn"
            type="button"
            onClick={onClose}
            aria-label={t('Close Settings', 'Einstellungen schliessen')}
            className="pixel-btn pixel-btn-secondary p-1.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean 3-Tab Navigation Bar */}
        <div className="grid grid-cols-3 gap-1.5 px-5 py-3 border-b-2 border-[#3E3D37] bg-[#1C1B18]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`settings-tab-${tab.id}`}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-2 font-pixel text-[10px] sm:text-[11px] border-2 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#D97757]/20 border-[#D97757] text-[#F5B098]'
                    : 'bg-[#24231E] border-[#3E3D37] text-[#9C978C] hover:text-[#E8E4DC]'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* TAB 1: GENERAL (Language + Keyboard Layout) */}
          {activeTab === 'general' && (
            <>
              <section>
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="w-4 h-4 text-[#6E9EC9]" />
                  <h3 className="font-pixel text-xs uppercase text-[#E8E4DC]">
                    {t('Language', 'Sprache')}
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {langOptions.map((opt) => {
                    const active = preference === opt.id;
                    return (
                      <button
                        key={opt.id}
                        id={`settings-lang-${opt.id}`}
                        type="button"
                        onClick={() => setLanguagePreference(opt.id)}
                        className={`p-2.5 text-left ${active ? 'pixel-option-selected' : 'pixel-option'}`}
                      >
                        <div className="font-pixel text-xs text-[#E8E4DC]">{opt.label}</div>
                        <div className="font-mono text-[10px] text-[#9C978C] mt-0.5 truncate">
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="pt-4 border-t border-[#3E3D37]">
                <div className="flex items-center gap-2 mb-1.5">
                  <Keyboard className="w-4 h-4 text-[#D97757]" />
                  <h3 className="font-pixel text-xs uppercase text-[#E8E4DC]">
                    {t('Keyboard Layout', 'Tastaturlayout')}
                  </h3>
                </div>
                <p className="text-xs text-[#9C978C] mb-3">
                  {t(
                    'Updates your virtual keyboard and lessons while keeping all XP and stars.',
                    'Passt Tastatur und Lektionen an — XP und Sterne bleiben erhalten.'
                  )}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['CH', 'DE', 'US'] as KeyboardLayoutId[]).map((id) => {
                    const cfg = KEYBOARD_LAYOUTS[id];
                    const active = state.layout === id;
                    return (
                      <button
                        key={id}
                        id={`settings-layout-${id.toLowerCase()}`}
                        type="button"
                        onClick={() => onChangeLayout(id)}
                        className={`p-2.5 text-left ${active ? 'pixel-option-selected' : 'pixel-option'}`}
                      >
                        <div className="font-pixel text-xs text-[#E8E4DC]">{cfg.shortName}</div>
                        <div className="font-mono text-[10px] text-[#9C978C] mt-1 truncate">
                          {cfg.specialKeysPreview.slice(0, 3).join(' ')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* TAB 2: PRACTICE (Daily Goal + Toggles) */}
          {activeTab === 'practice' && (
            <>
              <section>
                <h3 className="font-pixel text-xs uppercase text-[#E8E4DC] mb-2">
                  {t('Daily Goal', 'Tagesziel')}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {([10, 20, 30] as DailyCommitmentMinutes[]).map((m) => {
                    const active = (state.profile?.dailyMinutes ?? 20) === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onChangeDailyMinutes(m)}
                        className={`py-2.5 px-2 font-pixel text-xs ${
                          active ? 'pixel-option-selected text-[#E8E4DC]' : 'pixel-option text-[#9C978C]'
                        }`}
                      >
                        {m} {t('min/day', 'Min/Tag')}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="pt-4 border-t border-[#3E3D37] space-y-2.5">
                <h3 className="font-pixel text-xs uppercase text-[#E8E4DC] mb-1">
                  {t('Typing Aids', 'Tipphilfen')}
                </h3>

                <label className="pixel-well px-3.5 py-2.5 flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    {state.preferences.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#6B9E5E]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#9C978C]" />
                    )}
                    <div>
                      <div className="text-sm text-[#E8E4DC] font-medium">
                        {t('Retro Key Sounds', 'Retro-Tastentöne')}
                      </div>
                      <div className="text-xs text-[#9C978C]">
                        {t('Subtle tactile clicks on keystrokes', 'Dezente Klick-Töne beim Tippen')}
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.preferences.soundEnabled}
                    onChange={(e) => onUpdatePreferences({ soundEnabled: e.target.checked })}
                    className="w-5 h-5 accent-[#D97757] cursor-pointer"
                  />
                </label>

                <label className="pixel-well px-3.5 py-2.5 flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-sm text-[#E8E4DC] font-medium">
                      {t('On-Screen Keyboard', 'Bildschirmtastatur')}
                    </div>
                    <div className="text-xs text-[#9C978C]">
                      {t('Show live next-key & finger guide', 'Zeigt nächste Taste & Finger-Guide')}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.preferences.showKeyboard}
                    onChange={(e) => onUpdatePreferences({ showKeyboard: e.target.checked })}
                    className="w-5 h-5 accent-[#D97757] cursor-pointer"
                  />
                </label>

                <label className="pixel-well px-3.5 py-2.5 flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-sm text-[#E8E4DC] font-medium">
                      {t('Finger Color Zones', 'Finger-Farbzonen')}
                    </div>
                    <div className="text-xs text-[#9C978C]">
                      {t('Color-code key edges by finger', 'Farbliche Markierung pro Finger')}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.preferences.showFingerColors}
                    onChange={(e) => onUpdatePreferences({ showFingerColors: e.target.checked })}
                    className="w-5 h-5 accent-[#D97757] cursor-pointer"
                  />
                </label>
              </section>
            </>
          )}

          {/* TAB 3: ACCOUNT, BACKUP & RESET */}
          {activeTab === 'account' && (
            <>
              <section className="pixel-well p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {authUser && !needsEmailVerification ? (
                      <Cloud className="w-4 h-4 text-[#6B9E5E]" />
                    ) : needsEmailVerification ? (
                      <MailCheck className="w-4 h-4 text-[#E0B15A]" />
                    ) : (
                      <CloudOff className="w-4 h-4 text-[#9C978C]" />
                    )}
                    <h3 className="font-pixel text-xs uppercase text-[#E8E4DC]">
                      {t('Cloud Sync', 'Cloud-Sync')}
                    </h3>
                  </div>
                  <span
                    className={`font-pixel text-[10px] px-2 py-0.5 border ${
                      needsEmailVerification
                        ? 'border-[#E0B15A] text-[#F2CB7E] bg-[#E0B15A]/15'
                        : syncStatus === 'synced'
                          ? 'border-[#6B9E5E] text-[#8FC082] bg-[#6B9E5E]/15'
                          : syncStatus === 'syncing'
                            ? 'border-[#6E9EC9] text-[#93BEE3] bg-[#6E9EC9]/15'
                            : syncStatus === 'error'
                              ? 'border-[#D9534F] text-[#F2918E] bg-[#D9534F]/15'
                              : 'border-[#3E3D37] text-[#9C978C] bg-[#262521]'
                    }`}
                  >
                    {needsEmailVerification
                      ? t('VERIFY EMAIL', 'E-MAIL BESTÄTIGEN')
                      : syncStatus === 'synced'
                        ? t('SYNCED', 'SYNCHRON')
                        : syncStatus === 'syncing'
                          ? t('SYNCING...', 'SYNCHRONISIERT...')
                          : syncStatus === 'error'
                            ? t('PAUSED', 'PAUSIERT')
                            : t('GUEST MODE', 'GASTMODUS')}
                  </span>
                </div>

                {authUser ? (
                  <div className="space-y-3 mt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm text-[#E8E4DC] font-medium truncate">
                          {authUser.displayName || 'KeyCraft'}
                        </div>
                        <div className="text-xs font-mono text-[#9C978C] truncate">
                          {authUser.email}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {needsEmailVerification && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenAuth();
                            }}
                            className="pixel-btn pixel-btn-primary px-3 py-1.5 text-xs"
                          >
                            {t('Verify', 'Bestätigen')}
                          </button>
                        )}
                        <button
                          id="settings-signout-btn"
                          type="button"
                          onClick={onSignOut}
                          className="pixel-btn pixel-btn-secondary px-3 py-1.5 text-xs"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          {t('Sign Out', 'Abmelden')}
                        </button>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[#2B2924] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-[#9C978C]">
                        {t('Delete all cloud data?', 'Alle Cloud-Daten löschen?')}
                      </span>
                      {!confirmDeleteAccount ? (
                        <button
                          id="delete-cloud-account-btn"
                          type="button"
                          onClick={() => setConfirmDeleteAccount(true)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-pixel text-[#F2918E] hover:underline cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          {t('Delete Account', 'Konto löschen')}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deletingAccount}
                            onClick={async () => {
                              setDeletingAccount(true);
                              const res = await onDeleteCloudAccount();
                              setDeletingAccount(false);
                              setDeleteStatus({ type: res.ok ? 'ok' : 'err', msg: res.message });
                              if (res.ok) setConfirmDeleteAccount(false);
                            }}
                            className="pixel-btn pixel-btn-danger px-2.5 py-1 text-[10px]"
                          >
                            {deletingAccount ? '...' : t('Confirm', 'Bestätigen')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteAccount(false)}
                            className="pixel-btn pixel-btn-secondary px-2.5 py-1 text-[10px]"
                          >
                            {t('Cancel', 'Abbrechen')}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-[#9C978C] leading-relaxed">
                      {t(
                        'Optional: sign in with Google, GitHub, or Email to sync progress across devices.',
                        'Optional: Mit Google, GitHub oder E-Mail anmelden, um Fortschritte geräteübergreifend zu synchronisieren.'
                      )}
                    </p>
                    <button
                      id="settings-signin-btn"
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAuth();
                      }}
                      className="pixel-btn pixel-btn-primary px-4 py-2 text-xs"
                    >
                      <LogIn className="w-4 h-4" />
                      {t('Sign In / Register', 'Anmelden / Registrieren')}
                    </button>
                  </div>
                )}

                {deleteStatus && (
                  <div
                    className={`mt-3 px-3 py-2 border-2 text-xs font-mono ${
                      deleteStatus.type === 'ok'
                        ? 'bg-[#6B9E5E]/15 border-[#6B9E5E] text-[#96C78A]'
                        : 'bg-[#D9534F]/15 border-[#D9534F] text-[#F2918E]'
                    }`}
                  >
                    {deleteStatus.msg}
                  </div>
                )}
              </section>

              <section className="pt-3 border-t border-[#3E3D37]">
                <h3 className="font-pixel text-xs uppercase text-[#E8E4DC] mb-2">
                  {t('JSON Backup', 'JSON-Backup')}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    id="export-backup-btn"
                    type="button"
                    onClick={() => {
                      exportStateAsJson(state);
                      setImportStatus({
                        type: 'ok',
                        msg: t('JSON backup downloaded!', 'JSON-Backup heruntergeladen!'),
                      });
                    }}
                    className="pixel-btn pixel-btn-blue px-3.5 py-2 text-xs"
                  >
                    <Download className="w-4 h-4" />
                    {t('Export JSON', 'JSON exportieren')}
                  </button>

                  <button
                    id="import-backup-btn"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="pixel-btn pixel-btn-secondary px-3.5 py-2 text-xs"
                  >
                    <Upload className="w-4 h-4" />
                    {t('Import JSON', 'JSON importieren')}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {importStatus && (
                  <div
                    className={`mt-2.5 px-3 py-2 border-2 text-xs font-mono ${
                      importStatus.type === 'ok'
                        ? 'bg-[#6B9E5E]/15 border-[#6B9E5E] text-[#96C78A]'
                        : 'bg-[#D9534F]/15 border-[#D9534F] text-[#F2918E]'
                    }`}
                  >
                    {importStatus.msg}
                  </div>
                )}
              </section>

              <section className="pt-3 border-t border-[#3E3D37] flex flex-wrap items-center justify-between gap-2.5">
                <button
                  id="retake-quiz-btn"
                  type="button"
                  onClick={onRetakeQuiz}
                  className="pixel-btn pixel-btn-secondary px-3 py-2 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {t('Retake Quiz', 'Quiz neu starten')}
                </button>

                {!confirmReset ? (
                  <button
                    id="reset-progress-btn"
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="pixel-btn pixel-btn-danger px-3 py-2 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t('Reset Progress', 'Zurücksetzen')}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      id="confirm-reset-btn"
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                      }}
                      className="pixel-btn pixel-btn-danger px-3 py-1.5 text-xs"
                    >
                      {t('Yes, Wipe', 'Ja, löschen')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="pixel-btn pixel-btn-secondary px-3 py-1.5 text-xs"
                    >
                      {t('Cancel', 'Abbrechen')}
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
