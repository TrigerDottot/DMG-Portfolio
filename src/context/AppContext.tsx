import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { TRANSLATIONS, type Language, type SurfaceTheme, type Translations, type UIEngine } from '../lib/i18n';
import { fetchSiteSettingsRest, isFirebaseConfigured } from '../lib/firebaseConfig';

export type PageId = 'home' | 'about' | 'projects' | 'contact' | 'admin';
export type ColorMode = 'light' | 'dark';

export interface SiteSettings {
  availabilityEn: string;
  availabilityEs: string;
  headlineEn: string;
  headlineEs: string;
  bioEn: string;
  bioEs: string;
  devtoolsGuardEnabled: boolean;
}

const DEFAULT_SETTINGS: SiteSettings = {
  availabilityEn: 'Open to Full Stack, Android & QA Roles (Remote, Hybrid, or Relocation)',
  availabilityEs: 'Disponible para roles Full Stack, Android y QA (Remoto, Híbrido o Reubicación)',
  headlineEn: TRANSLATIONS.en.hero.headline,
  headlineEs: TRANSLATIONS['es-MX'].hero.headline,
  bioEn: TRANSLATIONS.en.hero.lead,
  bioEs: TRANSLATIONS['es-MX'].hero.lead,
  devtoolsGuardEnabled: true,
};

interface AppContextValue {
  surfaceTheme: SurfaceTheme;
  setSurfaceTheme: (theme: SurfaceTheme) => void;
  uiEngine: UIEngine;
  setUiEngine: (engine: UIEngine) => void;
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: Translations;
  activePage: PageId;
  navigate: (page: PageId) => void;
  studioOpen: boolean;
  setStudioOpen: (open: boolean) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  siteSettings: SiteSettings;
  refreshSiteSettings: () => Promise<void>;
  guardNoticeOpen: boolean;
  setGuardNoticeOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function getInitialPage(): PageId {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'about' || hash === 'projects' || hash === 'contact' || hash === 'admin') {
    return hash;
  }
  return 'home';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [surfaceTheme, setSurfaceThemeState] = useState<SurfaceTheme>(() => {
    const saved = localStorage.getItem('dm_surface_theme');
    if (
      saved === 'expressive-crystal' ||
      saved === 'frosted-glass' ||
      saved === 'liquid-glass' ||
      saved === 'm3-expressive'
    ) {
      return saved;
    }
    return 'expressive-crystal';
  });

  const [uiEngine, setUiEngineState] = useState<UIEngine>(() => {
    const saved = localStorage.getItem('dm_ui_engine');
    if (saved === 'custom' || saved === 'shadcn' || saved === 'ui-sdk') {
      return saved;
    }
    return 'custom';
  });

  const [colorMode, setColorModeState] = useState<ColorMode>(() => {
    const saved = localStorage.getItem('dm_color_mode');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('dm_language');
    return saved === 'es-MX' ? 'es-MX' : 'en';
  });

  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [studioOpen, setStudioOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [guardNoticeOpen, setGuardNoticeOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-surface', surfaceTheme);
    localStorage.setItem('dm_surface_theme', surfaceTheme);
  }, [surfaceTheme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-ui-engine', uiEngine);
    localStorage.setItem('dm_ui_engine', uiEngine);
  }, [uiEngine]);

