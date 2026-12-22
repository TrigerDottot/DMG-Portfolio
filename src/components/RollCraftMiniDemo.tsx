import { useRef, useState } from 'react';
import { Dices, Minus, Plus, RotateCcw } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';

type DieSides = 4 | 6 | 8 | 10 | 12 | 20;
type RollMode = 'single' | 'stack';

interface DieResult {
  id: number;
  value: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
}

interface RollHistoryEntry {
  id: number;
  sides: DieSides;
  values: number[];
  total: number;
}

const DIE_OPTIONS: DieSides[] = [4, 6, 8, 10, 12, 20];

function randomInt(max: number): number {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return (arr[0] % max) + 1;
  }
  return Math.floor(Math.random() * max) + 1;
}

function DiePolygon({ sides, critical }: { sides: DieSides; critical: 'high' | 'low' | null }) {
  const strokeClass =
    critical === 'high'
      ? 'stroke-emerald-600 dark:stroke-emerald-400'
      : critical === 'low'
        ? 'stroke-rose-600 dark:stroke-rose-400'
        : 'stroke-[var(--accent-primary)]';

  const fillClass =
    critical === 'high'
      ? 'fill-emerald-500/12'
      : critical === 'low'
        ? 'fill-rose-500/12'
        : 'fill-[var(--accent-soft)]';

  if (sides === 4) {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <polygon
          points="32,7 57,52 7,52"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className={cn(fillClass, strokeClass)}
        />
      </svg>
    );
  }
  if (sides === 6) {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <rect
          x="10"
          y="10"
          width="44"
          height="44"
          rx="10"
          strokeWidth="2.2"
          className={cn(fillClass, strokeClass)}
        />
      </svg>
    );
  }
  if (sides === 8) {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <polygon
          points="32,5 56,32 32,59 8,32"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className={cn(fillClass, strokeClass)}
        />
      </svg>
    );
  }
  if (sides === 10) {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <polygon
          points="32,6 56,25 46,56 18,56 8,25"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className={cn(fillClass, strokeClass)}
        />
      </svg>
    );
  }
  if (sides === 12) {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
        <polygon
          points="32,6 53,16 57,39 42,57 22,57 7,39 11,16"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className={cn(fillClass, strokeClass)}
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
      <polygon
        points="32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5"
        strokeWidth="2.2"
        strokeLinejoin="round"
        className={cn(fillClass, strokeClass)}
      />
      <polygon
        points="32,14 47,23 47,41 32,50 17,41 17,23"
        strokeWidth="0.9"
        strokeLinejoin="round"
        className={cn('fill-none opacity-45', strokeClass)}
      />
    </svg>
  );
}

