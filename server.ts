import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import type { ReadableStream as NodeReadableStream } from 'stream/web';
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

interface ReleaseAudioAsset {
  assetId: number;
  releaseTag: string;
  releaseName: string;
  fileName: string;
  downloadUrl: string;
  sizeBytes: number;
  contentType: string;
  publishedAt: string;
}

const releasesCache = new Map<string, CachedEntry<ReleaseAudioAsset[]>>();
const REPO_SLUG_REGEX = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const AUDIO_EXT_REGEX = /\.(mp3|m4a|wav|ogg)$/i;
const ALLOWED_AUDIO_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'raw.githubusercontent.com',
]);

function isAllowedAudioUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_AUDIO_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    if (parsed.username || parsed.password) return null;
    return parsed;
  } catch {
    return null;
  }
}

function inferAudioMimeType(urlPath: string, upstreamType: string | null): string {
  const clean = (upstreamType || '').split(';')[0].trim().toLowerCase();
  if (clean.startsWith('audio/')) return clean;
  const lower = urlPath.toLowerCase();
  if (lower.endsWith('.mp3')) return 'audio/mpeg';
  if (lower.endsWith('.m4a')) return 'audio/mp4';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.ogg')) return 'audio/ogg';
  return 'audio/mpeg';
}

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

  app.get('/api/github/releases', rateLimitAndAntiScrape, async (req: Request, res: Response) => {
    const rawRepo = String(req.query.repo || '').trim();
    if (!REPO_SLUG_REGEX.test(rawRepo)) {
      res.status(400).json({
        assets: [],
        repoSlug: rawRepo,
        source: 'fallback',
        notice: 'Invalid repository slug. Use owner/repo format.',
      });
      return;
    }

    const cacheKey = rawRepo.toLowerCase();
    const now = Date.now();
    const cached = releasesCache.get(cacheKey);
    if (cached && now - cached.fetchedAt < 2 * 60 * 1000) {
      res.json({ assets: cached.data, repoSlug: rawRepo, source: 'cached' });
      return;
    }

    try {
      const response = await fetch(
        `https://api.github.com/repos/${rawRepo}/releases?per_page=20`,
        { headers: buildGitHubHeaders() }
      );

      if (!response.ok) {
        if (cached) {
          res.json({ assets: cached.data, repoSlug: rawRepo, source: 'cached' });
          return;
        }
        res.status(response.status === 404 ? 404 : 502).json({
          assets: [],
          repoSlug: rawRepo,
          source: 'fallback',
          notice:
            response.status === 404
              ? `Repository "${rawRepo}" was not found or is private.`
              : `GitHub Releases API returned status ${response.status}.`,
        });
        return;
      }

      const releases = (await response.json()) as Array<Record<string, unknown>>;
      const assets: ReleaseAudioAsset[] = [];

      for (const release of releases) {
        if (release.draft) continue;
        const releaseTag = String(release.tag_name || '').slice(0, 80);
        const releaseName = String(release.name || releaseTag).slice(0, 120);
        const publishedAt = String(release.published_at || release.created_at || '');
        const rawAssets = Array.isArray(release.assets)
          ? (release.assets as Array<Record<string, unknown>>)
          : [];

        for (const asset of rawAssets) {
          const fileName = String(asset.name || '');
          const downloadUrl = String(asset.browser_download_url || '');
          const assetId = Number(asset.id || 0);
          if (!assetId || !AUDIO_EXT_REGEX.test(fileName) || !isAllowedAudioUrl(downloadUrl)) {
            continue;
          }
          assets.push({
            assetId,
            releaseTag,
            releaseName,
            fileName,
            downloadUrl,
            sizeBytes: Number(asset.size || 0),
            contentType: String(asset.content_type || ''),
            publishedAt,
          });
        }
      }

      releasesCache.set(cacheKey, { data: assets, fetchedAt: now });
      res.json({ assets, repoSlug: rawRepo, source: 'live' });
    } catch (error) {
      res.status(502).json({
        assets: [],
        repoSlug: rawRepo,
        source: 'fallback',
        notice: error instanceof Error ? error.message : 'Unable to reach GitHub Releases API',
      });
    }
  });

  app.get('/api/beats/audio', async (req: Request, res: Response) => {
    const rawUrl = String(req.query.url || '').trim();
    const initialUrl = isAllowedAudioUrl(rawUrl);
    if (!initialUrl) {
      res.status(400).json({ error: 'Only allowlisted HTTPS GitHub audio URLs are permitted.' });
      return;
    }

    const controller = new AbortController();
    req.on('close', () => controller.abort());

    const upstreamHeaders: Record<string, string> = {
      'User-Agent': 'DiegoMartinez-Portfolio-Server',
      Accept: 'audio/*,application/octet-stream;q=0.9,*/*;q=0.5',
    };
    const rangeHeader = req.headers.range;
    if (typeof rangeHeader === 'string' && /^bytes=\d*-\d*$/.test(rangeHeader.trim())) {
      upstreamHeaders.Range = rangeHeader.trim();
    }

    try {
      let currentUrl: URL = initialUrl;
      let upstream: globalThis.Response | null = null;

      for (let hop = 0; hop < 5; hop += 1) {
        const resp = await fetch(currentUrl.toString(), {
          headers: upstreamHeaders,
          redirect: 'manual',
          signal: controller.signal,
        });

        if (resp.status >= 300 && resp.status < 400) {
          const loc = resp.headers.get('location');
          if (!loc) {
            res.status(502).json({ error: 'Upstream redirect missing Location header.' });
            return;
          }
          const resolved = new URL(loc, currentUrl);
          const validated = isAllowedAudioUrl(resolved.toString());
          if (!validated) {
            res.status(403).json({ error: 'Redirect target is not on the audio host allowlist.' });
            return;
          }
          currentUrl = validated;
          continue;
        }

        upstream = resp;
        break;
      }

      if (!upstream) {
        res.status(502).json({ error: 'Too many redirects fetching audio asset.' });
        return;
      }

      if (!upstream.ok && upstream.status !== 206) {
        res.status(upstream.status === 404 ? 404 : 502).json({
          error: `Upstream audio host returned status ${upstream.status}.`,
        });
        return;
      }

      const contentType = inferAudioMimeType(initialUrl.pathname, upstream.headers.get('content-type'));
      res.status(upstream.status);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Accept-Ranges', upstream.headers.get('accept-ranges') || 'bytes');
      const contentLength = upstream.headers.get('content-length');
      if (contentLength) res.setHeader('Content-Length', contentLength);
      const contentRange = upstream.headers.get('content-range');
      if (contentRange) res.setHeader('Content-Range', contentRange);

      if (!upstream.body) {
        res.end();
        return;
      }

      const nodeStream = Readable.fromWeb(upstream.body as unknown as NodeReadableStream);
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(502).end();
        else res.end();
      });
      nodeStream.pipe(res);
    } catch (error) {
      if (controller.signal.aborted) return;
      res.status(502).json({
        error: error instanceof Error ? error.message : 'Unable to stream audio asset.',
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
