import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CornerUpLeft, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useSiteLanguage } from '../../i18n'
import DeferredVideo from '../ui/DeferredVideo'
import OptimizedImage from '../ui/OptimizedImage'
import WeaveFilm from './WeaveFilm'
import './WeavePresentation.css'

function Photo({ name, alt, ...props }) {
  return <OptimizedImage src={`images/motion-0/weave-${name}.webp`} alt={alt} {...props} />
}

function WatchFilm({ onClick, title }) {
  return (
    <button type="button" className="weave-watch" onClick={onClick}>
      <span className="weave-watch-label">
        <span className="weave-watch-icon" aria-hidden="true"><Play size={12} fill="currentColor" /></span>
        {title}
      </span>
    </button>
  )
}

function Light({ t, film, setFilm, playPreviews }) {
  const active = film === 'light'
  function close(event) {
    if (event.type === 'keydown' && (event.key !== 'Escape' || document.fullscreenElement)) return
    const media = event.currentTarget.closest('.weave-light-media')
    setFilm(null)
    if (media.contains(document.activeElement)) {
      requestAnimationFrame(() => media.querySelector('.weave-watch')?.focus({ preventScroll: true }))
    }
  }
  return (
    <section id="weave-light" className="weave-motion weave-light" aria-labelledby="weave-light-title">
      <div className="weave-copy">
        <h2 id="weave-light-title">{t('So light you barely feel it', '更轻，近乎无感')}</h2>
        <p>{t('Ten sensors are built into the jacket and pants, so you don’t have to strap them on one by one', '10 个惯性传感器内置于衣裤，无需逐个佩戴')}</p>
      </div>
      <div className="weave-media weave-light-media" onKeyDown={active ? close : undefined}>
        <WeaveFilm kind="light" className="weave-light-film" preview={!active}
          pausePreview={!playPreviews} onEnd={close} />
        {!active && <WatchFilm onClick={() => setFilm('light')} title={t('Watch Lighter', '观看《轻》')} />}
      </div>
      <dl id="m0-features" className="weave-facts" aria-label={t('Key specifications', '核心参数')}>
        <div><dt>{t('Inertial sensors', '惯性传感器')}</dt><dd>10<span>{t('', ' 个')}</span></dd></div>
        <div><dt>{t('Output rate', '数据输出频率')}</dt><dd>60<span> Hz</span></dd></div>
        <div><dt>{t('Dynamic accuracy', '动态精度')}</dt><dd>2.0°</dd></div>
      </dl>
    </section>
  )
}

