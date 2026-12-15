/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { getArchitectureMotion } from './lib/themeMotion';
import { AboutPage } from './components/AboutPage';
import { AdminPage } from './components/AdminPage';
import { AppearanceStudioDialog } from './components/AppearanceStudioDialog';
import { BlogPage } from './components/BlogPage';
import { ContactPage } from './components/ContactPage';
import { DevToolsGuard } from './components/DevToolsGuard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { LiquidGlassEngine } from './components/LiquidGlassEngine';
import { Navbar } from './components/Navbar';
import { ParallaxBackdrop } from './components/ParallaxBackdrop';
import { ProjectsPage } from './components/ProjectsPage';

function PortfolioShell() {
  const { activePage, navigate, surfaceTheme } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);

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

  const renderPage = () => {
    switch (activePage) {
      case 'about':
        return <AboutPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'blog':
        return <BlogPage />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminPage />;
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
        <AnimatePresence mode="wait">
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
      <AppearanceStudioDialog />
      <DevToolsGuard />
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
