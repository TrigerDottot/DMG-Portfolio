import { Compass, ExternalLink, GitFork, Layers, Moon, SlidersHorizontal, Star, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { FLAGSHIP_PROJECTS } from '../data/portfolioData';
import { findRepoByHint, useGitHubRepos } from '../hooks/useGitHubRepos';
import type { SurfaceTheme } from '../lib/i18n';
import {
  getArchitectureMotion,
  getFrameLayoutTransition,
} from '../lib/themeMotion';
import { cn, formatDate } from '../lib/utils';
import { Button } from './ui/button';
import { CrystalIconTile } from './ui/CrystalIconTile';

const SURFACE_PILLS: { id: SurfaceTheme; shortLabel: string }[] = [
  { id: 'expressive-crystal', shortLabel: 'Expressive Crystal' },
  { id: 'frosted-glass', shortLabel: 'Frosted Glass' },
  { id: 'liquid-glass', shortLabel: 'Liquid Glass' },
  { id: 'm3-expressive', shortLabel: 'M3 Expressive' },
];

export function HomePage() {
  const {
    t,
    language,
    surfaceTheme,
    setSurfaceTheme,
    colorMode,
    toggleColorMode,
    toggleLanguage,
    navigate,
    setStudioOpen,
    siteSettings,
  } = useApp();

  const { repos: githubRepos } = useGitHubRepos();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const frameTransition = getFrameLayoutTransition(surfaceTheme);
  const isLiquid = surfaceTheme === 'liquid-glass';
  const isM3 = surfaceTheme === 'm3-expressive';
  const isCrystal = surfaceTheme === 'expressive-crystal';

  const activeThemeMeta = t.appearance.themes[surfaceTheme];

  const heroHeadline = language === 'es-MX' ? siteSettings.headlineEs : siteSettings.headlineEn;
  const heroLead = language === 'es-MX' ? siteSettings.bioEs : siteSettings.bioEn;
  const availability =
    language === 'es-MX' ? siteSettings.availabilityEs : siteSettings.availabilityEn;

  return (
    <div className="space-y-16 pb-16">
      {/* Split Hero Section */}
      <section className="pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <p className="text-xs sm:text-sm font-medium text-secondary-ink">
                {availability}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.06] text-primary-ink">
                {heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[62ch]">
                {heroLead}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                type="button"
                variant="crystal"
                size="lg"
                onClick={() => navigate('projects')}
              >
                <span>{t.hero.primaryCta}</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => navigate('contact')}
              >
                <span>{t.hero.secondaryCta}</span>
              </Button>
              <a
                href="https://github.com/TrigerDottot"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-secondary-ink hover:text-primary-ink transition-colors duration-200 whitespace-nowrap"
              >
                <span>{t.hero.githubCta}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right Visual Anchor: Live Surface Showcase (Zero Static Images) */}
          <div className="lg:col-span-5 flex">
            <motion.div
              layout
              transition={frameTransition}
              className="surface-panel w-full p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-primary-ink">
                  <CrystalIconTile size="sm" tone="coral">
                    <Layers className="h-4 w-4" />
                  </CrystalIconTile>
                  <span>{t.hero.themePreviewLabel}</span>
                </div>
                <div
                  className={cn(
                    'flex items-center gap-1',
                    (isLiquid || isCrystal) &&
                      'p-1 rounded-full border border-subtle-ink bg-[var(--surface-elevated)]'
                  )}
                >
                  <button
                    type="button"
                    onClick={toggleColorMode}
                    className={cn(
                      'h-8 px-3 text-xs font-medium text-primary-ink inline-flex items-center gap-1.5 hover:bg-accent-soft transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer',
                      isLiquid || isCrystal
                        ? 'rounded-full'
                        : isM3
                          ? 'rounded-full border border-subtle-ink bg-[var(--surface-elevated)]'
                          : 'rounded-xl border border-subtle-ink bg-[var(--surface-elevated)]'
                    )}
                    aria-label="Toggle dark mode"
                  >
                    {colorMode === 'dark' ? (
                      <Sun className="h-3.5 w-3.5" />
                    ) : (
                      <Moon className="h-3.5 w-3.5" />
                    )}
                    <span>{colorMode === 'dark' ? t.appearance.light : t.appearance.dark}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className={cn(
                      'h-8 px-3 text-xs font-semibold text-primary-ink hover:bg-accent-soft transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer whitespace-nowrap',
                      isLiquid || isCrystal
                        ? 'rounded-full'
                        : isM3
                          ? 'rounded-full border border-subtle-ink bg-[var(--surface-elevated)]'
                          : 'rounded-xl border border-subtle-ink bg-[var(--surface-elevated)]'
                    )}
                  >
                    {language === 'en' ? 'ES-MX' : 'EN'}
                  </button>
                </div>
              </div>

              {/* Active Surface Specimen Frame */}
              <div className="space-y-3">
                <div
                  className={cn(
                    'p-4 sm:p-5 space-y-3 border border-subtle-ink transition-all duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
                    isLiquid
                      ? 'rounded-3xl bg-[var(--surface-elevated)]'
                      : isM3
                        ? 'rounded-3xl bg-[var(--surface-elevated)]'
                        : 'rounded-2xl bg-[var(--surface-elevated)]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                    <span>{t.appearance.surfaceLabel}</span>
                    <span className="font-semibold text-accent-ink">
                      {colorMode === 'dark' ? t.appearance.dark : t.appearance.light}
                    </span>
                  </div>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${surfaceTheme}-${colorMode}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-1.5"
                    >
                      <div className="font-display text-lg sm:text-xl font-bold text-primary-ink">
                        {activeThemeMeta.name}
                      </div>
                      <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed">
                        {activeThemeMeta.desc}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('about')}
                    className={cn(
                      'p-3.5 text-left border border-subtle-ink transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer flex flex-col gap-2.5',
                      isLiquid || isM3
                        ? 'rounded-3xl bg-[var(--surface-elevated)] hover:bg-accent-soft'
                        : 'rounded-2xl bg-[var(--surface-elevated)] hover:brightness-105'
                    )}
                  >
                    <CrystalIconTile size="sm" tone="teal">
                      <Compass className="h-4 w-4" />
                    </CrystalIconTile>
                    <div>
                      <div className="font-display text-sm font-bold text-primary-ink">
                        {t.nav.about}
                      </div>
                      <div className="text-xs text-muted-ink truncate">
                        {t.hero.metrics.platformsValue}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStudioOpen(true)}
                    className={cn(
                      'p-3.5 text-left border border-subtle-ink transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer flex flex-col gap-2.5',
                      isLiquid || isM3
                        ? 'rounded-3xl bg-[var(--surface-elevated)] hover:bg-accent-soft'
                        : 'rounded-2xl bg-[var(--surface-elevated)] hover:brightness-105'
                    )}
                  >
                    <CrystalIconTile size="sm" tone="coral">
                      <SlidersHorizontal className="h-4 w-4" />
                    </CrystalIconTile>
                    <div>
                      <div className="font-display text-sm font-bold text-primary-ink">
                        {t.nav.customize}
                      </div>
                      <div className="text-xs text-muted-ink truncate">
                        {activeThemeMeta.name}
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 4-Theme Interactive Toggle Strip */}
              <div
                className={cn(
                  'grid grid-cols-2 gap-2',
                  (isLiquid || isCrystal || isM3) &&
                    'p-1.5 rounded-3xl border border-subtle-ink bg-[var(--surface-elevated)]'
                )}
              >
                {SURFACE_PILLS.map((theme) => {
                  const active = surfaceTheme === theme.id;
                  const pillRadius =
                    isLiquid || isCrystal
                      ? 'rounded-full'
                      : isM3
                        ? active
                          ? 'rounded-full'
                          : 'rounded-2xl'
                        : 'rounded-xl';
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSurfaceTheme(theme.id)}
                      className={cn(
                        'relative z-10 px-3 py-2 text-xs font-semibold transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] whitespace-nowrap truncate cursor-pointer',
                        pillRadius,
                        active
                          ? isLiquid
                            ? 'text-primary-ink'
                            : 'text-[var(--accent-primary-fg)]'
                          : isLiquid || isCrystal
                            ? 'text-secondary-ink hover:text-primary-ink'
                            : 'border border-subtle-ink bg-[var(--surface-elevated)] text-secondary-ink hover:text-primary-ink'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-theme-pill"
                          transition={archMotion.navIndicatorTransition}
                          className={cn(
                            'absolute inset-0 -z-10',
                            pillRadius,
                            isLiquid ? 'liquid-droplet-pill' : 'crystal-cta'
                          )}
                        />
                      )}
                      <span>{theme.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Full-Width 4-Column Capability Strip below Hero Split */}
        <motion.div
          layout
          transition={frameTransition}
          className="mt-10 surface-panel p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-[var(--surface-border-subtle)]"
        >
          <div className="pt-2 sm:pt-0 sm:pr-4">
            <div className="text-xs text-muted-ink">{t.hero.metrics.platformsLabel}</div>
            <div className="mt-1 font-display text-base font-semibold text-primary-ink tabular-nums">
              {t.hero.metrics.platformsValue}
            </div>
          </div>
          <div className="pt-4 sm:pt-0 sm:px-4">
            <div className="text-xs text-muted-ink">{t.hero.metrics.focusLabel}</div>
            <div className="mt-1 font-display text-base font-semibold text-primary-ink tabular-nums">
              {t.hero.metrics.focusValue}
            </div>
          </div>
          <div className="pt-4 sm:pt-0 sm:px-4">
            <div className="text-xs text-muted-ink">{t.hero.metrics.qaLabel}</div>
            <div className="mt-1 font-display text-base font-semibold text-primary-ink tabular-nums">
              {t.hero.metrics.qaValue}
            </div>
          </div>
          <div className="pt-4 sm:pt-0 sm:pl-4">
            <div className="text-xs text-muted-ink">{t.hero.metrics.locationLabel}</div>
            <div className="mt-1 font-display text-base font-semibold text-primary-ink tabular-nums">
              {t.hero.metrics.locationValue}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Selected Flagship Builds Preview */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary-ink">
              {t.projects.featuredHeading}
            </h2>
            <p className="mt-1 text-sm text-secondary-ink">{t.projects.subtitle}</p>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('projects')}>
            <span>{t.hero.primaryCta}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FLAGSHIP_PROJECTS.map((proj, idx) => {
            const liveRepo = findRepoByHint(githubRepos, proj.repoHint);
            return (
              <motion.article
                key={proj.id}
                variants={archMotion.cardVariants}
                initial="initial"
                animate="animate"
                transition={archMotion.cardTransition(idx)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => navigate('projects')}
                className="surface-panel p-6 flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-ink">
                    <span>{proj.category}</span>
                    {proj.activeFocus && (
                      <span className="font-semibold text-accent-ink">
                        {t.projects.activeFocusLabel}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-primary-ink">{proj.title}</h3>
                  <p className="text-sm font-medium text-secondary-ink">
                    {language === 'es-MX' ? proj.subtitleEs : proj.subtitleEn}
                  </p>
                  <p className="text-sm text-muted-ink leading-relaxed line-clamp-3">
                    {language === 'es-MX' ? proj.descriptionEs : proj.descriptionEn}
                  </p>
                </div>
                <div className="pt-4 border-t border-subtle-ink space-y-2">
                  {liveRepo && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-ink tabular-nums">
                      {liveRepo.language && (
                        <span className="font-mono font-semibold text-accent-ink">
                          {liveRepo.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{liveRepo.stargazersCount}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{liveRepo.forksCount}</span>
                      </span>
                      {liveRepo.updatedAt && (
                        <span>
                          {language === 'es-MX' ? 'Act.' : 'Updated'}{' '}
                          {formatDate(liveRepo.updatedAt, language)}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="text-xs font-mono text-secondary-ink truncate">
                    {proj.stack.slice(0, 4).join(', ')}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
