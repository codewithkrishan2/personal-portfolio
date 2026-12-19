'use client'

import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from '@/lib/gsap'

/**
 * Back-to-top control.
 *
 * Visibility flips on a single ScrollTrigger crossing rather than on every
 * scroll frame, so this costs two re-renders for the whole page instead of
 * hundreds. The entrance itself is a CSS transition on the data attribute.
 */
export default function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null)
  const [shown, setShown] = useState(false)

  useGSAP(() => {
    const trigger = ScrollTrigger.create({
      start: '12% top',
      end: 'max',
      onToggle: (self) => setShown(self.isActive),
    })
    return () => trigger.kill()
  })

  return (
    <button
      ref={ref}
      type="button"
      data-shown={shown}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      className="card-base press fixed right-5 bottom-5 z-[450] grid h-11 w-11 translate-y-3 scale-90 place-items-center rounded-full text-dim opacity-0 transition-all duration-300 hover:border-accent hover:text-accent data-[shown=true]:translate-y-0 data-[shown=true]:scale-100 data-[shown=true]:opacity-100 md:right-8 md:bottom-8"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 19V5m0 0-6 6m6-6 6 6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
