import { Hero } from './sections/Hero'
import { WorkPrinciples } from './sections/WorkPrinciples'
import { Contact } from './sections/Contact'
import { ProfileTimeline } from './sections/ProfileTimeline'
import { Skills } from './sections/Skills'
import { Footer } from '../../components/layout/Footer'

export function Home() {
  return (
    <>
      <main id="main" tabIndex={-1}>
        <Hero />
        <WorkPrinciples />
        <ProfileTimeline kind="experience" />
        <Skills />
        <ProfileTimeline kind="education" />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
