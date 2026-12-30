import { useEffect } from 'react'

// A second fragment belongs to a section in the lazily mounted route.
export default function useSectionLink(id) {
  useEffect(() => {
    let frame
    function align() {
      cancelAnimationFrame(frame)
      if (location.hash.split('#')[2] !== id) return
      frame = requestAnimationFrame(() => {
        const section = document.getElementById(id)
        if (!section) return
        const header = document.querySelector('.hp-bar')?.offsetHeight || 0
        window.scrollBy({ top: section.getBoundingClientRect().top - header, behavior: 'instant' })
      })
    }
    align()
    window.addEventListener('hashchange', align)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', align)
    }
  }, [id])
}
