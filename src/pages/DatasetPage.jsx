import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, CornerUpLeft, Maximize, Minimize, Pause, Play } from 'lucide-react'
import { translate, useSiteLanguage } from '../i18n'
import useSectionLink from '../hooks/useSectionLink'
import DeferredVideo from '../components/ui/DeferredVideo'
import DatasetMetrics from './DatasetMetrics'
import './DatasetPage.css'

const MEDIA = 'media/dataset-showcase/'
const DATASET_URL = 'https://humanplus-ai.github.io/HumanPlus1000.github.io/'
const resources = [
  { icon: 'project', title: 'Project Page', detail: 'Explore the dataset', href: DATASET_URL },
  { icon: 'github', title: 'GitHub', detail: 'Code & visualization tools', href: 'https://github.com/humanplus-ai/humanplus-1000' },
  { icon: 'huggingface', title: 'Hugging Face', detail: 'Access the data', href: 'https://huggingface.co/datasets/humanplus-ai/humanplus-1000' },
]

const twoDigits = n => String(n).padStart(2, '0')
const clock = t => `${Math.floor(t / 60)}:${twoDigits(Math.floor(t % 60))}`
const scenes = Array.from({ length: 9 }, (_, index) => 'gallery-' + twoDigits(index + 1))
const wrap = index => ((index % scenes.length) + scenes.length) % scenes.length
const centerSlot = Math.floor(scenes.length / 2)

