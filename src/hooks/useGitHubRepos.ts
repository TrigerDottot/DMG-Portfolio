import { useEffect, useState } from 'react';

export interface GitHubRepo {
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

export interface GitHubProfile {
  login: string;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
}

interface CachedGitHubPayload {
  timestamp: number;
  repos: GitHubRepo[];
  profile: GitHubProfile | null;
}

const CACHE_KEY = 'dmg_github_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;
const HIDDEN_REPOS = new Set(['sistema-souvenirs']);

function readCache(): CachedGitHubPayload | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedGitHubPayload;
    if (!parsed || typeof parsed.timestamp !== 'number' || !Array.isArray(parsed.repos)) {
      return null;
    }
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload: CachedGitHubPayload): void {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore sessionStorage quota/privacy failures
  }
}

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

export function findRepoByHint(repos: GitHubRepo[], hint: string): GitHubRepo | undefined {
  const normalized = hint.trim().toLowerCase();
  if (!normalized) return undefined;
  return repos.find((repo) => repo.name.toLowerCase() === normalized);
}

export function useGitHubRepos() {
  const [repos, setRepos] = useState<GitHubRepo[]>(() => readCache()?.repos ?? []);
  const [profile, setProfile] = useState<GitHubProfile | null>(() => readCache()?.profile ?? null);
  const [loading, setLoading] = useState<boolean>(() => !readCache());

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setRepos(cached.repos);
      setProfile(cached.profile);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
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
                  !HIDDEN_REPOS.has(String(item.name || '').toLowerCase())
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

        const safeRepos = (resolvedRepos ?? []).filter(
          (repo) => !HIDDEN_REPOS.has(repo.name.toLowerCase())
        );

        if (!cancelled) {
          if (resolvedRepos) {
            setRepos(safeRepos);
            writeCache({
              timestamp: Date.now(),
              repos: safeRepos,
              profile: resolvedProfile,
            });
          }
          if (resolvedProfile) {
            setProfile(resolvedProfile);
          }
        }
      } catch {
        // Keep flagship cards visible even if GitHub is offline or rate-limited
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { repos, profile, loading };
}
