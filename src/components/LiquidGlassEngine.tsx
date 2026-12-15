import { useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';

/**
 * Generates a 256x128 RGBA displacement map PNG data URL for SVG feDisplacementMap.
 * Center (~76%) is neutral (R=128, G=128) so interior text stays crisp.
 * Outer curved bezel encodes smooth radial-normal vectors so scrolling content
 * refracts organically along the rounded perimeter of floating Liquid Glass capsules.
 */
function buildCapsuleBevelDisplacementMap(): string {
  if (typeof document === 'undefined') return '';
  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;

  // Rounded-box SDF in normalized [-1, 1] coordinates
  const halfW = 1.0;
  const halfH = 1.0;
  const cornerR = 0.42;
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
      const sdf = outerDist + innerDist - cornerR; // <= 0 inside rounded rect

      let dx = 0;
      let dy = 0;

      if (sdf > -bevelWidth && sdf <= 0.02) {
        // Normalize position within the perimeter bevel [0 -> center edge, 1 -> outer rim]
        const t = Math.max(0, Math.min(1, (sdf + bevelWidth) / bevelWidth));
        // Smooth optical lens slope (sine-ease curve)
        const magnitude = Math.sin(t * Math.PI * 0.5) * t;

        // Compute outward SDF gradient vector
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
  return canvas.toDataURL('image/png');
}

function isChromiumBackdropFilterSupported(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  // Chromium browsers (Chrome, Edge, Brave, Opera, Arc) support backdrop-filter: url(#svgFilter)
  // Safari and Firefox currently drop or ignore SVG url() inside backdrop-filter.
  const isChromium =
    /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\/|FxiOS\//.test(ua);
  const isSafariOnly = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua);
  return isChromium && !isSafariOnly;
}

/**
 * Mounts the shared SVG perimeter-refraction filter and manages
 * passive rAF-batched pointer + scroll specular lighting CSS variables
 * when Liquid Glass mode is active.
 */
export function LiquidGlassEngine() {
  const { surfaceTheme } = useApp();
  const displacementDataUrl = useMemo(() => buildCapsuleBevelDisplacementMap(), []);
  const supportsSvgBackdrop = useMemo(() => isChromiumBackdropFilterSupported(), []);

  useEffect(() => {
    const root = document.documentElement;
    if (surfaceTheme === 'liquid-glass' && supportsSvgBackdrop && displacementDataUrl) {
      root.setAttribute('data-lg-svg-lens', 'true');
    } else {
      root.removeAttribute('data-lg-svg-lens');
    }
  }, [surfaceTheme, supportsSvgBackdrop, displacementDataUrl]);

  useEffect(() => {
    const root = document.documentElement;
    if (surfaceTheme !== 'liquid-glass') {
      root.style.setProperty('--lg-rim-angle', '132deg');
      root.style.setProperty('--lg-glint-x', '24%');
      root.style.setProperty('--lg-glint-y', '18%');
      return;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      root.style.setProperty('--lg-rim-angle', '132deg');
      root.style.setProperty('--lg-glint-x', '24%');
      root.style.setProperty('--lg-glint-y', '18%');
      return;
    }

    let targetAngle = 132;
    let targetX = 24;
    let targetY = 18;
    let currentAngle = 132;
    let currentX = 24;
    let currentY = 18;
    let rafId: number | null = null;

    const tick = () => {
      currentAngle += (targetAngle - currentAngle) * 0.16;
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;

      root.style.setProperty('--lg-rim-angle', `${currentAngle.toFixed(1)}deg`);
      root.style.setProperty('--lg-glint-x', `${currentX.toFixed(1)}%`);
      root.style.setProperty('--lg-glint-y', `${currentY.toFixed(1)}%`);

      if (
        Math.abs(targetAngle - currentAngle) > 0.15 ||
        Math.abs(targetX - currentX) > 0.15 ||
        Math.abs(targetY - currentY) > 0.15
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
      const px = e.clientX / vw; // 0..1
      const py = e.clientY / vh; // 0..1

      // Gently shift rim light angle & glint hotspot across curved bevels
      targetAngle = 114 + (px - 0.5) * 44 + (py - 0.5) * 18;
      targetX = 14 + px * 72;
      targetY = 10 + py * 48;
      scheduleTick();
    };

    const onScroll = () => {
      const scrollFactor = Math.sin(window.scrollY * 0.0045);
      targetAngle = 132 + scrollFactor * 22;
      targetY = 18 + scrollFactor * 14;
      scheduleTick();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [surfaceTheme]);

  if (!displacementDataUrl) return null;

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
            scale="18"
            xChannelSelector="R"
            yChannelSelector="G"
            result="edgeRefracted"
          />
          <feGaussianBlur
            in="edgeRefracted"
            stdDeviation="2.4"
            result="opticalClear"
          />
          <feColorMatrix
            in="opticalClear"
            type="saturate"
            values="1.65"
            result="chromaticLens"
          />
        </filter>
      </defs>
    </svg>
  );
}
