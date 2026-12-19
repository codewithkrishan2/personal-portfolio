'use client'

import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import {
  ANIM_ATTR,
  CLEAR_PROPS,
  DUR,
  EASE,
  FROM,
  STAGGER,
  ScrollTrigger,
  SplitText,
  TO,
  gsap,
  prefersReducedMotion,
  type AnimType,
} from '@/lib/gsap'

/**
 * Declarative scroll-animation scope.
 *
 * Wrap a section in this and annotate elements with data attributes; the hook
 * builds the ScrollTriggers. Annotating markup beats wrapping every element in
 * its own animation component: no extra DOM nodes, and the animation logic
 * lives in one place instead of being re-implemented per section.
 *
 *   data-anim="up|down|left|right|scale|fade|clip"
 *   data-anim-delay="0.1"
 *   data-stagger=".selector"     sequence matching descendants
 *   data-stagger-type="up"       entry type for those children (default up)
 *   data-split                   split the heading and reveal it line by line
 *   data-float="10"              continuous idle bob, in pixels
 *   data-parallax="40"           scrub vertical drift, in pixels
 *   data-count="200"             count up to a number
 *   data-count-suffix="+"
 *   data-draw                    scrub scaleY from 0 to 1 (timeline rail)
 *   data-draw="x"                draw scaleX from 0 to 1 once (hairline rule)
 *
 * Why `gsap.from()` and not a pre-hidden CSS class: the static HTML must ship
 * with content visible, so crawlers and no-JS visitors see everything. `from()`
 * applies the start state at trigger time, which means nothing is ever hidden
 * by CSS that JavaScript then has to rescue.
 *
 * Cleanup is handled by useGSAP: every tween, ScrollTrigger and SplitText
 * created inside it is reverted when the component unmounts, which is what
 * stops Fast Refresh accumulating duplicate triggers.
 */
