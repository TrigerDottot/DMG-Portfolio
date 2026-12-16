import { useEffect, useMemo, useState } from 'react';
import { Code2, Cpu, ExternalLink, GitFork, ShieldCheck, Smartphone, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import {
  FLAGSHIP_PROJECTS,
  type FlagshipProject,
  type ProjectCategory,
} from '../data/portfolioData';
import { db } from '../lib/firebase';
import { getArchitectureMotion, getFrameLayoutTransition } from '../lib/themeMotion';
import { formatDate, isSafeUrl } from '../lib/utils';
import { AudioVisualizerCanvas } from './AudioVisualizerCanvas';
import { Button } from './ui/button';
import { CrystalIconTile } from './ui/CrystalIconTile';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  fork: boolean;
}

interface GitHubProfile {
  login: string;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
}

export function ProjectsPage() {
  const { t, language, surfaceTheme } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const frameTransition = getFrameLayoutTransition(surfaceTheme);

  const [selectedProject, setSelectedProject] = useState<FlagshipProject | null>(null);

  const [customProjects, setCustomProjects] = useState<FlagshipProject[]>([]);
  const [githubRepos, setGithubRepos] = useState<GitHubRepo[]>([]);
  const [githubProfile, setGithubProfile] = useState<GitHubProfile | null>(null);
  const [githubLoading, setGithubLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchJsonIfAvailable<T>(url: string): Promise<T | null> {
      try {
        const res = await fetch(url);
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return null;
        return (await res.json()) as T;
      } catch {
        return null;
      }
    }

    async function loadGithubAndCustom() {
      try {
        const [proxyRepos, proxyProfile] = await Promise.all([
          fetchJsonIfAvailable<{ repos?: GitHubRepo[] }>('/api/github/repos'),
          fetchJsonIfAvailable<{ profile?: GitHubProfile }>('/api/github/profile'),
        ]);

        let resolvedRepos = Array.isArray(proxyRepos?.repos) ? proxyRepos.repos : null;
        let resolvedProfile = proxyProfile?.profile ?? null;

        // Static hosting fallback (e.g. GitHub Pages) when /api/github/* proxy is unavailable
        if (!resolvedRepos || !resolvedProfile) {
          const [directRepos, directProfile] = await Promise.all([
            resolvedRepos
              ? Promise.resolve(null)
              : fetchJsonIfAvailable<Array<Record<string, unknown>>>(
                  'https://api.github.com/users/TrigerDottot/repos?sort=updated&per_page=30'
                ),
            resolvedProfile
              ? Promise.resolve(null)
              : fetchJsonIfAvailable<Record<string, unknown>>(
                  'https://api.github.com/users/TrigerDottot'
                ),
          ]);

          if (!resolvedRepos && Array.isArray(directRepos)) {
            resolvedRepos = directRepos
              .filter(
                (item) =>
                  !item.archived &&
                  String(item.name || '').toLowerCase() !== 'sistema-souvenirs'
              )
              .map((item) => ({
                id: Number(item.id || 0),
                name: String(item.name || ''),
                fullName: String(item.full_name || ''),
                description: item.description ? String(item.description) : null,
                htmlUrl: String(item.html_url || ''),
                homepage: item.homepage ? String(item.homepage) : null,
                language: item.language ? String(item.language) : null,
                topics: Array.isArray(item.topics) ? item.topics.map(String) : [],
                stargazersCount: Number(item.stargazers_count || 0),
                forksCount: Number(item.forks_count || 0),
                updatedAt: String(item.updated_at || ''),
                fork: Boolean(item.fork),
              }));
          }

          if (!resolvedProfile && directProfile && directProfile.login) {
            resolvedProfile = {
              login: String(directProfile.login || 'TrigerDottot'),
              publicRepos: Number(directProfile.public_repos || 0),
              followers: Number(directProfile.followers || 0),
              htmlUrl: String(directProfile.html_url || 'https://github.com/TrigerDottot'),
            };
          }
        }

        if (!cancelled && resolvedRepos) {
          setGithubRepos(resolvedRepos);
        }
        if (!cancelled && resolvedProfile) {
          setGithubProfile(resolvedProfile);
        }
      } catch {
        // Keep flagship projects visible even if GitHub is offline
      } finally {
        if (!cancelled) setGithubLoading(false);
      }

      if (!db) return;

      try {
        const q = query(
          collection(db, 'portfolioProjects'),
          orderBy('displayOrder', 'asc'),
          limit(24)
        );
        const snap = await getDocs(q);
        if (!cancelled && !snap.empty) {
          setCustomProjects(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                title: String(data.title || ''),
                repoHint: String(data.repoName || ''),
                activeFocus: Boolean(data.featured),
                category: (data.category as ProjectCategory) || 'Full Stack & Web',
                subtitleEn: String(data.subtitleEn || ''),
                subtitleEs: String(data.subtitleEs || ''),
                descriptionEn: String(data.descriptionEn || ''),
                descriptionEs: String(data.descriptionEs || ''),
                highlightsEn: Array.isArray(data.highlightsEn)
                  ? data.highlightsEn.map(String)
                  : [],
                highlightsEs: Array.isArray(data.highlightsEs)
                  ? data.highlightsEs.map(String)
                  : [],
                stack: Array.isArray(data.stack) ? data.stack.map(String) : [],
                githubUrl: String(data.githubUrl || 'https://github.com/TrigerDottot'),
              };
            })
          );
        }
      } catch {
        // Firestore custom projects optional
      }
    }

    void loadGithubAndCustom();
    return () => {
      cancelled = true;
    };
  }, []);

  const allFlagship = useMemo(
    () => [...FLAGSHIP_PROJECTS, ...customProjects],
    [customProjects]
  );

  const visibleGithubRepos = useMemo(
    () => githubRepos.filter((repo) => repo.name.toLowerCase() !== 'sistema-souvenirs'),
    [githubRepos]
  );

  return (
    <div className="space-y-12 pb-16 pt-8 sm:pt-12">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-ink">
            {t.projects.title}
          </h1>
          <p className="text-base text-secondary-ink leading-relaxed">{t.projects.subtitle}</p>
        </div>

        {githubProfile && (
          <a
            href={isSafeUrl(githubProfile.htmlUrl) ? githubProfile.htmlUrl : 'https://github.com/TrigerDottot'}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-panel px-5 py-3.5 inline-flex items-center gap-4 text-sm font-medium text-primary-ink hover:brightness-105 shrink-0"
          >
            <div>
              <div className="text-xs text-muted-ink">@{githubProfile.login}</div>
              <div className="font-display font-bold tabular-nums">
                {githubProfile.publicRepos} {language === 'es-MX' ? 'Repos Públicos' : 'Public Repos'}
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-accent-ink" />
          </a>
        )}
      </section>

      {/* Flagship Case Studies with smooth <= 0.3s ease-out / M3E spring resize */}
      <motion.section layout transition={frameTransition} className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-primary-ink">
          {t.projects.featuredHeading}
        </h2>

        <motion.div
          layout
          transition={frameTransition}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {allFlagship.map((proj, idx) => {
                const CategoryIcon =
                  proj.category === 'Android & Mobile'
                    ? Smartphone
                    : proj.category === 'Rust & Desktop'
                      ? Cpu
                      : proj.category === 'QA & Automation'
                        ? ShieldCheck
                        : Code2;
                return (
                <motion.article
                  key={proj.id}
                  layout
                  variants={archMotion.cardVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={archMotion.cardTransition(idx)}
                  className="surface-panel p-6 sm:p-7 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 text-xs text-muted-ink">
                        <CrystalIconTile
                          size="sm"
                          tone={proj.category === 'Android & Mobile' ? 'coral' : 'teal'}
                        >
                          <CategoryIcon className="h-4 w-4" />
                        </CrystalIconTile>
                        <span>{proj.category}</span>
                        {proj.activeFocus && (
                          <span className="font-semibold text-accent-ink">
                            {t.projects.activeFocusLabel}
                          </span>
                        )}
                      </div>
                      {isSafeUrl(proj.githubUrl) && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-secondary-ink hover:text-primary-ink inline-flex items-center gap-1 transition-colors duration-200"
                        >
                          <span>GitHub</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-bold text-primary-ink">
                        {proj.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-accent-ink">
                        {language === 'es-MX' ? proj.subtitleEs : proj.subtitleEn}
                      </p>
                    </div>

                    <p className="text-sm text-secondary-ink leading-relaxed">
                      {language === 'es-MX' ? proj.descriptionEs : proj.descriptionEn}
                    </p>

                    {/* Interactive Audio Visualizer Demo inside Visualizer App */}
                    {proj.hasInteractiveVisualizer && <AudioVisualizerCanvas />}
                  </div>

                  <div className="space-y-4 pt-4 border-t border-subtle-ink">
                    <div className="text-xs font-mono text-secondary-ink leading-relaxed">
                      {proj.stack.join(', ')}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <Button
                        type="button"
                        variant="crystal"
                        size="sm"
                        onClick={() => setSelectedProject(proj)}
                      >
                        {t.projects.inspectDetails}
                      </Button>
                    </div>
                  </div>
                </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
      </motion.section>

      {/* Auto-Fetched GitHub Repositories with smooth <= 0.3s ease-out / M3E spring resize */}
      <motion.section layout transition={frameTransition} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-primary-ink">
            {t.projects.githubHeading}
          </h2>
          <a
            href="https://github.com/TrigerDottot"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-accent-ink inline-flex items-center gap-1.5 hover:underline"
          >
            <span>github.com/TrigerDottot</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {githubLoading ? (
          <div className="surface-panel p-8 text-sm text-secondary-ink">
            {t.projects.githubLoading}
          </div>
        ) : visibleGithubRepos.length === 0 ? (
          <motion.div
            layout
            transition={frameTransition}
            className="surface-panel p-8 text-sm text-secondary-ink"
          >
            {t.projects.githubEmpty}
          </motion.div>
        ) : (
          <motion.div
            layout
            transition={frameTransition}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {visibleGithubRepos.map((repo, idx) => (
                <motion.a
                  key={repo.id}
                  layout
                  variants={archMotion.cardVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={archMotion.cardTransition(idx)}
                  whileHover={{ y: -3 }}
                  href={isSafeUrl(repo.htmlUrl) ? repo.htmlUrl : 'https://github.com/TrigerDottot'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="surface-panel p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-ink tabular-nums">
                      <span className="font-mono font-semibold text-accent-ink">
                        {repo.language || 'Code'}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5" />
                          {repo.stargazersCount}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3.5 w-3.5" />
                          {repo.forksCount}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-display text-lg font-bold text-primary-ink truncate">
                      {repo.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed line-clamp-3">
                      {repo.description ||
                        (language === 'es-MX'
                          ? 'Repositorio público de ingeniería en GitHub.'
                          : 'Public software engineering repository on GitHub.')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-subtle-ink flex items-center justify-between gap-2 text-xs text-muted-ink">
                    <span className="truncate">
                      {repo.topics.length > 0
                        ? repo.topics.slice(0, 3).join(', ')
                        : formatDate(repo.updatedAt, language)}
                    </span>
                    <span className="font-semibold text-primary-ink shrink-0 inline-flex items-center gap-1">
                      {t.projects.githubViewRepo}
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </motion.a>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </motion.section>

      {/* Project Detail Dialog */}
      <Dialog
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null);
        }}
      >
        {selectedProject && (
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <div className="text-xs font-medium text-accent-ink">
                {selectedProject.category}
              </div>
              <DialogTitle>{selectedProject.title}</DialogTitle>
              <DialogDescription>
                {language === 'es-MX'
                  ? selectedProject.subtitleEs
                  : selectedProject.subtitleEn}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-5 space-y-5">
              <p className="text-sm text-secondary-ink leading-relaxed">
                {language === 'es-MX'
                  ? selectedProject.descriptionEs
                  : selectedProject.descriptionEn}
              </p>

              <div className="space-y-2.5">
                <h4 className="font-display text-sm font-bold text-primary-ink">
                  {t.projects.architectureHighlights}
                </h4>
                <ul className="space-y-2 text-sm text-secondary-ink">
                  {(language === 'es-MX'
                    ? selectedProject.highlightsEs
                    : selectedProject.highlightsEn
                  ).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full shrink-0 bg-[var(--accent-primary)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-3 border-t border-subtle-ink">
                <div className="text-xs font-semibold text-muted-ink">
                  {t.projects.stackLabel}
                </div>
                <div className="font-mono text-xs text-primary-ink leading-relaxed">
                  {selectedProject.stack.join(', ')}
                </div>
              </div>

              {isSafeUrl(selectedProject.githubUrl) && (
                <div className="pt-2">
                  <Button asChild variant="crystal">
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{t.projects.githubViewRepo}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
