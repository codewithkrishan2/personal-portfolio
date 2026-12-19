import Link from 'next/link'
import { projects } from '@/lib/data'
import SectionHeading from './SectionHeading'
import ProjectVisual from './ProjectVisual'
import StatusPill from './StatusPill'
import AnimScope from './gsap/AnimScope'

/**
 * Selected work.
 *
 * Each project is presented as a sequence rather than appearing at once: the
 * visual is wiped open, then heading and status, description, the problem,
 * features, contribution, stack, and links last. Every card has its own
 * trigger, so projects introduce themselves one at a time as you scroll.
 *
 * Pinning was considered and rejected. Five pinned projects would add roughly
 * five viewport-heights of scroll and take over the wheel on a page people
 * also need to skim. The scrubbed drift inside each visual gives the same
 * sense of depth without hijacking scrolling, and every project stays
 * reachable by normal scrolling and by keyboard.
 */
export default function Projects() {
  return (
    <section id="work" aria-labelledby="work-heading" className="section-y scroll-mt-24">
      <AnimScope className="container-page">
        <SectionHeading
          id="work-heading"
          eyebrow="Selected work"
          title="Projects and platforms I've built"
          lede="A mix of professional platform work and things I've built on my own. Each has a case study covering the architecture and the decisions behind it."
        />
      </AnimScope>

      <div className="container-page section-gap space-y-5">
        {projects.map((project, i) => {
          const flipped = i % 2 === 1

          return (
            <AnimScope key={project.slug}>
              <article className="card-base card-interactive group grid items-stretch overflow-hidden lg:grid-cols-[0.85fr_1.15fr]">
                {/* Visual: clip wipe on entry, scrubbed drift, zoom on hover */}
                <div
                  data-anim="clip"
                  className={`relative min-h-52 overflow-hidden lg:min-h-full ${
                    flipped ? 'lg:order-2' : ''
                  }`}
                >
                  <div data-parallax="16" className="h-full w-full">
                    <ProjectVisual
                      project={project}
                      priority={i === 0}
                      className="h-full w-full transition-transform duration-[700ms] ease-out group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* Index marker, so the set reads as a sequence. */}
                  <span
                    aria-hidden="true"
                    className="absolute top-5 left-5 z-10 text-[0.68rem] font-bold tracking-[0.18em] text-ink/70 tabular-nums"
                  >
                    {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                  </span>
                </div>

                <div data-stagger="[data-seq]" data-stagger-step="0.07" className="flex flex-col p-6 md:p-8">
                  <div data-seq className="flex flex-wrap items-center gap-3">
                    <h3 className="text-xl font-bold text-ink md:text-[1.35rem]">
                      {project.title}
                    </h3>
                    <StatusPill status={project.status} />
                  </div>

                  <p data-seq className="mt-2.5 text-[0.95rem] leading-relaxed text-dim">
                    {project.tagline}
                  </p>

                  <div data-seq className="mt-5 border-l-2 border-accent/40 pl-4">
                    <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-faint uppercase">
                      The problem
                    </p>
                    <p className="mt-1.5 text-[0.85rem] leading-relaxed text-dim">
                      {project.problem}
                    </p>
                  </div>

                  <p
                    data-seq
                    className="mt-5 text-[0.7rem] font-semibold tracking-[0.14em] text-faint uppercase"
                  >
                    Key features
                  </p>

                  <ul
                    data-stagger="li"
                    data-stagger-step="0.055"
                    className="mt-2.5 grid gap-1.5 sm:grid-cols-2"
                  >
                    {project.features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex gap-2 text-[0.8rem] leading-snug text-dim">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-accent"
                        >
                          <path
                            d="m5 13 4 4L19 7"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <p data-seq className="mt-5 text-[0.85rem] leading-relaxed text-dim">
                    <span className="font-semibold text-ink">My contribution: </span>
                    {project.contribution}
                  </p>

                  <ul
                    data-stagger="li"
                    data-stagger-type="scale"
                    data-stagger-step="0.04"
                    className="mt-5 flex flex-wrap gap-1.5"
                  >
                    {project.stack.map((tech) => (
                      <li key={tech} className="chip chip-hover">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <div
                    data-seq
                    className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-line pt-5"
                  >
                    <Link
                      href={`/work/${project.slug}`}
                      className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                    >
                      Read case study
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover/link:translate-x-1"
                      >
                        <path
                          d="M5 12h14m0 0-6-6m6 6-6 6"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>

                    {project.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-dim transition-colors hover:text-ink"
                      >
                        {link.type === 'repo' ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 .5a11.5 11.5 0 0 0-3.63 22.42c.57.1.78-.25.78-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .96-.3 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.18-1.48 3.14-1.18 3.14-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .3.2.66.79.55A11.5 11.5 0 0 0 12 .5Z" />
                          </svg>
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                              d="M7 17 17 7M17 7H9m8 0v8"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            </AnimScope>
          )
        })}
      </div>

      <AnimScope className="container-page">
        <div data-anim="up" className="mt-8">
          <Link href="/work" className="btn-base btn-outline press group">
            View all work
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="arrow-nudge"
            >
              <path
                d="M5 12h14m0 0-6-6m6 6-6 6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </AnimScope>
    </section>
  )
}