function Fabric({ t, active, open, close, playPreviews }) {
  const video = useRef(null)
  const playback = useRef(null)
  const textureTime = useRef(0)
  const hideTimer = useRef(null)
  const [idle, setIdle] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(true)
  useEffect(() => {
    if (!active) return
    video.current.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    playback.current.focus({ preventScroll: true })
  }, [active])

  const showControls = useCallback(() => {
    setIdle(false)
    clearTimeout(hideTimer.current)
    if (active && !paused) hideTimer.current = setTimeout(() => setIdle(true), 1800)
  }, [active, paused])
  useEffect(() => {
    showControls()
    return () => clearTimeout(hideTimer.current)
  }, [showControls])

  function togglePlayback() {
    if (paused) video.current.play().catch(() => {})
    else video.current.pause()
  }
  function playFilm() {
    textureTime.current = video.current.currentTime
    setProgress(0)
    open()
  }
  function restoreTexture(event) {
    if (event.type === 'keydown' && (event.key !== 'Escape' || document.fullscreenElement)) return
    const section = event.currentTarget.closest('.weave-fabric')
    const returnFocus = section.contains(document.activeElement)
    close()
    if (returnFocus) requestAnimationFrame(() => section.querySelector('.weave-watch')?.focus({ preventScroll: true }))
  }
  const soundLabel = muted ? t('Unmute', '开启声音') : t('Mute', '静音')
  const backLabel = t('Back to fabric preview', '返回面料预览')
  return (
    <section id="weave-fabric" className="weave-motion weave-fabric" aria-labelledby="weave-fabric-title">
      <div className="weave-copy">
        <h2 id="weave-fabric-title">{t('Thin and breathable', '更薄，舒适随身')}</h2>
        <p>{t('Soft against the skin, with the same fabric used in sun jackets', '防晒服同款面料，轻薄透气，舒适亲肤')}<br />{t('90% nylon, 10% spandex', '90% 锦纶，10% 氨纶')}</p>
      </div>
      <div className="weave-media weave-fabric-media" data-idle={active && !paused && idle}
        onKeyDown={active ? restoreTexture : undefined}
        onPointerMove={active ? showControls : undefined} onPointerDown={active ? showControls : undefined}>
        <DeferredVideo
          className="weave-texture"
          ref={video} priority={active}
          src={active ? t('videos/motion-0/weave-thin-en.mp4', 'videos/motion-0/weave-thin.mp4') : 'videos/motion-0/weave-fabric-locked.mp4?v=c9667-forward'}
          poster="videos/motion-0/weave-fabric-locked.jpg?v=c9667-forward"
          muted={!active || muted} loop={!active} autoPlay={active || playPreviews}
          onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
          onLoadedMetadata={event => { if (!active && textureTime.current) event.currentTarget.currentTime = textureTime.current }}
          onTimeUpdate={active ? event => {
            const { currentTime, duration } = event.currentTarget
            if (duration) setProgress(currentTime / duration)
          } : undefined}
          onEnded={active ? restoreTexture : undefined}
          controlsList="nodownload" disablePictureInPicture draggable={false}
          onContextMenu={event => event.preventDefault()} onDragStart={event => event.preventDefault()}
          aria-label={active ? t('WEAVE Thinner', 'WEAVE《薄》') : t('Close-up of the fabric in motion', '织物旋转特写')}
        />
        {!active && <WatchFilm title={t('Watch Thinner', '观看《薄》')} onClick={playFilm} />}
        {active && <>
          <div className="weave-fabric-controls">
            <button type="button" className="weave-loop" ref={playback}
              aria-label={paused ? t('Play Thinner', '播放《薄》') : t('Pause Thinner', '暂停《薄》')}
              onClick={togglePlayback}>
              {paused ? <Play size={16} fill="currentColor" aria-hidden="true" /> : <Pause size={16} fill="currentColor" aria-hidden="true" />}
            </button>
            <button type="button" aria-label={soundLabel} title={soundLabel} onClick={() => setMuted(value => !value)}>
              {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
            </button>
            <button type="button" aria-label={backLabel} title={backLabel} onClick={restoreTexture}>
              <CornerUpLeft size={17} aria-hidden="true" />
            </button>
          </div>
          <input className="weave-fabric-seek" type="range" min="0" max="1" step="0.01" value={progress}
            aria-label={t('Film progress', '短片进度')} aria-valuetext={Math.round(progress * 100) + '%'}
            style={{ '--progress': progress * 100 + '%' }}
            onChange={event => {
              if (!video.current.duration) return
              const position = event.target.valueAsNumber
              setProgress(position)
              video.current.currentTime = position * video.current.duration
            }} />
        </>}
      </div>
    </section>
  )
}

function FitStudy({ t }) {
  const [selected, setSelected] = useState(0)
  const views = [
    ['suit-final', t('Full suit', '整套服装'), t('WEAVE jacket and pants with adjustable straps', '带有可调绑带的 WEAVE 上衣和长裤')],
    ['adjust-studio', t('On body', '穿戴效果'), t('A wearer adjusting the strap on the WEAVE jacket', '穿戴者正在调节 WEAVE 外套的绑带')],
    ['cuff-studio', t('Wrist strap', '袖口绑带'), t('A woven strap being pulled through the wrist buckle', '拉紧袖口织带的细节')],
  ]
  return (
    <section id="weave-fit" className="weave-fit" aria-labelledby="weave-fit-title">
      <div className="weave-copy">
        <h2 id="weave-fit-title">{t('Ready in seconds', '更快，穿戴从简')}</h2>
        <p>{t('30 seconds to put on, 10 seconds to calibrate', '30秒极速穿戴，10秒快速标定')}</p>
      </div>
      <div className="weave-views" id="weave-product-image" aria-live="polite">
        {views.map(([file, , alt], index) => (
          <Photo key={file} name={file} alt={alt} aria-hidden={index !== selected} />
        ))}
      </div>
      <div className="weave-select" role="group" aria-label={t('Product views', '查看产品细节')}>
        {views.map(([file, label], index) => (
          <button key={file} type="button" onClick={() => setSelected(index)}
            aria-pressed={index === selected} aria-controls="weave-product-image">{label}</button>
        ))}
      </div>
    </section>
  )
}

function Studio({ t }) {
  const steps = [
    [t('Connect', '连接设备'), t('Connect WEAVE via the 2.4 GHz USB receiver or a USB-C cable, then adjust bone lengths to match the wearer', '用 2.4 GHz USB 接收器或 USB-C 数据线连接 WEAVE，在 Studio 中根据穿戴者的身形调整骨长')],
    [t('Calibrate in 10 seconds', '10秒快速标定'), t('Follow the prompts in Studio to hold a T-pose, lower your arms into an A-pose and walk six steps', '跟随 Studio 提示，双臂平举呈 T 字，再斜向下放呈 A 字，最后向前走六步')],
    [t('Capture in sync', '同步采集'), t('Preview full-body motion in real time and record first-person video with CAP or hand movements with GLOVE', '实时预览全身动作，搭配 CAP 同步拍摄第一视角视频，或搭配 GLOVE 记录手部动作')],
    [t('Export', '处理与导出'), t('Process your recordings and export motion data as BVH, FBX or CSV files', '处理录制的动作数据，导出为 BVH、FBX 或 CSV 文件')],
  ]
  return (
    <section id="weave-studio" className="weave-studio" aria-labelledby="weave-studio-title">
      <div className="weave-studio-photo">
        <OptimizedImage src="images/motion-0/weave-calibrate-studio.webp?v=3" width={1430} height={1100}
          alt={t('A wearer holding a T-pose to calibrate WEAVE', '穿戴 WEAVE，双臂平举成 T 字进行标定')} />
      </div>
      <div>
        <h2 id="weave-studio-title">HumanPlus Studio</h2>
        <ol>
          {steps.map(([title, detail]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <small>{t('Setup and calibration times assume a practiced wearer', '穿戴和标定用时为熟练操作时的参考值')}</small>
        <a href="#/studio" className="weave-studio-link">{t('Download Studio', '下载 Studio')}<ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
    </section>
  )
}

export default function WeavePresentation() {
  const zh = useSiteLanguage() === 'zh'
  const t = (en, cn) => zh ? cn : en
  const [film, setFilm] = useState(null)
  const playPreviews = !film && typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    // The site router owns the first hash and resets the page on route entry.
    function showSection() {
      const anchor = location.hash.split('#')[2]
      const sectionId = { light: 'weave-light', studio: 'weave-studio', fabric: 'weave-fabric', specs: 'm0-specs' }[anchor]
      if (sectionId) document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant' })
    }
    const frame = requestAnimationFrame(showSection)
    window.addEventListener('hashchange', showSection)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', showSection)
    }
  }, [])
  return (
    <>
      <section id="m0-hero" className="weave-cover" aria-labelledby="weave-title">
        <div className="weave-intro">
          <h1 id="weave-title">WEAVE</h1>
          <p>{t('Full-body motion capture suit', '全身动捕服')}</p>
          <p className="weave-themes">{t('Light Thin Fast Precise', '轻薄快准')}</p>
          <div className="weave-intro-actions">
            <a className="weave-contact" href="#/contact">{t('Contact us', '联系我们')}<ArrowUpRight size={18} aria-hidden="true" /></a>
          </div>
        </div>
        <Photo name="set-vi" alt={t('Front and back views of the black WEAVE suit', '黑色 WEAVE 动捕服正面与背面穿着效果')}
          width={1700} height={2127} fetchPriority="high" />
      </section>

      <Light t={t} film={film} setFilm={setFilm} playPreviews={playPreviews} />

      <Fabric t={t} active={film === 'thin'} playPreviews={playPreviews} open={() => setFilm('thin')} close={() => setFilm(null)} />
      <FitStudy t={t} />

      <section id="m0-performance" className="weave-motion" aria-labelledby="weave-motion-title">
        <div className="weave-copy">
          <h2 id="weave-motion-title">{t('Capture the finer details', '更准，捕捉细微')}</h2>
          <p>{t('Adjustable straps hold sensors in place while HumanPlus algorithms track knee bends and torso turns with 2.0° dynamic accuracy', '可调绑带固定传感器，HumanPlus 自研动捕算法还原屈膝、转身等动作细节，动态精度达 2.0°')}</p>
        </div>
        <Photo name="lunge-studio" width={1254} height={1254} alt={t('A side lunge in WEAVE', '穿着 WEAVE 做侧弓步拉伸')} />
      </section>

      <Studio t={t} />
    </>
  )
}
