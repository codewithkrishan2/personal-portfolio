import JsonLd from '@/components/JsonLd'
import { graph, profilePageSchema } from '@/lib/schema'
import ScrollProgressBar from '@/components/gsap/ScrollProgressBar'
import BackToTop from '@/components/gsap/BackToTop'
import Header from '@/components/Header'
import CinematicHero from '@/components/hero/CinematicHero'
import Services from '@/components/Services'
import Experience from '@/components/Experience'
import Projects from '@/components/Projects'
import Skills from '@/components/Skills'
import About from '@/components/About'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

/**
 * Section order and transitions.
 *
 * The space-illustration panels that previously sat between sections are gone.
 * Separation now comes from alternating surfaces: Experience and Skills use
 * `surface-alt` (a slightly lifted background with hairline edges and a very
 * light radial wash), while the sections between them sit on the page
 * background. The result is a quiet rhythm rather than full-height artwork,
 * and nothing animates.
 *
 * The hero is untouched and must stay that way.
 */
export default function Home() {
  return (
    <>
      <JsonLd json={graph(profilePageSchema())} />
      <ScrollProgressBar />
      <BackToTop />
      <Header revealAfterHero />
      <main id="main">
        <CinematicHero />
        <Services />
        <Experience />
        <Projects />
        <Skills />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
