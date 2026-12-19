import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import JsonLd from '@/components/JsonLd'
import ProjectVisual from '@/components/ProjectVisual'
import StatusPill from '@/components/StatusPill'
import { breadcrumbSchema, graph, softwareSchema } from '@/lib/schema'
import { projects } from '@/lib/data'
import { site } from '@/lib/site'

/** Required for `output: 'export'` — every project URL is emitted at build time. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

function find(slug: string) {
  return projects.find((p) => p.slug === slug)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = find(slug)
  if (!project) return {}

  const title = `${project.title} — case study`

  return {
    /*
      Absolute, so the "— Krishan Kant Singh Gautam" template suffix is not
      appended: with it, the longer project names ran past the ~60 characters
      Google shows. The homepage targets the name query; these pages target the
      project and its stack, and the brand is still carried by the Person
      schema, the breadcrumbs and the header.
    */
    title: { absolute: title },
    description: project.detail.summary,
    keywords: [...project.stack, project.title, site.name],
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: 'article',
      url: `${site.url}/work/${project.slug}`,
      title,
      description: project.detail.summary,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: project.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: project.detail.summary,
      images: ['/og-image.png'],
    },
  }
}

/** Consistent label above each case-study block. */
function Label({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="eyebrow mb-3 text-[0.68rem]">
      <span className="h-px w-6 bg-accent" aria-hidden="true" />
      {children}
    </h2>
  )
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = find(slug)
  if (!project) notFound()

  const repo = project.links.find((l) => l.type === 'repo')?.href
  const others = projects.filter((p) => p.slug !== project.slug).slice(0, 3)

  return (
    <>
      <Header />
      <JsonLd
        json={graph(
          softwareSchema({
            title: project.title,
            blurb: project.detail.summary,
            stack: project.stack,
            slug: project.slug,
            repo,
          }),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
            { name: project.title, path: `/work/${project.slug}` },
          ])
        )}
      />

      <main id="main" className="container-page pt-28 pb-20 md:pt-36">
        <article className="mx-auto max-w-3xl">
          {/* ---- Header ---- */}
          <nav aria-label="Breadcrumb" className="text-xs text-faint">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-accent">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/work" className="hover:text-accent">
                  Work
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-dim">
                {project.title}
              </li>
            </ol>
          </nav>

          <header className="mt-5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="h-section text-[clamp(1.8rem,4.2vw,2.6rem)]">{project.title}</h1>
              <StatusPill status={project.status} />
            </div>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-dim">{project.tagline}</p>

            <ul className="mt-5 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>

            {project.links.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-base btn-outline"
                  >
                    {link.label}
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M7 17 17 7M17 7H9m8 0v8"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-faint italic">
                {project.status === 'Delivered'
                  ? 'Client work — no public repository or demo available.'
                  : 'No public repository or demo available.'}
              </p>
            )}
          </header>

          <ProjectVisual
            project={project}
            priority
            className="mt-8 aspect-[16/9] w-full rounded-card border border-line"
          />

          {/* ---- Overview ---- */}
          <section className="mt-12">
            <Label>Overview</Label>
            <p className="text-[0.95rem] leading-relaxed text-dim">{project.detail.overview}</p>
          </section>

          {/* ---- Problem ---- */}
          <section className="mt-10">
            <Label>The problem</Label>
            <p className="text-[0.95rem] leading-relaxed text-dim">{project.problem}</p>
          </section>

          {/* ---- Role ---- */}
          <section className="mt-10">
            <Label>My role</Label>
            <p className="text-[0.95rem] leading-relaxed text-dim">{project.detail.role}</p>
          </section>

          {/* ---- Features ---- */}
          <section className="mt-10">
            <Label>What it does</Label>
            <ul className="grid gap-2 sm:grid-cols-2">
              {project.features.map((feature) => (
                <li
                  key={feature}
                  className="card-base flex gap-2.5 p-3.5 text-[0.85rem] leading-snug text-dim"
                >
                  <svg
                    width="13"
                    height="13"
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
          </section>

          {/* ---- Architecture ---- */}
          <section className="mt-10">
            <Label>Technical architecture</Label>
            <ol className="space-y-3">
              {project.detail.architecture.map((item, i) => (
                <li key={item.slice(0, 40)} className="flex gap-3.5">
                  <span className="mt-0.5 shrink-0 text-[0.7rem] font-bold text-accent tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[0.9rem] leading-relaxed text-dim">{item}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* ---- Decisions ---- */}
          <section className="mt-10">
            <Label>Key decisions</Label>
            <div className="space-y-3">
              {project.detail.decisions.map((d) => (
                <div key={d.title} className="card-base p-5">
                  <h3 className="h-card">{d.title}</h3>
                  <p className="mt-2 text-[0.875rem] leading-relaxed text-dim">{d.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ---- Challenges ---- */}
          <section className="mt-10">
            <Label>Challenges</Label>
            <div className="space-y-3">
              {project.detail.challenges.map((c) => (
                <div key={c.title} className="border-l-2 border-accent/40 pl-4">
                  <h3 className="text-[0.95rem] font-semibold text-ink">{c.title}</h3>
                  <p className="mt-1.5 text-[0.875rem] leading-relaxed text-dim">{c.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ---- Other work ---- */}
          {others.length > 0 && (
            <nav aria-label="Other projects" className="mt-14 border-t border-line pt-9">
              <Label>Other work</Label>
              <ul className="grid gap-3 sm:grid-cols-3">
                {others.map((other) => (
                  <li key={other.slug}>
                    <Link
                      href={`/work/${other.slug}`}
                      className="card-base card-interactive block h-full p-4"
                    >
                      <p className="text-sm font-bold text-ink">{other.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-faint">
                        {other.stack.slice(0, 3).join(' · ')}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/work" className="btn-base btn-outline">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M19 12H5m0 0 6-6m-6 6 6 6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              All work
            </Link>
            <Link href="/#contact" className="btn-base btn-primary btn-primary-hover">
              Get in touch
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}
