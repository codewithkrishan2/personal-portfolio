import Link from 'next/link'
import type { Metadata } from 'next'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import JsonLd from '@/components/JsonLd'
import ProjectVisual from '@/components/ProjectVisual'
import StatusPill from '@/components/StatusPill'
import { breadcrumbSchema, graph } from '@/lib/schema'
import { projects } from '@/lib/data'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Work',
  description:
    'Projects by Krishan Kant Singh Gautam — a code review platform in React and Spring Boot, a FinTech API marketplace on AWS Lambda, and Spring Boot APIs built around their data layer.',
  alternates: { canonical: '/work' },
  openGraph: {
    type: 'website',
    url: `${site.url}/work`,
    title: `Work — ${site.name}`,
    description: 'Case studies: code review platform, FinTech API marketplace, Spring Boot APIs.',
  },
}

export default function WorkIndex() {
  const itemList = {
    '@type': 'ItemList',
    '@id': `${site.url}/work/#list`,
    name: `Work — ${site.name}`,
    itemListElement: projects.map((project, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: project.title,
      url: `${site.url}/work/${project.slug}`,
    })),
  }

  return (
    <>
      <Header />
      <JsonLd
        json={graph(
          itemList,
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
          ])
        )}
      />

      <main id="main" className="container-page pt-28 pb-20 md:pt-36">
        <div className="max-w-2xl">
          <p className="eyebrow mb-3">
            <span className="h-px w-7 bg-accent" aria-hidden="true" />
            Work
          </p>
          <h1 className="h-section text-[clamp(1.9rem,4.4vw,2.75rem)]">Projects and platforms</h1>
          <p className="body-text measure mt-4">
            Professional platform work and personal projects, each with a case study covering the
            architecture, the decisions and what I contributed.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {projects.map((project, i) => (
            <li key={project.slug}>
              <Link
                href={`/work/${project.slug}`}
                className="card-base card-interactive group flex h-full flex-col overflow-hidden"
              >
                <ProjectVisual
                  project={project}
                  priority={i < 2}
                  className="aspect-[16/10] w-full"
                />

                <div className="flex grow flex-col p-5 md:p-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="h-card transition-colors group-hover:text-accent">
                      {project.title}
                    </h2>
                    <StatusPill status={project.status} />
                  </div>

                  <p className="mt-2.5 grow text-[0.85rem] leading-relaxed text-dim">
                    {project.tagline}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech) => (
                      <li key={tech} className="chip">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    Read case study
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M5 12h14m0 0-6-6m6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <Link href="/" className="btn-base btn-outline mt-12">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M19 12H5m0 0 6-6m-6 6 6 6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back to portfolio
        </Link>
      </main>
      <Footer />
    </>
  )
}
