import { initializeApp, type FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import {
  ADMIN_EMAILS,
  isBootstrappedAdmin,
  isFirebaseConfigured,
  isUsableFirebaseConfig,
  resolvedFirebaseConfig,
} from './firebaseConfig';

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let authGetter: (() => Auth | null) | null = null;

export function registerAuthGetter(getter: () => Auth | null): void {
  authGetter = getter;
}

if (isUsableFirebaseConfig(resolvedFirebaseConfig)) {
  try {
    app = initializeApp(resolvedFirebaseConfig);
    db = resolvedFirebaseConfig.firestoreDatabaseId
      ? getFirestore(app, resolvedFirebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
  } catch (error) {
    console.error('Firebase initialization failed:', error);
    app = null;
    db = null;
  }
}

export { ADMIN_EMAILS, app, db, isBootstrappedAdmin, isFirebaseConfigured };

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
  const currentUser = authGetter?.()?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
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