export default function AnimScope({
  children,
  className,
  as: Tag = 'div',
}: {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'section'
}) {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = scope.current
      if (!root) return

      const reduced = prefersReducedMotion()
      /** Reduced motion keeps the reveal but drops the travel. */
      const startVars = (type: AnimType) => (reduced ? FROM.fade : FROM[type])
      const endVars = (type: AnimType) => (reduced ? TO.fade : TO[type])

      /**
       * Builds one reveal tween.
       *
       * Three things here are deliberate:
       *
       *  - `fromTo`, never `from`. See the TO map in lib/gsap for the full
       *    story: a `from()` tween reads its end value off computed style and
       *    re-reads it on every ScrollTrigger.refresh(), which silently baked
       *    the start value in as the end on any element carrying a CSS
       *    transform transition.
       *
       *  - ANIM_ATTR is set before the tween is created, not in onStart,
       *    because `immediateRender` writes the start state at creation time.
       *    The element's own CSS transition has to be suspended for that write
       *    too, or the start state eases in instead of being applied.
       *
       *  - clearProps on completion hands transform back to CSS, so the
       *    `:hover` lift on cards and chips still works afterwards.
       */
      const reveal = (
        targets: HTMLElement[],
        type: AnimType,
        extra: gsap.TweenVars = {}
      ) => {
        targets.forEach((el) => el.setAttribute(ANIM_ATTR, ''))
        return gsap.fromTo(targets, startVars(type), {
          ...endVars(type),
          duration: reduced ? 0.3 : DUR.card,
          ease: EASE,
          overwrite: 'auto',
          onComplete: () => {
            gsap.set(targets, { clearProps: CLEAR_PROPS })
            targets.forEach((el) => el.removeAttribute(ANIM_ATTR))
          },
          ...extra,
        })
      }

      /* ---------------------------------------------------- split headings */
      root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
        if (reduced) {
          gsap.from(el, {
            opacity: 0,
            duration: 0.3,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          })
          return
        }

        /*
          SplitText replaced hand-rolled word splitting. Doing it manually
          collapsed the spaces between words — headings rendered as
          "WhatIcanbuildforyou" — because a trailing space inside an
          inline-block is dropped by CSS. SplitText handles whitespace and
          line wrapping correctly, and `mask: 'lines'` gives the clipped
          uncover effect without extra markup.
        */
        const split = SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          /*
            `autoSplit` is deliberately off. It re-splits on resize, and with a
            one-shot `from()` tween a re-split after the animation has finished
            would recreate the lines at their start offset with nothing left to
            animate them back — leaving the heading pushed out of its mask.
          */
          autoSplit: false,
        })

        const lines = split.lines as HTMLElement[]
        gsap.fromTo(
          lines,
          { yPercent: 108 },
          {
            yPercent: 0,
            duration: DUR.text,
            ease: EASE,
            stagger: 0.085,
            onComplete: () => gsap.set(lines, { clearProps: 'transform' }),
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          }
        )
      })

      /* ------------------------------------------------- single-element reveals */
      const singles = Array.from(root.querySelectorAll<HTMLElement>('[data-anim]'))
      if (singles.length) {
        // batch() creates one shared trigger per group of elements that come
        // into view together, instead of one ScrollTrigger per node.
        ScrollTrigger.batch(singles, {
          interval: 0.12,
          batchMax: 8,
          start: 'top 88%',
          onEnter: (batch) =>
            (batch as HTMLElement[]).forEach((el) => {
              const type = (el.dataset.anim || 'up') as AnimType
              reveal([el], type, { delay: parseFloat(el.dataset.animDelay || '0') })
            }),
          once: true,
        })
      }

      /* ------------------------------------------------------------ staggers */
      root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((container) => {
        const selector = container.dataset.stagger
        if (!selector) return
        const items = gsap.utils.toArray<HTMLElement>(selector, container)
        if (!items.length) return

        const type = (container.dataset.staggerType || 'up') as AnimType
        const step = parseFloat(container.dataset.staggerStep || String(STAGGER.normal))

        reveal(items, type, {
          stagger: reduced ? 0.02 : step,
          scrollTrigger: { trigger: container, start: 'top 85%', once: true },
        })
      })

      /* -------------------------------------------------------------- float */
      /*
        Idle bob for decorative figures. Unlike the reveals this never ends, so
        it is gated on the element being on screen — an infinite tween left
        running for a figure three sections away costs frames for nothing.
      */
      if (!reduced) {
        root.querySelectorAll<HTMLElement>('[data-float]').forEach((el) => {
          const amount = parseFloat(el.dataset.float || '10')
          const tween = gsap.to(el, {
            y: amount,
            duration: 3.2,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
            paused: true,
          })
          ScrollTrigger.create({
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
          })
        })
      }

      /* ----------------------------------------------------------- parallax */
      if (!reduced) {
        root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
          const distance = parseFloat(el.dataset.parallax || '40')
          gsap.fromTo(
            el,
            { y: distance },
            {
              y: -distance,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          )
        })
      }

      /* ------------------------------------------------------- rail drawing */
      root.querySelectorAll<HTMLElement>('[data-draw]').forEach((el) => {
        // data-draw="x" draws a horizontal rule; anything else is vertical.
        const horizontal = el.dataset.draw === 'x'
        const axis = horizontal ? 'scaleX' : 'scaleY'
        const origin = horizontal ? '0% 50%' : '50% 0%'

        if (reduced) {
          gsap.set(el, { [axis]: 1 })
          return
        }
        const target = el.dataset.drawTrigger
          ? root.querySelector<HTMLElement>(el.dataset.drawTrigger)
          : el.parentElement

        /*
          A horizontal rule marks the start of a block, so it draws on entry
          as a one-shot. A vertical rail tracks reading position down a whole
          section, so it stays scrubbed to the scroll.
        */
        gsap.fromTo(
          el,
          { [axis]: 0 },
          horizontal
            ? {
                scaleX: 1,
                duration: 0.9,
                ease: EASE,
                transformOrigin: origin,
                scrollTrigger: { trigger: target || el, start: 'top 88%', once: true },
              }
            : {
                scaleY: 1,
                ease: 'none',
                transformOrigin: origin,
                scrollTrigger: {
                  trigger: target || el,
                  start: 'top 72%',
                  end: 'bottom 60%',
                  scrub: 0.5,
                },
              }
        )
      })

      /* ----------------------------------------------------------- counters */
      root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        const end = parseFloat(el.dataset.count || '0')
        const suffix = el.dataset.countSuffix || ''
        if (reduced) {
          el.textContent = `${end}${suffix}`
          return
        }
        const obj = { value: 0 }
        gsap.to(obj, {
          value: end,
          duration: 1.2,
          ease: EASE,
          onUpdate: () => {
            el.textContent = `${Math.round(obj.value)}${suffix}`
          },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        })
      })

      /*
        One refresh after setup. Images above a trigger can finish decoding
        after the triggers are created, which shifts their start positions.
      */
      ScrollTrigger.refresh()
    },
    { scope }
  )

  return (
    <Tag ref={scope as React.Ref<HTMLDivElement>} className={className}>
      {children}
    </Tag>
  )
}
