import { useEffect, useRef, useState } from 'react';
import { ChevronUp, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { useBeats } from '../hooks/useBeats';
import { formatAudioTime } from '../lib/beats';
import { cn } from '../lib/utils';
import { Button } from './ui/button';

interface BeatProductionCardProps {
  title: string;
  detail: string;
}

export function BeatProductionCard({ title, detail }: BeatProductionCardProps) {
  const { t } = useApp();
  const { beats, loading } = useBeats();

  const [expanded, setExpanded] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAndReset = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setPlaying(false);
    setActiveId(null);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);
  };

  useEffect(() => {
    return () => {
      stopAndReset();
    };
  }, []);

  const handleToggleExpand = () => {
    if (expanded) {
      stopAndReset();
      setExpanded(false);
    } else {
      setExpanded(true);
    }
  };

  const handleToggleTrack = (trackId: string, audioUrl: string) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (activeId === trackId) {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        setAudioError(false);
        audio.play().then(
          () => setPlaying(true),
          () => {
            setPlaying(false);
            setAudioError(true);
          }
        );
      }
      return;
    }

    audio.pause();
    audio.src = audioUrl;
    audio.currentTime = 0;
    setActiveId(trackId);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);
    audio.play().then(
      () => setPlaying(true),
      () => {
        setPlaying(false);
        setAudioError(true);
      }
    );
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(value)) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const activeTrack = beats.find((b) => b.id === activeId) || null;

  return (
    <motion.div
      layout
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'rounded-2xl border border-subtle-ink bg-[var(--surface-elevated)] p-4 flex flex-col gap-3',
        expanded ? 'sm:col-span-3' : 'sm:col-span-1'
      )}
    >
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const nextDur = e.currentTarget.duration;
          setDuration(Number.isFinite(nextDur) ? nextDur : 0);
        }}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
        onError={() => {
          setPlaying(false);
          setAudioError(true);
        }}
        className="hidden"
      />

      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-primary-ink leading-snug">
            {title}
          </h3>
          {!loading && beats.length > 0 && (
            <span className="text-[11px] font-medium text-muted-ink tabular-nums shrink-0">
              {beats.length} {t.about.beatsTrackCount}
            </span>
          )}
        </div>
        <p className="text-xs text-secondary-ink leading-relaxed">{detail}</p>
      </div>

      <div className="pt-1 flex items-center justify-between gap-2 mt-auto">
        <Button
          type="button"
          variant={expanded ? 'secondary' : 'outline'}
          size="sm"
          onClick={handleToggleExpand}
          aria-expanded={expanded}
          className="h-8 px-3 text-xs"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>{t.about.beatsHideLabel}</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>{t.about.beatsPlayLabel}</span>
            </>
          )}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="beats-playlist"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-subtle-ink"
          >
            <div className="pt-3 space-y-3">
              {loading ? (
                <p className="text-xs text-secondary-ink py-2">{t.about.beatsLoading}</p>
              ) : beats.length === 0 ? (
                <p className="text-xs text-secondary-ink py-2">{t.about.beatsEmpty}</p>
              ) : (
                <div className="divide-y divide-[var(--surface-border-subtle)]">
                  {beats.map((track) => {
                    const isCurrent = activeId === track.id;
                    const isPlayingCurrent = isCurrent && playing;

                    return (
                      <div
                        key={track.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleToggleTrack(track.id, track.audioUrl)}
                            aria-label={
                              isPlayingCurrent ? `Pause ${track.title}` : `Play ${track.title}`
                            }
                            className={cn(
                              'h-8 w-8 rounded-full inline-flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer',
                              isCurrent
                                ? 'crystal-cta'
                                : 'bg-accent-soft text-accent-ink hover:brightness-105'
                            )}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.span
                                key={isPlayingCurrent ? 'pause' : 'play'}
                                initial={{ opacity: 0, scale: 0.75 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.75 }}
                                transition={{ duration: 0.14 }}
                                className="inline-flex items-center justify-center"
                              >
                                {isPlayingCurrent ? (
                                  <Pause className="h-3.5 w-3.5" />
                                ) : (
                                  <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
                                )}
                              </motion.span>
                            </AnimatePresence>
                          </button>

                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-primary-ink truncate flex items-center gap-2">
                              <span className="truncate">{track.title}</span>
                              {isPlayingCurrent && (
                                <span
                                  aria-hidden="true"
                                  className="inline-flex items-end gap-[2px] h-3 shrink-0 motion-reduce:hidden"
                                >
                                  <span className="dmg-eq-bar w-[2px] h-full bg-[var(--accent-primary)] rounded-full" />
                                  <span
                                    className="dmg-eq-bar w-[2px] h-full bg-[var(--accent-primary)] rounded-full"
                                    style={{ animationDelay: '160ms' }}
                                  />
                                  <span
                                    className="dmg-eq-bar w-[2px] h-full bg-[var(--accent-primary)] rounded-full"
                                    style={{ animationDelay: '320ms' }}
                                  />
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-[11px] sm:text-xs text-muted-ink tabular-nums shrink-0 whitespace-nowrap">
                          {track.genre}
                          {track.bpm !== null ? ` / ${track.bpm} BPM` : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <AnimatePresence initial={false}>
                {activeTrack && (
                  <motion.div
                    key="active-scrub-bar"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2 border-t border-subtle-ink space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-secondary-ink">
                        <span className="font-semibold text-primary-ink truncate">
                          {activeTrack.title}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={duration > 0 ? duration : 1}
                        step={0.1}
                        value={Math.min(currentTime, duration > 0 ? duration : 1)}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                        aria-label="Seek track position"
                        className="w-full h-1.5 accent-[var(--accent-primary)] cursor-pointer"
                      />
                      {audioError && (
                        <p className="text-[11px] text-rose-500" role="alert">
                          {t.about.beatsError}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
