import { useEffect } from 'react'
import { routeLoaders, routeName } from '../routeLoaders'
import { normalizeHash } from './useHashRoute'

export default function useRouteWarmup(path) {
  useEffect(() => {
    if (navigator.connection?.saveData) return
    function warm(event) {
      const link = event.target.closest?.('a[href^="#/"]')
      if (!link || link.contains(event.relatedTarget)) return
      const next = normalizeHash(link.hash)
      if (next !== path) routeLoaders[routeName(next)]().catch(() => {})
    }

    const events = ['pointerover', 'pointerdown', 'focusin']
    events.forEach(type => document.addEventListener(type, warm))
    return () => events.forEach(type => document.removeEventListener(type, warm))
  }, [path])
}
