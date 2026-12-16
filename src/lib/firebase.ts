import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, type Firestore } from 'firebase/firestore';

interface FirebaseConfigShape {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  firestoreDatabaseId?: string;
}

const envConfig: FirebaseConfigShape = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID?.trim(),
};

// Optional local fallback for AI Studio preview without failing CI builds when gitignored
const localConfigs = import.meta.glob<FirebaseConfigShape>('/firebase-applet-config.json', {
  eager: true,
  import: 'default',
});
const localConfig = localConfigs['/firebase-applet-config.json'] ?? {};

const resolvedConfig: FirebaseConfigShape = {
  apiKey: envConfig.apiKey || localConfig.apiKey,
  authDomain: envConfig.authDomain || localConfig.authDomain,
  projectId: envConfig.projectId || localConfig.projectId,
  storageBucket: envConfig.storageBucket || localConfig.storageBucket,
  messagingSenderId: envConfig.messagingSenderId || localConfig.messagingSenderId,
  appId: envConfig.appId || localConfig.appId,
  firestoreDatabaseId: envConfig.firestoreDatabaseId || localConfig.firestoreDatabaseId,
};

function isUsableConfig(
  cfg: FirebaseConfigShape
): cfg is Required<Pick<FirebaseConfigShape, 'apiKey' | 'authDomain' | 'projectId' | 'appId'>> &
  FirebaseConfigShape {
  const required = [cfg.apiKey, cfg.authDomain, cfg.projectId, cfg.appId];
  return required.every(
    (val) => Boolean(val && !val.startsWith('YOUR_') && !val.startsWith('MY_'))
  );
}

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

if (isUsableConfig(resolvedConfig)) {
  try {
    app = initializeApp(resolvedConfig);
    db = resolvedConfig.firestoreDatabaseId
      ? getFirestore(app, resolvedConfig.firestoreDatabaseId)
      : getFirestore(app);
    auth = getAuth(app);
  } catch (error) {
    console.error('Firebase initialization failed:', error);
    app = null;
    db = null;
    auth = null;
  }
}

export { db, auth };
export const isFirebaseConfigured = Boolean(app && db && auth);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAILS = ['tgfntng@gmail.com', 'ediego118@gmail.com'] as const;

export function isBootstrappedAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase() as (typeof ADMIN_EMAILS)[number]);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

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
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionChecked = false;
export async function testConnection(): Promise<void> {
  if (connectionChecked || !db) return;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (isFirebaseConfigured) {
  void testConnection();
}
