import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GITHUB_USERNAME = 'TrigerDottot';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedEntry<T> {
  data: T;
  fetchedAt: number;
}

interface GitHubRepoSummary {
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
  pushedAt: string;
  fork: boolean;
}

interface GitHubProfileSummary {
  login: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
  htmlUrl: string;
  publicRepos: number;
  followers: number;
  following: number;
  location: string | null;
}

let reposCache: CachedEntry<GitHubRepoSummary[]> | null = null;
let profileCache: CachedEntry<GitHubProfileSummary> | null = null;

const rateBucket = new Map<string, { count: number; resetAt: number }>();

function rateLimitAndAntiScrape(req: Request, res: Response, next: NextFunction) {
  const ua = String(req.headers['user-agent'] || '').toLowerCase();
  const blockedAgents = ['scrapy', 'python-requests', 'python-urllib', 'curl/', 'wget/', 'httpie', 'httpclient', 'go-http-client'];
  if (blockedAgents.some((bot) => ua.includes(bot))) {
    res.status(403).json({
      error: 'Automated scraping is restricted.',
      message: 'Please check the GitHub repository directly at https://github.com/TrigerDottot to inspect open-source code and documentation.',
    });
    return;
  }

  const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
  const now = Date.now();
  const existing = rateBucket.get(clientIp);
  if (!existing || now > existing.resetAt) {
    rateBucket.set(clientIp, { count: 1, resetAt: now + 60_000 });
  } else {
    existing.count += 1;
    if (existing.count > 90) {
      res.status(429).json({
        error: 'Too many requests',
        message: 'Rate limit reached. Please pause briefly or visit https://github.com/TrigerDottot directly.',
      });
      return;
    }
  }
  next();
}

function buildGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'DiegoMartinez-Portfolio-Server',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGitHubRepos(): Promise<{ repos: GitHubRepoSummary[]; source: 'live' | 'cached' }> {
  const now = Date.now();
  if (reposCache && now - reposCache.fetchedAt < CACHE_TTL_MS) {
    return { repos: reposCache.data, source: 'cached' };
  }

  const response = await fetch(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`,
    { headers: buildGitHubHeaders() }
  );

  if (!response.ok) {
    if (reposCache) {
      return { repos: reposCache.data, source: 'cached' };
    }
    throw new Error(`GitHub API responded with status ${response.status}`);
  }

  const HIDDEN_REPOS = new Set(['sistema-souvenirs']);
  const raw = (await response.json()) as Array<Record<string, unknown>>;
  const repos: GitHubRepoSummary[] = raw
    .filter((item) => !item.archived && !HIDDEN_REPOS.has(String(item.name || '').toLowerCase()))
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
      pushedAt: String(item.pushed_at || ''),
      fork: Boolean(item.fork),
    }));

  reposCache = { data: repos, fetchedAt: now };
  return { repos, source: 'live' };
}

async function fetchGitHubProfile(): Promise<{ profile: GitHubProfileSummary; source: 'live' | 'cached' }> {
  const now = Date.now();
  if (profileCache && now - profileCache.fetchedAt < CACHE_TTL_MS) {
    return { profile: profileCache.data, source: 'cached' };
  }

  const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
    headers: buildGitHubHeaders(),
  });

  if (!response.ok) {
    if (profileCache) {
      return { profile: profileCache.data, source: 'cached' };
    }
    throw new Error(`GitHub profile API responded with status ${response.status}`);
  }

  const item = (await response.json()) as Record<string, unknown>;
  const profile: GitHubProfileSummary = {
    login: String(item.login || GITHUB_USERNAME),
    name: item.name ? String(item.name) : null,
    bio: item.bio ? String(item.bio) : null,
    avatarUrl: String(item.avatar_url || ''),
    htmlUrl: String(item.html_url || `https://github.com/${GITHUB_USERNAME}`),
    publicRepos: Number(item.public_repos || 0),
    followers: Number(item.followers || 0),
    following: Number(item.following || 0),
    location: item.location ? String(item.location) : null,
  };

  profileCache = { data: profile, fetchedAt: now };
  return { profile, source: 'live' };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/github/repos', rateLimitAndAntiScrape, async (_req: Request, res: Response) => {
    try {
      const result = await fetchGitHubRepos();
      res.json(result);
    } catch (error) {
      res.status(200).json({
        repos: [],
        source: 'fallback',
        notice: error instanceof Error ? error.message : 'Unable to reach GitHub API',
      });
    }
  });

  app.get('/api/github/profile', rateLimitAndAntiScrape, async (_req: Request, res: Response) => {
    try {
      const result = await fetchGitHubProfile();
      res.json(result);
    } catch (error) {
      res.status(200).json({
        profile: {
          login: GITHUB_USERNAME,
          name: 'Diego Martinez',
          bio: 'Computer Systems Engineer | Full Stack, Android & QA Developer',
          avatarUrl: '',
          htmlUrl: `https://github.com/${GITHUB_USERNAME}`,
          publicRepos: 0,
          followers: 0,
          following: 0,
          location: 'Hermosillo, Sonora, Mexico',
        },
        source: 'fallback',
        notice: error instanceof Error ? error.message : 'Unable to reach GitHub API',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist', 'index.html'));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1d', index: false }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
