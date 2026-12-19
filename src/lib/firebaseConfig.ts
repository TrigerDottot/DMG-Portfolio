export interface FirebaseConfigShape {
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

export const resolvedFirebaseConfig: FirebaseConfigShape = {
  apiKey: envConfig.apiKey || localConfig.apiKey,
  authDomain: envConfig.authDomain || localConfig.authDomain,
  projectId: envConfig.projectId || localConfig.projectId,
  storageBucket: envConfig.storageBucket || localConfig.storageBucket,
  messagingSenderId: envConfig.messagingSenderId || localConfig.messagingSenderId,
  appId: envConfig.appId || localConfig.appId,
  firestoreDatabaseId: envConfig.firestoreDatabaseId || localConfig.firestoreDatabaseId,
};

export function isUsableFirebaseConfig(
  cfg: FirebaseConfigShape
): cfg is Required<Pick<FirebaseConfigShape, 'apiKey' | 'authDomain' | 'projectId' | 'appId'>> &
  FirebaseConfigShape {
  const required = [cfg.apiKey, cfg.authDomain, cfg.projectId, cfg.appId];
  return required.every(
    (val) => Boolean(val && !val.startsWith('YOUR_') && !val.startsWith('MY_'))
  );
}

export const isFirebaseConfigured = isUsableFirebaseConfig(resolvedFirebaseConfig);

export const ADMIN_EMAILS = ['tgfntng@gmail.com', 'ediego118@gmail.com'] as const;

export function isBootstrappedAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase() as (typeof ADMIN_EMAILS)[number]);
}

export interface SiteSettingsFields {
  availabilityEn?: string;
  availabilityEs?: string;
  headlineEn?: string;
  headlineEs?: string;
  bioEn?: string;
  bioEs?: string;
  devtoolsGuardEnabled?: boolean;
}

interface FirestoreRestValue {
  stringValue?: string;
  booleanValue?: boolean;
}

interface FirestoreRestDoc {
  fields?: Record<string, FirestoreRestValue>;
}

/**
 * Fetches the public siteSettings/profile document via the Firestore REST API
 * so the home page stays in sync with Admin Studio edits without downloading
 * the full Firestore/Auth JavaScript SDK on initial load.
 */
export async function fetchSiteSettingsRest(): Promise<SiteSettingsFields | null> {
  if (!isUsableFirebaseConfig(resolvedFirebaseConfig)) return null;

  const databaseId = resolvedFirebaseConfig.firestoreDatabaseId || '(default)';
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(resolvedFirebaseConfig.projectId)}` +
    `/databases/${encodeURIComponent(databaseId)}/documents/siteSettings/profile` +
    `?key=${encodeURIComponent(resolvedFirebaseConfig.apiKey)}`;

  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) return null;

  const json = (await res.json()) as FirestoreRestDoc;
  const fields = json.fields;
  if (!fields) return null;

  return {
    availabilityEn: fields.availabilityEn?.stringValue,
    availabilityEs: fields.availabilityEs?.stringValue,
    headlineEn: fields.headlineEn?.stringValue,
    headlineEs: fields.headlineEs?.stringValue,
    bioEn: fields.bioEn?.stringValue,
    bioEs: fields.bioEs?.stringValue,
    devtoolsGuardEnabled: fields.devtoolsGuardEnabled?.booleanValue,
  };
}
