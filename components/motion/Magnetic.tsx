'use client'

import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

/**
 * Magnetic hover.
 *
 * The element leans a few pixels toward the cursor. `max` is capped low on
 * purpose: past roughly 8px it stops reading as responsiveness and starts
 * feeling like the button is dodging the pointer.
 *
 * Mouse pointers only, and disabled under reduced motion.
 */
export default function Magnetic({
  children,
  max = 6,
  className,
}: {
  children: React.ReactNode
  max?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 260, damping: 22, mass: 0.3 })
  const y = useSpring(my, { stiffness: 260, damping: 22, mass: 0.3 })

  function onPointerMove(event: React.PointerEvent) {
    if (reduced || event.pointerType !== 'mouse') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
    mx.set(Math.max(-1, Math.min(1, dx)) * max)
    my.set(Math.max(-1, Math.min(1, dy)) * max)
  }

  function reset() {
    mx.set(0)
    my.set(0)
  }

  /*
    No early return for reduced motion: `onPointerMove` already bails out, so
    the element simply never moves. Returning a different tree would change the
    markup between SSR and hydration (React error #418).
  */
  return (
    <motion.span
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      style={{ x, y, display: 'inline-flex' }}
      className={className}
    >
      {children}
    </motion.span>
  )
}
