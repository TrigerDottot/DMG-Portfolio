import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

let cachedDisplacementDataUrl: string | null = null;

/**
 * Generates a compact 128x64 RGBA displacement map PNG data URL on demand.
 * Cached across theme switches so the SDF math runs at most once per session
 * and only when Liquid Glass is active on a capable Chromium browser.
 */
function getCapsuleBevelDisplacementMap(): string {
  if (cachedDisplacementDataUrl !== null) return cachedDisplacementDataUrl;
  if (typeof document === 'undefined') return '';

  const width = 128;
  const height = 64;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    cachedDisplacementDataUrl = '';
    return '';
  }

  const img = ctx.createImageData(width, height);
  const data = img.data;

  const halfW = 1.0;
  const halfH = 1.0;
  const cornerR = 0.44;
  const bevelWidth = 0.24;

  for (let y = 0; y < height; y++) {
    const ny = (y / (height - 1)) * 2 - 1;
    for (let x = 0; x < width; x++) {
      const nx = (x / (width - 1)) * 2 - 1;

      const qx = Math.abs(nx) - (halfW - cornerR);
      const qy = Math.abs(ny) - (halfH - cornerR);
      const outX = Math.max(qx, 0);
      const outY = Math.max(qy, 0);
      const outerDist = Math.hypot(outX, outY);
      const innerDist = Math.min(Math.max(qx, qy), 0);
      const sdf = outerDist + innerDist - cornerR;

      let dx = 0;
      let dy = 0;

      if (sdf > -bevelWidth && sdf <= 0.02) {
        const t = Math.max(0, Math.min(1, (sdf + bevelWidth) / bevelWidth));
        const magnitude = Math.sin(t * Math.PI * 0.5) * t;

        let gx = 0;
        let gy = 0;
        if (outerDist > 0.0001) {
          gx = (outX / outerDist) * Math.sign(nx);
          gy = (outY / outerDist) * Math.sign(ny);
        } else if (Math.abs(qx) > Math.abs(qy)) {
          gx = Math.sign(nx);
        } else {
          gy = Math.sign(ny);
        }

        dx = gx * magnitude;
        dy = gy * magnitude;
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.round(128 + dx * 127);
      data[idx + 1] = Math.round(128 + dy * 127);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedDisplacementDataUrl = canvas.toDataURL('image/png');
  return cachedDisplacementDataUrl;
}

function canUseSvgLens(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches) return false;
  // Avoid heavy SVG backdrop-filter passes on low-core mobile / constrained devices
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency < 4) {
    return false;
  }

  const ua = navigator.userAgent;
  const isChromium =
    /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\/|FxiOS\/|Android/.test(ua);
  const isSafariOnly = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua);
  return isChromium && !isSafariOnly;
}

/**
 * Lightweight Liquid Glass controller.
 * - Zero canvas/SVG work when another surface theme is active or on initial paint.
 * - Defers displacement map generation to browser idle time.
 * - Applies reactive specular CSS variables strictly to [data-lg-reactive]
 *   floating chrome elements (never mutating <html> on every pointer frame).
 */
export function LiquidGlassEngine() {
  const { surfaceTheme } = useApp();
  const isLiquid = surfaceTheme === 'liquid-glass';
  const [displacementDataUrl, setDisplacementDataUrl] = useState<string>('');

  useEffect(() => {
    const root = document.documentElement;
    if (!isLiquid || !canUseSvgLens()) {
      root.removeAttribute('data-lg-svg-lens');
      return;
    }

    if (cachedDisplacementDataUrl) {
      setDisplacementDataUrl(cachedDisplacementDataUrl);
      root.setAttribute('data-lg-svg-lens', 'true');
      return;
    }

    let cancelled = false;
    const initLens = () => {
      if (cancelled) return;
      const url = getCapsuleBevelDisplacementMap();
      if (url && !cancelled) {
        setDisplacementDataUrl(url);
        root.setAttribute('data-lg-svg-lens', 'true');
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(initLens, { timeout: 600 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(initLens, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [isLiquid]);

  useEffect(() => {
    if (!isLiquid) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (prefersReducedMotion || !hasFinePointer) return;

    let targetAngle = 132;
    let targetX = 24;
    let targetY = 18;
    let currentAngle = 132;
    let currentX = 24;
    let currentY = 18;
    let lastPaintedAngle = 132;
    let lastPaintedX = 24;
    let lastPaintedY = 18;
    let rafId: number | null = null;

    const applyToReactiveChrome = () => {
      const targets = document.querySelectorAll<HTMLElement>('[data-lg-reactive]');
      const angleStr = `${currentAngle.toFixed(1)}deg`;
      const xStr = `${currentX.toFixed(1)}%`;
      const yStr = `${currentY.toFixed(1)}%`;
      targets.forEach((el) => {
        el.style.setProperty('--lg-rim-angle', angleStr);
        el.style.setProperty('--lg-glint-x', xStr);
        el.style.setProperty('--lg-glint-y', yStr);
      });
      lastPaintedAngle = currentAngle;
      lastPaintedX = currentX;
      lastPaintedY = currentY;
    };

    const tick = () => {
      currentAngle += (targetAngle - currentAngle) * 0.18;
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;

      if (
        Math.abs(currentAngle - lastPaintedAngle) >= 0.6 ||
        Math.abs(currentX - lastPaintedX) >= 0.5 ||
        Math.abs(currentY - lastPaintedY) >= 0.5
      ) {
        applyToReactiveChrome();
      }

      if (
        Math.abs(targetAngle - currentAngle) > 0.6 ||
        Math.abs(targetX - currentX) > 0.5 ||
        Math.abs(targetY - currentY) > 0.5
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const px = e.clientX / vw;
      const py = e.clientY / vh;

      targetAngle = 116 + (px - 0.5) * 40 + (py - 0.5) * 16;
      targetX = 16 + px * 68;
      targetY = 12 + py * 44;
      scheduleTick();
    };

    const onScroll = () => {
      const scrollFactor = Math.sin(window.scrollY * 0.004);
      targetAngle = 132 + scrollFactor * 18;
      targetY = 18 + scrollFactor * 12;
      scheduleTick();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.querySelectorAll<HTMLElement>('[data-lg-reactive]').forEach((el) => {
        el.style.removeProperty('--lg-rim-angle');
        el.style.removeProperty('--lg-glint-x');
        el.style.removeProperty('--lg-glint-y');
      });
    };
  }, [isLiquid]);

  if (!isLiquid || !displacementDataUrl) return null;

  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      className="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden"
    >
      <defs>
        <filter
          id="liquid-glass-lens"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={displacementDataUrl}
            preserveAspectRatio="none"
            result="bevelMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="bevelMap"
            scale="12"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
