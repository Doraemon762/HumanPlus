import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CornerUpLeft, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useSiteLanguage } from '../../i18n'
import { studioMotion, studioRecording, weave } from '../../data/weave'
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
        <p>{t(`The jacket and pants have ${weave.sensors} built-in sensors, so you don’t have to strap them on one by one`, `${weave.sensors} 个惯性传感器内置于衣裤，无需逐个佩戴`)}</p>
      </div>
      <div className="weave-media weave-light-media" onKeyDown={active ? close : undefined}>
        <WeaveFilm kind="light" className="weave-light-film" preview={!active}
          pausePreview={!playPreviews} onEnd={close} />
        {!active && <WatchFilm onClick={() => setFilm('light')} title={t('Watch Lighter', '观看《轻》')} />}
      </div>
      <dl id="m0-features" className="weave-facts" aria-label={t('Key specifications', '核心参数')}>
        <div><dt>{t('Inertial sensors', '惯性传感器')}</dt><dd>{weave.sensors}<span>{t('', ' 个')}</span></dd></div>
        <div><dt>{t('Max. output rate', '最高数据输出频率')}</dt><dd>{weave.outputHz}<span> Hz</span></dd></div>
        <div><dt>{t('Static accuracy', '静态精度')}</dt><dd>{weave.static}</dd></div>
        <div><dt>{t('Dynamic accuracy', '动态精度')}</dt><dd>{weave.dynamic}</dd></div>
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
        <p>{t('Soft against the skin, with the same fabric used in sun jackets', '防晒服同款面料，轻薄透气，舒适亲肤')}<br />{t(...weave.fabric)}</p>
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
        <h2 id="weave-fit-title">{t('Easy to put on', '更快，穿戴从简')}</h2>
        <p>{t('Suit up in 30 seconds with practice.', '熟练后 30 秒穿戴')}
          <small>{t('Actual suit-up time may vary.', '以实际穿戴时间为准。')}</small>
        </p>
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
    [t('Connect', '连接设备'), t(`Use the dedicated USB receiver for ${weave.wireless}, or connect the jacket and pants separately via USB-C. Check that Studio detects both`, `无线模式使用专用 USB 接收器（${weave.wireless}），有线模式将上衣和长裤分别通过 USB-C 接入电脑。在 Studio 中确认两件设备均已识别`)],
    [t('Calibrate in 10 seconds', '10秒快速标定'), t('Hold a T-pose, then stand at attention with your hands against your thighs for the A-pose. Follow the prompts in Studio to walk six steps forward', '双臂平举呈 T 姿，再立正，双手贴在大腿外侧完成 A 姿。按 Studio 提示向前行走六步')],
    [t('Capture in sync', '同步采集'), t('Preview full-body motion in real time and record first-person video with CAP or hand movements with GLOVE', '实时预览全身动作，搭配 CAP 同步拍摄第一视角视频，或搭配 GLOVE 记录手部动作')],
    [t('Stream and export', '实时广播与文件导出'), t(`Stream poses live to Unity or Maya. Export recordings as ${studioRecording} or motion data as ${studioMotion}.`, `将姿态实时广播到 Unity 或 Maya。录制文件可导出为 ${studioRecording}，动作数据可导出为 ${studioMotion}。`)],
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
        <small>{t('Calibration time is an estimate for experienced users. Follow the prompts in Studio', '标定用时为熟练操作时的参考值，请以 Studio 提示为准')}</small>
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
          <p>{t(`Nine adjustable straps keep sensors in place as you bend your knees or turn. WEAVE delivers ${weave.static} static accuracy and ${weave.dynamic} dynamic accuracy.`, `9 处可调绑带减少屈膝、转身时的衣物滑动。静态精度 ${weave.static}，动态精度 ${weave.dynamic}。`)}</p>
        </div>
        <Photo name="lunge-studio" width={1254} height={1254} alt={t('A side lunge in WEAVE', '穿着 WEAVE 做侧弓步拉伸')} />
      </section>

      <Studio t={t} />
    </>
  )
}
