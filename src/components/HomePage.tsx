import { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Layers, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { FLAGSHIP_PROJECTS, STARTER_BLOG_POSTS } from '../data/portfolioData';
import type { SurfaceTheme } from '../lib/i18n';
import { db } from '../lib/firebase';
import {
  getArchitectureMotion,
  getFrameLayoutTransition,
} from '../lib/themeMotion';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { CrystalIconTile } from './ui/CrystalIconTile';

interface PreviewArticle {
  id: string;
  titleEn: string;
  titleEs: string;
  excerptEn: string;
  excerptEs: string;
  category: string;
  readTimeMin: number;
}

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
    siteSettings,
  } = useApp();

  const archMotion = getArchitectureMotion(surfaceTheme);
  const frameTransition = getFrameLayoutTransition(surfaceTheme);
  const isLiquid = surfaceTheme === 'liquid-glass';
  const isM3 = surfaceTheme === 'm3-expressive';
  const isCrystal = surfaceTheme === 'expressive-crystal';

  const [articles, setArticles] = useState<PreviewArticle[]>(
    STARTER_BLOG_POSTS.slice(0, 2).map((item) => ({
      id: item.slug,
      titleEn: item.titleEn,
      titleEs: item.titleEs,
      excerptEn: item.excerptEn,
      excerptEs: item.excerptEs,
      category: item.category,
      readTimeMin: item.readTimeMin,
    }))
  );

  useEffect(() => {
    let cancelled = false;
    async function loadRecentPosts() {
      try {
        const q = query(
          collection(db, 'blogPosts'),
          where('published', '==', true),
          orderBy('createdAt', 'desc'),
          limit(2)
        );
        const snap = await getDocs(q);
        if (!cancelled && !snap.empty) {
          setArticles(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                titleEn: String(data.titleEn || ''),
                titleEs: String(data.titleEs || ''),
                excerptEn: String(data.excerptEn || ''),
                excerptEs: String(data.excerptEs || ''),
                category: String(data.category || 'Engineering'),
                readTimeMin: Number(data.readTimeMin || 4),
              };
            })
          );
        }
      } catch {
        // Fallback to starter curated notes if Firestore has no published posts yet
      }
    }
    void loadRecentPosts();
    return () => {
      cancelled = true;
    };
  }, []);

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

          {/* Right Visual Anchor: Live Surface Showcase */}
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
                    isLiquid &&
                      'p-1 rounded-full surface-control-layer liquid-lens-capsule',
                    isCrystal &&
                      'p-1 rounded-full surface-control-layer'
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

              {/* AetherFiles Expressive Crystal Preview */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl overflow-hidden border border-subtle-ink bg-slate-900/5 aspect-[9/14] relative group">
                  <img
                    src="/assets/aistudio/expressive-crystal-sample_01fffca4.jpeg"
                    alt="AetherFiles Expressive Crystal Theme Studio"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-3">
                    <span className="text-[11px] font-medium text-white block truncate">
                      Expressive Crystal UI
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-subtle-ink bg-slate-900/5 aspect-[9/14] relative group">
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_80hijp80hijp80hi_4455e706.jpeg"
                    alt="AetherFiles Storage Telemetry Dashboard"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-3">
                    <span className="text-[11px] font-medium text-white block truncate">
                      AetherFiles Telemetry
                    </span>
                  </div>
                </div>
              </div>

              {/* 4-Theme Interactive Toggle Strip */}
              <div
                className={cn(
                  'grid grid-cols-2 gap-2',
                  isLiquid &&
                    'p-1.5 rounded-3xl surface-control-layer liquid-lens-capsule',
                  isCrystal &&
                    'p-1.5 rounded-3xl surface-control-layer',
                  isM3 &&
                    'p-1.5 rounded-3xl surface-control-layer'
                )}
              >
                {SURFACE_PILLS.map((theme) => {
                  const active = surfaceTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSurfaceTheme(theme.id)}
                      className={cn(
                        'relative z-10 px-3 py-2 text-xs font-semibold transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] whitespace-nowrap truncate cursor-pointer',
                        isLiquid || isCrystal
                          ? 'rounded-full'
                          : isM3
                            ? active
                              ? 'rounded-full'
                              : 'rounded-2xl'
                            : 'rounded-xl',
                        active
                          ? isLiquid
                            ? 'liquid-droplet-pill'
                            : 'crystal-cta'
                          : isLiquid || isCrystal
                            ? 'text-secondary-ink hover:text-primary-ink'
                            : 'border border-subtle-ink bg-[var(--surface-elevated)] text-secondary-ink hover:text-primary-ink'
                      )}
                    >
                      {theme.shortLabel}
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FLAGSHIP_PROJECTS.slice(0, 3).map((proj, idx) => (
            <motion.article
              key={proj.id}
              layout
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
              <div className="pt-4 border-t border-subtle-ink text-xs font-mono text-secondary-ink truncate">
                {proj.stack.slice(0, 4).join(', ')}
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Integrated Engineering Blog Preview */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary-ink">
              {t.blog.title}
            </h2>
            <p className="mt-1 text-sm text-secondary-ink">{t.blog.subtitle}</p>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('blog')}>
            <span>{t.nav.blog}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((post, idx) => (
            <motion.article
              key={post.id}
              layout
              variants={archMotion.cardVariants}
              initial="initial"
              animate="animate"
              transition={archMotion.cardTransition(idx)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => navigate('blog')}
              className="surface-panel p-6 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-ink tabular-nums">
                  <span>{post.category}</span>
                  <span>
                    {post.readTimeMin} {t.blog.minutesRead}
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-primary-ink">
                  {language === 'es-MX' ? post.titleEs : post.titleEn}
                </h3>
                <p className="text-sm text-secondary-ink leading-relaxed">
                  {language === 'es-MX' ? post.excerptEs : post.excerptEn}
                </p>
              </div>
              <span className="text-xs font-semibold text-accent-ink inline-flex items-center gap-1">
                {t.blog.readArticle}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
