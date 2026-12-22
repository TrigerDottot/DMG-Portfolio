export type BeatGenre = 'R&B' | 'Trap' | 'House' | 'Other';

export const BEAT_GENRES: BeatGenre[] = ['R&B', 'Trap', 'House', 'Other'];

export const DEFAULT_BEATS_REPO_SLUG = 'TrigerDottot/beats';

export interface BeatTrack {
  id: string;
  title: string;
  genre: BeatGenre;
  bpm: number | null;
  audioUrl: string;
  source: 'github-release' | 'manual';
  releaseAssetId: number | null;
  releaseTag: string;
  displayOrder: number;
  published: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReleaseAudioAsset {
  assetId: number;
  releaseTag: string;
  releaseName: string;
  fileName: string;
  downloadUrl: string;
  sizeBytes: number;
  contentType: string;
  publishedAt: string;
}

export interface ParsedBeatMetadata {
  title: string;
  genre: BeatGenre;
  bpm: number | null;
}

const REPO_SLUG_REGEX = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const AUDIO_EXT_REGEX = /\.(mp3|m4a|wav|ogg)$/i;
const GITHUB_RELEASE_HOST_SET = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'raw.githubusercontent.com',
]);

export function isValidRepoSlug(slug: string): boolean {
  return REPO_SLUG_REGEX.test(slug.trim());
}

export function isValidHttpsAudioUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isGitHubAudioUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === 'https:' &&
      GITHUB_RELEASE_HOST_SET.has(parsed.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}

const PROXY_UNAVAILABLE_KEY = 'dm_audio_proxy_unavailable';
let audioProxyUnavailableMem = false;

