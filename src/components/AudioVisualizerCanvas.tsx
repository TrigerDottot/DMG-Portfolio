import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

type VisualMode = 'spectrum' | 'oscillator' | 'kaleidoscope';

export function AudioVisualizerCanvas() {
  const { t, colorMode } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<VisualMode>('spectrum');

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
        bgGrad.addColorStop(1, '#122634');
      } else {
        bgGrad.addColorStop(0, '#10242d');
        bgGrad.addColorStop(1, '#1e4654');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      if (mode === 'spectrum') {
        const bars = 32;
        const barWidth = (width - 48) / bars;
        for (let i = 0; i < bars; i++) {
          const energy =
            0.35 +
            0.35 * Math.sin(phase * 1.8 + i * 0.42) +
            0.25 * Math.cos(phase * 3.1 - i * 0.28);
          const barH = Math.max(14, energy * (height * 0.65));
          const x = 24 + i * barWidth;
          const y = height - 24 - barH;
          const grad = ctx.createLinearGradient(x, y, x, height - 24);
          grad.addColorStop(0, '#7de0ec');
          grad.addColorStop(1, '#26687a');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x + 2, y, Math.max(4, barWidth - 5), barH, 4);
          ctx.fill();
        }
      } else if (mode === 'oscillator') {
        ctx.lineWidth = 2.5;
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          ctx.strokeStyle =
            layer === 0 ? '#7de0ec' : layer === 1 ? 'rgba(186, 230, 253, 0.7)' : 'rgba(244, 200, 214, 0.55)';
          for (let x = 0; x <= width; x += 6) {
            const norm = x / width;
            const amp = 22 + layer * 12;
            const y =
              height / 2 +
              Math.sin(norm * Math.PI * (4 + layer) + phase * (1.8 + layer * 0.4)) *
                amp *
                Math.sin(norm * Math.PI);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        const cx = width / 2;
        const cy = height / 2;
        const petals = 12;
        for (let i = 0; i < petals; i++) {
          const angle = (i / petals) * Math.PI * 2 + phase * 0.4;
          const r = 46 + Math.sin(phase * 2.2 + i) * 24;
          const px = cx + Math.cos(angle) * r;
          const py = cy + Math.sin(angle) * r;
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(125, 224, 236, 0.85)' : 'rgba(244, 200, 214, 0.65)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.fillStyle = '#a5f3fc';
          ctx.beginPath();
          ctx.arc(px, py, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (playing && !prefersReduced) {
        phase += 0.045;
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    return () => cancelAnimationFrame(rafId);
  }, [playing, mode, colorMode]);

  return (
    <div className="rounded-2xl border border-subtle-ink overflow-hidden bg-[var(--surface-elevated)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-subtle-ink">
        <span className="text-xs font-medium text-secondary-ink">
          {t.projects.interactiveVisualizerLabel}
        </span>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl p-0.5 border border-subtle-ink bg-black/5 dark:bg-white/5">
            {(['spectrum', 'oscillator', 'kaleidoscope'] as VisualMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap',
                  mode === m
                    ? 'crystal-cta'
                    : 'text-secondary-ink hover:text-primary-ink'
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>
              {playing ? t.projects.visualizerTogglePause : t.projects.visualizerTogglePlay}
            </span>
          </Button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={640}
        height={220}
        className="w-full h-48 sm:h-56 block"
      />
    </div>
  );
}
