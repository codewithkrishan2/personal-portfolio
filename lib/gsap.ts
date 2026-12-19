'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

/**
 * GSAP setup.
 *
 * Plugins are registered once, at module scope, so importing this anywhere
 * gives a configured gsap. `registerPlugin` is idempotent, but keeping it in
 * one module avoids scattering it through components.
 *
 * Client-only: GSAP touches window and document, and this file carries
 * 'use client' so it can never be pulled into the static build.
 *
 * Every plugin here ships free with `npm install gsap` since Webflow's
 * acquisition — no membership or auth token.
 */
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText)

  /*
    `markers: false` is the default but stated explicitly: leaving debug
    markers on in a production build is a classic GSAP mistake.
  */
  ScrollTrigger.defaults({ markers: false })

  /*
    The page uses CSS `scroll-behavior: smooth` for anchor jumps. ScrollTrigger
    reads scroll position every frame, and a smooth-scrolling anchor jump can
    otherwise leave triggers resolving against a stale position mid-animation.
    Normalising here keeps the two in step.
  */
  ScrollTrigger.config({ ignoreMobileResize: true })
}

export { gsap, ScrollTrigger, SplitText }

/** Matches the easing used by the CSS hover transitions. */
export const EASE = 'power3.out'
export const EASE_INOUT = 'power2.inOut'

export const DUR = {
  micro: 0.22,
  text: 0.6,
  card: 0.65,
  section: 0.8,
} as const

export const STAGGER = {
  tight: 0.055,
  normal: 0.09,
  loose: 0.12,
} as const

/**
 * Entry offsets per animation type.
 *
 * Travel is deliberately small — large entrance movement reads as cheap, and
 * on a long page it reads as jitter.
 */
export const FROM = {
  up: { y: 26, opacity: 0 },
  down: { y: -26, opacity: 0 },
  left: { x: -40, opacity: 0 },
  right: { x: 40, opacity: 0 },
  scale: { scale: 0.94, opacity: 0 },
  fade: { opacity: 0 },
  // Clip wipes are used on visual panels only, never on text.
  clip: { clipPath: 'inset(0% 0% 100% 0%)', opacity: 1 },
} as const

/**
 * Matching end state for every entry in FROM.
 *
 * These exist so reveals can use `fromTo` rather than `from`, and that is
 * load-bearing rather than stylistic. A `from()` tween does not know its end
 * value: it reads the element's computed style and remembers it. Every
 * `ScrollTrigger.refresh()` re-reads it. On an element that also carries a CSS
 * `transition: transform`, the computed transform lags behind the inline one
 * GSAP wrote for the start state, so a refresh landing inside that lag window
 * records the *start* value as the end and the tween becomes a no-op.
 *
 * That is exactly what parked the Experience card titles at translateY(26px),
 * printing them on top of their own summary text, and left 92 chips frozen at
 * scale(0.94). Stating both ends removes the read, so there is nothing to
 * corrupt.
 */
export const TO = {
  up: { y: 0, opacity: 1 },
  down: { y: 0, opacity: 1 },
  left: { x: 0, opacity: 1 },
  right: { x: 0, opacity: 1 },
  scale: { scale: 1, opacity: 1 },
  fade: { opacity: 1 },
  clip: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
} as const

export type AnimType = keyof typeof FROM

/**
 * Properties a finished reveal hands back to CSS.
 *
 * Clearing them matters because an inline `transform` beats a stylesheet rule,
 * so leaving `transform: translate(0px, 0px)` behind would permanently disable
 * the `:hover` lift on cards and chips.
 */
export const CLEAR_PROPS = 'transform,opacity,clipPath'

/**
 * Marks an element as mid-reveal. CSS keys off this to suspend its own
 * transitions while GSAP writes the property every frame.
 */
export const ANIM_ATTR = 'data-gsap-anim'

/** Honours the OS setting at call time rather than at module load. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
