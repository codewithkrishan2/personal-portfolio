import { readFileSync } from 'node:fs'
import path from 'node:path'

/**
 * Inlines a CC0 illustration from assets/illustrations.
 *
 * Inlined rather than served as an <img> because the processed files use
 * `currentColor` for the figure and `var(--c-accent)` for the highlight. An
 * SVG loaded through <img> is an isolated document: it cannot see the page's
 * custom properties, so the accent would disappear and `currentColor` would
 * fall back to black — invisible on a near-black background. Inlining is what
 * makes one file render correctly in both themes.
 *
 * This is a server component, so the read happens at build time and the markup
 * is baked into the exported HTML. Cost is HTML bytes, which gzip well, and no
 * JavaScript at all — importing these as React components instead would have
 * put ~60 kB of path data into the client bundle.
 *
 * dangerouslySetInnerHTML is safe here: the input is a build-time local file
 * under version control, never user input.
 *
 * Decorative by default. These figures repeat what the surrounding copy already
 * says, so they are hidden from assistive tech unless given an explicit label.
 */
export default function Doodle({
  name,
  set = 'doodles',
  className = '',
  label,
  ...rest
}: {
  name: string
  set?: 'doodles' | 'peeps'
  className?: string
  label?: string
  /*
    Rest props exist so callers can attach AnimScope's data attributes
    (data-float, data-parallax, data-anim) without this component needing to
    know about the animation system.
  */
} & Omit<React.ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML' | 'children'>) {
  const file = path.join(process.cwd(), 'assets/illustrations', set, `${name}.svg`)

  let svg: string
  try {
    svg = readFileSync(file, 'utf8')
  } catch {
    // A missing figure should not take the whole build down.
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[Doodle] missing illustration: ${set}/${name}.svg`)
    }
    return null
  }

  return (
    <div
      className={`doodle ${className}`}
      // The figure is redundant next to the copy, so it stays out of the
      // accessibility tree unless the caller says otherwise.
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...rest}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
