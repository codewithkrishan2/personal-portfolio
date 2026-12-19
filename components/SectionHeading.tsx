/**
 * The single section-heading pattern for the whole page.
 *
 * A server component now: the entrance is declared with data attributes and
 * driven by the enclosing AnimScope, so no client bundle is needed for a
 * heading. Reveal order is fixed here — label, then heading line by line, then
 * lede — so every section introduces itself identically.
 */
export default function SectionHeading({
  eyebrow,
  title,
  lede,
  id,
  align = 'left',
}: {
  eyebrow: string
  title: string
  lede?: string
  id?: string
  align?: 'left' | 'center'
}) {
  const centered = align === 'center'

  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p data-anim="up" className={`eyebrow mb-3 ${centered ? 'justify-center' : ''}`}>
        {!centered && <span className="h-px w-7 bg-accent" aria-hidden="true" />}
        {eyebrow}
      </p>

      {/* data-split: SplitText splits this into lines and uncovers each one. */}
      <h2 id={id} data-split className="h-section">
        {title}
      </h2>

      {lede && (
        <p data-anim="up" data-anim-delay="0.12" className="body-text measure mt-3.5">
          {lede}
        </p>
      )}
    </div>
  )
}
