'use client'

import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { DUR, EASE, ScrollTrigger, gsap, prefersReducedMotion } from '@/lib/gsap'
import { education, experience } from '@/lib/data'
import SectionHeading from './SectionHeading'
import AnimScope from './gsap/AnimScope'
import SpotlightCard from './motion/SpotlightCard'

/**
 * Experience, as a scroll-drawn timeline.
 *
 * Three scroll-linked behaviours, all GSAP:
 *   1. the amber rail scrubs from scaleY 0 to 1 across the section
 *   2. a travelling marker follows the scroll down the rail
 *   3. each node lights when its own card reaches reading position
 *
 * The rail and marker are scrubbed (tied to scroll position), while node
 * activation is a one-shot toggle — so the line feels continuous while the
 * nodes feel like arrivals.
 */
export default function Experience() {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = scope.current
      if (!root) return

      const track = root.querySelector<HTMLElement>('[data-track]')
      const rail = root.querySelector<HTMLElement>('[data-rail]')
      const marker = root.querySelector<HTMLElement>('[data-marker]')
      const nodes = gsap.utils.toArray<HTMLElement>('[data-node]', root)
      const reduced = prefersReducedMotion()

      if (reduced) {
        // Static end state: rail drawn, nodes lit, no scroll subscriptions.
        if (rail) gsap.set(rail, { scaleY: 1 })
        if (marker) gsap.set(marker, { opacity: 0 })
        nodes.forEach((n) => n.setAttribute('data-active', 'true'))
        return
      }

      if (track && rail) {
        gsap.fromTo(
          rail,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: '50% 0%',
            scrollTrigger: { trigger: track, start: 'top 70%', end: 'bottom 58%', scrub: 0.4 },
          }
        )

        // Marker rides the same range, fading out at the ends so it does not
        // sit parked at the top or bottom of the rail.
        if (marker) {
          gsap.fromTo(
            marker,
            { top: '0%' },
            {
              top: '100%',
              ease: 'none',
              scrollTrigger: { trigger: track, start: 'top 70%', end: 'bottom 58%', scrub: 0.4 },
            }
          )
          gsap.fromTo(
            marker,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.3,
              scrollTrigger: { trigger: track, start: 'top 72%', end: 'top 60%', scrub: true },
            }
          )
        }
      }

      /*
        Node activation. A data attribute drives the styling so the lit state
        lives in CSS, and one trigger per node is cheap because there are four.
      */
      nodes.forEach((node) => {
        const card = node.closest('li')
        if (!card) return
        ScrollTrigger.create({
          trigger: card,
          start: 'top 62%',
          once: true,
          onEnter: () => {
            node.setAttribute('data-active', 'true')
            gsap.fromTo(
              node.querySelector('[data-node-halo]'),
              { scale: 0.4, opacity: 0 },
              { scale: 1, opacity: 1, duration: DUR.micro * 2, ease: EASE }
            )
          },
        })
      })
    },
    { scope }
  )

  const role = experience[0]

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="surface-alt wash-top-left section-y scroll-mt-24"
    >
      <AnimScope className="container-page">
        <SectionHeading
          id="experience-heading"
          eyebrow="Experience"
          title="Platforms I've helped build"
          lede="Two years of production work across workflow automation, B2B distribution, FinTech and internal enterprise tooling."
        />

        <div className="section-gap">
          <div
            data-anim="up"
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line pb-4"
          >
            <div>
              <h3 className="text-lg font-bold text-ink">
                {role.title}
                <span className="text-accent"> · {role.company}</span>
              </h3>
              <p className="body-text mt-1.5 max-w-2xl">{role.summary}</p>
            </div>
            <p className="flex shrink-0 items-center gap-2 text-sm font-medium text-dim">
              {role.current && (
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              )}
              <span>{role.period}</span>
              <span aria-hidden="true">·</span>
              <span>{role.location}</span>
            </p>
          </div>

          {/* Counters: the only genuinely numeric facts available. */}
          <dl data-stagger="[data-stat]" className="mt-5 grid max-w-xl grid-cols-3 gap-4">
            {[
              { value: role.projects.length, suffix: '', label: 'Production platforms' },
              { value: 200, suffix: '+', label: 'Tool integrations supported' },
              { value: 2, suffix: '+', label: 'Years of experience' },
            ].map((stat) => (
              <div key={stat.label} data-stat className="border-l border-line pl-3.5">
                <dt className="text-xl font-extrabold text-ink tabular-nums sm:text-2xl">
                  {/* Server-rendered with the final value, so no-JS and
                      crawlers see the real number. */}
                  <span data-count={stat.value} data-count-suffix={stat.suffix}>
                    {stat.value}
                    {stat.suffix}
                  </span>
                </dt>
                <dd className="mt-1 text-[0.68rem] leading-snug text-faint">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </AnimScope>

      {/* Timeline lives in its own scope so the rail logic is self-contained. */}
      <div ref={scope} className="container-page">
        <div data-track className="relative mt-10">
          <div
            className="absolute top-0 bottom-0 left-[21px] w-px bg-line md:left-[29px]"
            aria-hidden="true"
          />
          <div
            data-rail
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[21px] w-px origin-top bg-gradient-to-b from-accent via-accent to-accent/40 md:left-[29px]"
          />
          {/* Travelling marker */}
          <div
            data-marker
            aria-hidden="true"
            className="absolute left-[21px] z-20 -ml-[3px] h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_12px_var(--c-accent)] md:left-[29px]"
          />

          <ol className="space-y-5">
            {role.projects.map((platform, i) => (
              <li key={platform.name} className="relative pl-12 md:pl-16">
                <span
                  data-node
                  className="group/node absolute top-7 left-[13px] z-10 grid h-[18px] w-[18px] place-items-center md:left-[21px]"
                  aria-hidden="true"
                >
                  <span className="node-dot" />
                  <span data-node-halo className="node-halo" />
                </span>

                <AnimScope>
                  <div data-anim={i % 2 === 1 ? 'right' : 'left'}>
                    <SpotlightCard className="card-base card-interactive card-lift group flex flex-col p-6">
                      <div data-stagger="[data-seq]" data-stagger-step="0.055">
                        <p data-seq className="eyebrow text-[0.65rem]">
                          {platform.kind}
                        </p>

                        <h4
                          data-seq
                          className="h-card mt-2 transition-transform duration-300 group-hover:translate-x-0.5"
                        >
                          {platform.name}
                        </h4>

                        <p data-seq className="body-text mt-2.5">
                          {platform.what}
                        </p>

                        <p
                          data-seq
                          className="mt-5 text-[0.7rem] font-semibold tracking-[0.14em] text-faint uppercase"
                        >
                          What I did
                        </p>

                        {/* Bullets reveal one after another. */}
                        <ul
                          data-stagger="li"
                          data-stagger-step="0.07"
                          className="mt-2.5 grid gap-2"
                        >
                          {platform.did.map((item) => (
                            <li
                              key={item.slice(0, 40)}
                              className="flex gap-2.5 text-[0.825rem] leading-relaxed text-dim"
                            >
                              <span
                                className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-accent"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        {platform.scope && (
                          <ul
                            data-stagger="li"
                            data-stagger-type="scale"
                            data-stagger-step="0.06"
                            className="mt-5 flex flex-wrap gap-1.5"
                          >
                            {platform.scope.map((marker) => (
                              <li key={marker} className="chip chip-accent chip-hover">
                                {marker}
                              </li>
                            ))}
                          </ul>
                        )}

                        <ul
                          data-stagger="li"
                          data-stagger-type="scale"
                          data-stagger-step="0.045"
                          className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4"
                        >
                          {platform.stack.map((tech) => (
                            <li key={tech} className="chip chip-hover">
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </SpotlightCard>
                  </div>
                </AnimScope>
              </li>
            ))}
          </ol>
        </div>

        <AnimScope>
          <div
            data-anim="up"
            className="mt-10 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-line pt-7"
          >
            <div>
              <h3 className="text-base font-bold text-ink">{education.degree}</h3>
              <p className="mt-1 text-sm text-dim">
                {education.school} · {education.detail}
              </p>
            </div>
            <p className="text-sm font-medium text-dim">
              {education.year} · {education.location}
            </p>
          </div>
        </AnimScope>
      </div>
    </section>
  )
}
