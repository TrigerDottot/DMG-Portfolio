/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { getArchitectureMotion } from './lib/themeMotion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { LiquidGlassEngine } from './components/LiquidGlassEngine';
import { Navbar } from './components/Navbar';
import { ParallaxBackdrop } from './components/ParallaxBackdrop';

const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ProjectsPage = lazy(() =>
  import('./components/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AdminPage = lazy(() =>
  import('./components/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AppearanceStudioDialog = lazy(() =>
  import('./components/AppearanceStudioDialog').then((m) => ({
    default: m.AppearanceStudioDialog,
  }))
);
const DevToolsGuard = lazy(() =>
  import('./components/DevToolsGuard').then((m) => ({ default: m.DevToolsGuard }))
);

function RouteSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading section"
      className="py-10 sm:py-12 space-y-6 animate-pulse"
    >
      <div className="h-9 w-2/3 max-w-md rounded-2xl bg-[var(--surface-elevated)]" />
      <div className="h-5 w-1/2 max-w-sm rounded-xl bg-[var(--surface-elevated)]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="h-44 rounded-3xl bg-[var(--surface-elevated)]" />
        <div className="h-44 rounded-3xl bg-[var(--surface-elevated)]" />
        <div className="h-44 rounded-3xl bg-[var(--surface-elevated)]" />
      </div>
    </div>
  );
}

function PortfolioShell() {
  const { activePage, navigate, surfaceTheme, studioOpen } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const [guardReady, setGuardReady] = useState(false);

  // Hidden keyboard shortcut (Ctrl+Shift+A / Cmd+Shift+A) to open private studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toUpperCase() === 'A') {
        e.preventDefault();
        navigate('admin');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  // Defer DevToolsGuard (and its Radix dialog chunk) until idle so it stays
  // completely out of the critical initial load dependency tree.
  useEffect(() => {
    let cancelled = false;
    const enableGuard = () => {
      if (!cancelled) setGuardReady(true);
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(enableGuard, { timeout: 2200 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }

    const timer = window.setTimeout(enableGuard, 1600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'about':
        return (
          <Suspense fallback={<RouteSkeleton />}>
            <AboutPage />
          </Suspense>
        );
      case 'projects':
        return (
          <Suspense fallback={<RouteSkeleton />}>
            <ProjectsPage />
          </Suspense>
        );
      case 'contact':
        return (
          <Suspense fallback={<RouteSkeleton />}>
            <ContactPage />
          </Suspense>
        );
      case 'admin':
        return (
          <Suspense fallback={<RouteSkeleton />}>
            <AdminPage />
          </Suspense>
        );
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <LiquidGlassEngine />
      <ParallaxBackdrop />
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={`${activePage}-${surfaceTheme}`}
            variants={archMotion.pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={archMotion.pageTransition}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      {studioOpen && (
        <Suspense fallback={null}>
          <AppearanceStudioDialog />
        </Suspense>
      )}
      {guardReady && (
        <Suspense fallback={null}>
          <DevToolsGuard />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <AppProvider>
          <PortfolioShell />
        </AppProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
