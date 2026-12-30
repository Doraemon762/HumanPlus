import { useEffect, useRef, useState } from 'react'

const motionQuery = '(prefers-reduced-motion: reduce)'
const dwellTime = 7000
const controls = 'a,button,video,input,select,textarea,.hp-note'

function isHorizontal(x, y) {
  return Math.abs(x) > 1.5 * Math.abs(y)
}

export default function useProductCarousel(count, { blocked = false, onSelect } = {}) {
  const region = useRef(null)
  const arrows = useRef(null)
  const gesture = useRef(null)
  const [index, setIndex] = useState(0)
  const [enabled, setEnabled] = useState(() => !matchMedia(motionQuery).matches)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [swiping, setSwiping] = useState(false)
  const rotating = enabled && visible && !blocked && !hovered && !focused && !swiping

  useEffect(() => {
    const motion = matchMedia(motionQuery)
    const syncMotion = () => setEnabled(!motion.matches)
    let inView = false
    const syncVisibility = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .25
      syncVisibility()
    }, { threshold: .25 })
    observer.observe(region.current)
    document.addEventListener('visibilitychange', syncVisibility)
    motion.addEventListener('change', syncMotion)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
      motion.removeEventListener('change', syncMotion)
    }
  }, [])

  // Start a fresh reading interval after each change or interruption.
  useEffect(() => {
    if (!rotating) return
    const timer = window.setTimeout(() => setIndex((index + 1) % count), dwellTime)
    return () => window.clearTimeout(timer)
  }, [count, index, rotating])

  // Trackpads report two-finger swipes as wheel events, including a long tail
  // of momentum. Consume one horizontal gesture and leave vertical scroll native.
  useEffect(() => {
    if (blocked) return
    const element = region.current
    let lastTime = -Infinity
    let distance = 0
    let consumed = false
    function wheel(event) {
      if (event.ctrlKey || event.metaKey || event.defaultPrevented) return
      const shifted = event.shiftKey && !event.deltaX
      const dx = shifted ? event.deltaY : event.deltaX
      if (!dx || (!shifted && !isHorizontal(dx, event.deltaY))) return
      if (event.cancelable) event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1
      if (event.timeStamp - lastTime > 160 || dx * distance < 0) {
        distance = 0
        consumed = false
      }
      lastTime = event.timeStamp
      if (consumed) return
      distance += dx * unit
      if (Math.abs(distance) < 36) return
      consumed = true
      const step = Math.sign(distance)
      setIndex(current => (current + step + count) % count)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [blocked, count])

  function select(next) {
    setIndex((next + count) % count)
    onSelect?.()
  }

  function cancelSwipe() {
    gesture.current = null
    setSwiping(false)
  }

  // A browser may cancel both pointer streams as soon as it detects two
  // fingers. Touch events still report both endpoints, even when zoom is enabled.
  function startSwipe(event) {
    setFocused(false)
    hideArrow()
    const points = Array.from(event.touches)
    if (points.length > 2 || points.some(point => !region.current.contains(point.target))) return cancelSwipe()
    const choice = points.length === 1 ? event.target.closest('[data-product-index]')?.dataset.productIndex : null
    if (choice == null && (blocked || points.some(point => point.target.closest(controls)))) return cancelSwipe()
    gesture.current = { points, choice }
    setSwiping(true)
  }

  function finishSwipe(event) {
    const start = gesture.current
    if (!start) return
    cancelSwipe()
    const end = [...event.touches, ...event.changedTouches]
    let direction = 0
    for (const point of start.points) {
      const last = end.find(item => item.identifier === point.identifier)
      if (!last) return
      const dx = last.clientX - point.clientX
      const dy = last.clientY - point.clientY
      if (start.choice != null) {
        if (Math.hypot(dx, dy) < 8) select(Number(start.choice))
        return
      }
      // All fingers must travel together. Pinching and scrolling stay native.
      if (Math.abs(dx) < 42 || !isHorizontal(dx, dy) || dx * direction < 0) return
      direction = Math.sign(dx)
    }
    select(index - direction)
  }
  // Hit-test the section itself. Real links, film controls and product hotspots
  // stay above the background without covering either half with a button.
  function hideArrow() {
    arrows.current?.removeAttribute('data-side')
  }

  function followPointer(event) {
    if (event.pointerType !== 'mouse') return
    const overlay = arrows.current
    if (!overlay || event.target.closest(controls)) return hideArrow()
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const offset = event.clientX - left - width / 2
    if (Math.abs(offset) < 12) return hideArrow()
    overlay.style.setProperty('--x', event.clientX + 'px')
    overlay.style.setProperty('--y', event.clientY + 'px')
    overlay.dataset.side = offset < 0 ? 'left' : 'right'
  }

  const regionProps = {
    ref: region,
    onPointerMove: followPointer,
    onClick: event => {
      const side = arrows.current?.dataset.side
      if (!side || event.target.closest(controls) || event.defaultPrevented) return
      select(index + (side === 'left' ? -1 : 1))
    },
    onTouchStart: startSwipe,
    onTouchEnd: finishSwipe,
    onTouchCancel: cancelSwipe,
    onPointerOver: event => {
      if (event.pointerType !== 'mouse') return
      const interactive = !!event.target.closest(controls)
      if (interactive) hideArrow()
      setHovered(interactive)
    },
    onPointerLeave: () => { hideArrow(); setHovered(false) },
    onFocusCapture: event => setFocused(event.target.matches(':focus-visible')),
    onBlurCapture: () => setFocused(false),
    onKeyDownCapture: () => { hideArrow(); setFocused(true) },
  }
  return { index, select, rotating, regionProps, arrows }
}
