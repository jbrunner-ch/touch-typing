import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  GithubAuthProvider,
  GoogleAuthProvider,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(
  app,
  firebaseConfig.firestoreDatabaseId || '(default)'
);
export const auth = getAuth(app);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationType = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export type AuthActionOutcome =
  | { status: 'ok'; user: User; message?: string }
  | { status: 'redirecting' }
  | { status: 'popup_fallback'; standaloneUrl: string; message: string }
  | { status: 'error'; message: string };

function getAuthErrorCode(err: unknown): string {
  return typeof err === 'object' && err !== null && 'code' in err
    ? String((err as { code: unknown }).code)
    : '';
}

function formatFriendlyAuthError(err: unknown, providerName?: string): string {
  const code = getAuthErrorCode(err);
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return providerName
        ? `${providerName} Sign-In is not enabled yet in Firebase Console.`
        : 'This sign-in method is not enabled yet.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method (e.g. Google or Email).';
    case 'auth/requires-recent-login':
      return 'For security, please sign out and sign back in before deleting your account.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return err instanceof Error ? err.message : 'Unable to complete sign-in right now.';
  }
}

/**
 * Returns true if the user is allowed to sync private data to Firestore.
 * Email/Password accounts MUST verify their email address first.
 */
export function isUserVerifiedForSync(user: User | null): boolean {
  if (!user) return false;
  const usesPassword = user.providerData.some((p) => p.providerId === 'password');
  if (usesPassword && !user.emailVerified) {
    return false;
  }
  return true;
}

async function signInWithOAuthProvider(
  provider: GoogleAuthProvider | GithubAuthProvider,
  providerLabel: string
): Promise<AuthActionOutcome> {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { status: 'redirecting' };
  }

  if (window.self !== window.top) {
    return {
      status: 'popup_fallback',
      standaloneUrl: standaloneUrl.toString(),
      message: 'Sign-in popups are restricted in embedded previews.',
    };
  }

  try {
    const credential = await signInWithPopup(auth, provider);
    return { status: 'ok', user: credential.user };
  } catch (err: unknown) {
    const code = getAuthErrorCode(err);
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain'
    ) {
      return {
        status: 'popup_fallback',
        standaloneUrl: standaloneUrl.toString(),
        message:
          code === 'auth/popup-closed-by-user'
            ? 'Sign-in popup was closed before completing.'
            : 'Pop-up sign-in could not open in this window.',
      };
    }

    return {
      status: 'error',
      message: formatFriendlyAuthError(err, providerLabel),
    };
  }
}

export async function signInWithGoogle(): Promise<AuthActionOutcome> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithOAuthProvider(provider, 'Google');
}

export async function signInWithGithub(): Promise<AuthActionOutcome> {
  const provider = new GithubAuthProvider();
  provider.addScope('read:user');
  provider.addScope('user:email');
  return signInWithOAuthProvider(provider, 'GitHub');
}

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<AuthActionOutcome> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification can still be resent from the Verify Email screen
    }
    return {
      status: 'ok',
      user: cred.user,
      message: 'Account created! Please check your inbox to verify your email address.',
    };
  } catch (err: unknown) {
    return { status: 'error', message: formatFriendlyAuthError(err) };
  }
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthActionOutcome> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { status: 'ok', user: cred.user };
  } catch (err: unknown) {
    return { status: 'error', message: formatFriendlyAuthError(err) };
  }
}

export async function resendVerificationEmail(): Promise<{ ok: boolean; message: string }> {
  const user = auth.currentUser;
  if (!user) {
    return { ok: false, message: 'No signed-in account found.' };
  }
  try {
    await sendEmailVerification(user);
    return { ok: true, message: 'Verification email sent! Check your inbox and spam folder.' };
  } catch (err: unknown) {
    return { ok: false, message: formatFriendlyAuthError(err) };
  }
}

export async function refreshCurrentUser(): Promise<User | null> {
  const user = auth.currentUser;
  if (!user) return null;
  await reload(user);
  await auth.currentUser?.getIdToken(true);
  return auth.currentUser;
}

export async function sendPasswordReset(
  email: string
): Promise<{ ok: boolean; message: string }> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return {
      ok: true,
      message: 'Password reset link sent! Check your inbox (and spam folder).',
    };
  } catch (err: unknown) {
    return { ok: false, message: formatFriendlyAuthError(err) };
  }
}

export async function deleteCurrentAuthUser(): Promise<{ ok: boolean; message: string }> {
  const user = auth.currentUser;
  if (!user) return { ok: false, message: 'No signed-in account found.' };
  try {
    await deleteUser(user);
    return { ok: true, message: 'Your cloud account has been permanently deleted.' };
  } catch (err: unknown) {
    return { ok: false, message: formatFriendlyAuthError(err) };
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}
