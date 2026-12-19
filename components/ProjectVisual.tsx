import Image from 'next/image'
import type { Project } from '@/lib/data'

/**
 * Project imagery.
 *
 * Where a genuine screenshot of the running application exists it is used.
 * Where one does not, this renders a clean generated panel instead of stock
 * photography — a desk photo from a stock library tells a visitor nothing
 * about the project and, next to a real screenshot, quietly implies it is one.
 *
 * The panels are CSS and inline SVG: no new assets, no network, and they
 * inherit the theme so they work in both light and dark mode.
 */

const motifs: Record<string, React.ReactNode> = {
  // Two diverging branches meeting at a review point.
  review: (
    <>
      <path d="M40 150V70a18 18 0 0 1 18-18h64" />
      <path d="M40 150v26" />
      <path d="M190 150V96a18 18 0 0 0-18-18h-50" />
      <circle cx="40" cy="186" r="10" />
      <circle cx="122" cy="52" r="10" />
      <circle cx="122" cy="78" r="10" />
      <circle cx="190" cy="186" r="10" />
      <path d="M190 150v26" />
    </>
  ),
  // A hub distributing to metered endpoints.
  marketplace: (
    <>
      <rect x="92" y="88" width="46" height="46" rx="10" />
      <path d="M92 111H40M138 111h52M115 88V44M115 134v44" />
      <circle cx="30" cy="111" r="10" />
      <circle cx="200" cy="111" r="10" />
      <circle cx="115" cy="34" r="10" />
      <circle cx="115" cy="188" r="10" />
    </>
  ),
  // Layered stack, standing for a layered service architecture.
  api: (
    <>
      <rect x="46" y="46" width="138" height="34" rx="9" />
      <rect x="46" y="94" width="138" height="34" rx="9" />
      <rect x="46" y="142" width="138" height="34" rx="9" />
      <path d="M78 80v14M152 80v14M78 128v14M152 128v14" />
    </>
  ),
  // Records held in a scoped container.
  contacts: (
    <>
      <rect x="52" y="52" width="126" height="118" rx="12" />
      <circle cx="90" cy="92" r="14" />
      <path d="M70 134c0-11 9-20 20-20s20 9 20 20" />
      <path d="M126 86h32M126 104h32M126 122h20" />
    </>
  ),
}

export default function ProjectVisual({
  project,
  priority = false,
  className = '',
}: {
  project: Project
  priority?: boolean
  className?: string
}) {
  if (project.visual.kind === 'screenshot') {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={project.visual.image}
          alt={project.visual.imageAlt}
          width={1200}
          height={750}
          unoptimized
          priority={priority}
          loading={priority ? undefined : 'lazy'}
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="h-full w-full object-cover"
        />
      </div>
    )
  }

  const motif = motifs[project.visual.motif] ?? motifs.api

  return (
    <div
      className={`texture-grid relative overflow-hidden bg-card-raised ${className}`}
      aria-hidden="true"
    >
      {/* Single static accent wash — no animation, consistent with the rest
          of the section transitions. */}
      <div className="wash-top-right absolute inset-0" />

      <div className="absolute inset-0 grid place-items-center">
        <svg
          viewBox="0 0 230 230"
          className="h-[62%] w-[62%] text-accent/35"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {motif}
        </svg>
      </div>

      {/* Stack as a quiet caption, which is genuinely informative where a
          screenshot would have been. */}
      <p className="absolute bottom-4 left-5 text-[0.65rem] font-semibold tracking-[0.16em] text-faint uppercase">
        {project.stack.slice(0, 3).join(' · ')}
      </p>
    </div>
  )
}
