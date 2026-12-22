import { useCallback, useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { normalizeBeatDoc, type BeatTrack } from '../lib/beats';
import { db } from '../lib/firebase';

const CACHE_KEY = 'dmg_beats_published_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedBeatsPayload {
  beats: BeatTrack[];
  fetchedAt: number;
}

const listeners = new Set<() => void>();
let memoryCache: CachedBeatsPayload | null = null;
let inflightPromise: Promise<BeatTrack[]> | null = null;

function readCachedBeats(): BeatTrack[] | null {
  const now = Date.now();
  if (memoryCache && now - memoryCache.fetchedAt < CACHE_TTL_MS) {
    return memoryCache.beats;
  }
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedBeatsPayload;
    if (parsed && Array.isArray(parsed.beats) && now - parsed.fetchedAt < CACHE_TTL_MS) {
      memoryCache = parsed;
      return parsed.beats;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeCachedBeats(beats: BeatTrack[]): void {
  const payload: CachedBeatsPayload = { beats, fetchedAt: Date.now() };
  memoryCache = payload;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

export function invalidateBeatsCache(): void {
  memoryCache = null;
  inflightPromise = null;
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((notify) => notify());
}

async function fetchPublishedBeats(): Promise<BeatTrack[]> {
  if (!db) return [];
  const cached = readCachedBeats();
  if (cached) return cached;

  if (!inflightPromise) {
    inflightPromise = (async () => {
      try {
        const q = query(
          collection(db!, 'beats'),
          where('published', '==', true),
          orderBy('displayOrder', 'asc'),
          limit(50)
        );
        const snap = await getDocs(q);
        const list = snap.docs
          .map((d) => normalizeBeatDoc(d.id, d.data() as Record<string, unknown>))
          .filter((track) => track.audioUrl.startsWith('https://'));
        writeCachedBeats(list);
        return list;
      } catch {
        // Composite index fallback: query strictly by published == true and sort in memory
        try {
          const fallbackQ = query(
            collection(db!, 'beats'),
            where('published', '==', true),
            limit(50)
          );
          const snap = await getDocs(fallbackQ);
          const list = snap.docs
            .map((d) => normalizeBeatDoc(d.id, d.data() as Record<string, unknown>))
            .filter((track) => track.audioUrl.startsWith('https://'))
            .sort((a, b) => a.displayOrder - b.displayOrder);
          writeCachedBeats(list);
          return list;
        } catch {
          return [];
        }
      } finally {
        inflightPromise = null;
      }
    })();
  }

  return inflightPromise;
}

export function useBeats() {
  const [beats, setBeats] = useState<BeatTrack[]>(() => readCachedBeats() || []);
  const [loading, setLoading] = useState<boolean>(() => Boolean(db) && !readCachedBeats());
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const onInvalidate = () => setVersion((v) => v + 1);
    listeners.add(onInvalidate);
    return () => {
      listeners.delete(onInvalidate);
    };
  }, []);

  useEffect(() => {
    if (!db) {
      setBeats([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const cached = readCachedBeats();
    if (cached) {
      setBeats(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchPublishedBeats().then((list) => {
      if (!cancelled) {
        setBeats(list);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [version]);

  const refresh = useCallback(() => {
    invalidateBeatsCache();
  }, []);

  return { beats, loading, refresh };
}
