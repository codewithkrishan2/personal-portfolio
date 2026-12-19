import type { Metadata } from 'next'
import Link from 'next/link'
import Doodle from '@/components/Doodle'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main id="main" className="container-page flex min-h-[100svh] items-center py-24">
      <div className="grid w-full items-center gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
        <div className="max-w-xl">
          <p className="text-sm font-semibold tracking-[0.18em] text-accent uppercase">Error 404</p>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3.25rem)] leading-tight font-extrabold tracking-tight">
            That page doesn&apos;t exist
          </h1>
          <p className="mt-5 text-base leading-relaxed text-dim">
            The link may be out of date, or the page may have moved.
          </p>
          <Link
            href="/"
            className="mt-9 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent transition hover:brightness-110"
          >
            Back to the homepage
          </Link>
        </div>

        {/*
          The dropped-papers figure carries the "something went wrong here"
          idea better than another line of apology copy. CSS animation rather
          than GSAP: this page is otherwise static, so a float here avoids
          pulling the whole animation runtime onto a page nobody lands on
          deliberately.
        */}
        <Doodle name="clumsy" className="float-idle mx-auto w-full max-w-md md:max-w-none" />
      </div>
    </main>
  )
}
