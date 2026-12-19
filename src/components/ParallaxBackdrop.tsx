import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useApp } from '../context/AppContext';
import { EASE_OUT_EXPO } from '../lib/themeMotion';

/**
 * Subtle theme- & mode-reactive parallax backdrop.
 * Uses crisp vector contours, curved glass ridges, and angled architectural planes
 * so frosted/liquid glass layers refract authentic tonal depth without generic blur blobs.
 */
export function ParallaxBackdrop() {
  const { surfaceTheme, colorMode } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const ySlow = useTransform(scrollY, [0, 1400], prefersReducedMotion ? [0, 0] : [0, -75]);
  const yMedium = useTransform(scrollY, [0, 1400], prefersReducedMotion ? [0, 0] : [0, -135]);
  const yReverse = useTransform(scrollY, [0, 1400], prefersReducedMotion ? [0, 0] : [0, 60]);

  const isDark = colorMode === 'dark';

  return (
    <div
      aria-hidden="true"
      style={{ contain: 'layout style paint' }}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={`${surfaceTheme}-${colorMode}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          className="absolute inset-0"
        >
          {surfaceTheme === 'liquid-glass' && (
            <>
              {/* Subtle oceanic/silver directional light field for liquid refraction */}
              <motion.div
                style={{
                  y: ySlow,
                  background: isDark
                    ? 'linear-gradient(155deg, rgba(6,11,20,0.95) 0%, rgba(11,26,44,0.68) 54%, rgba(14,88,128,0.34) 100%)'
                    : 'linear-gradient(155deg, rgba(242,247,252,0.96) 0%, rgba(214,234,248,0.62) 55%, rgba(186,230,253,0.48) 100%)',
                }}
                className="absolute inset-0 will-change-transform"
              />

              {/* Stacked curved optical glass ridges inspired by dark/light specular architecture */}
              <motion.svg
                style={{ y: yMedium }}
                viewBox="0 0 1440 960"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="absolute -inset-y-16 inset-x-0 h-[118%] w-full will-change-transform"
              >
                <defs>
                  <linearGradient id="lgRidgeFill1" x1="0" y1="0" x2="1" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isDark ? '#ffffff' : '#0284c7'}
                      stopOpacity={isDark ? '0.045' : '0.08'}
                    />
                    <stop
                      offset="100%"
                      stopColor={isDark ? '#0ea5e9' : '#ffffff'}
                      stopOpacity="0"
                    />
                  </linearGradient>
                  <linearGradient id="lgRidgeStroke" x1="0" y1="0" x2="1" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isDark ? '#ffffff' : '#ffffff'}
                      stopOpacity={isDark ? '0.22' : '0.88'}
                    />
                    <stop
                      offset="55%"
                      stopColor={isDark ? '#38bdf8' : '#7dd3fc'}
                      stopOpacity={isDark ? '0.07' : '0.28'}
                    />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <rect
                  x="-360"
                  y="40"
                  width="760"
                  height="880"
                  rx="220"
                  transform="rotate(-8 -120 420)"
                  fill="url(#lgRidgeFill1)"
                  stroke="url(#lgRidgeStroke)"
                  strokeWidth="1.25"
                />
                <rect
                  x="-420"
                  y="210"
                  width="700"
                  height="820"
                  rx="200"
                  transform="rotate(-8 -160 580)"
                  fill="url(#lgRidgeFill1)"
                  stroke="url(#lgRidgeStroke)"
                  strokeWidth="1.25"
                />
                <rect
                  x="-480"
                  y="390"
                  width="640"
                  height="760"
                  rx="185"
                  transform="rotate(-8 -200 720)"
                  fill="url(#lgRidgeFill1)"
                  stroke="url(#lgRidgeStroke)"
                  strokeWidth="1.2"
                />

                {/* Balanced right architectural curve */}
                <path
                  d="M1040 -80 C 1220 180, 1140 520, 1520 760"
                  stroke="url(#lgRidgeStroke)"
                  strokeWidth="1.4"
                />
                <path
                  d="M1180 -60 C 1340 160, 1260 440, 1540 620"
                  stroke="url(#lgRidgeStroke)"
                  strokeWidth="1"
                  opacity="0.7"
                />
              </motion.svg>
            </>
          )}

          {surfaceTheme === 'frosted-glass' && (
            <>
              {/* High-chroma diagonal architectural planes so sheer frosted acrylic blurs rich color */}
              <motion.div
                style={{
                  y: ySlow,
                  background: isDark
                    ? 'linear-gradient(135deg, rgba(37,99,235,0.44) 0%, rgba(59,130,246,0.16) 46%, transparent 72%)'
                    : 'linear-gradient(135deg, rgba(59,130,246,0.52) 0%, rgba(96,165,250,0.22) 48%, transparent 74%)',
                  clipPath: 'polygon(0 0, 76% 0, 36% 100%, 0 100%)',
                }}
                className="absolute inset-0 will-change-transform"
              />
              <motion.div
                style={{
                  y: yMedium,
                  background: isDark
                    ? 'linear-gradient(228deg, rgba(139,92,246,0.38) 0%, rgba(168,85,247,0.14) 50%, transparent 76%)'
                    : 'linear-gradient(228deg, rgba(139,92,246,0.46) 0%, rgba(167,139,250,0.2) 50%, transparent 76%)',
                  clipPath: 'polygon(48% 0, 100% 0, 100% 88%, 22% 52%)',
                }}
                className="absolute inset-0 will-change-transform"
              />
              <motion.div
                style={{
                  y: yReverse,
                  background: isDark
                    ? 'linear-gradient(22deg, rgba(6,182,212,0.3) 0%, rgba(14,165,233,0.12) 48%, transparent 74%)'
                    : 'linear-gradient(22deg, rgba(6,182,212,0.44) 0%, rgba(56,189,248,0.2) 48%, transparent 74%)',
                  clipPath: 'polygon(0 60%, 100% 34%, 100% 100%, 0 100%)',
                }}
                className="absolute inset-0 will-change-transform"
              />
              <motion.svg
                style={{ y: ySlow }}
                viewBox="0 0 1440 900"
                fill="none"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full will-change-transform"
              >
                <line
                  x1="0"
                  y1="310"
                  x2="1440"
                  y2="120"
                  stroke={isDark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.72)'}
                  strokeWidth="1.25"
                />
                <line
                  x1="0"
                  y1="690"
                  x2="1440"
                  y2="490"
                  stroke={isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.62)'}
                  strokeWidth="1"
                />
              </motion.svg>
            </>
          )}

          {surfaceTheme === 'expressive-crystal' && (
            <>
              {/* AetherFiles-inspired flowing translucent glass wave ribbons (aqua, mint & muted rose-quartz) */}
              <motion.div
                style={{
                  y: ySlow,
                  background: isDark
                    ? 'linear-gradient(155deg, rgba(7,17,21,0.96) 0%, rgba(14,34,42,0.72) 55%, rgba(18,52,62,0.5) 100%)'
                    : 'linear-gradient(155deg, rgba(244,250,252,0.96) 0%, rgba(224,242,246,0.75) 54%, rgba(238,247,250,0.9) 100%)',
                }}
                className="absolute inset-0 will-change-transform"
              />

              <motion.svg
                style={{ y: yMedium }}
                viewBox="0 0 1440 960"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="absolute -inset-y-16 inset-x-0 h-[118%] w-full will-change-transform"
              >
                <defs>
                  <linearGradient id="ecAquaRibbon" x1="0" y1="0" x2="1" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isDark ? '#2e6f7e' : '#8ad1dd'}
                      stopOpacity={isDark ? '0.42' : '0.52'}
                    />
                    <stop
                      offset="55%"
                      stopColor={isDark ? '#4ea3b6' : '#c6eaf0'}
                      stopOpacity={isDark ? '0.18' : '0.36'}
                    />
                    <stop
                      offset="100%"
                      stopColor={isDark ? '#0e242c' : '#ffffff'}
                      stopOpacity="0"
                    />
                  </linearGradient>
                  <linearGradient id="ecRoseRibbon" x1="0.2" y1="0" x2="0.9" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isDark ? '#8b4d5a' : '#f3c6be'}
                      stopOpacity={isDark ? '0.26' : '0.46'}
                    />
                    <stop
                      offset="60%"
                      stopColor={isDark ? '#543548' : '#f7e1dd'}
                      stopOpacity={isDark ? '0.12' : '0.24'}
                    />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="ecEdgeHighlight" x1="0" y1="0" x2="1" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isDark ? '#a5e1ec' : '#ffffff'}
                      stopOpacity={isDark ? '0.32' : '0.94'}
                    />
                    <stop
                      offset="55%"
                      stopColor={isDark ? '#57acc0' : '#bde5ec'}
                      stopOpacity={isDark ? '0.14' : '0.48'}
                    />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Primary sweeping glacial aqua crystal fold */}
                <path
                  d="M-120 -40 C 340 120, 380 420, 740 520 C 1060 610, 1280 420, 1580 560 L 1580 1040 L -120 1040 Z"
                  fill="url(#ecAquaRibbon)"
                  stroke="url(#ecEdgeHighlight)"
                  strokeWidth="1.5"
                />

                {/* Secondary translucent rose-quartz & peach specular ribbon */}
                <path
                  d="M1560 -60 C 1180 120, 1020 340, 680 300 C 360 260, 180 520, -140 460 L -140 -60 Z"
                  fill="url(#ecRoseRibbon)"
                  stroke="url(#ecEdgeHighlight)"
                  strokeWidth="1.25"
                />

                {/* Delicate foreground folded glass ridge lines */}
                <path
                  d="M-80 280 C 260 190, 560 470, 980 310 C 1220 220, 1380 280, 1560 190"
                  stroke="url(#ecEdgeHighlight)"
                  strokeWidth="1.4"
                />
                <path
                  d="M-60 720 C 310 580, 680 820, 1140 620 C 1320 540, 1460 580, 1560 500"
                  stroke="url(#ecEdgeHighlight)"
                  strokeWidth="1.2"
                  opacity="0.72"
                />
              </motion.svg>
            </>
          )}

          {surfaceTheme === 'm3-expressive' && (
            <>
              {/* Bold Material 3 Expressive tonal geometric shapes (zero glass) */}
              <motion.svg
                style={{ y: ySlow }}
                viewBox="0 0 1440 900"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full will-change-transform"
              >
                <rect
                  x="-150"
                  y="-110"
                  width="560"
                  height="560"
                  rx="168"
                  transform="rotate(16 130 170)"
                  fill={isDark ? 'rgba(79,70,229,0.22)' : 'rgba(199,210,254,0.68)'}
                />
                <circle
                  cx="1275"
                  cy="210"
                  r="270"
                  fill={isDark ? 'rgba(190,24,93,0.16)' : 'rgba(254,215,226,0.66)'}
                />
                <rect
                  x="810"
                  y="565"
                  width="700"
                  height="450"
                  rx="225"
                  transform="rotate(-8 1160 790)"
                  fill={isDark ? 'rgba(14,116,144,0.16)' : 'rgba(186,230,253,0.56)'}
                />
              </motion.svg>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
