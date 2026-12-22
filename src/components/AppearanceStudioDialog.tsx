import { Check, Languages, Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import type { SurfaceTheme } from '../lib/i18n';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

const THEME_IDS: SurfaceTheme[] = [
  'expressive-crystal',
  'frosted-glass',
  'liquid-glass',
  'm3-expressive',
];

const THEME_SWATCHES: Record<SurfaceTheme, { bg: string; accent: string }> = {
  'expressive-crystal': { bg: 'from-[#cfe8ed] via-[#f5e4e2] to-[#bce4df]', accent: '#2c5f6b' },
  'frosted-glass': { bg: 'from-[#bfdbfe] via-[#ddd6fe] to-[#a5f3fc]', accent: '#2563eb' },
  'liquid-glass': { bg: 'from-[#e0f2fe] via-[#f1f5f9] to-[#d1fae5]', accent: '#0284c7' },
  'm3-expressive': { bg: 'from-[#c7d2fe] via-[#fed7e2] to-[#bae6fd]', accent: '#4338ca' },
};

export function AppearanceStudioDialog() {
  const {
    studioOpen,
    setStudioOpen,
    surfaceTheme,
    setSurfaceTheme,
    colorMode,
    setColorMode,
    uiEngine,
    setUiEngine,
    language,
    setLanguage,
    t,
  } = useApp();

  const isLiquid = surfaceTheme === 'liquid-glass';
  const isM3 = surfaceTheme === 'm3-expressive';
  const isCrystal = surfaceTheme === 'expressive-crystal';

  return (
    <Dialog open={studioOpen} onOpenChange={setStudioOpen}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{t.appearance.title}</DialogTitle>
          <DialogDescription>{t.appearance.subtitle}</DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          {/* Surface Architecture Switcher */}
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted-ink mb-3">
              {t.appearance.surfaceLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEME_IDS.map((id) => {
                const active = surfaceTheme === id;
                const info = t.appearance.themes[id];
                const swatch = THEME_SWATCHES[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSurfaceTheme(id)}
                    className={cn(
                      'flex items-start gap-3 p-3.5 border text-left transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] cursor-pointer',
                      isM3 ? (active ? 'rounded-3xl' : 'rounded-2xl') : 'rounded-2xl',
                      active
                        ? 'border-[var(--accent-primary)] bg-accent-soft shadow-sm'
                        : 'border-subtle-ink bg-[var(--surface-elevated)] hover:border-[var(--accent-primary)]/40'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br border border-white/60 flex items-center justify-center shadow-xs transition-transform duration-200',
                        active && 'scale-105',
                        swatch.bg
                      )}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {active ? (
                          <motion.span
                            key="check"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                            className="inline-flex items-center justify-center"
                          >
                            <Check className="h-4 w-4" style={{ color: swatch.accent }} />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="dot"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={{ duration: 0.14 }}
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: swatch.accent }}
                          />
                        )}
                      </AnimatePresence>
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-primary-ink leading-tight">
                        {info.name}
                      </div>
                      <p className="mt-1 text-xs text-secondary-ink leading-snug">
                        {info.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* UI Component Engine Switcher */}
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted-ink mb-2.5">
              {t.appearance.uiEngineLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['custom', 'shadcn', 'ui-sdk'] as const).map((engineId) => {
                const active = uiEngine === engineId;
                const info = t.appearance.uiEngines[engineId];
                return (
                  <button
                    key={engineId}
                    type="button"
                    onClick={() => setUiEngine(engineId)}
                    className={cn(
                      'flex flex-col items-start gap-0.5 p-3 border text-left transition-all duration-[200ms] active:scale-[0.98] cursor-pointer',
                      engineId === 'shadcn'
                        ? 'rounded-md'
                        : engineId === 'ui-sdk'
                          ? 'rounded-lg'
                          : 'rounded-2xl',
                      active
                        ? 'border-[var(--accent-primary)] bg-accent-soft shadow-xs'
                        : 'border-subtle-ink bg-[var(--surface-elevated)] hover:border-[var(--accent-primary)]/40'
                    )}
                  >
                    <span className="text-xs font-semibold text-primary-ink flex items-center gap-1.5">
                      <AnimatePresence initial={false}>
                        {active && (
                          <motion.span
                            key="engine-check"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                            className="inline-flex items-center"
                          >
                            <Check className="h-3.5 w-3.5 text-accent-ink shrink-0" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <span>{info.name}</span>
                    </span>
                    <span className="text-[11px] text-secondary-ink leading-snug">
                      {info.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Appearance Mode & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-ink mb-2.5">
                {t.appearance.modeLabel}
              </p>
              <div
                className={cn(
                  'grid grid-cols-2 gap-2 p-1 surface-control-layer',
                  isLiquid
                    ? 'rounded-full liquid-lens-capsule'
                    : isCrystal
                      ? 'rounded-full'
                      : isM3
                        ? 'rounded-3xl'
                        : 'rounded-2xl'
                )}
              >
                <button
                  type="button"
                  onClick={() => setColorMode('light')}
                  className={cn(
                    'flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer whitespace-nowrap',
                    isLiquid || isCrystal || (isM3 && colorMode === 'light')
                      ? 'rounded-full'
                      : isM3
                        ? 'rounded-2xl'
                        : 'rounded-xl',
                    colorMode === 'light'
                      ? isLiquid
                        ? 'liquid-droplet-pill'
                        : 'crystal-cta'
                      : 'text-secondary-ink hover:text-primary-ink'
                  )}
                >
                  <Sun className="h-4 w-4" />
                  <span>{t.appearance.light}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setColorMode('dark')}
                  className={cn(
                    'flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer whitespace-nowrap',
                    isLiquid || isCrystal || (isM3 && colorMode === 'dark')
                      ? 'rounded-full'
                      : isM3
                        ? 'rounded-2xl'
                        : 'rounded-xl',
                    colorMode === 'dark'
                      ? isLiquid
                        ? 'liquid-droplet-pill'
                        : 'crystal-cta'
                      : 'text-secondary-ink hover:text-primary-ink'
                  )}
                >
                  <Moon className="h-4 w-4" />
                  <span>{t.appearance.dark}</span>
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wide text-muted-ink mb-2.5">
                {t.appearance.languageLabel}
              </p>
              <div
                className={cn(
                  'grid grid-cols-2 gap-2 p-1 surface-control-layer',
                  isLiquid
                    ? 'rounded-full liquid-lens-capsule'
                    : isCrystal
                      ? 'rounded-full'
                      : isM3
                        ? 'rounded-3xl'
                        : 'rounded-2xl'
                )}
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer whitespace-nowrap',
                    isLiquid || isCrystal || (isM3 && language === 'en')
                      ? 'rounded-full'
                      : isM3
                        ? 'rounded-2xl'
                        : 'rounded-xl',
                    language === 'en'
                      ? isLiquid
                        ? 'liquid-droplet-pill'
                        : 'crystal-cta'
                      : 'text-secondary-ink hover:text-primary-ink'
                  )}
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>English</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('es-MX')}
                  className={cn(
                    'flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer whitespace-nowrap',
                    isLiquid || isCrystal || (isM3 && language === 'es-MX')
                      ? 'rounded-full'
                      : isM3
                        ? 'rounded-2xl'
                        : 'rounded-xl',
                    language === 'es-MX'
                      ? isLiquid
                        ? 'liquid-droplet-pill'
                        : 'crystal-cta'
                      : 'text-secondary-ink hover:text-primary-ink'
                  )}
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>Español MX</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-subtle-ink flex justify-end">
            <Button type="button" variant="crystal" onClick={() => setStudioOpen(false)}>
              {language === 'es-MX' ? 'Listo' : 'Done'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
