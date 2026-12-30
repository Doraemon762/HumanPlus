import { translate, useSiteLanguage } from '../i18n'
import PublicationsSection from '../components/sections/PublicationsSection'
import ResearchEditorialSection from '../components/sections/ResearchEditorialSection'

export default function ResearchSection() {
  useSiteLanguage()

  return (
    <section id="/research" className="research-page" aria-label={translate('Research')}>
      <ResearchEditorialSection />
      <PublicationsSection />
    </section>
  )
}
