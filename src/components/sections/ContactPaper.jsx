import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { createPile } from './letterPile'
import './ContactPaper.css'

function LetterField() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let pile, scale, previous, lastTouch
    let width = 0, height = 0, frame = 0, resizeTimer = 0, holdTimer = 0
    let visible = false, moving = false

    function draw(now) {
      frame = 0
      moving = pile.advance((now - previous) / 1000)
      previous = now
      pile.paint(ctx, scale)
      if (moving) frame = requestAnimationFrame(draw)
      else canvas.dataset.phase = 'pile'
    }
    function play() {
      if (frame || !visible || !moving) return
      previous = performance.now()
      frame = requestAnimationFrame(draw)
    }
    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
      lastTouch = null
    }
    function settle() {
      stop()
      clearTimeout(holdTimer)
      moving = false
      canvas.dataset.phase = 'pile'
      pile.settle()
      pile.paint(ctx, scale)
    }
    function drop() {
      if (!visible || !pile || canvas.dataset.phase !== 'mark') return
      canvas.dataset.phase = 'fall'
      moving = true
      play()
    }
    function queueDrop() {
      if (!visible || holdTimer || canvas.dataset.phase !== 'mark') return
      // Track how far the section has entered from below, even when End
      // jumps straight to the footer and most of the canvas is above us.
      if (canvas.getBoundingClientRect().top + height * .77 <= window.innerHeight) {
        holdTimer = setTimeout(drop, 720)
      }
    }
    function measure() {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (!visible || !w || !h || (pile && w === width && h === height)) return
      stop()
      width = w
      height = h
      scale = Math.min(2, window.devicePixelRatio)
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      const wasOpen = pile && canvas.dataset.phase !== 'mark'
      pile = createPile(width, height)
      if (wasOpen || reduced.matches || canvas.parentElement.matches(':focus-within')) return settle()
      canvas.dataset.phase = 'mark'
      pile.paint(ctx, scale)
      queueDrop()
    }
    function scatter(event) {
      if (!pile || !visible || reduced.matches || !event.isPrimary || canvas.dataset.phase === 'mark') return
      const box = canvas.getBoundingClientRect()
      const point = {x: event.clientX - box.left, y: event.clientY - box.top, time: event.timeStamp}
      const down = event.type === 'pointerdown'
      const from = !down && lastTouch && point.time - lastTouch.time < 140 ? lastTouch : point
      lastTouch = point
      if (pile.scatter(from, point, down || event.buttons === 1)) {
        moving = true
        play()
      }
    }
    function release() { lastTouch = null }

    const resize = new ResizeObserver(() => {
      if (width === canvas.clientWidth && height === canvas.clientHeight) return
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(measure, 120)
    })
    const visibility = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1]
      visible = entry.isIntersecting && entry.intersectionRatio >= .01
      if (!visible) {
        clearTimeout(holdTimer)
        holdTimer = 0
        resize.disconnect()
        stop()
        pile = null
        moving = false
        return
      }
      resize.observe(canvas)
      measure()
      play()
    }, {threshold: .01})
    visibility.observe(canvas)
    const controller = new AbortController()
    const options = {signal: controller.signal, passive: true}
    window.addEventListener('scroll', queueDrop, options)
    window.addEventListener('resize', queueDrop, options)
    reduced.addEventListener('change', () => { if (reduced.matches && pile) settle() }, options)
    canvas.parentElement.addEventListener('focusin', () => {
      if (pile && canvas.dataset.phase === 'mark') settle()
    }, options)
    canvas.addEventListener('pointermove', scatter, options)
    canvas.addEventListener('pointerdown', scatter, options)
    for (const name of ['pointerup', 'pointerleave', 'pointercancel']) canvas.addEventListener(name, release, options)
    window.addEventListener('blur', release, options)
    return () => {
      controller.abort()
      resize.disconnect()
      visibility.disconnect()
      clearTimeout(resizeTimer)
      clearTimeout(holdTimer)
      stop()
    }
  }, [])
  return <canvas ref={ref} aria-hidden="true" />
}

export default function ContactPaper({ label }) {
  return <section id="contact" className="hp-paper-contact" aria-label={label}>
    <LetterField />
    <img src="images/logo/humanplus-wordmark-white.png" width="2298" height="467" loading="lazy" alt="HumanPlus" />
    <a className="hp-contact" href="#/contact">{label}<ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" /></a>
  </section>
}