export function RollCraftMiniDemo() {
  const { language } = useApp();
  const reducedMotion = useReducedMotion();
  const es = language === 'es-MX';

  const [sides, setSides] = useState<DieSides>(20);
  const [mode, setMode] = useState<RollMode>('single');
  const [count, setCount] = useState(3);
  const [rolling, setRolling] = useState(false);
  const [rollTick, setRollTick] = useState(0);
  const [dice, setDice] = useState<DieResult[]>([
    { id: 0, value: 20, rotation: 0, offsetX: 0, offsetY: 0 },
  ]);
  const [history, setHistory] = useState<RollHistoryEntry[]>([]);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const activeCount = mode === 'single' ? 1 : count;

  const triggerRoll = (targetSides = sides, targetCount = activeCount, impulseX = 0, impulseY = 0) => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    const clampedX = Math.max(-18, Math.min(18, impulseX));
    const clampedY = Math.max(-10, Math.min(10, impulseY));
    const results: DieResult[] = Array.from({ length: targetCount }, (_, index) => {
      const value = randomInt(targetSides);
      const jitterRot = reducedMotion ? 0 : (Math.random() - 0.5) * 16;
      return {
        id: index,
        value,
        rotation: jitterRot,
        offsetX: reducedMotion ? 0 : clampedX * (index === 0 ? 1 : 0.65),
        offsetY: reducedMotion ? 0 : clampedY * 0.5,
      };
    });

    setRolling(true);
    setRollTick((prev) => prev + 1);
    setDice(results);

    const total = results.reduce((acc, item) => acc + item.value, 0);
    setHistory((prev) => [
      { id: Date.now() + Math.random(), sides: targetSides, values: results.map((r) => r.value), total },
      ...prev.slice(0, 3),
    ]);

    timeoutRef.current = window.setTimeout(
      () => {
        setRolling(false);
        setDice((prev) => prev.map((d) => ({ ...d, rotation: 0, offsetX: 0, offsetY: 0 })));
      },
      reducedMotion ? 80 : 320
    );
  };

  const handleSelectSides = (nextSides: DieSides) => {
    setSides(nextSides);
    triggerRoll(nextSides, activeCount);
  };

  const handleModeChange = (nextMode: RollMode) => {
    setMode(nextMode);
    const nextCount = nextMode === 'single' ? 1 : count;
    triggerRoll(sides, nextCount);
  };

  const handleCountDelta = (delta: number) => {
    const nextCount = Math.max(2, Math.min(4, count + delta));
    if (nextCount === count) return;
    setCount(nextCount);
    triggerRoll(sides, nextCount);
  };

  const totalValue = dice.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="pt-4 border-t border-subtle-ink space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-primary-ink flex items-center gap-1.5">
          <Dices className="h-3.5 w-3.5 text-accent-ink" aria-hidden="true" />
          <span>{es ? 'Mini Demo de Dados' : 'Interactive Dice Preview'}</span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-subtle-ink bg-[var(--surface-elevated)] p-0.5">
          {(['single', 'stack'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleModeChange(item)}
              className={cn(
                'px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer',
                mode === item
                  ? 'bg-accent-soft text-accent-ink'
                  : 'text-secondary-ink hover:text-primary-ink'
              )}
            >
              {item === 'single' ? (es ? 'Individual' : 'Single') : es ? 'Pila' : 'Stack'}
            </button>
          ))}
        </div>
      </div>

      {/* Die type selector & stack count */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {DIE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleSelectSides(option)}
              className={cn(
                'px-2 py-1 text-[11px] font-mono font-semibold rounded-md border transition-colors cursor-pointer tabular-nums',
                sides === option
                  ? 'border-[var(--accent-primary)] bg-accent-soft text-accent-ink'
                  : 'border-subtle-ink text-secondary-ink hover:text-primary-ink hover:bg-accent-soft/50'
              )}
            >
              d{option}
            </button>
          ))}
        </div>

        {mode === 'stack' && (
          <div className="inline-flex items-center gap-1.5 text-xs tabular-nums">
            <button
              type="button"
              onClick={() => handleCountDelta(-1)}
              disabled={count <= 2}
              aria-label={es ? 'Quitar dado' : 'Remove die'}
              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-subtle-ink text-secondary-ink hover:text-primary-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="font-mono font-semibold text-primary-ink w-5 text-center">{count}</span>
            <button
              type="button"
              onClick={() => handleCountDelta(1)}
              disabled={count >= 4}
              aria-label={es ? 'Agregar dado' : 'Add die'}
              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-subtle-ink text-secondary-ink hover:text-primary-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Interactive cast tray */}
      <div
        role="button"
        tabIndex={0}
        aria-label={
          es
            ? `Lanzar ${activeCount}d${sides}. Arrastra o presiona para tirar.`
            : `Roll ${activeCount}d${sides}. Drag or press to roll.`
        }
        onPointerDown={(e) => {
          dragStartRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const start = dragStartRef.current;
          dragStartRef.current = null;
          if (!start) {
            triggerRoll();
            return;
          }
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          triggerRoll(sides, activeCount, dx * 0.18, dy * 0.18);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerRoll();
          }
        }}
        className="rounded-xl border border-subtle-ink bg-[var(--surface-elevated)] px-4 py-4 flex flex-col items-center justify-center gap-3 min-h-[112px] cursor-pointer select-none transition-colors hover:border-[var(--accent-primary)]/40"
      >
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {dice.map((die, index) => {
            const critical =
              sides === 20
                ? die.value === 20
                  ? 'high'
                  : die.value === 1
                    ? 'low'
                    : null
                : null;
            return (
              <motion.div
                key={`${die.id}-${rollTick}`}
                initial={
                  reducedMotion
                    ? false
                    : {
                        scale: 0.88,
                        rotate: index % 2 === 0 ? -95 : 95,
                        x: die.offsetX,
                        y: die.offsetY - 10,
                      }
                }
                animate={{
                  scale: 1,
                  rotate: die.rotation,
                  x: 0,
                  y: 0,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0.08 }
                    : { type: 'spring', stiffness: 380, damping: 24, mass: 0.7 }
                }
                className="relative flex items-center justify-center"
              >
                <DiePolygon sides={sides} critical={critical} />
                <span
                  className={cn(
                    'absolute font-mono font-bold tabular-nums leading-none',
                    sides === 4 ? 'text-sm translate-y-1.5' : 'text-base',
                    critical === 'high'
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : critical === 'low'
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'text-primary-ink'
                  )}
                >
                  {die.value}
                </span>
              </motion.div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-ink tabular-nums">
          <span>
            {es ? 'Total' : 'Total'}:{' '}
            <strong className="font-mono text-primary-ink">{totalValue}</strong>
          </span>
          <span className="font-mono">
            {activeCount}d{sides}
          </span>
          <span>{es ? 'Toca o desliza para lanzar' : 'Tap or flick to roll'}</span>
        </div>
      </div>

      {/* Action row + recent roll history */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => triggerRoll()}>
          <RotateCcw className={cn('h-3.5 w-3.5', rolling && 'animate-spin')} />
          <span>{es ? 'Lanzar' : 'Roll'}</span>
        </Button>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted-ink tabular-nums">
            <span>{es ? 'Recientes:' : 'Recent:'}</span>
            {history.slice(0, 3).map((entry) => (
              <span key={entry.id} className="text-secondary-ink">
                {entry.values.length}d{entry.sides}={entry.total}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