  useEffect(() => {
    const root = document.documentElement;
    if (colorMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('dm_color_mode', colorMode);
  }, [colorMode]);

  useEffect(() => {
    document.documentElement.lang = language === 'es-MX' ? 'es-MX' : 'en';
    localStorage.setItem('dm_language', language);
  }, [language]);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshSiteSettings = useCallback(async () => {
    if (!isFirebaseConfigured) return;
    try {
      const data = await fetchSiteSettingsRest();
      if (data) {
        setSiteSettings({
          availabilityEn: String(data.availabilityEn || DEFAULT_SETTINGS.availabilityEn),
          availabilityEs: String(data.availabilityEs || DEFAULT_SETTINGS.availabilityEs),
          headlineEn: String(data.headlineEn || DEFAULT_SETTINGS.headlineEn),
          headlineEs: String(data.headlineEs || DEFAULT_SETTINGS.headlineEs),
          bioEn: String(data.bioEn || DEFAULT_SETTINGS.bioEn),
          bioEs: String(data.bioEs || DEFAULT_SETTINGS.bioEs),
          devtoolsGuardEnabled:
            typeof data.devtoolsGuardEnabled === 'boolean' ? data.devtoolsGuardEnabled : true,
        });
      }
    } catch {
      // Fall back silently to defaults if settings doc has not been created yet
    }
  }, []);

  // Defer optional Firestore siteSettings sync until browser idle time
  // so the Firebase SDK never blocks initial home-page hydration or LCP.
  useEffect(() => {
    let cancelled = false;
    const loadSettings = () => {
      if (!cancelled) {
        void refreshSiteSettings();
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(loadSettings, { timeout: 2500 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }

    const timer = window.setTimeout(loadSettings, 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [refreshSiteSettings]);

  // Attach Firebase Auth listener only when the private admin studio is opened
  useEffect(() => {
    if (activePage !== 'admin') return;

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    void (async () => {
      if (!isFirebaseConfigured) {
        setUser(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      try {
        const [
          { db, isBootstrappedAdmin },
          { getFirebaseAuth },
          { onAuthStateChanged },
          { doc, getDoc },
        ] = await Promise.all([
          import('../lib/firebase'),
          import('../lib/firebaseAuth'),
          import('firebase/auth'),
          import('firebase/firestore'),
        ]);

        if (cancelled) return;
        const auth = getFirebaseAuth();
        if (!auth) {
          setUser(null);
          setIsAdmin(false);
          setAuthReady(true);
          return;
        }

        unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
          if (cancelled) return;
          setUser(currentUser);
          if (currentUser && currentUser.emailVerified) {
            if (isBootstrappedAdmin(currentUser.email)) {
              setIsAdmin(true);
            } else if (db) {
              try {
                const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
                setIsAdmin(adminSnap.exists());
              } catch {
                setIsAdmin(false);
              }
            } else {
              setIsAdmin(false);
            }
          } else {
            setIsAdmin(false);
          }
          setAuthReady(true);
        });
      } catch {
        if (!cancelled) {
          setUser(null);
          setIsAdmin(false);
          setAuthReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [activePage]);

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    const targetHash = page === 'home' ? '' : `#${page}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash || '#home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const signInAdmin = useCallback(async () => {
    const [
      { handleFirestoreError, OperationType },
      { getFirebaseAuth, getGoogleProvider },
      { signInWithPopup },
    ] = await Promise.all([
      import('../lib/firebase'),
      import('../lib/firebaseAuth'),
      import('firebase/auth'),
    ]);
    const auth = getFirebaseAuth();
    if (!auth) return;
    try {
      await signInWithPopup(auth, getGoogleProvider());
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'auth/signInWithPopup');
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    const [{ getFirebaseAuth }, { signOut }] = await Promise.all([
      import('../lib/firebaseAuth'),
      import('firebase/auth'),
    ]);
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
  }, []);

  const setSurfaceTheme = (theme: SurfaceTheme) => setSurfaceThemeState(theme);
  const setUiEngine = (engine: UIEngine) => setUiEngineState(engine);
  const setColorMode = (mode: ColorMode) => setColorModeState(mode);
  const toggleColorMode = () => setColorModeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setLanguage = (lang: Language) => setLanguageState(lang);
  const toggleLanguage = () => setLanguageState((prev) => (prev === 'en' ? 'es-MX' : 'en'));

  return (
    <AppContext.Provider
      value={{
        surfaceTheme,
        setSurfaceTheme,
        uiEngine,
        setUiEngine,
        colorMode,
        setColorMode,
        toggleColorMode,
        language,
        setLanguage,
        toggleLanguage,
        t: TRANSLATIONS[language],
        activePage,
        navigate,
        studioOpen,
        setStudioOpen,
        user,
        authReady,
        isAdmin,
        signInAdmin,
        signOutAdmin,
        siteSettings,
        refreshSiteSettings,
        guardNoticeOpen,
        setGuardNoticeOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
