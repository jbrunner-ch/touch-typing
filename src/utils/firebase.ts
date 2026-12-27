import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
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

export type GoogleSignInOutcome =
  | { status: 'ok'; user: User }
  | { status: 'redirecting' }
  | { status: 'popup_fallback'; standaloneUrl: string; message: string }
  | { status: 'error'; message: string };

/**
 * Initiates optional Google Sign-In via signInWithPopup only.
 * Includes localhost normalization guard and embedded iframe fallback.
 */
export async function signInWithGoogle(): Promise<GoogleSignInOutcome> {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { status: 'redirecting' };
  }

  // Embedded iframe previews often block OAuth popups
  if (window.self !== window.top) {
    return {
      status: 'popup_fallback',
      standaloneUrl: standaloneUrl.toString(),
      message: 'Sign-in popups are restricted in embedded previews.',
    };
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const credential = await signInWithPopup(auth, provider);
    return { status: 'ok', user: credential.user };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code: unknown }).code)
        : '';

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
      message: err instanceof Error ? err.message : 'Unable to sign in right now.',
    };
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}
