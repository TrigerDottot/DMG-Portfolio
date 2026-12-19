import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { app, registerAuthGetter } from './firebase';

let cachedAuth: Auth | null = null;
let cachedProvider: GoogleAuthProvider | null = null;

export function getFirebaseAuth(): Auth | null {
  if (!app) return null;
  if (!cachedAuth) {
    cachedAuth = getAuth(app);
    registerAuthGetter(() => cachedAuth);
  }
  return cachedAuth;
}

export function getGoogleProvider(): GoogleAuthProvider {
  if (!cachedProvider) {
    cachedProvider = new GoogleAuthProvider();
    cachedProvider.setCustomParameters({ prompt: 'select_account' });
  }
  return cachedProvider;
}