function DatasetVideo({ src, poster, label, onReturn }) {
  const film = Boolean(onReturn)
  const zh = useSiteLanguage() === 'zh'
  const frame = useRef(null)
  const video = useRef(null)
  const ambience = useRef(null)
  const playButton = useRef(null)
  const [idle, setIdle] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [duration, setDuration] = useState(0)
  const [position, setPosition] = useState(0)
  const [failed, setFailed] = useState(false)
  const autoplay = film || (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData)
  const playLabel = translate(`${playing ? 'Pause' : 'Play'} ${label}`)

  useEffect(() => {
    if (film) playButton.current.focus({ preventScroll: true })
  }, [film])

  useEffect(() => {
    if (!playing) return
    const player = frame.current
    let timer
    function showControls() {
      setIdle(false)
      clearTimeout(timer)
      timer = setTimeout(() => setIdle(true), 2000)
    }
    showControls()
    player.addEventListener('pointermove', showControls)
    player.addEventListener('pointerdown', showControls)
    return () => {
      clearTimeout(timer)
      player.removeEventListener('pointermove', showControls)
      player.removeEventListener('pointerdown', showControls)
    }
  }, [playing])

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  function togglePlay() {
    const clip = video.current
    if (!clip.paused) return clip.pause()
    if (clip.error) clip.load()
    clip.play().catch(error => {
      if (error.name !== 'AbortError') setFailed(true)
    })
  }

  function toggleFullscreen() {
    if (fullscreen) document.exitFullscreen()
    else if (frame.current.requestFullscreen) frame.current.requestFullscreen().catch(() => video.current?.webkitEnterFullscreen?.())
    else video.current.webkitEnterFullscreen?.()
  }

  return (
    <div ref={frame} className={`dataset-player${film ? ' dataset-player--film' : ''}`}
      data-idle={playing && idle}
      onKeyDown={film ? event => {
        if (event.key === 'Escape' && !document.fullscreenElement) onReturn()
      } : undefined}>
      <div className="dataset-screen">
        {film && <canvas className="dataset-ambience" ref={ambience} width="32" height="18" aria-hidden="true" />}
        <DeferredVideo
          ref={video}
          src={MEDIA + src}
          poster={MEDIA + poster}
          priority={film} autoPlay={autoplay}
          preferOriginal={!film && !navigator.connection?.saveData}
          muted loop={!film} playsInline onEnded={onReturn}
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture disableRemotePlayback
          onContextMenu={event => event.preventDefault()}
          aria-label={label}
          onLoadedMetadata={event => setDuration(event.currentTarget.duration)}
          onTimeUpdate={event => {
            const clip = event.currentTarget
            setPosition(clip.currentTime)
            // Fill only the margins around the uncropped titles using the same decoded frame.
            if (ambience.current && clip.readyState >= 2) {
              ambience.current.getContext('2d')?.drawImage(clip, 0, 0, 32, 18)
            }
          }}
          onPlay={() => { setPlaying(true); setFailed(false) }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          onCanPlay={() => setFailed(false)}
        />
        <button type="button" className="dataset-play" aria-label={playLabel} onClick={togglePlay}
          tabIndex={-1} />
        {failed && <p role="status">{translate('Unable to play this video. Please refresh to try again.')}</p>}
      </div>
      <div className="dataset-transport">
        <button type="button" ref={playButton} aria-label={playLabel} onClick={togglePlay}>
          {playing ? <Pause size={16} fill="currentColor" aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
        </button>
        <span>{clock(position)}</span>
        <input type="range" min="0" max={duration} step="0.1" value={position} disabled={!duration}
          aria-label={zh ? '播放进度' : 'Seek'} aria-valuetext={clock(position)}
          style={{ '--played': `${duration ? position / duration * 100 : 0}%` }}
          onChange={event => { video.current.currentTime = event.target.valueAsNumber; setPosition(event.target.valueAsNumber) }} />
        <span>{clock(duration)}</span>
        {film && !fullscreen &&
          <button className="dataset-return" type="button" onClick={onReturn}
            aria-label={zh ? '返回封面' : 'Back to cover'}>
            <CornerUpLeft size={17} aria-hidden="true" />
            <span>{zh ? '返回封面' : 'Back to cover'}</span>
          </button>}
        {(document.fullscreenEnabled || 'webkitEnterFullscreen' in HTMLVideoElement.prototype) &&
          <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? (zh ? '退出全屏' : 'Exit fullscreen') : (zh ? '全屏' : 'Fullscreen')}>
            {fullscreen ? <Minimize size={18} aria-hidden="true" /> : <Maximize size={18} aria-hidden="true" />}
          </button>}
      </div>
    </div>
  )
}

function DatasetCover() {
  const zh = useSiteLanguage() === 'zh'
  const [watching, setWatching] = useState(false)
  const watch = useRef(null)
  function returnToCover() {
    const restoreFocus = document.activeElement?.closest('.dataset-player--film')
    setWatching(false)
    if (restoreFocus) requestAnimationFrame(() => watch.current?.focus({ preventScroll: true }))
  }

  function explore() {
    const gallery = document.getElementById('dataset-samples')
    const explorer = gallery.querySelector('.dataset-explorer')
    const header = document.querySelector('.hp-bar').offsetHeight
    const available = innerHeight - header
    const section = gallery.getBoundingClientRect()
    const player = explorer.getBoundingClientRect()
    // Keep the heading when it fits, otherwise prioritize the video and wheel.
    const start = player.bottom - section.top + 8 <= available
      ? section.top
      : player.top - Math.min(20, Math.max(12, (available - player.height) / 2))
    gallery.focus({ preventScroll: true })
    window.scrollTo({ top: window.scrollY + start - header,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <section className="dataset-cover" aria-labelledby="dataset-title" data-watching={watching}>
    {watching
      ? <DatasetVideo onReturn={returnToCover} src="life-capture-compatible.mp4" poster="life-capture.webp" label={translate('Life capture dataset video')} />
      : <img className="dataset-art" src={MEDIA + 'hero-cover.webp'} fetchpriority="high" alt="" />}
    <div className="dataset-intro" inert={watching ? '' : undefined}>
      <h1 id="dataset-title">HumanPlus-1000</h1>
      <p>{translate('A Large-Scale Human Dataset for Whole-Body Intelligence')}</p>
      <div className="dataset-actions">
        <button ref={watch} type="button" onClick={() => setWatching(true)}>
          <span><Play size="0.73em" fill="currentColor" aria-hidden="true" /></span>
          {zh ? '观看短片' : 'Watch film'}
        </button>
        <button type="button" onClick={explore}>{zh ? '浏览样例' : 'Explore samples'}<ArrowDown size={17} aria-hidden="true" /></button>
      </div>
    </div>
    <DatasetMetrics watching={watching} />
  </section>
}

function VisualizationGallery() {
  const zh = useSiteLanguage() === 'zh'
  const [position, setPosition] = useState(0)
  const touch = useRef(null)
  const strip = useRef(null)
  const scene = wrap(position)
  const label = index => zh ? `场景 ${index + 1}，共 ${scenes.length} 个` : `Scene ${index + 1} of ${scenes.length}`

  useLayoutEffect(() => {
    const rail = strip.current
    if (rail.contains(document.activeElement)) {
      rail.querySelector('[aria-pressed="true"]').focus({ preventScroll: true })
    }
  }, [position])

  useEffect(() => {
    const rail = strip.current
    let distance = 0
    let direction = 0
    let lastInput = -Infinity
    let lastStep = -Infinity
    function handleWheel(event) {
      if (event.ctrlKey || event.metaKey) return
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      if (horizontal && rail.clientWidth < rail.clientHeight) return
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientHeight : 1
      const delta = (horizontal ? event.deltaX : event.deltaY) * unit
      if (!delta) return
      event.preventDefault()
      // Absorb trackpad inertia inside the wheel. Scrolling over the movie
      // or elsewhere on the page always retains its native behavior.
      const now = event.timeStamp
      const fresh = now - lastInput > 140 || direction !== Math.sign(delta)
      lastInput = now
      direction = Math.sign(delta)
      if (fresh) distance = 0
      if (!fresh && now - lastStep < 270) return
      distance += Math.abs(delta)
      if (distance < 38) return
      const step = direction
      setPosition(current => current + step)
      lastStep = now
      distance = 0
    }
    rail.addEventListener('wheel', handleWheel, { passive: false })
    return () => rail.removeEventListener('wheel', handleWheel)
  }, [])

  function startSwipe(event) {
    const onRail = event.target.closest('.dataset-scenes')
    if (event.touches.length !== 1 || !(onRail || event.target.closest('.dataset-screen'))) {
      touch.current = null
      return
    }
    touch.current = { point: event.touches[0], vertical: onRail && onRail.clientHeight > onRail.clientWidth }
  }

  function handleSwipe(event) {
    if (!touch.current) return
    const { point, vertical } = touch.current
    touch.current = null
    const dx = event.changedTouches[0].clientX - point.clientX
    const dy = event.changedTouches[0].clientY - point.clientY
    const delta = vertical ? dy : dx
    if (Math.abs(delta) > Math.max(32, Math.abs(vertical ? dx : dy))) {
      setPosition(current => current - Math.sign(delta))
    }
  }

  return (
    <section id="dataset-samples" tabIndex={-1} className="dataset-gallery" aria-labelledby="dataset-gallery-title">
      <header className="dataset-heading">
        <h2 id="dataset-gallery-title">{translate('Visualization')}</h2>
        <p>{translate('Reconstructing human motion and behavior from multimodal data.')}</p>
      </header>
      <div className="dataset-explorer" onTouchStart={startSwipe} onTouchEnd={handleSwipe} onTouchCancel={() => { touch.current = null }}>
        <div className="dataset-sample">
          <DatasetVideo key={scene} label={label(scene)}
            src={scene ? scenes[scene] + '.mp4' : 'synchronized.mp4'} poster={scenes[scene] + '.webp'} />
        </div>
        <div ref={strip} className="dataset-scenes" role="group" aria-label={zh ? '动作场景' : 'Scenes'}
          onKeyDown={event => {
            const step = {
              ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1,
              Home: -scene, End: scenes.length - 1 - scene,
            }[event.key]
            if (step == null) return
            event.preventDefault()
            setPosition(current => current + wrap(step + centerSlot) - centerSlot)
          }}>
          {scenes.map((_, slot) => {
            // Keep a sliding window around the center so wrapping never
            // animates a thumbnail back across the other visible scenes.
            const offset = slot - centerSlot
            const item = position + offset
            const index = wrap(item)
            return (
              <button type="button" key={item} aria-pressed={!offset} tabIndex={offset ? -1 : 0}
                style={{ '--slot': offset }} data-depth={Math.abs(offset)}
                onClick={() => setPosition(item)} aria-label={label(index)}>
                <span className="dataset-thumb"><img loading="lazy" draggable="false" src={MEDIA + scenes[index] + '.webp'} alt="" /></span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ResourceIcon({ icon }) {
  if (icon === 'project') return <img className="dataset-project-icon" src="images/logo/logo.png" alt="" />
  if (icon === 'huggingface') return <img src={MEDIA + 'huggingface.svg'} alt="" />
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 6.84c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
  </svg>
}

function Resources() {
  const zh = useSiteLanguage() === 'zh'
  useSectionLink('resources')
  return (
    <section id="resources" className="dataset-resources-screen" aria-labelledby="dataset-resources-title">
      <div className="dataset-resources-inner">
        <h2 id="dataset-resources-title">{zh ? '数据集详情' : translate('Explore the dataset')}</h2>
        <nav aria-label={translate('Dataset resources')}>
          {resources.map(item => (
            <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">
              <span className="dataset-resource-top">
                <span className="dataset-resource-icon"><ResourceIcon icon={item.icon} /></span>
                <ArrowUpRight size={23} aria-hidden="true" />
              </span>
              <span>
                <strong>{translate(item.title)}</strong>
                <small>{translate(item.detail)}</small>
              </span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}

export default function DatasetPage() {
  return <div className="dataset-showcase">
    <DatasetCover />
    <VisualizationGallery />
    <Resources />
  </div>
}
