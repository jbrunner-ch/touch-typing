import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'framer-motion';
import {
  Cloud,
  CloudOff,
  Download,
  ExternalLink,
  Keyboard,
  LogIn,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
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
  UserPreferences,
} from '../types';
import { exportStateAsJson, parseImportedBackup } from '../utils/storage';

interface SettingsModalProps {
  state: AppState;
  authUser: User | null;
  syncStatus: CloudSyncStatus;
  authNotice: { message: string; standaloneUrl?: string } | null;
  onSignIn: () => void;
  onSignOut: () => void;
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
  syncStatus,
  authNotice,
  onSignIn,
  onSignOut,
  onClose,
  onChangeLayout,
  onChangeDailyMinutes,
  onUpdatePreferences,
  onImportState,
  onRetakeQuiz,
  onResetAll,
}) => {
  const [importStatus, setImportStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);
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
        setImportStatus({ type: 'ok', msg: 'Backup restored successfully!' });
      } else {
        setImportStatus({ type: 'err', msg: result.error });
      }
    };
    reader.onerror = () => {
      setImportStatus({ type: 'err', msg: 'Failed to read selected file.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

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
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 8 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto pixel-card bg-[#24231E] border-[#545249]"
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b-2 border-[#3E3D37] bg-[#201F1B]">
          <h2 id="settings-modal-title" className="font-pixel text-base sm:text-lg text-[#E8E4DC]">
            Settings &amp; Sync
          </h2>
          <button
            id="close-settings-btn"
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="pixel-btn pixel-btn-secondary p-1.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* 0. Optional Account & Cloud Sync */}
          <section className="pixel-well p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                {authUser ? (
                  <Cloud className="w-4 h-4 text-[#6B9E5E]" />
                ) : (
                  <CloudOff className="w-4 h-4 text-[#9C978C]" />
                )}
                <h3 className="font-pixel text-xs uppercase text-[#E8E4DC]">
                  Account &amp; Cloud Sync
                </h3>
              </div>
              <span
                className={`font-pixel text-[10px] px-2 py-0.5 border ${
                  syncStatus === 'synced'
                    ? 'border-[#6B9E5E] text-[#8FC082] bg-[#6B9E5E]/15'
                    : syncStatus === 'syncing'
                      ? 'border-[#6E9EC9] text-[#93BEE3] bg-[#6E9EC9]/15'
                      : syncStatus === 'error'
                        ? 'border-[#D9534F] text-[#F2918E] bg-[#D9534F]/15'
                        : 'border-[#3E3D37] text-[#9C978C] bg-[#262521]'
                }`}
              >
                {syncStatus === 'synced'
                  ? 'SYNCED'
                  : syncStatus === 'syncing'
                    ? 'SYNCING...'
                    : syncStatus === 'error'
                      ? 'SYNC PAUSED'
                      : 'GUEST MODE'}
              </span>
            </div>

            {authUser ? (
              <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
                <div className="min-w-0">
                  <div className="text-sm text-[#E8E4DC] font-medium truncate">
                    {authUser.displayName || 'Signed-In Learner'}
                  </div>
                  <div className="text-xs font-mono text-[#9C978C] truncate">
                    {authUser.email}
                  </div>
                </div>
                <button
                  id="settings-signout-btn"
                  type="button"
                  onClick={onSignOut}
                  className="pixel-btn pixel-btn-secondary px-3.5 py-2 text-xs shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#9C978C] leading-relaxed">
                  Completely optional — you can keep practicing as a guest with local storage, or sign in with Google to automatically sync streaks, XP, and weak-key stats across devices.
                </p>
                <button
                  id="settings-signin-btn"
                  type="button"
                  onClick={onSignIn}
                  className="pixel-btn pixel-btn-primary px-4 py-2 text-xs"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in with Google
                </button>
              </div>
            )}

            {authNotice && (
              <div className="mt-3 px-3 py-2 bg-[#262521] border-2 border-[#E0B15A] text-xs text-[#E8E4DC] space-y-1.5">
                <div>{authNotice.message}</div>
                {authNotice.standaloneUrl && (
                  <a
                    href={authNotice.standaloneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-pixel text-[11px] text-[#E0B15A] underline"
                  >
                    Open in Browser to Sign In
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </section>

          {/* 1. Keyboard Layout Switcher */}
          <section>
            <div className="flex items-center gap-2 mb-2">
              <Keyboard className="w-4 h-4 text-[#D97757]" />
              <h3 className="font-pixel text-xs uppercase text-[#E8E4DC]">Keyboard Layout</h3>
            </div>
            <p className="text-xs text-[#9C978C] mb-3">
              Switching updates your virtual keyboard and adapts layout-specific lessons while keeping your XP and stars.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['CH', 'DE', 'US'] as KeyboardLayoutId[]).map((id) => {
                const cfg = KEYBOARD_LAYOUTS[id];
                const active = state.layout === id;
                return (
                  <button
                    key={id}
                    id={`settings-layout-${id.toLowerCase()}`}
                    type="button"
                    onClick={() => onChangeLayout(id)}
                    className={`p-3 text-left ${active ? 'pixel-option-selected' : 'pixel-option'}`}
                  >
                    <div className="font-pixel text-xs text-[#E8E4DC]">{cfg.shortName}</div>
                    <div className="font-mono text-[11px] text-[#9C978C] mt-1">
                      {cfg.specialKeysPreview.slice(0, 4).join(' ')}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Daily Goal */}
          <section>
            <h3 className="font-pixel text-xs uppercase text-[#E8E4DC] mb-2">Daily Goal</h3>
            <div className="grid grid-cols-3 gap-2.5">
              {([10, 20, 30] as DailyCommitmentMinutes[]).map((m) => {
                const active = (state.profile?.dailyMinutes ?? 20) === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChangeDailyMinutes(m)}
                    className={`py-2.5 px-3 font-pixel text-xs ${
                      active ? 'pixel-option-selected text-[#E8E4DC]' : 'pixel-option text-[#9C978C]'
                    }`}
                  >
                    {m} min/day
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Typing Preferences */}
          <section>
            <h3 className="font-pixel text-xs uppercase text-[#E8E4DC] mb-2.5">
              Practice Preferences
            </h3>
            <div className="space-y-2.5">
              <label className="pixel-well px-3.5 py-2.5 flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2.5">
                  {state.preferences.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#6B9E5E]" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[#9C978C]" />
                  )}
                  <div>
                    <div className="text-sm text-[#E8E4DC] font-medium">Retro Key Sound Effects</div>
                    <div className="text-xs text-[#9C978C]">Subtle synthesized tactile clicks on keystrokes</div>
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
                  <div className="text-sm text-[#E8E4DC] font-medium">Show On-Screen Keyboard</div>
                  <div className="text-xs text-[#9C978C]">Display live next-key &amp; finger guide while practicing</div>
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
                  <div className="text-sm text-[#E8E4DC] font-medium">Finger Color Zones</div>
                  <div className="text-xs text-[#9C978C]">Color-code keycap edges by assigned 10-finger zone</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.preferences.showFingerColors}
                  onChange={(e) => onUpdatePreferences({ showFingerColors: e.target.checked })}
                  className="w-5 h-5 accent-[#D97757] cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* 4. Local Backup Export / Import */}
          <section className="pt-4 border-t-2 border-[#3E3D37]">
            <h3 className="font-pixel text-xs uppercase text-[#E8E4DC] mb-1">
              JSON Backup &amp; Restore
            </h3>
            <p className="text-xs text-[#9C978C] mb-3">
              Export or restore your progress anytime as a portable JSON file.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                id="export-backup-btn"
                type="button"
                onClick={() => {
                  exportStateAsJson(state);
                  setImportStatus({ type: 'ok', msg: 'JSON backup downloaded!' });
                }}
                className="pixel-btn pixel-btn-blue px-4 py-2 text-xs"
              >
                <Download className="w-4 h-4" />
                Export JSON
              </button>

              <button
                id="import-backup-btn"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="pixel-btn pixel-btn-secondary px-4 py-2 text-xs"
              >
                <Upload className="w-4 h-4" />
                Import JSON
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
                className={`mt-3 px-3 py-2 border-2 text-xs font-mono ${
                  importStatus.type === 'ok'
                    ? 'bg-[#6B9E5E]/15 border-[#6B9E5E] text-[#96C78A]'
                    : 'bg-[#D9534F]/15 border-[#D9534F] text-[#F2918E]'
                }`}
              >
                {importStatus.msg}
              </div>
            )}
          </section>

          {/* 5. Retake Quiz / Reset */}
          <section className="pt-4 border-t-2 border-[#3E3D37] flex flex-wrap items-center justify-between gap-3">
            <button
              id="retake-quiz-btn"
              type="button"
              onClick={onRetakeQuiz}
              className="pixel-btn pixel-btn-secondary px-3.5 py-2 text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retake Onboarding Quiz
            </button>

            {!confirmReset ? (
              <button
                id="reset-progress-btn"
                type="button"
                onClick={() => setConfirmReset(true)}
                className="pixel-btn pixel-btn-danger px-3.5 py-2 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[11px] text-[#F2918E]">SURE?</span>
                <button
                  id="confirm-reset-btn"
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="pixel-btn pixel-btn-danger px-3 py-1.5 text-xs"
                >
                  Yes, Wipe
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="pixel-btn pixel-btn-secondary px-3 py-1.5 text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>
        </div>
      </motion.div>
    </div>
  );
};
