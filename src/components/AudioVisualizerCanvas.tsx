import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { useBeats } from '../hooks/useBeats';
import {
  formatAudioTime,
  getProxiedAudioUrl,
  hasAudioProxyServer,
  isGitHubAudioUrl,
  markAudioProxyUnavailable,
} from '../lib/beats';
import { cn } from '../lib/utils';
import { Button } from './ui/button';

type VisualMode = 'bars' | 'oscillator';

function getWindowAudioContext(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

export function AudioVisualizerCanvas() {
  const { t, colorMode } = useApp();
  const { beats } = useBeats();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const corsAudioRef = useRef<HTMLAudioElement | null>(null);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const timeDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const playingRef = useRef(false);
  const activeEngineRef = useRef<'fft' | 'direct' | 'preview'>('preview');
  const activeBpmRef = useRef(120);
  const triedDirectFallbackRef = useRef(false);

  const [mode, setMode] = useState<VisualMode>('bars');
  const [selectedId, setSelectedId] = useState<string>('');
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [engine, setEngine] = useState<'fft' | 'direct' | 'preview'>('preview');
  const [audioError, setAudioError] = useState(false);

  const selectedTrack = beats.find((b) => b.id === selectedId) || beats[0] || null;

  useEffect(() => {
    if (!selectedId && beats.length > 0) {
      setSelectedId(beats[0].id);
    } else if (selectedId && beats.length > 0 && !beats.some((b) => b.id === selectedId)) {
      setSelectedId(beats[0].id);
    }
  }, [beats, selectedId]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    activeEngineRef.current = engine;
  }, [engine]);

  useEffect(() => {
    activeBpmRef.current = selectedTrack?.bpm ?? 120;
  }, [selectedTrack]);

  const stopAllAudio = useCallback(() => {
    if (corsAudioRef.current) {
      corsAudioRef.current.pause();
    }
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
    }
    setPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (corsAudioRef.current) {
        corsAudioRef.current.pause();
        corsAudioRef.current.removeAttribute('src');
        corsAudioRef.current.load();
      }
      if (fallbackAudioRef.current) {
        fallbackAudioRef.current.pause();
        fallbackAudioRef.current.removeAttribute('src');
        fallbackAudioRef.current.load();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const ensureAnalyserConnected = () => {
    const corsAudio = corsAudioRef.current;
    if (!corsAudio) return false;

    const AudioCtx = getWindowAudioContext();
    if (!AudioCtx) return false;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      timeDataRef.current = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    }

    if (!sourceNodeRef.current && audioCtxRef.current && analyserRef.current) {
      try {
        const source = audioCtxRef.current.createMediaElementSource(corsAudio);
        source.connect(analyserRef.current);
        analyserRef.current.connect(audioCtxRef.current.destination);
        sourceNodeRef.current = source;
      } catch {
        return false;
      }
    }

    if (audioCtxRef.current?.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }

    return true;
  };

  const startDirectFallback = (audioUrl: string) => {
    const directAudio = fallbackAudioRef.current;
    if (!directAudio) {
      setPlaying(false);
      setAudioError(true);
      return;
    }
    if (corsAudioRef.current) corsAudioRef.current.pause();
    directAudio.src = audioUrl;
    directAudio.currentTime = 0;
    setEngine('direct');
    activeEngineRef.current = 'direct';
    setAudioError(false);
    directAudio.play().then(
      () => {
        setAudioError(false);
        setPlaying(true);
      },
      () => {
        if (activeEngineRef.current === 'direct') {
          setPlaying(false);
          setAudioError(true);
        }
      }
    );
  };

  const playTrack = (trackUrl: string) => {
    triedDirectFallbackRef.current = false;
    setAudioError(false);
    setCurrentTime(0);
    setDuration(0);

    if (fallbackAudioRef.current) fallbackAudioRef.current.pause();

    const needsProxy = isGitHubAudioUrl(trackUrl);
    if (needsProxy && !hasAudioProxyServer()) {
      // Static hosts (e.g., GitHub Pages) have no /api/beats/audio proxy,
      // so go straight to direct playback with BPM-synced visuals and zero 404s.
      triedDirectFallbackRef.current = true;
      startDirectFallback(trackUrl);
      return;
    }

    const corsAudio = corsAudioRef.current;
    const canAttachAnalyser = ensureAnalyserConnected();
    if (!corsAudio || !canAttachAnalyser) {
      triedDirectFallbackRef.current = true;
      startDirectFallback(trackUrl);
      return;
    }

    // Use allowlisted server proxy for GitHub Release assets so Web Audio FFT receives CORS headers
    const corsSrc = needsProxy ? getProxiedAudioUrl(trackUrl) : trackUrl;
    corsAudio.src = corsSrc;
    corsAudio.currentTime = 0;
    setEngine('fft');
    activeEngineRef.current = 'fft';
    corsAudio.play().then(
      () => setPlaying(true),
      () => {
        if (triedDirectFallbackRef.current) return;
        if (needsProxy) {
          markAudioProxyUnavailable();
        }
        triedDirectFallbackRef.current = true;
        startDirectFallback(trackUrl);
      }
    );
  };

  const handleTogglePlay = () => {
    if (!selectedTrack) {
      setEngine('preview');
      setPlaying((prev) => !prev);
      return;
    }

    if (playing) {
      stopAllAudio();
      return;
    }

    const activeEl = engine === 'direct' ? fallbackAudioRef.current : corsAudioRef.current;
    if (activeEl && activeEl.currentSrc && activeEl.currentTime > 0 && !audioError) {
      if (engine === 'fft' && audioCtxRef.current?.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {});
      }
      activeEl.play().then(
        () => setPlaying(true),
        () => playTrack(selectedTrack.audioUrl)
      );
      return;
    }

    playTrack(selectedTrack.audioUrl);
  };

  const handleTrackChange = (nextId: string) => {
    const wasPlaying = playing;
    setSelectedId(nextId);
    const nextTrack = beats.find((b) => b.id === nextId);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);

    if (wasPlaying && nextTrack) {
      playTrack(nextTrack.audioUrl);
      return;
    }

    stopAllAudio();
    if (corsAudioRef.current) {
      corsAudioRef.current.pause();
      corsAudioRef.current.currentTime = 0;
    }
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.pause();
      fallbackAudioRef.current.currentTime = 0;
    }
  };

  const handleSeek = (value: number) => {
    if (!Number.isFinite(value)) return;
    const activeEl = engine === 'direct' ? fallbackAudioRef.current : corsAudioRef.current;
    if (activeEl) {
      activeEl.currentTime = value;
    }
    setCurrentTime(value);
  };

  // Lightweight Canvas 2D renderer for Bars (FFT frequency) and Oscillator (time-domain waveform)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let phase = 0;

    const drawFrame = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      if (colorMode === 'dark') {
        bgGrad.addColorStop(0, '#07141b');
        bgGrad.addColorStop(1, '#102430');
      } else {
        bgGrad.addColorStop(0, '#10242d');
        bgGrad.addColorStop(1, '#1c414f');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const isActive = playingRef.current;
      const analyser = analyserRef.current;
      const useLiveFft =
        isActive &&
        activeEngineRef.current === 'fft' &&
        analyser !== null &&
        freqDataRef.current !== null &&
        timeDataRef.current !== null;

      if (mode === 'bars') {
        const barCount = 36;
        const padX = 24;
        const padBottom = 20;
        const maxBarH = height - padBottom - 26;
        const stepW = (width - padX * 2) / barCount;

        if (useLiveFft && freqDataRef.current && analyser) {
          analyser.getByteFrequencyData(freqDataRef.current);
        }

        for (let i = 0; i < barCount; i += 1) {
          let norm = 0.08;
          if (useLiveFft && freqDataRef.current) {
            const binIdx = Math.min(
              freqDataRef.current.length - 1,
              Math.floor((i / barCount) * (freqDataRef.current.length * 0.72))
            );
            norm = Math.max(0.06, freqDataRef.current[binIdx] / 255);
          } else if (isActive) {
            const beatPulse = Math.pow(0.5 + 0.5 * Math.sin(phase * 2), 2);
            const lowBias = Math.max(0.28, 1 - (i / barCount) * 0.55);
            norm = Math.min(
              0.96,
              0.12 +
                lowBias *
                  (0.28 * beatPulse +
                    0.22 * Math.abs(Math.sin(phase * 1.45 + i * 0.36)) +
                    0.16 * Math.abs(Math.cos(phase * 2.3 - i * 0.24)))
            );
          } else {
            norm = 0.1 + 0.08 * Math.sin(i * 0.45);
          }

          const barH = Math.max(8, norm * maxBarH);
          const x = padX + i * stepW;
          const y = height - padBottom - barH;
          const grad = ctx.createLinearGradient(x, y, x, height - padBottom);
          grad.addColorStop(0, '#7de0ec');
          grad.addColorStop(1, '#26687a');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x + 2, y, Math.max(4, stepW - 5), barH, 3);
          ctx.fill();
        }
      } else {
        // Oscillator (time-domain waveform)
        ctx.strokeStyle = 'rgba(125, 224, 236, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(20, height / 2);
        ctx.lineTo(width - 20, height / 2);
        ctx.stroke();

        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#7de0ec';
        ctx.beginPath();

        if (useLiveFft && timeDataRef.current && analyser) {
          analyser.getByteTimeDomainData(timeDataRef.current);
          const len = timeDataRef.current.length;
          const sliceW = (width - 40) / (len - 1);
          for (let i = 0; i < len; i += 1) {
            const v = (timeDataRef.current[i] - 128) / 128;
            const x = 20 + i * sliceW;
            const y = height / 2 + v * (height * 0.38);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        } else {
          const ampBase = isActive ? 34 : 8;
          const beatMod = isActive ? 0.65 + 0.35 * Math.sin(phase * 2) : 1;
          for (let x = 20; x <= width - 20; x += 4) {
            const norm = (x - 20) / (width - 40);
            const env = Math.sin(norm * Math.PI);
            const y =
              height / 2 +
              (Math.sin(norm * Math.PI * 5 + phase * 1.9) * 0.72 +
                Math.sin(norm * Math.PI * 11 - phase * 2.6) * 0.28) *
                ampBase *
                beatMod *
                env;
            if (x === 20) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      if (!prefersReduced) {
        const bpmFactor = Math.max(40, Math.min(240, activeBpmRef.current)) / 120;
        phase += 0.052 * bpmFactor;
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    return () => cancelAnimationFrame(rafId);
  }, [mode, colorMode, playing]);

  const handleCorsAudioError = () => {
    if (!selectedTrack) return;
    if (activeEngineRef.current !== 'fft' || triedDirectFallbackRef.current) return;
    const src = corsAudioRef.current?.getAttribute('src') || '';
    if (!src) return;
    if (src.startsWith('/api/beats/audio')) {
      markAudioProxyUnavailable();
    }
    triedDirectFallbackRef.current = true;
    startDirectFallback(selectedTrack.audioUrl);
  };

  return (
    <div className="rounded-2xl border border-subtle-ink overflow-hidden bg-[var(--surface-elevated)]">
      <audio
        ref={corsAudioRef}
        crossOrigin="anonymous"
        preload="none"
        onTimeUpdate={(e) => {
          if (activeEngineRef.current === 'fft') setCurrentTime(e.currentTarget.currentTime);
        }}
        onLoadedMetadata={(e) => {
          if (activeEngineRef.current === 'fft') {
            const d = e.currentTarget.duration;
            setDuration(Number.isFinite(d) ? d : 0);
          }
        }}
        onEnded={() => {
          if (activeEngineRef.current === 'fft') {
            setPlaying(false);
            setCurrentTime(0);
          }
        }}
        onError={handleCorsAudioError}
        className="hidden"
      />
      <audio
        ref={fallbackAudioRef}
        preload="none"
        onTimeUpdate={(e) => {
          if (activeEngineRef.current === 'direct') setCurrentTime(e.currentTarget.currentTime);
        }}
        onLoadedMetadata={(e) => {
          if (activeEngineRef.current === 'direct') {
            const d = e.currentTarget.duration;
            setDuration(Number.isFinite(d) ? d : 0);
          }
        }}
        onEnded={() => {
          if (activeEngineRef.current === 'direct') {
            setPlaying(false);
            setCurrentTime(0);
          }
        }}
        onError={() => {
          if (activeEngineRef.current === 'direct') {
            setPlaying(false);
            setAudioError(true);
          }
        }}
        className="hidden"
      />

      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-subtle-ink">
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-semibold text-primary-ink">
            {t.projects.interactiveVisualizerLabel}
          </span>
          {selectedTrack && (
            <span className="text-[11px] text-muted-ink tabular-nums">
              {selectedTrack.genre}
              {selectedTrack.bpm !== null ? ` / ${selectedTrack.bpm} BPM` : ''}
              {' / '}
              {engine === 'fft' ? t.projects.visualizerFftLabel : t.projects.visualizerBpmSyncedLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl p-0.5 border border-subtle-ink bg-black/5 dark:bg-white/5">
            {(['bars', 'oscillator'] as VisualMode[]).map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={active}
                  className={cn(
                    'relative z-10 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors duration-200 active:scale-[0.96] cursor-pointer whitespace-nowrap',
                    active
                      ? 'text-[var(--accent-primary-fg)]'
                      : 'text-secondary-ink hover:text-primary-ink'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="visualizer-mode-pill"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="crystal-cta absolute inset-0 -z-10 rounded-lg"
                    />
                  )}
                  <span>
                    {m === 'bars'
                      ? t.projects.visualizerBarsLabel
                      : t.projects.visualizerOscillatorLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <Button type="button" size="sm" variant="secondary" onClick={handleTogglePlay}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={playing ? 'pause' : 'play'}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.14 }}
                className="inline-flex items-center"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </motion.span>
            </AnimatePresence>
            <span>
              {playing ? t.projects.visualizerTogglePause : t.projects.visualizerTogglePlay}
            </span>
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={640}
        height={210}
        className="w-full h-44 sm:h-52 block"
      />

      {/* Track Selector & Scrub Bar */}
      <div className="px-4 py-3 border-t border-subtle-ink space-y-2.5">
        {beats.length > 0 && selectedTrack ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 min-w-0 flex-1">
                <span className="text-[11px] font-medium text-muted-ink shrink-0">
                  {t.projects.visualizerTrackLabel}
                </span>
                <select
                  value={selectedTrack.id}
                  onChange={(e) => handleTrackChange(e.target.value)}
                  className="h-8 min-w-0 flex-1 rounded-lg border border-subtle-ink bg-[var(--surface-bg)] px-2 text-xs font-medium text-primary-ink"
                >
                  {beats.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.title} ({track.genre}
                      {track.bpm !== null ? `, ${track.bpm} BPM` : ''})
                    </option>
                  ))}
                </select>
              </label>
              <span className="text-[11px] text-muted-ink tabular-nums shrink-0">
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
              aria-label="Seek audio position"
              className="w-full h-1.5 accent-[var(--accent-primary)] cursor-pointer"
            />
          </>
        ) : (
          <p className="text-[11px] text-muted-ink">{t.projects.visualizerNoBeatsHint}</p>
        )}

        <AnimatePresence initial={false}>
          {audioError && (
            <motion.p
              key="viz-audio-error"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="text-[11px] text-rose-500"
              role="alert"
            >
              {t.projects.visualizerAudioError}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
