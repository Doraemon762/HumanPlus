import { useEffect, useRef } from 'react'
import { useSiteLanguage } from '../../i18n'
import DeferredVideo from '../ui/DeferredVideo'
import './WeaveFilm.css'

function preventSave(event) {
  event.preventDefault()
}

export default function WeaveFilm({ kind, className, onEnd, preview = false, pausePreview = false }) {
  const video = useRef(null)
  const zh = useSiteLanguage() === 'zh'
  const film = kind === 'light' && !zh
    ? 'videos/motion-0/weave-light-en-neutral.mp4'
    : `videos/motion-0/weave-${kind}${zh ? '' : '-en'}.mp4`
  // The first 98 frames of each localised film, without an audio track.
  const src = preview ? `media/optimized-current/weave-light-preview-${zh ? 'zh' : 'en'}.mp4` : film
  const title = kind === 'light' ? (zh ? '轻' : 'Lighter') : (zh ? '薄' : 'Thinner')

  useEffect(() => {
    const el = video.current
    if (preview) {
      if (document.fullscreenElement === el) document.exitFullscreen().catch(() => {})
    } else {
      el.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      el.play().catch(() => {})
      if (el.closest('.weave-page')) el.focus({ preventScroll: true })
    }
  }, [src, preview])

  return <DeferredVideo ref={video} className={`weave-film ${className}`} controls={!preview}
    priority={!preview} preload="metadata" autoPlay={preview && !pausePreview}
    loop={preview} muted={preview} controlsList="nodownload" draggable={false}
    onContextMenu={preventSave} onDragStart={preventSave}
    src={src} aria-label={`WEAVE ${title}`} aria-hidden={preview} tabIndex={preview ? -1 : 0}
    onLoadedMetadata={preview && pausePreview ? event => { event.currentTarget.currentTime = 1.5 } : undefined}
    onEnded={preview ? undefined : onEnd} />
}