export function hasAudioProxyServer(): boolean {
  if (typeof window === 'undefined') return false;
  if (audioProxyUnavailableMem) return false;
  if (window.location.hostname.endsWith('.github.io')) return false;
  try {
    if (window.sessionStorage.getItem(PROXY_UNAVAILABLE_KEY) === '1') {
      audioProxyUnavailableMem = true;
      return false;
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
  return true;
}

export function markAudioProxyUnavailable(): void {
  audioProxyUnavailableMem = true;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(PROXY_UNAVAILABLE_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
  }
}

export function getProxiedAudioUrl(audioUrl: string): string {
  return `/api/beats/audio?url=${encodeURIComponent(audioUrl)}`;
}

function normalizeGenreToken(raw: string): BeatGenre | null {
  const compact = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (compact === 'rb' || compact === 'rnb' || compact === 'randb') return 'R&B';
  if (compact === 'trap') return 'Trap';
  if (compact === 'house') return 'House';
  if (compact === 'other') return 'Other';
  return null;
}

function humanizeTitle(raw: string): string {
  return raw
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

/**
 * Parses filenames such as "Night-Drive_Trap_142bpm.mp3" or "Velvet Rain_R&B_92.m4a".
 * Falls back gracefully to the cleaned filename stem when delimiters aren't present.
 */
export function parseBeatFilename(fileName: string): ParsedBeatMetadata {
  const stem = fileName.replace(AUDIO_EXT_REGEX, '').trim();
  const parts = stem
    .split('_')
    .map((p) => p.trim())
    .filter(Boolean);

  let title = humanizeTitle(stem) || 'Untitled Beat';
  let genre: BeatGenre = 'Other';
  let bpm: number | null = null;

  if (parts.length >= 2) {
    const remaining: string[] = [];
    for (const part of parts) {
      const bpmMatch = part.match(/^(\d{2,3})\s*(?:bpm)?$/i);
      if (bpmMatch && bpm === null) {
        const parsedBpm = Number(bpmMatch[1]);
        if (parsedBpm >= 40 && parsedBpm <= 240) {
          bpm = Math.round(parsedBpm);
          continue;
        }
      }
      const matchedGenre = normalizeGenreToken(part);
      if (matchedGenre && genre === 'Other') {
        genre = matchedGenre;
        continue;
      }
      remaining.push(part);
    }
    if (remaining.length > 0) {
      title = humanizeTitle(remaining.join(' ')) || title;
    }
  } else {
    const trailingBpm = stem.match(/(?:^|[\s-])(\d{2,3})\s*bpm$/i);
    if (trailingBpm) {
      const parsedBpm = Number(trailingBpm[1]);
      if (parsedBpm >= 40 && parsedBpm <= 240) {
        bpm = Math.round(parsedBpm);
        title = humanizeTitle(stem.slice(0, trailingBpm.index)) || title;
      }
    }
  }

  return { title, genre, bpm };
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function fetchGitHubReleaseAudioAssets(
  repoSlug: string
): Promise<{ assets: ReleaseAudioAsset[]; source: 'live' | 'cached' | 'direct'; error?: string }> {
  const cleaned = repoSlug.trim();
  if (!isValidRepoSlug(cleaned)) {
    return {
      assets: [],
      source: 'direct',
      error: 'Enter a valid public GitHub repository in owner/repo format.',
    };
  }

  // Prefer server proxy route when running full-stack (avoids browser GitHub API rate limits)
  if (hasAudioProxyServer()) {
    try {
      const proxyRes = await fetch(`/api/github/releases?repo=${encodeURIComponent(cleaned)}`, {
        headers: { Accept: 'application/json' },
      });
      const contentType = proxyRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await proxyRes.json()) as {
          assets?: ReleaseAudioAsset[];
          source?: 'live' | 'cached' | 'fallback';
          notice?: string;
        };
        if (proxyRes.ok && Array.isArray(data.assets)) {
          return {
            assets: data.assets,
            source: data.source === 'cached' ? 'cached' : 'live',
          };
        }
        if (proxyRes.status === 404 || proxyRes.status === 400) {
          return {
            assets: [],
            source: 'live',
            error: data.notice || `Repository "${cleaned}" could not be read.`,
          };
        }
      }
    } catch {
      // Static hosting — fall back to direct public GitHub API call
    }
  }

  try {
    const directRes = await fetch(`https://api.github.com/repos/${cleaned}/releases?per_page=20`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
    if (!directRes.ok) {
      return {
        assets: [],
        source: 'direct',
        error:
          directRes.status === 404
            ? `Repository "${cleaned}" was not found or is private.`
            : `GitHub API returned status ${directRes.status}.`,
      };
    }

    const releases = (await directRes.json()) as Array<Record<string, unknown>>;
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
        if (!assetId || !AUDIO_EXT_REGEX.test(fileName) || !isValidHttpsAudioUrl(downloadUrl)) {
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

    return { assets, source: 'direct' };
  } catch (err) {
    return {
      assets: [],
      source: 'direct',
      error: err instanceof Error ? err.message : 'Unable to reach GitHub Releases API.',
    };
  }
}

export function normalizeBeatDoc(id: string, data: Record<string, unknown>): BeatTrack {
  const rawGenre = String(data.genre || 'Other');
  const genre: BeatGenre = BEAT_GENRES.includes(rawGenre as BeatGenre)
    ? (rawGenre as BeatGenre)
    : 'Other';
  const rawBpm = data.bpm;
  const bpm =
    typeof rawBpm === 'number' && Number.isFinite(rawBpm) && rawBpm >= 40 && rawBpm <= 240
      ? Math.round(rawBpm)
      : null;

  return {
    id,
    title: String(data.title || 'Untitled Beat'),
    genre,
    bpm,
    audioUrl: String(data.audioUrl || ''),
    source: data.source === 'github-release' ? 'github-release' : 'manual',
    releaseAssetId:
      typeof data.releaseAssetId === 'number' && Number.isFinite(data.releaseAssetId)
        ? data.releaseAssetId
        : null,
    releaseTag: String(data.releaseTag || ''),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    published: Boolean(data.published),
    ownerId: String(data.ownerId || ''),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}
