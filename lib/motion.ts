import type { Transition, Variants } from 'motion/react'

/**
 * Motion design system.
 *
 * One source of truth for easing, duration and variants. Sections compose
 * these rather than declaring their own numbers, which is what keeps the
 * timing consistent across the page.
 *
 * Everything here animates `opacity` and `transform` only. No animated
 * width/height/top/left, so nothing triggers layout during a scroll.
 */

/** Standard easing: fast out, settled landing. Avoids a mechanical feel. */
export const ease = [0.22, 1, 0.36, 1] as const

/** Shorter, flatter curve for hover and press feedback. */
export const easeOut = [0.33, 1, 0.68, 1] as const

export const duration = {
  micro: 0.2, // hover tints, badge shifts
  button: 0.24,
  text: 0.55,
  card: 0.6,
  section: 0.75,
} as const

export const stagger = {
  tight: 0.055, // badges, chips
  normal: 0.09, // list items, cards
  loose: 0.12, // top-level section blocks
} as const

const t = (d: number, delay = 0): Transition => ({ duration: d, ease, delay })

/* ----------------------------------------------------------------- variants */

/**
 * Travel distances are deliberately small. Large entrance movement reads as
 * cheap and, on a long page, as jitter.
 */
const DISTANCE = 22

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: DISTANCE },
  show: { opacity: 1, y: 0, transition: t(duration.card) },
}

export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -DISTANCE },
  show: { opacity: 1, y: 0, transition: t(duration.card) },
}

export const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -36 },
  show: { opacity: 1, x: 0, transition: t(duration.card) },
}

export const fadeRight: Variants = {
  hidden: { opacity: 0, x: 36 },
  show: { opacity: 1, x: 0, transition: t(duration.card) },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: t(duration.text) },
}

export const scaleReveal: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: { opacity: 1, scale: 1, transition: t(duration.card) },
}

/**
 * Mask reveal. The parent clips and the child slides up from beneath, so the
 * text appears to be uncovered. Pure transform — cheaper and more reliable
 * than animating clip-path on text.
 */
export const maskChild: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: t(duration.text) },
}

/** Clip-path wipe, for image and visual panels only. */
export const clipReveal: Variants = {
  hidden: { clipPath: 'inset(0 0 100% 0)' },
  show: { clipPath: 'inset(0 0 0% 0)', transition: t(duration.section) },
}

export const VARIANTS = {
  up: fadeUp,
  down: fadeDown,
  left: fadeLeft,
  right: fadeRight,
  in: fadeIn,
  scale: scaleReveal,
  clip: clipReveal,
} as const

export type RevealVariant = keyof typeof VARIANTS

/* ------------------------------------------------------------------ grouping */

/** Parent that sequences its children. Children use a variant from VARIANTS. */
export function group(step: number = stagger.normal, delayChildren = 0): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren: step, delayChildren } },
  }
}

/* -------------------------------------------------------- reduced-motion forms */

/**
 * Reduced-motion replacements. Content still arrives, but as a plain fade with
 * no travel — which is the accessible equivalent, not a removal of feedback.
 */
export const reducedVariant: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25 } },
}

export const reducedGroup: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.02 } },
}

/** Shared viewport config so reveal thresholds match everywhere. */
export const viewportOnce = { once: true, margin: '-12% 0px -8% 0px' } as const
