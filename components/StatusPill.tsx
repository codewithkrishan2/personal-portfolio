import type { ProjectStatus } from '@/lib/data'

/**
 * One status pill used everywhere a project appears, so the same status never
 * renders two different ways.
 *
 * Only "Offline" and "In Progress" are muted; "Delivered" and "Source
 * available" are factual, not apologetic. No status implies a live deployment
 * unless there is actually a URL to visit.
 */
const styles: Record<ProjectStatus, string> = {
  'In Progress': 'border-accent-soft bg-accent-soft text-accent',
  Delivered: 'border-positive-soft bg-positive-soft text-positive',
  'Source available': 'border-line bg-card-raised text-dim',
  Offline: 'border-line bg-card-raised text-faint',
}

export default function StatusPill({
  status,
  className = '',
}: {
  status: ProjectStatus
  className?: string
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.68rem] font-semibold ${styles[status]} ${className}`}
    >
      {status === 'In Progress' && (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span>
      )}
      {status}
    </span>
  )
}
