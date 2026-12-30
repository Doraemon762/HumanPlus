import { useEffect, useRef } from 'react'
import OptimizedImage from './OptimizedImage'
import './MotionHands.css'

export default function MotionHands({ label, followScroll = false }) {
  const hands = useRef(null)

  useEffect(() => {
    if (!followScroll) return
    const element = hands.current
    const header = document.querySelector('.site-nav')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let nearby = false

    function update() {
      frame = 0
      const box = element.getBoundingClientRect()
      const top = header?.offsetHeight || 0
      // Both fingertips sit 39% down the artwork. Move only while they
      // cross the middle half of the viewport below the fixed navigation.
      const tip = (box.top + box.height * .39 - top) / Math.max(1, window.innerHeight - top)
      const distance = Math.min(1, Math.max(0, (tip - .25) / .5))
      const travel = distance * distance * (3 - 2 * distance)
      element.style.setProperty('--travel', travel.toFixed(4))
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function stop() {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      cancelAnimationFrame(frame)
      frame = 0
    }
    function sync() {
      if (!nearby || reduced.matches) return stop()
      window.addEventListener('scroll', queue, { passive: true })
      window.addEventListener('resize', queue)
      queue()
    }
    const observer = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting
      sync()
    }, { rootMargin: '70% 0px' })
    observer.observe(element)
    reduced.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', sync)
      stop()
    }
  }, [followScroll])

  return (
    <div ref={hands} className={followScroll ? 'hp-touch hp-touch-scroll' : 'hp-touch'} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <OptimizedImage className="hp-left" src="images/robot/robot.png" alt="" />
      <OptimizedImage className="hp-right" src="images/motion-0/hand-gesture.webp" width={1774} height={887} alt="" />
    </div>
  )
}
