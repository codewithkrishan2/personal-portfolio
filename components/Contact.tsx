'use client'

import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import emailjs from '@emailjs/browser'
import { DUR, EASE, gsap, prefersReducedMotion } from '@/lib/gsap'
import { site } from '@/lib/site'
import SectionHeading from './SectionHeading'
import AnimScope from './gsap/AnimScope'
import Magnetic from './motion/Magnetic'

/**
 * EmailJS identifiers. These are browser-side values by design (the public key
 * is meant to be exposed), but they are read from env first so they can be
 * rotated without a code change. The fallbacks keep an unconfigured deploy
 * working exactly as the previous site did.
 */
const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? 'service_c1zbveh'
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? 'template_r3qqy8d'
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? 'AhQ7M1kBPQAgRsv_Z'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const details = [
  { label: 'Email', value: site.email, href: `mailto:${site.email}` },
  { label: 'Phone', value: site.phone, href: `tel:${site.phoneHref}` },
  { label: 'Location', value: site.location, href: null },
]

const openTo = [
  'Full-time engineering roles',
  'Freelance and contract work',
  'Building something from scratch',
]

/**
 * Focus is a border and ring transition, never a size change, so focusing a
 * field cannot nudge the layout.
 */
const fieldClass =
  'w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-faint focus:border-accent focus:ring-2 focus:ring-accent/25 focus:outline-none'

export default function Contact() {
  const formRef = useRef<HTMLFormElement>(null)
  const scope = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('idle')

  /** Success and error feedback gets a small attention nudge. */
  useGSAP(
    () => {
      if (status === 'idle' || status === 'sending' || prefersReducedMotion()) return
      const note = scope.current?.querySelector('[data-status-note]')
      if (!note) return

      if (status === 'sent') {
        gsap.fromTo(
          note,
          { y: -6, opacity: 0 },
          { y: 0, opacity: 1, duration: DUR.text, ease: EASE }
        )
      } else {
        // A short shake reads as "try again" without being alarming.
        gsap.fromTo(
          note,
          { x: -5 },
          { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.35)' }
        )
      }
    },
    { scope, dependencies: [status] }
  )

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!formRef.current) return

    setStatus('sending')
    try {
      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, formRef.current, PUBLIC_KEY)
      setStatus('sent')
      formRef.current.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-y scroll-mt-24">
      <div ref={scope}>
        <AnimScope className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <SectionHeading
              id="contact-heading"
              eyebrow="Contact"
              title="Let's work together"
              lede="Whether you're hiring, have a project in mind, or just want to talk through an idea — a message is the fastest way to reach me."
            />

            <ul
              data-stagger="li"
              data-stagger-type="scale"
              data-stagger-step="0.06"
              className="mt-7 flex flex-wrap gap-1.5"
            >
              {openTo.map((item) => (
                <li key={item} className="chip chip-accent chip-hover">
                  {item}
                </li>
              ))}
            </ul>

            <dl data-stagger="[data-detail]" data-stagger-step="0.08" className="mt-8 space-y-5">
              {details.map((item) => (
                <div key={item.label} data-detail>
                  <dt className="text-[0.7rem] font-semibold tracking-[0.14em] text-accent uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 text-[0.95rem] text-ink">
                    {item.href ? (
                      <a
                        href={item.href}
                        className="underline decoration-line decoration-2 underline-offset-4 transition hover:text-accent hover:decoration-accent"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div data-anim="up" data-anim-delay="0.14" className="mt-8">
              <a
                href={site.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-base btn-outline press group"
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
            </div>
          </div>

          {/* Form enters as one block, slightly after the details column. */}
          <div data-anim="up" data-anim-delay="0.12">
            <div className="card-base p-6 md:p-8">
              <h3 className="h-card">Send me a message</h3>

              <form ref={formRef} onSubmit={onSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="from_name" className="mb-1.5 block text-sm font-medium text-ink">
                    Name
                  </label>
                  <input
                    id="from_name"
                    name="from_name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="from_email" className="mb-1.5 block text-sm font-medium text-ink">
                    Email
                  </label>
                  <input
                    id="from_email"
                    name="from_email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-ink">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    required
                    placeholder="What would you like to build?"
                    className={`${fieldClass} resize-y`}
                  />
                </div>

                <Magnetic max={4} className="w-full">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="btn-base btn-primary btn-primary-hover press group w-full disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === 'sending' ? 'Sending…' : 'Send message'}
                    {status !== 'sending' && (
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
                    )}
                  </button>
                </Magnetic>

                {/* Announced to screen readers when it changes. */}
                <p
                  data-status-note
                  role="status"
                  aria-live="polite"
                  className={`min-h-5 text-sm ${status === 'error' ? 'text-red-400' : 'text-accent'}`}
                >
                  {status === 'sent' && 'Thanks — your message is on its way.'}
                  {status === 'error' &&
                    `Something went wrong. Email me directly at ${site.email}.`}
                </p>
              </form>
            </div>
          </div>
        </AnimScope>
      </div>
    </section>
  )
}
