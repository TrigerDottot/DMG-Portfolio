import type { Transition, Variants } from 'motion/react';
import type { SurfaceTheme } from './i18n';

/**
 * Shared ease-out curve across the portfolio: responsive yet grounded,
 * never instant and strictly <= 0.3s.
 * Uses GPU-composited properties only (opacity + transform) to avoid
 * non-composited filter repaints and LCP/CLS regressions.
 */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const M3E_SPATIAL_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 25,
  mass: 0.85,
};

export const FRAME_LAYOUT_TRANSITION: Transition = {
  duration: 0.26,
  ease: EASE_OUT_EXPO,
};

export function getFrameLayoutTransition(theme: SurfaceTheme): Transition {
  if (theme === 'm3-expressive') {
    return M3E_SPATIAL_SPRING;
  }
  return FRAME_LAYOUT_TRANSITION;
}

export interface ArchitectureMotionProfile {
  pageVariants: Variants;
  pageTransition: Transition;
  cardVariants: Variants;
  cardTransition: (index?: number) => Transition;
  navIndicatorTransition: Transition;
  drawerVariants: Variants;
  drawerTransition: Transition;
}

const PROFILES: Record<SurfaceTheme, ArchitectureMotionProfile> = {
  'expressive-crystal': {
    pageVariants: {
      initial: { opacity: 0, y: 14, scale: 0.988 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -8, scale: 0.992 },
    },
    pageTransition: { duration: 0.24, ease: EASE_OUT_EXPO },
    cardVariants: {
      initial: { opacity: 0, y: 12, scale: 0.988 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -8, scale: 0.988 },
    },
    cardTransition: (index = 0) => ({
      duration: 0.22,
      delay: Math.min(index * 0.03, 0.15),
      ease: EASE_OUT_EXPO,
    }),
    navIndicatorTransition: { duration: 0.24, ease: EASE_OUT_EXPO },
    drawerVariants: {
      initial: { opacity: 0, y: -10, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -8, scale: 0.98 },
    },
    drawerTransition: { duration: 0.22, ease: EASE_OUT_EXPO },
  },

  'frosted-glass': {
    pageVariants: {
      initial: { opacity: 0, scale: 0.974 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 1.012 },
    },
    pageTransition: { duration: 0.26, ease: EASE_OUT_EXPO },
    cardVariants: {
      initial: { opacity: 0, scale: 0.97 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.98 },
    },
    cardTransition: (index = 0) => ({
      duration: 0.24,
      delay: Math.min(index * 0.03, 0.15),
      ease: EASE_OUT_EXPO,
    }),
    navIndicatorTransition: { duration: 0.24, ease: EASE_OUT_EXPO },
    drawerVariants: {
      initial: { opacity: 0, scale: 0.97 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.98 },
    },
    drawerTransition: { duration: 0.22, ease: EASE_OUT_EXPO },
  },

  'liquid-glass': {
    pageVariants: {
      initial: { opacity: 0, x: 20, scale: 0.99 },
      animate: { opacity: 1, x: 0, scale: 1 },
      exit: { opacity: 0, x: -16, scale: 0.992 },
    },
    pageTransition: { duration: 0.25, ease: EASE_OUT_EXPO },
    cardVariants: {
      initial: { opacity: 0, x: 14, scale: 0.988 },
      animate: { opacity: 1, x: 0, scale: 1 },
      exit: { opacity: 0, x: -10, scale: 0.988 },
    },
    cardTransition: (index = 0) => ({
      duration: 0.23,
      delay: Math.min(index * 0.03, 0.15),
      ease: EASE_OUT_EXPO,
    }),
    navIndicatorTransition: { duration: 0.24, ease: EASE_OUT_EXPO },
    drawerVariants: {
      initial: { opacity: 0, x: 14, scale: 0.98 },
      animate: { opacity: 1, x: 0, scale: 1 },
      exit: { opacity: 0, x: -10, scale: 0.98 },
    },
    drawerTransition: { duration: 0.22, ease: EASE_OUT_EXPO },
  },

  'm3-expressive': {
    pageVariants: {
      initial: { opacity: 0, y: 20, scale: 0.96 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -12, scale: 0.978 },
    },
    pageTransition: {
      y: M3E_SPATIAL_SPRING,
      scale: M3E_SPATIAL_SPRING,
      opacity: { duration: 0.16, ease: EASE_OUT_EXPO },
    },
    cardVariants: {
      initial: { opacity: 0, y: 16, scale: 0.955 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -10, scale: 0.968 },
    },
    cardTransition: (index = 0) => {
      const delay = Math.min(index * 0.028, 0.14);
      return {
        y: { ...M3E_SPATIAL_SPRING, delay },
        scale: { ...M3E_SPATIAL_SPRING, delay },
        opacity: { duration: 0.16, delay, ease: EASE_OUT_EXPO },
      };
    },
    navIndicatorTransition: M3E_SPATIAL_SPRING,
    drawerVariants: {
      initial: { opacity: 0, y: -14, scale: 0.96 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: -10, scale: 0.972 },
    },
    drawerTransition: {
      y: M3E_SPATIAL_SPRING,
      scale: M3E_SPATIAL_SPRING,
      opacity: { duration: 0.14, ease: EASE_OUT_EXPO },
    },
  },
};

export function getArchitectureMotion(theme: SurfaceTheme): ArchitectureMotionProfile {
  return PROFILES[theme] ?? PROFILES['expressive-crystal'];
}
