import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'framer-motion';
import {
  ExternalLink,
  KeyRound,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  refreshCurrentUser,
  resendVerificationEmail,
  sendPasswordReset,
  signInWithEmail,
  signInWithGithub,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
} from '../utils/firebase';

import { pickText, useI18n } from '../utils/i18n';

type AuthTab = 'signin' | 'signup' | 'reset';

interface AuthModalProps {
  authUser: User | null;
  needsEmailVerification: boolean;
  onVerifiedRefresh: () => void;
  onOpenLegalPrivacy: () => void;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  authUser,
  needsEmailVerification,
  onVerifiedRefresh,
  onOpenLegalPrivacy,
  onClose,
}) => {
  const { lang } = useI18n();
  const t = (en: string, de: string) => pickText(lang, en, de);

  const [tab, setTab] = useState<AuthTab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err' | 'warn';
    msg: string;
    standaloneUrl?: string;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleOAuth = async (provider: 'google' | 'github') => {
    setFeedback(null);
    setBusy(true);
    const outcome =
      provider === 'google' ? await signInWithGoogle() : await signInWithGithub();
    setBusy(false);

    if (outcome.status === 'ok') {
      onClose();
    } else if (outcome.status === 'popup_fallback') {
      setFeedback({
        type: 'warn',
        msg: outcome.message,
        standaloneUrl: outcome.standaloneUrl,
      });
    } else if (outcome.status === 'error') {
      setFeedback({ type: 'err', msg: outcome.message });
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim()) {
      setFeedback({ type: 'err', msg: t('Please enter your email address.', 'Bitte gib deine E-Mail-Adresse ein.') });
      return;
    }

    if (tab === 'reset') {
      setBusy(true);
      const res = await sendPasswordReset(email);
      setBusy(false);
      setFeedback({ type: res.ok ? 'ok' : 'err', msg: res.message });
      return;
    }

    if (password.length < 6) {
      setFeedback({
        type: 'err',
        msg: t('Password must be at least 6 characters long.', 'Passwort muss mindestens 6 Zeichen lang sein.'),
      });
      return;
    }

    if (tab === 'signup' && password !== confirmPassword) {
      setFeedback({ type: 'err', msg: t('Passwords do not match.', 'Passwörter stimmen nicht überein.') });
      return;
    }

    setBusy(true);
    const outcome =
      tab === 'signup'
        ? await signUpWithEmail(email, password)
        : await signInWithEmail(email, password);
    setBusy(false);

    if (outcome.status === 'ok') {
      if (tab === 'signup' || !outcome.user.emailVerified) {
        setFeedback({
          type: 'ok',
          msg: t(
            'Verification email sent! Please click the link in your inbox before syncing.',
            'Bestätigungs-E-Mail gesendet! Bitte klicke den Link in deinem Postfach vor dem Sync.'
          ),
        });
      } else {
        onClose();
      }
    } else if (outcome.status === 'error') {
      setFeedback({ type: 'err', msg: outcome.message });
    }
  };

  const handleResendVerification = async () => {
    setBusy(true);
    const res = await resendVerificationEmail();
    setBusy(false);
    setFeedback({ type: res.ok ? 'ok' : 'err', msg: res.message });
  };

  const handleCheckVerified = async () => {
    setBusy(true);
    const updated = await refreshCurrentUser();
    setBusy(false);
    if (updated?.emailVerified) {
      onVerifiedRefresh();
      onClose();
    } else {
      setFeedback({
        type: 'warn',
        msg: t(
          'Email not verified yet. Please click the link sent to your inbox, then check again.',
          'E-Mail noch nicht bestätigt. Klicke bitte den Link in deinem Postfach und prüfe erneut.'
        ),
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D0C0A]/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 8 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-md pixel-card bg-[#24231E] border-[#545249] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b-2 border-[#3E3D37] bg-[#201F1B]">
          <div>
            <h2 id="auth-modal-title" className="font-pixel text-base text-[#E8E4DC]">
              {needsEmailVerification
                ? t('Verify Your Email', 'E-Mail bestätigen')
                : t('Optional Cloud Sync', 'Optionaler Cloud-Sync')}
            </h2>
            <p className="text-[11px] text-[#9C978C] mt-0.5">
              {t(
                'Sync XP, streaks & progress across devices. Guests always work free.',
                'Synchronisiere XP, Serien & Fortschritt. Gastmodus ist immer kostenlos.'
              )}
            </p>
          </div>
          <button
            id="close-auth-btn"
            type="button"
            onClick={onClose}
            aria-label={t('Close Sign-In dialog', 'Anmeldung schliessen')}
            className="pixel-btn pixel-btn-secondary p-1.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {authUser && needsEmailVerification ? (
            <div className="space-y-4">
              <div className="pixel-well p-4 text-center space-y-2">
                <MailCheck className="w-9 h-9 text-[#E0B15A] mx-auto" />
                <p className="text-sm text-[#E8E4DC] font-medium">
                  {t('Check', 'Prüfe')}{' '}
                  <span className="font-mono text-[#D97757]">{authUser.email}</span>
                </p>
                <p className="text-xs text-[#9C978C] leading-relaxed">
                  {t(
                    'We sent a verification link to confirm your email address. Once verified, your typing progress will automatically sync to the cloud.',
                    'Wir haben dir einen Bestätigungslink gesendet. Nach der Bestätigung startet dein Cloud-Sync automatisch.'
                  )}
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleCheckVerified}
                className="w-full pixel-btn pixel-btn-sage py-2.5 text-xs"
              >
                <RefreshCw className="w-4 h-4" />
                {t("I've Verified — Check Now", 'Bestätigt — Jetzt prüfen')}
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResendVerification}
                  className="pixel-btn pixel-btn-secondary px-3 py-2 text-[11px]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {t('Resend Link', 'Link erneut senden')}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await signOutUser();
                    onClose();
                  }}
                  className="text-xs text-[#9C978C] hover:text-[#E8E4DC] underline cursor-pointer"
                >
                  {t('Sign Out', 'Abmelden')}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  id="auth-google-btn"
                  type="button"
                  disabled={busy}
                  onClick={() => handleOAuth('google')}
                  className="pixel-btn pixel-btn-secondary py-2.5 px-3 text-xs w-full"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.6-4.8 9.6-7.3 0-.5 0-.9-.1-1.3H12z"
                    />
                  </svg>
                  Google
                </button>

                <button
                  id="auth-github-btn"
                  type="button"
                  disabled={busy}
                  onClick={() => handleOAuth('github')}
                  className="pixel-btn pixel-btn-secondary py-2.5 px-3 text-xs w-full"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  GitHub
                </button>
              </div>

              <div className="flex items-center gap-3 text-[10px] font-pixel text-[#7D796F]">
                <span className="flex-1 h-[2px] bg-[#3E3D37]" />
                <span>{t('OR EMAIL', 'ODER E-MAIL')}</span>
                <span className="flex-1 h-[2px] bg-[#3E3D37]" />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'signin', label: t('Sign In', 'Anmelden') },
                    { id: 'signup', label: t('Register', 'Registrieren') },
                    { id: 'reset', label: t('Reset', 'Reset') },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setFeedback(null);
                    }}
                    className={`py-1.5 font-pixel text-[10px] border-2 cursor-pointer transition-colors ${
                      tab === item.id
                        ? 'bg-[#D97757]/20 border-[#D97757] text-[#F5B098]'
                        : 'bg-[#1C1B18] border-[#3E3D37] text-[#9C978C] hover:text-[#E8E4DC]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Email / Password Form */}
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="auth-email-input"
                    className="block font-pixel text-[10px] text-[#9C978C] uppercase mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full px-3 py-2 bg-[#151412] border-2 border-[#3E3D37] focus:border-[#D97757] outline-none font-mono text-sm text-[#E8E4DC]"
                  />
                </div>

                {tab !== 'reset' && (
                  <div>
                    <label
                      htmlFor="auth-password-input"
                      className="block font-pixel text-[10px] text-[#9C978C] uppercase mb-1"
                    >
                      Password
                    </label>
                    <input
                      id="auth-password-input"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                      className="w-full px-3 py-2 bg-[#151412] border-2 border-[#3E3D37] focus:border-[#D97757] outline-none font-mono text-sm text-[#E8E4DC]"
                    />
                  </div>
                )}

                {tab === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password-input"
                      className="block font-pixel text-[10px] text-[#9C978C] uppercase mb-1"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="auth-confirm-password-input"
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="w-full px-3 py-2 bg-[#151412] border-2 border-[#3E3D37] focus:border-[#D97757] outline-none font-mono text-sm text-[#E8E4DC]"
                    />
                  </div>
                )}

                <button
                  id="auth-submit-btn"
                  type="submit"
                  disabled={busy}
                  className="w-full pixel-btn pixel-btn-primary py-2.5 text-xs"
                >
                  <KeyRound className="w-4 h-4" />
                  {busy
                    ? 'Please wait...'
                    : tab === 'signin'
                      ? 'Sign In with Email'
                      : tab === 'signup'
                        ? 'Create Account & Verify Email'
                        : 'Send Password Reset Link'}
                </button>
              </form>

              {tab === 'signup' && (
                <div className="flex items-start gap-2 text-[11px] text-[#9C978C]">
                  <ShieldCheck className="w-4 h-4 text-[#6B9E5E] shrink-0 mt-0.5" />
                  <span>
                    We send a confirmation link to your email before enabling cloud sync to protect your account.
                  </span>
                </div>
              )}
            </>
          )}

          {feedback && (
            <div
              role="status"
              className={`px-3 py-2 border-2 text-xs space-y-1.5 ${
                feedback.type === 'ok'
                  ? 'bg-[#6B9E5E]/15 border-[#6B9E5E] text-[#96C78A]'
                  : feedback.type === 'warn'
                    ? 'bg-[#E0B15A]/15 border-[#E0B15A] text-[#F2CB7E]'
                    : 'bg-[#D9534F]/15 border-[#D9534F] text-[#F2918E]'
              }`}
            >
              <div>{feedback.msg}</div>
              {feedback.standaloneUrl && (
                <a
                  href={feedback.standaloneUrl}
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

          <p className="text-[11px] text-[#7D796F] text-center">
            By signing in, you agree to our{' '}
            <button
              type="button"
              onClick={onOpenLegalPrivacy}
              className="text-[#9C978C] hover:text-[#E8E4DC] underline cursor-pointer"
            >
              Privacy Policy &amp; Terms
            </button>
            .
          </p>
        </div>
      </motion.div>
    </div>
  );
};
