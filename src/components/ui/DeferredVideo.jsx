import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import manifest from '../../data/media-manifest.json'
import { imageSource, mediaKey } from './OptimizedImage'
import videoSource from './videoSource'

const DeferredVideo = forwardRef(function DeferredVideo({ src, poster, priority = false, enabled = true, autoPlay = false, preferOriginal = false, preload, muted = false, ...props }, forwardedRef) {
  const videoRef = useRef(null)
  const [seen, setSeen] = useState(priority)
  useImperativeHandle(forwardedRef, () => videoRef.current)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = muted
  }, [muted])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !enabled) {
      video?.pause()
      return
    }
    let visible = priority
    let resume = autoPlay
    let loaded = false
    const selected = preferOriginal ? src : videoSource(src)
    const play = () => {
      if (visible && !document.hidden && autoPlay && resume) video.play()?.catch(() => {})
    }
    const load = () => {
      if (loaded) return
      loaded = true
      setSeen(true)
      // Withhold src entirely: autoplay can override preload="none".
      if (video.getAttribute('src') !== selected) video.src = selected
    }
    const pause = () => {
      resume = !video.paused && !video.ended
      video.pause()
    }
    const onVisibility = () => {
      if (!visible) return
      if (document.hidden) pause()
      else play()
    }
    const onError = () => {
      if (selected !== src && video.getAttribute('src') !== src) {
        video.src = src
        play()
      }
    }
    // play() already waits for enough buffered data. Retrying on loadeddata
    // would override a pause requested while the first frame was loading.
    video.addEventListener('error', onError)
    document.addEventListener('visibilitychange', onVisibility)
    if (priority) { load(); play() }
    // Prepare the poster and first bytes shortly before entering the viewport.
    // Keep playback tied to actual visibility, not the prefetch margin.
    const prefetch = !priority && typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { load(); prefetch.unobserve(video) }
    }, { rootMargin: navigator.connection?.saveData ? '0px' : '400px' }) : null
    prefetch?.observe(video)
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      const inView = entry.intersectionRatio >= .001 || document.fullscreenElement === video
      // A zero-area edge contact and a full exit can both report hidden.
      // Pausing twice would mistake our first pause for a user action.
      if (inView === visible) return
      visible = inView
      if (visible) { load(); play() }
      else if (!document.hidden) pause()
    }, { threshold: .001 }) : null
    if (observer) observer.observe(video)
    else { visible = true; load(); play() }
    return () => {
      observer?.disconnect()
      prefetch?.disconnect()
      video.removeEventListener('error', onError)
      document.removeEventListener('visibilitychange', onVisibility)
      video.pause()
      // Closing the film or switching clips must also stop pending media ranges.
      if (!video.isConnected && video.hasAttribute('src')) {
        video.removeAttribute('src')
        video.load()
      }
    }
  }, [src, priority, enabled, autoPlay, preferOriginal])

  const resolvedPoster = poster ? imageSource(poster) : manifest.videos[mediaKey(src)]?.poster
  return <video {...props} ref={videoRef} poster={seen ? resolvedPoster : undefined} muted={muted} playsInline preload={preload === 'metadata' ? 'metadata' : 'none'} />
})

export default DeferredVideo
