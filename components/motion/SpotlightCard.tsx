'use client'

import { useRef } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * Card with cursor-responsive lighting.
 *
 * The highlight follows the pointer inside the card's own bounds — restrained,
 * and nothing follows the cursor across the page.
 *
 * Performance: pointer position is written straight to CSS custom properties
 * on the element. No React state, so moving the mouse causes zero re-renders,
 * and the gradient is painted by the compositor from those variables.
 *
 * Disabled on coarse pointers (nothing to track) and under reduced motion.
 */
export default function SpotlightCard({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const enabled = !reduced

  function onPointerMove(event: React.PointerEvent) {
    if (!enabled || event.pointerType !== 'mouse') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    el.style.setProperty('--my', `${event.clientY - rect.top}px`)
    el.style.setProperty('--spot', '1')
  }

  function onPointerLeave() {
    ref.current?.style.setProperty('--spot', '0')
  }

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`spotlight ${className}`}
    >
      {children}
    </div>
  )
}
