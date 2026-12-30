import { useEffect, useRef, useState } from 'react'
import { translate, useSiteLanguage } from '../i18n'
import './DatasetMetrics.css'

const metrics = [[1000, 'Hours'], [100, 'Locations'], [500, 'Tasks'], [200, 'People']]

export default function DatasetMetrics({ watching }) {
  useSiteLanguage()
  const panel = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) {
      setProgress(1)
      return
    }
    let frame
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .4) return
      observer.disconnect()
      const start = performance.now()
      function tick(now) {
        const t = Math.min(1, Math.max(0, (now - start) / 1800))
        setProgress(1 - (1 - t) ** 3)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: .4 })
    observer.observe(panel.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <dl ref={panel} className="dataset-metrics" inert={watching ? '' : undefined}>
      {metrics.map(([value, label]) => (
        <div key={label}>
          <dt>{translate(label)}</dt>
          <dd aria-label={`${value}+`}>
            <span className="dataset-count" aria-hidden="true">{Math.round(value * progress)}</span>
            <span aria-hidden="true">+</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
