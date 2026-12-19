'use client'

import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

/**
 * Reading-progress indicator across the top of the viewport.
 *
 * Two elements, both driven by the same scrubbed scroll range:
 *
 *   rail — a 3px bar scaled on X, carrying a vertical sheen
 *   tip  — a glowing head that travels along the rail's leading edge
 *
 * Why the tip is a separate element rather than a `::after` on the rail: the
 * rail is animated with `scaleX`, and anything inside it gets squashed by the
 * same transform. At 10% progress a nested tip would be a tenth of its width
 * and the rounded cap would flatten into a sliver. Driving the tip's own
 * `x` keeps it circular at every position.
 *
 * The sheen runs vertically (top to bottom) for the same reason. A horizontal
 * gradient is the more obvious choice for a progress bar, but `scaleX`
 * compresses it, so the colour ramp would shift as you scroll. A vertical ramp
 * is unaffected by horizontal scaling, and the tip supplies the
 * brighter-at-the-leading-edge effect instead.
 *
 * Everything here is transform and opacity, so the whole indicator stays on
 * the compositor — no per-frame layout or paint. Animating `width` would have
 * allowed a horizontal gradient but costs a paint on every scroll frame.
 *
 * Decorative, so `aria-hidden`. Hidden under reduced motion via
 * `motion-reduce:hidden` rather than by returning null, because conditional
 * rendering would change the markup between the static HTML and hydration.
 */
export default function ScrollProgressBar() {
  const rail = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!rail.current || !tip.current || prefersReducedMotion()) return

    const scrub = { start: 0, end: 'max', scrub: 0.25 } as const

    gsap.fromTo(
      rail.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        transformOrigin: '0% 50%',
        scrollTrigger: scrub,
      }
    )

    /*
      Centring is done here, not in CSS. GSAP owns the whole `transform`
      property once it animates `x`, so a Tailwind `-translate-y-1/2` would be
      ambiguous — GSAP has to parse it back out of computed style to preserve
      it. Declaring both offsets as GSAP values removes the guesswork.
    */
    gsap.set(tip.current, { xPercent: -50, yPercent: -50 })
    gsap.fromTo(
      tip.current,
      { x: 0 },
      {
        /*
          Function value plus invalidateOnRefresh so the travel distance is
          re-read on resize. A baked pixel width would leave the tip short of
          the edge, or past it, after the window changes size.
        */
        x: () => window.innerWidth,
        ease: 'none',
        scrollTrigger: { ...scrub, invalidateOnRefresh: true },
      }
    )

    /*
      The tip would otherwise sit parked and glowing in the top-left corner
      before any scrolling happens, which looks like a stray artefact. It
      fades in over the first 160px of scroll and then stays lit.

      `end` is an explicit pixel offset. Writing it as a percentage of the
      scrollable range ('2% max') does not parse as intended — the fade ended
      up spanning the whole document, leaving the tip at 50% opacity halfway
      down the page instead of fully lit.
    */
    gsap.fromTo(
      tip.current,
      { opacity: 0 },
      {
        opacity: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 160, scrub: 0.25 },
      }
    )
  })

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[500] h-[3px] motion-reduce:hidden"
    >
      <div
        ref={rail}
        style={{
          transform: 'scaleX(0)',
          transformOrigin: '0% 50%',
          // Vertical sheen: slightly lifted centre, so the rail reads as a
          // lit edge rather than a flat block of colour.
          backgroundImage:
            'linear-gradient(to bottom, color-mix(in oklab, var(--c-accent) 72%, white), var(--c-accent) 55%, color-mix(in oklab, var(--c-accent) 85%, black))',
          boxShadow: '0 0 10px 0 var(--c-progress-glow)',
        }}
        className="h-full w-full"
      />
      <div
        ref={tip}
        style={{
          background: 'var(--c-progress-tip)',
          boxShadow: '0 0 6px 1px var(--c-accent), 0 0 16px 3px var(--c-progress-glow)',
        }}
        className="absolute top-1/2 left-0 h-[7px] w-[7px] rounded-full opacity-0"
      />
    </div>
  )
}
