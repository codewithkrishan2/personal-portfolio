import { skillGroups } from '@/lib/data'
import SectionHeading from './SectionHeading'
import AnimScope from './gsap/AnimScope'
import SpotlightCard from './motion/SpotlightCard'
import TechMarquee from './gsap/TechMarquee'

/**
 * Skills, grouped by purpose.
 *
 * Category cards arrive in sequence and each card's badges follow in a tight
 * stagger. The marquee above them is scroll-velocity driven rather than a
 * continuous loop, so it responds to the reader instead of playing at them.
 *
 * No network-line effect between categories: at eight cards across four
 * columns the connectors read as clutter and animate without conveying
 * anything.
 */
export default function Skills() {
  // Primary technologies only — the marquee is a summary, not the full list.
  const headline = skillGroups.flatMap((g) => g.items.filter((i) => i.primary).map((i) => i.name))

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="surface-alt wash-top-right section-y scroll-mt-24"
    >
      <AnimScope className="container-page">
        <SectionHeading
          id="skills-heading"
          eyebrow="Toolkit"
          title="What I work with"
          lede="Grouped by what each thing is for. Highlighted items are the stack I work in day to day; the rest I have genuine working familiarity with."
        />

        <TechMarquee items={headline} className="section-gap -mx-5 md:-mx-10" />

        <div
          data-stagger="[data-card]"
          data-stagger-step="0.07"
          className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          {skillGroups.map((group) => (
            <div key={group.name} data-card>
              <SpotlightCard className="card-base card-interactive card-lift group flex h-full flex-col p-5">
                <h3 className="text-[0.95rem] font-bold text-ink">{group.name}</h3>
                <p className="mt-1.5 text-[0.78rem] leading-snug text-faint">{group.note}</p>

                <ul
                  data-stagger="li"
                  data-stagger-type="scale"
                  data-stagger-step="0.03"
                  className="mt-4 flex flex-wrap gap-1.5"
                >
                  {group.items.map((item) => (
                    <li
                      key={item.name}
                      className={`chip chip-hover ${
                        item.primary ? 'chip-accent transition-colors group-hover:border-accent' : ''
                      }`}
                    >
                      {item.name}
                    </li>
                  ))}
                </ul>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </AnimScope>
    </section>
  )
}
