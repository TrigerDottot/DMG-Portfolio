import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  ExternalLink,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import { invalidateBeatsCache } from '../hooks/useBeats';
import {
  BEAT_GENRES,
  DEFAULT_BEATS_REPO_SLUG,
  fetchGitHubReleaseAudioAssets,
  formatFileSize,
  isValidHttpsAudioUrl,
  isValidRepoSlug,
  normalizeBeatDoc,
  parseBeatFilename,
  type BeatGenre,
  type BeatTrack,
  type ReleaseAudioAsset,
} from '../lib/beats';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Language } from '../lib/i18n';
import { Button } from './ui/button';
import { Input, Switch } from './ui/controls';

interface AdminBeatsTabProps {
  userId: string;
  language: Language;
  onNotice: (message: string) => void;
}

interface BeatFormState {
  title: string;
  genre: BeatGenre;
  bpmText: string;
  audioUrl: string;
  displayOrder: string;
  published: boolean;
}

const EMPTY_FORM: BeatFormState = {
  title: '',
  genre: 'Trap',
  bpmText: '',
  audioUrl: '',
  displayOrder: '1',
  published: true,
};

export function AdminBeatsTab({ userId, language, onNotice }: AdminBeatsTabProps) {
  const es = language === 'es-MX';

  const [beats, setBeats] = useState<BeatTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // GitHub Releases config & sync
  const [repoSlug, setRepoSlug] = useState(DEFAULT_BEATS_REPO_SLUG);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [discoveredAssets, setDiscoveredAssets] = useState<ReleaseAudioAsset[] | null>(null);
  const [selectedAssetIds, setSelectedAssetIds] = useState<Set<number>>(new Set());

  // Manual add / edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BeatFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  // Single inline preview audio
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const loadBeatsAndConfig = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      const [beatsSnap, configSnap] = await Promise.all([
        getDocs(query(collection(db, 'beats'), orderBy('displayOrder', 'asc'), limit(100))),
        getDoc(doc(db, 'beatsConfig', 'settings')),
      ]);

      const loaded = beatsSnap.docs.map((d) =>
        normalizeBeatDoc(d.id, d.data() as Record<string, unknown>)
      );
      setBeats(loaded);

      if (configSnap.exists()) {
        const stored = String(configSnap.data().repoSlug || '').trim();
        if (isValidRepoSlug(stored)) {
          setRepoSlug(stored);
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'beats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBeatsAndConfig();
  }, [loadBeatsAndConfig]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
    };
  }, []);

  const syncedAssetIds = useMemo(() => {
    const set = new Set<number>();
    for (const track of beats) {
      if (typeof track.releaseAssetId === 'number') {
        set.add(track.releaseAssetId);
      }
    }
    return set;
  }, [beats]);

  const nextOrder = useMemo(() => {
    if (beats.length === 0) return 1;
    return Math.min(999, Math.max(...beats.map((b) => b.displayOrder)) + 1);
  }, [beats]);

  const handleSaveRepoSlug = async () => {
    if (!db) return;
    const cleaned = repoSlug.trim();
    if (!isValidRepoSlug(cleaned)) {
      setSyncError(
        es
          ? 'Ingresa un repositorio público válido con formato usuario/repositorio.'
          : 'Enter a valid public GitHub repository in owner/repo format.'
      );
      return;
    }
    setBusy(true);
    setSyncError(null);
    try {
      await setDoc(doc(db, 'beatsConfig', 'settings'), {
        repoSlug: cleaned,
        updatedBy: userId,
        updatedAt: serverTimestamp(),
      });
      onNotice(es ? 'Repositorio de beats guardado.' : 'Beats repository saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'beatsConfig/settings');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncReleases = async () => {
    const cleaned = repoSlug.trim();
    if (!isValidRepoSlug(cleaned)) {
      setSyncError(
        es
          ? 'Ingresa un repositorio público válido con formato usuario/repositorio.'
          : 'Enter a valid public GitHub repository in owner/repo format.'
      );
      return;
    }

    setSyncing(true);
    setSyncError(null);
    const result = await fetchGitHubReleaseAudioAssets(cleaned);
    setSyncing(false);

    if (result.error) {
      setSyncError(result.error);
      setDiscoveredAssets(null);
      return;
    }

    setDiscoveredAssets(result.assets);
    const newIds = new Set<number>();
    for (const asset of result.assets) {
      if (!syncedAssetIds.has(asset.assetId)) {
        newIds.add(asset.assetId);
      }
    }
    setSelectedAssetIds(newIds);
  };

  const toggleAssetSelection = (assetId: number) => {
    setSelectedAssetIds((prev) => {
      const next = new Set(prev);
      if (next.has(assetId)) next.delete(assetId);
      else next.add(assetId);
      return next;
    });
  };

  const handleImportSelected = async () => {
    if (!db || !discoveredAssets) return;
    const toImport = discoveredAssets.filter(
      (a) => selectedAssetIds.has(a.assetId) && !syncedAssetIds.has(a.assetId)
    );
    if (toImport.length === 0) return;

    setBusy(true);
    try {
      let order = nextOrder;
      for (const asset of toImport) {
        const parsed = parseBeatFilename(asset.fileName);
        await addDoc(collection(db, 'beats'), {
          title: parsed.title,
          genre: parsed.genre,
          bpm: parsed.bpm,
          audioUrl: asset.downloadUrl.slice(0, 500),
          source: 'github-release',
          releaseAssetId: asset.assetId,
          releaseTag: asset.releaseTag.slice(0, 80),
          displayOrder: Math.min(999, order),
          published: true,
          ownerId: userId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        order += 1;
      }

      invalidateBeatsCache();
      setSelectedAssetIds(new Set());
      await loadBeatsAndConfig();
      onNotice(
        es
          ? `${toImport.length} pista(s) importada(s) desde GitHub Releases.`
          : `Imported ${toImport.length} track(s) from GitHub Releases.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'beats');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTrack = async (e: FormEvent) => {
    e.preventDefault();
    if (!db) return;
    setFormError(null);

    const title = form.title.trim().slice(0, 80);
    const audioUrl = form.audioUrl.trim();
    const rawBpm = form.bpmText.trim();
    let bpm: number | null = null;

    if (!title) {
      setFormError(es ? 'El título es obligatorio.' : 'Title is required.');
      return;
    }
    if (!isValidHttpsAudioUrl(audioUrl)) {
      setFormError(
        es
          ? 'La URL del audio debe iniciar con https://.'
          : 'Audio URL must be a valid https:// link.'
      );
      return;
    }
    if (rawBpm !== '') {
      const parsed = Number(rawBpm);
      if (!Number.isFinite(parsed) || parsed < 40 || parsed > 240) {
        setFormError(
          es ? 'El BPM debe estar entre 40 y 240.' : 'BPM must be between 40 and 240.'
        );
        return;
      }
      bpm = Math.round(parsed);
    }

    const orderValue = Math.max(
      0,
      Math.min(999, Math.round(Number(form.displayOrder) || nextOrder))
    );

    setBusy(true);
    try {
      if (editingId) {
        const current = beats.find((b) => b.id === editingId);
        await updateDoc(doc(db, 'beats', editingId), {
          title,
          genre: form.genre,
          bpm,
          audioUrl,
          source: current?.source || 'manual',
          releaseAssetId: current?.releaseAssetId ?? null,
          releaseTag: current?.releaseTag || '',
          displayOrder: orderValue,
          published: form.published,
          updatedAt: serverTimestamp(),
        });
        onNotice(es ? 'Pista actualizada.' : 'Track updated.');
      } else {
        await addDoc(collection(db, 'beats'), {
          title,
          genre: form.genre,
          bpm,
          audioUrl,
          source: 'manual',
          releaseAssetId: null,
          releaseTag: '',
          displayOrder: orderValue,
          published: form.published,
          ownerId: userId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        onNotice(es ? 'Pista agregada.' : 'Track added.');
      }

      invalidateBeatsCache();
      setEditingId(null);
      setForm({ ...EMPTY_FORM, displayOrder: String(orderValue + 1) });
      await loadBeatsAndConfig();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'beats');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublished = async (track: BeatTrack, published: boolean) => {
    if (!db) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'beats', track.id), {
        published,
        updatedAt: serverTimestamp(),
      });
      invalidateBeatsCache();
      setBeats((prev) => prev.map((b) => (b.id === track.id ? { ...b, published } : b)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `beats/${track.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    if (!db) return;
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= beats.length) return;
    const a = beats[index];
    const b = beats[targetIndex];
    const orderA = a.displayOrder === b.displayOrder ? index : a.displayOrder;
    const orderB = a.displayOrder === b.displayOrder ? targetIndex : b.displayOrder;

    setBusy(true);
    try {
      await Promise.all([
        updateDoc(doc(db, 'beats', a.id), { displayOrder: orderB, updatedAt: serverTimestamp() }),
        updateDoc(doc(db, 'beats', b.id), { displayOrder: orderA, updatedAt: serverTimestamp() }),
      ]);
      invalidateBeatsCache();
      await loadBeatsAndConfig();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'beats');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTrack = async (track: BeatTrack) => {
    if (!db) return;
    if (previewId === track.id && audioRef.current) {
      audioRef.current.pause();
      setPreviewId(null);
    }
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'beats', track.id));
      invalidateBeatsCache();
      await loadBeatsAndConfig();
      onNotice(es ? 'Pista eliminada.' : 'Track deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `beats/${track.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePreview = (track: BeatTrack) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (previewId === track.id) {
      audio.pause();
      setPreviewId(null);
      return;
    }
    audio.pause();
    audio.src = track.audioUrl;
    audio.currentTime = 0;
    setPreviewId(track.id);
    audio.play().catch(() => {
      setPreviewId(null);
      onNotice(es ? 'No se pudo reproducir la vista previa.' : 'Unable to play audio preview.');
    });
  };

  const startEdit = (track: BeatTrack) => {
    setEditingId(track.id);
    setFormError(null);
    setForm({
      title: track.title,
      genre: track.genre,
      bpmText: track.bpm !== null ? String(track.bpm) : '',
      audioUrl: track.audioUrl,
      displayOrder: String(track.displayOrder),
      published: track.published,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormError(null);
    setForm({ ...EMPTY_FORM, displayOrder: String(nextOrder) });
  };

  const newImportCount = discoveredAssets
    ? discoveredAssets.filter((a) => selectedAssetIds.has(a.assetId) && !syncedAssetIds.has(a.assetId))
        .length
    : 0;

  return (
    <div className="space-y-6">
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setPreviewId(null)}
        onError={() => setPreviewId(null)}
        className="hidden"
      />

      {/* GitHub Releases Sync Panel */}
      <section className="surface-panel p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-primary-ink">
              {es ? 'Sincronizar desde GitHub Releases' : 'Sync from GitHub Releases'}
            </h2>
            <p className="text-xs sm:text-sm text-secondary-ink">
              {es
                ? 'Sube archivos .mp3, .m4a, .wav o .ogg como assets en un Release público. Nombres opcionales: Titulo_Genero_142bpm.mp3.'
                : 'Attach .mp3, .m4a, .wav, or .ogg files to a public Release. Optional naming: Title_Genre_142bpm.mp3.'}
            </p>
          </div>
          {isValidRepoSlug(repoSlug) && (
            <a
              href={`https://github.com/${repoSlug.trim()}/releases`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-accent-ink inline-flex items-center gap-1 hover:underline"
            >
              <span>Releases</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            value={repoSlug}
            onChange={(e) => setRepoSlug(e.target.value)}
            placeholder="owner/repo (e.g. TrigerDottot/beats)"
            aria-label={es ? 'Repositorio público de beats' : 'Public beats repository slug'}
            className="font-mono text-xs sm:text-sm"
          />
          <div className="flex items-center gap-2 shrink-0">
            <Button type="button" variant="outline" onClick={handleSaveRepoSlug} disabled={busy}>
              <Check className="h-4 w-4" />
              <span>{es ? 'Guardar' : 'Save'}</span>
            </Button>
            <Button
              type="button"
              variant="crystal"
              onClick={handleSyncReleases}
              disabled={syncing || busy}
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? (es ? 'Buscando...' : 'Checking...') : es ? 'Sincronizar' : 'Sync Releases'}</span>
            </Button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {syncError && (
            <motion.p
              key="sync-error"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="text-xs font-medium text-rose-500"
              role="alert"
            >
              {syncError}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {discoveredAssets !== null && (
            <motion.div
              key="discovered-assets"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="border-t border-subtle-ink pt-4 space-y-3">
            {discoveredAssets.length === 0 ? (
              <p className="text-xs text-secondary-ink">
                {es
                  ? 'No se encontraron archivos de audio (.mp3, .m4a, .wav, .ogg) en los releases públicos.'
                  : 'No audio assets (.mp3, .m4a, .wav, .ogg) found in public releases.'}
              </p>
            ) : (
              <>
                <div className="divide-y divide-[var(--surface-border-subtle)] max-h-72 overflow-y-auto">
                  {discoveredAssets.map((asset) => {
                    const alreadySynced = syncedAssetIds.has(asset.assetId);
                    const parsed = parseBeatFilename(asset.fileName);
                    const checked = selectedAssetIds.has(asset.assetId);

                    return (
                      <label
                        key={asset.assetId}
                        className={`flex items-center justify-between gap-3 py-2.5 text-xs ${
                          alreadySynced ? 'opacity-65' : 'cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            disabled={alreadySynced}
                            checked={!alreadySynced && checked}
                            onChange={() => toggleAssetSelection(asset.assetId)}
                            className="h-4 w-4 accent-[var(--accent-primary)] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-primary-ink truncate">
                              {parsed.title}
                            </div>
                            <div className="text-muted-ink tabular-nums truncate">
                              {parsed.genre}
                              {parsed.bpm ? ` / ${parsed.bpm} BPM` : ''}
                              {asset.releaseTag ? ` / ${asset.releaseTag}` : ''}
                              {asset.sizeBytes > 0 ? ` / ${formatFileSize(asset.sizeBytes)}` : ''}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 font-medium ${
                            alreadySynced ? 'text-muted-ink' : 'text-accent-ink'
                          }`}
                        >
                          {alreadySynced ? (es ? 'Sincronizado' : 'Synced') : es ? 'Nuevo' : 'New'}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {newImportCount > 0 && (
                  <Button
                    type="button"
                    variant="crystal"
                    size="sm"
                    onClick={handleImportSelected}
                    disabled={busy}
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {es
                        ? `Importar ${newImportCount} nueva(s)`
                        : `Import ${newImportCount} new`}
                    </span>
                  </Button>
                )}
              </>
            )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Manual Track Form + Track List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveTrack}
          className="lg:col-span-5 surface-panel p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-primary-ink">
              {editingId
                ? es
                  ? 'Editar pista'
                  : 'Edit Track'
                : es
                  ? 'Agregar pista manual'
                  : 'Add Track Manually'}
            </h2>
            {editingId && (
              <Button type="button" variant="ghost" size="sm" onClick={cancelEdit}>
                {es ? 'Cancelar' : 'Cancel'}
              </Button>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-secondary-ink">
              {es ? 'Título' : 'Title'}
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Night Drive"
              maxLength={80}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary-ink">
                {es ? 'Género' : 'Genre'}
              </label>
              <select
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value as BeatGenre })}
                className="h-11 w-full rounded-xl border border-subtle-ink bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-primary-ink"
              >
                {BEAT_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary-ink">
                BPM ({es ? 'opcional' : 'optional'})
              </label>
              <Input
                type="number"
                min={40}
                max={240}
                value={form.bpmText}
                onChange={(e) => setForm({ ...form, bpmText: e.target.value })}
                placeholder="142"
                className="tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-secondary-ink">
              {es ? 'URL HTTPS del audio' : 'HTTPS Audio URL'}
            </label>
            <Input
              type="url"
              value={form.audioUrl}
              onChange={(e) => setForm({ ...form, audioUrl: e.target.value })}
              placeholder="https://github.com/TrigerDottot/beats/releases/download/..."
              maxLength={500}
              required
              className="font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-secondary-ink">
                {es ? 'Orden' : 'Order'}
              </label>
              <Input
                type="number"
                min={0}
                max={999}
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                className="tabular-nums"
              />
            </div>
            <label className="flex items-center justify-between gap-2 h-11 px-3 border-b border-subtle-ink cursor-pointer">
              <span className="text-xs font-semibold text-primary-ink">
                {es ? 'Publicado' : 'Published'}
              </span>
              <Switch
                checked={form.published}
                onCheckedChange={(checked) => setForm({ ...form, published: checked })}
              />
            </label>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-500" role="alert">
              {formError}
            </p>
          )}

          <Button type="submit" variant="crystal" disabled={busy}>
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>
              {editingId
                ? es
                  ? 'Guardar cambios'
                  : 'Save Changes'
                : es
                  ? 'Agregar pista'
                  : 'Add Track'}
            </span>
          </Button>
        </form>

        <section className="lg:col-span-7 surface-panel p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-primary-ink tabular-nums">
              {es ? 'Biblioteca de beats' : 'Beat Library'} ({beats.length})
            </h2>
          </div>

          {loading ? (
            <p className="text-sm text-secondary-ink">
              {es ? 'Cargando pistas...' : 'Loading tracks...'}
            </p>
          ) : beats.length === 0 ? (
            <p className="text-sm text-secondary-ink">
              {es
                ? 'Sin pistas todavía. Sincroniza desde GitHub Releases o agrega un enlace HTTPS directo.'
                : 'No tracks yet. Sync from GitHub Releases or add a direct HTTPS audio URL.'}
            </p>
          ) : (
            <div className="divide-y divide-[var(--surface-border-subtle)]">
              {beats.map((track, idx) => {
                const isPreviewing = previewId === track.id;
                return (
                  <div
                    key={track.id}
                    className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <Button
                        type="button"
                        variant={isPreviewing ? 'crystal' : 'secondary'}
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        onClick={() => handleTogglePreview(track)}
                        aria-label={isPreviewing ? 'Pause preview' : 'Play preview'}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={isPreviewing ? 'pause' : 'play'}
                            initial={{ opacity: 0, scale: 0.75 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.75 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex items-center justify-center"
                          >
                            {isPreviewing ? (
                              <Pause className="h-3.5 w-3.5" />
                            ) : (
                              <Play className="h-3.5 w-3.5" />
                            )}
                          </motion.span>
                        </AnimatePresence>
                      </Button>

                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold text-primary-ink truncate">
                          {track.title}
                        </div>
                        <div className="text-xs text-muted-ink tabular-nums">
                          {track.genre}
                          {track.bpm !== null ? ` / ${track.bpm} BPM` : ''}
                          {track.releaseTag ? ` / ${track.releaseTag}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Switch
                        checked={track.published}
                        onCheckedChange={(checked) => handleTogglePublished(track, checked)}
                        aria-label={es ? 'Publicar pista' : 'Publish track'}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={idx === 0 || busy}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Move track up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={idx === beats.length - 1 || busy}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Move track down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => startEdit(track)}
                        aria-label="Edit track"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={busy}
                        onClick={() => handleDeleteTrack(track)}
                        aria-label="Delete track"
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
