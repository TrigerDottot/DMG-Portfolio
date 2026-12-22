import { useEffect, useRef, useState } from 'react';
import { Menu, SlidersHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp, type PageId } from '../context/AppContext';
import { getArchitectureMotion } from '../lib/themeMotion';
import { DmgLogo } from './DmgLogo';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

const NAV_ITEMS: { id: PageId; key: 'home' | 'about' | 'projects' | 'contact' }[] = [
  { id: 'home', key: 'home' },
  { id: 'about', key: 'about' },
  { id: 'projects', key: 'projects' },
  { id: 'contact', key: 'contact' },
];

export function Navbar() {
  const { activePage, navigate, t, setStudioOpen, surfaceTheme } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const archMotion = getArchitectureMotion(surfaceTheme);
  const isLiquid = surfaceTheme === 'liquid-glass';
  const isM3 = surfaceTheme === 'm3-expressive';

  const dmgTapCountRef = useRef(0);
  const contactTapCountRef = useRef(0);
  const sequenceTimerRef = useRef<number | null>(null);

  const resetSequence = () => {
    dmgTapCountRef.current = 0;
    contactTapCountRef.current = 0;
    if (sequenceTimerRef.current) {
      window.clearTimeout(sequenceTimerRef.current);
      sequenceTimerRef.current = null;
    }
  };

  const bumpSequenceTimer = () => {
    if (sequenceTimerRef.current) {
      window.clearTimeout(sequenceTimerRef.current);
    }
    sequenceTimerRef.current = window.setTimeout(() => {
      resetSequence();
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (sequenceTimerRef.current) {
        window.clearTimeout(sequenceTimerRef.current);
      }
    };
  }, []);

  const handleNav = (page: PageId) => {
    navigate(page);
    setMobileMenuOpen(false);
  };

  // Discreet header sequence: tap DMG 5 times, then Contact 2 times to open private admin
  const handleDmgClick = () => {
    if (contactTapCountRef.current > 0) {
      dmgTapCountRef.current = 1;
      contactTapCountRef.current = 0;
    } else {
      dmgTapCountRef.current = Math.min(5, dmgTapCountRef.current + 1);
    }
    bumpSequenceTimer();
    handleNav('home');
  };

  const handleNavItemClick = (page: PageId) => {
    if (page === 'contact' && dmgTapCountRef.current >= 5) {
      contactTapCountRef.current += 1;
      if (contactTapCountRef.current >= 2) {
        resetSequence();
        handleNav('admin');
        return;
      }
      bumpSequenceTimer();
      handleNav('contact');
      return;
    }
    resetSequence();
    handleNav(page);
  };

  return (
    <header
      className={cn(
        'sticky z-40 w-full transition-all duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
        isLiquid
          ? 'top-3 px-3 sm:px-6 pointer-events-none'
          : 'top-0 border-b border-subtle-ink surface-control-layer'
      )}
    >
      <div
        data-lg-reactive={isLiquid ? '' : undefined}
        className={cn(
          'mx-auto flex items-center justify-between gap-4 sm:gap-8 transition-all duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
          isLiquid
            ? 'pointer-events-auto h-14 max-w-5xl rounded-full px-4 sm:px-6 surface-control-layer liquid-lens-capsule liquid-lens-primary'
            : 'h-16 max-w-6xl px-4 sm:px-6 lg:px-8'
        )}
      >
        {/* Zone 1: Monochrome DMG monogram serving directly as Home button */}
        <motion.button
          type="button"
          onClick={handleDmgClick}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-2 -ml-1 text-primary-ink shrink-0 cursor-pointer focus-visible:outline-none hover:text-[var(--accent-primary)] transition-colors duration-200"
          aria-label="Diego Martinez — Home"
        >
          <DmgLogo className="h-7 w-auto text-current" />
        </motion.button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className={cn(
            'hidden md:flex items-center',
            isLiquid ? 'gap-1.5' : isM3 ? 'gap-2' : 'gap-7'
          )}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavItemClick(item.id)}
                className={cn(
                  'relative z-10 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.96] cursor-pointer',
                  isLiquid
                    ? 'px-3.5 py-1.5 rounded-full'
                    : isM3
                      ? 'px-3.5 py-1.5 rounded-2xl'
                      : 'py-1.5',
                  isActive
                    ? isM3
                      ? 'text-[var(--accent-primary)] font-semibold'
                      : 'text-primary-ink font-semibold'
                    : 'text-secondary-ink hover:text-primary-ink'
                )}
              >
                {t.nav[item.key]}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={archMotion.navIndicatorTransition}
                    className={cn(
                      isLiquid
                        ? 'absolute inset-0 -z-10 rounded-full liquid-droplet-pill'
                        : isM3
                          ? 'absolute inset-0 -z-10 rounded-full bg-accent-soft'
                          : 'absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[var(--accent-primary)]'
                    )}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="crystal"
            size="sm"
            onClick={() => setStudioOpen(true)}
            aria-label={t.nav.customize}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{t.nav.customize}</span>
          </Button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full border border-subtle-ink text-primary-ink hover:bg-accent-soft transition-all duration-200 active:scale-[0.94] cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileMenuOpen ? 'close' : 'open'}
                initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center justify-center"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            variants={archMotion.drawerVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={archMotion.drawerTransition}
            aria-label="Mobile navigation"
            className={cn(
              'md:hidden px-4 py-3 flex flex-wrap gap-2 pointer-events-auto',
              isLiquid
                ? 'mx-auto mt-2 max-w-5xl rounded-3xl surface-control-layer liquid-lens-capsule'
                : 'border-t border-subtle-ink bg-[var(--surface-elevated)]'
            )}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavItemClick(item.id)}
                  className={cn(
                    'px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.97] cursor-pointer min-h-[44px]',
                    isLiquid || (isM3 && isActive) ? 'rounded-full' : isM3 ? 'rounded-2xl' : 'rounded-xl',
                    isActive
                      ? isLiquid
                        ? 'liquid-droplet-pill font-semibold'
                        : 'crystal-cta'
                      : 'text-secondary-ink hover:text-primary-ink hover:bg-accent-soft'
                  )}
                >
                  {t.nav[item.key]}
                </button>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
