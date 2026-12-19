'use client'

import { MotionConfig } from 'motion/react'

/**
 * Global motion configuration.
 *
 * `reducedMotion="user"` makes the library itself honour the OS setting: it
 * drops transform animations (x, y, scale, rotate) and keeps opacity, so every
 * reveal degrades to a plain fade without any component needing to know.
 *
 * This replaced hand-swapping variants per component, which was subtly broken.
 * The static HTML is rendered with the full-motion initial state — translated
 * and clipped — because `useReducedMotion` reports null on the server. Swapping
 * to a reduced variant on the client then left nothing to animate those
 * properties back, so cards stayed stuck 36px off-position and clipped panels
 * stayed hidden. Letting MotionConfig neutralise transforms at the source fixes
 * the cause rather than the symptom.
 *
 * Scroll-linked motion (useScroll/useTransform) is not covered by this, so
 * Parallax, ScrollProgress and the Experience timeline still check
 * `useReducedMotion` themselves.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
