import {translate, useSiteLanguage} from '../i18n'
import { useEffect, useRef } from 'react'
import Reveal from '../components/ui/Reveal'
import AboutLogoGate from '../components/ui/AboutLogoGate'
import AboutTimelineSection from '../components/sections/AboutTimelineSection'
import ResearchSection from './ResearchPage'
import useAboutMotion from '../hooks/useAboutMotion'
import { normalizeHash } from '../hooks/useHashRoute'
import '../styles/research-dark.css'

const COMPANY_INTRO = [
  'Humanplus builds scalable Life Capture infrastructure for embodied intelligence. Our motion-capture garments, lightweight head-mounted devices, and proprietary algorithms capture egocentric vision, full-body motion, and real-world human interaction without disrupting natural work.',
  'By synchronizing, reconstructing, and processing these multimodal signals for model training, we turn everyday work and life into real-world data that robots can understand and learn from.',
]

export default function AboutPage() {
  const language = useSiteLanguage()
  const pageRef = useRef(null)
  useAboutMotion(pageRef)

  // ScrollExpand measures the company introduction in its mount effect.
  // Resolve links afterwards, including hash-only changes on the same page.
  useEffect(() => {
    const followLink = () => {
      const path = normalizeHash(window.location.hash)
      if (path !== '/about' && path !== '/research') return
      const anchor = window.location.hash.split('#')[2]
      // The heading animations move the text. Align their stable containers.
      const page = pageRef.current
      let target = document.getElementById(anchor || path)
      if (anchor === 'research') target = document.getElementById('research-2019')
      if (anchor === 'about-timeline-title') target = page.querySelector('.about-timeline')
      if (anchor === 'publications' || anchor === 'publications-title') target = page.querySelector('.research-publications-inner')
      const section = page.contains(target) ? target : document.getElementById(path)
      section?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    followLink()
    window.addEventListener('hashchange', followLink)
    return () => window.removeEventListener('hashchange', followLink)
  }, [])

  return (
    <div id="/about" className="company-research-page" ref={pageRef}>
      <AboutLogoGate>
        <div className="company-about-content relative z-10 mx-auto max-w-7xl is-visible">
          <Reveal>
            <h1 className="research-about-title mt-5 max-w-7xl">
              <span className="research-about-label">{language === 'zh' ? '关于' : 'About'}</span>{translate(' ')}
              <span className="research-about-stroke-word">{translate("HumanPlus")}</span>
            </h1>
          </Reveal>
          <div className="company-about-copy mt-12 space-y-7 md:mt-20 md:space-y-8">
            {COMPANY_INTRO.map((paragraph, index) => (
              <Reveal key={paragraph} delay={index + 1}>
                <p className="w-full text-base leading-[1.85] text-ink/68 md:text-lg">{translate(paragraph)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </AboutLogoGate>
      <AboutTimelineSection showTimeline={false} />
      <ResearchSection />
    </div>
  )
}
