import { useRef, useState } from 'react'
import { Activity, FileDown, SlidersHorizontal } from 'lucide-react'
import { translate, useSiteLanguage } from '../../i18n'
import Reveal from '../ui/Reveal'
import DeferredVideo from '../ui/DeferredVideo'
import OptimizedImage from '../ui/OptimizedImage'
import './WeavePresentation.css'

function Picture({ name, alt, priority = false }) {
  return <div className="weave-art">
    <OptimizedImage src={`images/motion-0/weave-${name}.webp`} alt={alt}
      fetchPriority={priority ? 'high' : undefined} loading={priority ? 'eager' : 'lazy'} />
  </div>
}

function PhotoStudy({ id, name, children, options }) {
  const [selected, select] = useState(0)
  const [src, alt] = options[selected]
  return <section id={id} className={`weave-screen weave-${name}`}>
    <Reveal>
      {children}
      <div className="weave-options">
        {options.map(([file, , label], index) => (
          <button key={file} type="button" aria-pressed={selected === index}
            onClick={() => select(index)}>{label}</button>
        ))}
      </div>
    </Reveal>
    <div className="weave-study" data-view={src}>
      <Picture key={src} name={src} alt={alt} />
    </div>
  </section>
}

function FabricDetail({ zh, autoPlay }) {
  const video = useRef(null)
  const [paused, setPaused] = useState(true)
  return <div className="weave-textile">
    <DeferredVideo ref={video} src="videos/motion-0/weave-fabric-locked.mp4"
      poster="videos/motion-0/weave-fabric-locked.jpg" muted playsInline loop
      autoPlay={autoPlay}
      onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
      aria-label={zh ? '面料旋转特写' : 'Close-up of the fabric in motion'} />
    <button type="button" aria-label={translate(paused ? 'Play video' : 'Pause video')}
      onClick={() => paused ? video.current.play().catch(() => {}) : video.current.pause()}>
      <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d={paused ? 'M6 3l11 7-11 7z' : 'M5 4h3.5v12H5zM11.5 4H15v12h-3.5z'} />
      </svg>
    </button>
  </div>
}

export default function WeavePresentation() {
  const autoPlay = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const zh = useSiteLanguage() === 'zh'
  const t = (en, cn) => zh ? cn : en
  return <>
    <section id="m0-hero" className="weave-screen weave-launch">
      <div>
        <h1>WEAVE</h1>
        <h2>{t('Full-body motion capture', '全身动捕服')}<br />{t('with the comfort of sportswear', '像运动服一样轻松穿戴')}</h2>
        <p>{t('Ten inertial sensors built into the jacket and pants deliver full-body motion data at 60 Hz.', '上衣和长裤内置 10 个惯性传感器，以 60 Hz 输出全身动作数据')}</p>
        <a href="#/contact">{translate('Contact Us ↗')}</a>
      </div>
      <Picture name="set-vi" priority alt={t('Front and back views of the black WEAVE suit', '黑色 WEAVE 动捕服正面与背面穿着效果')} />
    </section>

    <Reveal as="h2" className="capture-performance-words">
      {(zh ? ['更轻', '更薄', '更快', '更准'] : ['Light.', 'Thin.', 'Fast.', 'Precise.']).map(word => <span key={word}>{word}</span>)}
    </Reveal>

    <PhotoStudy id="m0-features" name="light" options={[
      ['stride-vi', t('Walking in WEAVE', '穿着 WEAVE 自然迈步'), t('Walking', '步行')],
      ['sprint', t('Starting a run in WEAVE', '穿着黑色 WEAVE 起跑'), t('Sprint start', '起跑')],
    ]}>
      <h2>{t('Room to move', '抬手迈步，自在如常')}</h2>
      <p>{t('With the sensors built into the suit, you can raise your arms and bend your knees naturally.', '传感器藏在衣裤里，抬起手臂、弯曲膝盖都很轻松')}</p>
    </PhotoStudy>

    <section className="weave-screen weave-thin">
      <Reveal>
        <h2>{t('Four-way stretch', '轻薄四面弹，伸展自如')}</h2>
        <p>{t('The fabric stretches through a deep squat and springs back as you stand.', '下蹲时，面料随身体伸展，起身时自然回弹')}</p>
        <FabricDetail zh={zh} autoPlay={autoPlay} />
        <p className="weave-fabric-note">{t('The same lightweight fabric used in sun-protective jackets', '防晒服同款材质')}</p>
      </Reveal>
      <Picture name="lunge-soft" alt={t('A side lunge in WEAVE', '穿着 WEAVE 做侧弓步拉伸')} />
    </section>

    <section className="weave-screen weave-quick">
      <Reveal>
        <h2>{t('Calibrate in 10\u00a0seconds or less', '10 秒内完成标定')}</h2>
        <p>{t('With practice, the suit goes on in about 30 seconds.', '熟练后，约 30 秒就能穿好整套动捕服')}</p>
        <p>{t('Once connected, click to start calibration in HumanPlus Studio. Hold a T-pose, then take two steps forward. Studio signals that it’s ready within 10 seconds of your click.', '设备连接后，在 HumanPlus Studio 中点击开始标定，双臂向两侧平举成 T 字，再向前走两步。从点击开始到软件显示就绪，用时不超过 10 秒')}</p>
      </Reveal>
      <Picture name="suit-final" alt={t('WEAVE jacket and pants with adjustable straps', '带有可调绑带的 WEAVE 上衣和长裤')} />
    </section>

    <PhotoStudy id="weave-accuracy" name="accuracy" options={[
      ['adjust', t('A wearer adjusting the cuff of the black WEAVE jacket', '黑色 WEAVE 外套袖口调节示意'), t('On-body view', '上身效果')],
      ['cuff-studio', t('The woven strap being pulled through the wrist buckle', '拉紧袖口织带的细节示意'), t('Strap detail', '绑带特写')],
    ]}>
      <h2>{t('2.0° dynamic accuracy', '动态精度 2.0°')}</h2>
      <p>{t('Adjustable straps hold each sensor steady against your body without restricting movement.', '调好绑带，传感器更贴合身体，运动时不易移位')}</p>
    </PhotoStudy>

    <section id="weave-studio" className="weave-screen weave-workflow">
      <Reveal>
        <h2>HumanPlus Studio</h2>
        <p>{t('Preview full-body motion in real time and record across multiple devices in sync.', '实时预览全身动作，支持多台设备同步录制')}</p>
      </Reveal>
      <Reveal as="dl">
        <div>
          <dt><SlidersHorizontal aria-hidden="true" />{t('Calibrate', '连接与标定')}</dt>
          <dd>{t('Connect WEAVE using the 2.4 GHz USB receiver or a USB-C cable. Then calibrate the suit and adjust bone lengths.', '用 2.4 GHz USB 接收器或 USB-C 数据线连接 WEAVE，完成标定并调整骨长')}</dd>
        </div>
        <div>
          <dt><Activity aria-hidden="true" />{t('Capture', '同步采集')}</dt>
          <dd>{t('Record full-body motion with WEAVE. Pair it with CAP for first-person video or GLOVE for hand tracking.', '用 WEAVE 录制全身动作，还可搭配 CAP 拍摄第一视角视频，或搭配 GLOVE 记录手部动作')}</dd>
        </div>
        <div>
          <dt><FileDown aria-hidden="true" />{t('Export', '处理与导出')}</dt>
          <dd>{t('Process your takes and export motion data as BVH, FBX, or CSV files.', '处理好动作数据后，可导出为 BVH、FBX 或 CSV 文件')}</dd>
        </div>
      </Reveal>
    </section>
  </>
}
