import { services } from '@/lib/data'
import SectionHeading from './SectionHeading'
import AnimScope from './gsap/AnimScope'

/**
 * Four capabilities, one per full-width row.
 *
 * This replaced a 2x2 grid of bordered cards. Each service carries four layers
 * of content — a plain-language line, a paragraph, four deliverables and a tag
 * row — and showing two of those side by side meant reading roughly 180 words
 * at once across two columns. The card borders added a further four rectangles
 * of visual noise on top of that.
 *
 * Three things do the de-cluttering:
 *
 *  1. One row at a time. Rows are full width and tall, so roughly one occupies
 *     the viewport and the eye has one place to go.
 *
 *  2. No card chrome. Rows are separated by a hairline that draws itself on
 *     entry, which marks a new item without boxing it. Every other section on
 *     the page uses cards, so this one reading as editorial is deliberate
 *     contrast rather than an inconsistency.
 *
 *  3. A clear hierarchy inside the row. The plain-language line is promoted to
 *     the largest text because it is the one line a non-technical reader can
 *     use; the paragraph explains; the deliverables sit in a quiet two-column
 *     grid that reads as a spec list rather than more prose; tags close it.
 *
 * The number and title are sticky on desktop, so the thing being described
 * stays on screen while its detail scrolls past. That is the "one by one"
 * effect without pinning the section and taking over the scroll.
 */
export default function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="section-y relative isolate overflow-hidden scroll-mt-24"
    >
      <AnimScope className="container-page">
        <SectionHeading
          id="services-heading"
          eyebrow="What I do"
          title="What I can build for you"
          lede="Four areas I work across. In practice most projects touch all of them, which is the point of being able to do each."
        />

        <ul className="section-gap">
          {services.map((service, i) => (
            <li key={service.title} className="group/row relative">
              {/*
                Hairline between rows, drawn on entry. scaleX from the left,
                so it reads as the row opening rather than as a static border.
              */}
              {i > 0 && (
                <span
                  aria-hidden="true"
                  data-draw="x"
                  className="block h-px w-full origin-left bg-line"
                />
              )}

              {/*
                Height follows content. A forced min-height made each row a
                tall box with the content top-aligned in it, which read as
                unfinished rather than airy. Generous padding does the spacing
                work instead, and the per-row reveal is what actually delivers
                "one at a time": the next row's content stays hidden until it
                crosses its own trigger.
              */}
              <div className="grid gap-x-10 gap-y-7 py-12 lg:grid-cols-[12rem_1fr_15rem] lg:gap-x-12 lg:py-20">
                {/*
                  Sticky so the capability being described stays on screen
                  while its detail scrolls past. `top` matches the sticky
                  header offset.
                */}
                <div className="lg:sticky lg:top-28 lg:self-start">
                  <div
                    data-parallax="12"
                    aria-hidden="true"
                    className="text-5xl leading-none font-extrabold text-faint/25 tabular-nums lg:text-7xl"
                  >
                    0{i + 1}
                  </div>
                  <h3 data-anim="up" className="mt-3 text-xl font-bold text-ink lg:mt-5">
                    {service.title}
                  </h3>
                </div>

                {/* Prose column: the argument. */}
                <div data-stagger="[data-seq]" data-stagger-step="0.07">
                  {/* Promoted: the one line that needs no technical context. */}
                  <p
                    data-seq
                    className="text-lg leading-snug font-medium text-accent lg:text-xl"
                  >
                    {service.plain}
                  </p>

                  <p data-seq className="body-text mt-5">
                    {service.body}
                  </p>

                  <ul data-seq className="mt-7 flex flex-wrap gap-1.5">
                    {service.tags.map((tag) => (
                      <li key={tag} className="chip chip-hover">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>

                {/*
                  Deliverables as a narrow right rail, not stacked under the
                  paragraph. They restate the paragraph's facts in list form,
                  so setting them apart as labelled metadata stops the
                  repetition reading as padding — side by side they scan as
                  "here is the same thing as a checklist".
                */}
                <div data-stagger="[data-item]" data-stagger-step="0.05">
                  <p
                    data-item
                    className="text-[0.65rem] font-semibold tracking-[0.16em] text-faint uppercase"
                  >
                    Includes
                  </p>
                  <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                    {service.delivers.map((item) => (
                      <li
                        key={item}
                        data-item
                        className="flex gap-2.5 text-[0.8rem] leading-snug text-dim"
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                          className="mt-[0.3rem] shrink-0 text-accent/70"
                        >
                          <path
                            d="m5 13 4 4L19 7"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </AnimScope>
    </section>
  )
}
