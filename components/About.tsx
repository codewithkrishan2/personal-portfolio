import Image from 'next/image'
import { site } from '@/lib/site'
import SectionHeading from './SectionHeading'
import AnimScope from './gsap/AnimScope'
import Magnetic from './motion/Magnetic'

/**
 * About.
 *
 * The portrait is uncovered with a clip wipe, then drifts against the text as
 * the section passes. The drift is applied to the image inside the card, not
 * the card itself, so the border stays fixed and nothing reflows.
 */
export default function About() {
  const paragraphs = [
    <>
      I&apos;m a Software Development Engineer with{' '}
      <strong className="font-semibold text-ink">two years of professional experience</strong>,
      currently at Asmadiya Technologies in {site.city}. In that time I&apos;ve worked on four
      production platforms — workflow automation, B2B distribution, a FinTech API marketplace, and
      internal enterprise tooling — which is a wider range than most people get early on, and it
      shaped how I work.
    </>,
    <>
      I&apos;m not a single-language engineer. Some of those platforms were Java and Spring Boot,
      others Node.js and Express; the front ends were React and Angular; the data sat in PostgreSQL,
      MySQL and Redis, and it all ran on AWS. I pick the tool the problem calls for rather than the
      one I&apos;m most comfortable with, and I&apos;ve found that having built both sides of an API
      makes the contract between them much easier to get right.
    </>,
    <>
      What I actually enjoy is the problem, not the technology. Working out why a workflow silently
      stalls, how to meter usage precisely enough to bill from, how to let a product integrate with
      hundreds of external tools without writing hundreds of code paths. Those are business problems
      wearing technical clothes, and solving them properly is the part of this job I find genuinely
      satisfying.
    </>,
    <>
      Away from the editor I travel as often as I can manage — new places reset my thinking in a way
      another hour of debugging never does. If you&apos;re hiring, or you have something you need
      built, I&apos;d be glad to hear about it.
    </>,
  ]

  return (
    <section id="about" aria-labelledby="about-heading" className="section-y scroll-mt-24">
      <AnimScope className="container-page grid items-start gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
        <div className="relative mx-auto w-full max-w-[17rem] lg:sticky lg:top-28 lg:max-w-none">
          <div data-anim="clip" className="card-base overflow-hidden p-0">
            <div data-parallax="14">
              <Image
                src="/img/about.webp"
                alt="Krishan Kant Singh Gautam"
                width={820}
                height={1024}
                loading="lazy"
                unoptimized
                sizes="(max-width: 1024px) 17rem, 28vw"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div>
          <SectionHeading
            id="about-heading"
            eyebrow="About"
            title="Software engineer, across the whole stack"
          />

          {/* Paragraphs arrive in reading order. */}
          <div data-stagger="p" data-stagger-step="0.09" className="mt-6 space-y-4">
            {paragraphs.map((paragraph, i) => (
              <p key={i} className="text-[0.95rem] leading-relaxed text-dim">
                {paragraph}
              </p>
            ))}
          </div>

          <dl
            data-stagger="[data-fact]"
            data-stagger-step="0.06"
            className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2"
          >
            {[
              { label: 'Based in', value: site.location },
              { label: 'Currently', value: 'Software Development Engineer at Asmadiya Technologies' },
              { label: 'Works across', value: 'Backend, frontend, APIs, databases, cloud' },
              { label: 'Online as', value: site.handle },
            ].map((item) => (
              <div key={item.label} data-fact>
                <dt className="text-[0.7rem] font-semibold tracking-[0.14em] text-accent uppercase">
                  {item.label}
                </dt>
                <dd className="mt-1.5 text-sm text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>

          {/* Résumé button last. */}
          <div data-anim="up" data-anim-delay="0.18" className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <a
                href={site.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-base btn-primary btn-primary-hover press group"
              >
                View résumé
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="arrow-nudge"
                >
                  <path
                    d="M7 17 17 7M17 7H9m8 0v8"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </Magnetic>

            <a href="#contact" className="btn-base btn-outline press">
              Get in touch
            </a>
          </div>
        </div>
      </AnimScope>
    </section>
  )
}
