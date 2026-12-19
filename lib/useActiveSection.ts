'use client'

import { useEffect, useState } from 'react'

/**
 * Tracks which section is currently in view, for the nav indicator.
 *
 * Uses one IntersectionObserver over all sections rather than a scroll
 * listener: no work happens on scroll frames, and the browser does the
 * intersection maths off the main thread where it can.
 *
 * `rootMargin` biases the active band toward the upper middle of the viewport
 * so the highlight changes when a section's heading reaches reading position,
 * not when its last pixel leaves the screen.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0) return

    const visible = new Map<string, number>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio)
          else visible.delete(entry.target.id)
        }

        // Whichever tracked section occupies the band most wins.
        let best: string | null = null
        let bestRatio = 0
        for (const [id, ratio] of visible) {
          if (ratio > bestRatio) {
            best = id
            bestRatio = ratio
          }
        }
        if (best) setActive(best)
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0, 0.15, 0.4, 0.75, 1],
      }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [ids])

  return active
}
