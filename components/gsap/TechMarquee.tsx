'use client'

import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger, gsap, prefersReducedMotion } from '@/lib/gsap'

/**
 * Horizontal technology strip whose motion comes from scrolling.
 *
 * Not a continuous loop in the usual sense: there is a slow baseline drift,
 * and scrolling both accelerates it and flips its direction. It therefore
 * reads as responsive to the reader rather than as an animation playing at
 * them, and it stays nearly idle when the page is still.
 *
 * Implementation notes:
 *   - `gsap.utils.wrap` recycles a single x range, so the strip loops by
 *     translating one element rather than mounting and unmounting copies
 *   - the row is duplicated in markup only so the wrap seam is never visible
 *   - velocity comes from ScrollTrigger's own `getVelocity()`, which is
 *     already computed each frame; this adds no scroll listener
 *   - one ticker callback drives the drift, removed on cleanup
 *
 * Decorative: the same technologies appear as real text in the cards below, so
 * the strip is aria-hidden.
 */
export default function TechMarquee({
  items,
  className = '',
}: {
  items: string[]
  className?: string
}) {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const row = scope.current?.querySelector<HTMLElement>('[data-row]') ?? null
      if (!row || prefersReducedMotion()) return

      // Half the width is one full copy of the list, which is the wrap period.
      const wrapX = gsap.utils.wrap(-row.scrollWidth / 2, 0)

      /** -1 drifts left, 1 drifts right. Flipped by scroll direction. */
      let direction = -1
      /** Extra px/sec contributed by the current scroll speed. */
      let boost = 0
      const BASELINE = 16 // px per second at rest

      function drift(_time: number, delta: number) {
        const speed = BASELINE + boost
        const next = (gsap.getProperty(row, 'x') as number) + direction * speed * (delta / 1000)
        gsap.set(row, { x: wrapX(next) })
        // Boost decays so the strip eases back to its baseline after a scroll.
        boost *= 0.92
      }

      /*
        The ticker is attached only while the strip is actually on screen.
        Leaving it running for the life of the page meant a getProperty plus a
        set on every frame even when the section was nowhere near the viewport,
        which measurably cost frames elsewhere on the page.
      */
      let ticking = false
      const startTicker = () => {
        if (ticking) return
        gsap.ticker.add(drift)
        ticking = true
      }
      const stopTicker = () => {
        if (!ticking) return
        gsap.ticker.remove(drift)
        ticking = false
      }

      const trigger = ScrollTrigger.create({
        trigger: scope.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? startTicker() : stopTicker()),
        onUpdate: (self) => {
          direction = self.direction === 1 ? -1 : 1
          boost = gsap.utils.clamp(0, 420, Math.abs(self.getVelocity()) / 8)
        },
      })

      return () => {
        stopTicker()
        trigger.kill()
      }
    },
    { scope }
  )

  const row = (
    <span className="flex shrink-0 items-center gap-6 pr-6">
      {items.map((item, i) => (
        <span key={`${item}-${i}`} className="flex shrink-0 items-center gap-6">
          <span className="text-[0.8rem] font-semibold tracking-[0.1em] whitespace-nowrap text-faint uppercase">
            {item}
          </span>
          <span className="h-1 w-1 shrink-0 rounded-full bg-accent/60" />
        </span>
      ))}
    </span>
  )

  return (
    <div ref={scope} aria-hidden="true" className={`relative overflow-hidden py-4 ${className}`}>
      {/* Edge fades so the wrap seam never shows a hard cut. */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-bg-alt to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-bg-alt to-transparent" />
      <div data-row className="flex flex-nowrap will-change-transform">
        {row}
        {row}
      </div>
    </div>
  )
}
