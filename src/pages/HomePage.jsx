import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Pause, Play, Plus, X } from 'lucide-react'
import { translate, useSiteLanguage } from '../i18n'
import { products } from '../data/studioProducts'
import { news } from '../data/news'
import OptimizedImage from '../components/ui/OptimizedImage'
import WeaveFilm from '../components/products/WeaveFilm'
import MotionHands from '../components/ui/MotionHands'
import DeferredVideo from '../components/ui/DeferredVideo'
import ProductCarouselControls from '../components/ui/ProductCarouselControls'
import useProductCarousel from '../hooks/useProductCarousel'
import ResearchSection from '../components/sections/ResearchSection'
import ContactPaper from '../components/sections/ContactPaper'
import './HomePage.css'

const athlete = 'images/motion-0/weave-lunge-studio.webp'

// A silhouette built from the garment photograph. The dotted imprint stays in
// the same coordinate space as the athlete when the stage changes size.
function MotionTrail() {
  // In a production build a URL inside var() resolves against the CSS in assets/.
  const mask = new URL(athlete, document.baseURI).href
  return <div className="hp-trail" aria-hidden="true" style={{'--athlete': 'url("' + mask + '")'}}>
    <i/><i/><i/>
  </div>
}

function Spotlight({ t, lang }) {
  const [detail, setDetail] = useState(false)
  const [film, setFilm] = useState(false)
  const [portraitLoaded, setPortraitLoaded] = useState(false)
  const carousel = useProductCarousel(products.length, {
    blocked: detail || film,
    onSelect() { setDetail(false); setFilm(false) },
  })
  const { index: slide, select: change } = carousel
  const dots = useRef([])
  const trigger = useRef()
  const watch = useRef()
  const item = products[slide]
  const name = item.id.toUpperCase()
  const subtitles = [
    t('Full-body motion capture suit','全身动作捕捉服'),
    t('Strap-based motion capture','绑带式动捕设备'),
    t('Motion capture gloves','手部动作捕捉手套'),
    t('First-person stereo vision','第一视角双目采集帽')
  ]
  function closeFilm() {
    setFilm(false)
    if (document.activeElement?.matches('.hp-film')) watch.current?.focus({preventScroll:true})
  }
  return <section {...carousel.regionProps} className={'hp-spot hp-carousel hp-spot-'+item.id+(film?' is-playing':'')} aria-label={t('Featured hardware','精选硬件')}
    aria-roledescription={t('carousel','轮播图')}
    onKeyDown={e=>{
      if(film && e.key==='Escape' && !document.fullscreenElement) {closeFilm();return}
      if(e.target.tagName==='VIDEO') return
      if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
        e.preventDefault()
        const next=(slide+(e.key==='ArrowRight'?1:-1)+products.length)%products.length
        change(next)
        dots.current[next]?.focus({preventScroll:true})
      }
      if(e.key==='Escape' && detail){setDetail(false);trigger.current?.focus()}
    }}>
    {!film && <div className="hp-stage" key={item.id}>
      {slide===0 && portraitLoaded && <MotionTrail/>}
      <OptimizedImage className="hp-subject" sizes="(max-width:760px) 96vw,55vw" fetchPriority="high"
        onLoad={slide === 0 ? () => setPortraitLoaded(true) : undefined}
        src={slide===0?athlete:item.image}
        alt={slide===0?t('Athlete in a black WEAVE suit holding a side lunge','穿着黑色 WEAVE 动捕服的运动员做侧弓步'):item.alt[lang]}/>
      <div className="hp-note">
        <button className="hp-pin" ref={trigger} aria-label={t('Show sensing details','查看传感器信息')} aria-expanded={detail}
          onClick={()=>setDetail(!detail)}><Plus size={18} strokeWidth={2}/></button>
        {detail&&<div className="hp-note-copy">
          <strong>{item.specs[1][lang]}</strong><p>{item.description[lang]}</p>
        </div>}
      </div>
    </div>}
    <div className="hp-intro" aria-live={carousel.rotating?'off':'polite'} aria-atomic="true">
      <div key={name} className="hp-type-in">
        <h1>{name}</h1>
        <p>{subtitles[slide]}</p>
        <div className="hp-actions-row">
          <a className="hp-primary" href={'#/hardware/'+item.id}>{t('Explore '+name,'了解 '+name)}<ArrowRight/></a>
          {slide===0 ? <button className="hp-play" type="button" ref={watch} aria-expanded={film}
            onClick={()=>{setDetail(false);setFilm(!film)}}>
            <span>{film?<X size={15} aria-hidden="true"/>:<Play size={13} strokeWidth={1} fill="currentColor" aria-hidden="true"/>}</span>
            {film?t('Back to cover','返回封面'):t('Watch film','观看短片')}
          </button> : <a className="hp-link" href="#/hardware">{t('All hardware','全部硬件')}<ArrowUpRight/></a>}
        </div>
      </div>
    </div>
    {film && <WeaveFilm kind="light" className="hp-film" onEnd={closeFilm}/>}
    <div className="hp-console hp-carousel-controls" role="group" aria-label={t('Choose a product','切换产品')}>
      <div className="hp-dots">
        {products.map((p,i)=><button type="button" key={p.id} data-product-index={i} title={p.id.toUpperCase()}
          ref={el=>{dots.current[i]=el}} aria-label={t('Show ','查看 ')+p.id.toUpperCase()}
          aria-current={slide===i?'true':undefined} onClick={()=>change(i)}/>)}
      </div>
    </div>
    <ProductCarouselControls carousel={carousel} showArrows={!film}/>
  </section>
}

function Story({t}){
  return <section className="hp-story" id="hp-purpose">
    <div className="hp-story-lead">
      <h2>{t('The future of intelligence','智能的未来')}<br/>{t('begins with what we wear','从穿戴开始')}</h2>
      <MotionHands followScroll/>
    </div>
  </section>
}

function Lineup({t,lang}){
  return <section className="hp-range" id="products">
    <div className="hp-heading"><h2>{t('The hardware','穿戴硬件')}</h2>
      <a href="#/hardware" className="hp-link">{t('All hardware','全部硬件')}<ArrowUpRight/></a></div>
    <div className="hp-home-products">
      {products.map(p=><a key={p.id} href={'#/hardware/'+p.id}>
        <figure><OptimizedImage src={p.image} alt={p.alt[lang]} sizes="(max-width: 760px) 45vw, 23vw"/></figure>
        <h3>{p.id.toUpperCase()} <ArrowUpRight size={20}/></h3><p>{p.category[lang]}</p>
      </a>)}
    </div>
  </section>
}

function DataFeature({t}){
  const [mode,setMode]=useState(0)
  const [paused,setPaused]=useState(true)
  const [duration,setDuration]=useState(0)
  const [position,setPosition]=useState(0)
  const video=useRef(null)
  const options=[
    {media:'life-capture-compatible',label:t('Dataset overview','数据集总览'),short:t('Overview',null)},
    {media:'motion',label:t('3D motion','三维动作')},
    {media:'synchronized',label:t('Synchronized views','同步视图'),short:t('Synced',null)}
  ]
  const {media,label}=options[mode]
  const clock=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')

  function switchClip(next){
    if(next===mode)return
    setPaused(true)
    setPosition(0)
    setDuration(0)
    setMode(next)
  }
  return <section className="hp-data">
    <div><h2>HumanPlus-1000</h2>
      <p>{t('1,000 hours of first-person video paired with full-body motion data',<>1,000 小时第一视角视频<br/>与同步采集的全身动作数据</>)}</p>
      <a className="hp-primary" href="#/dataset">{t('Explore dataset','浏览数据集')}<ArrowRight/></a>
    </div>
    <div className="hp-monitor">
      <DeferredVideo ref={video} key={media} src={'media/dataset-showcase/'+media+'.mp4'} poster={'media/optimized-current/'+media+'.jpg'}
        loop playsInline muted preload="metadata"
        autoPlay={!navigator.connection?.saveData && !matchMedia('(prefers-reduced-motion: reduce)').matches}
        controlsList="nodownload" draggable={false} onContextMenu={event=>event.preventDefault()}
        onDurationChange={event=>setDuration(Number.isFinite(event.currentTarget.duration)?event.currentTarget.duration:0)}
        onTimeUpdate={event=>setPosition(event.currentTarget.currentTime)}
        onPlay={()=>setPaused(false)} onPause={()=>setPaused(true)} aria-label={label}/>
      <div className="hp-timeline">
        <span>{clock(position)}</span>
        <input type="range" min="0" max={duration} step="0.1" value={position} disabled={!duration}
          aria-label={t('Seek','播放进度')} aria-valuetext={clock(position)+' / '+clock(duration)}
          style={{'--played':(duration?position/duration*100:0)+'%'}}
          onChange={event=>{
            const next=event.currentTarget.valueAsNumber
            video.current.currentTime=next
            setPosition(next)
          }}/>
        <span>{clock(duration)}</span>
      </div>
      <div className="hp-modes">
        <div className="hp-mode-picker" role="group" aria-label={t('Dataset preview','数据集预览')} style={{'--mode':mode}}>
          {options.map(({label,short},i)=><button type="button" key={i} aria-pressed={mode===i} aria-label={label}
            onClick={()=>switchClip(i)}>
            {short?<><span className="hp-mode-full">{label}</span><span className="hp-mode-short">{short}</span></>:label}
          </button>)}
        </div>
        <button className="hp-pause" aria-label={paused?t('Play preview','播放预览'):t('Pause preview','暂停预览')}
          onClick={()=>video.current.paused?video.current.play().catch(()=>{}):video.current.pause()}>{paused?<Play size={14} fill="currentColor"/>:<Pause size={14} fill="currentColor"/>}</button>
      </div>
    </div>
  </section>
}

export default function HomePage() {
  const zh=useSiteLanguage()==='zh'
  const t=(en,cn)=>zh?cn:en
  // Resolve section links after the lazy home route and fixed header have mounted.
  useEffect(() => {
    let frame
    function followLink() {
      cancelAnimationFrame(frame)
      const [route, anchor] = window.location.hash.slice(1).split('#')
      if (route !== '/') return
      if (!anchor) {
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      }
      frame = requestAnimationFrame(() => {
        const section = document.getElementById(anchor)
        if (!section?.matches('.hp-home > section')) return
        const header = document.querySelector('.hp-bar')?.offsetHeight || 0
        window.scrollBy({ top: section.getBoundingClientRect().top - header, behavior: 'instant' })
      })
    }
    followLink()
    window.addEventListener('hashchange', followLink)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', followLink)
    }
  }, [])
  return <div className="hp-home">
    <Spotlight t={t} lang={+zh}/>
    <Story t={t}/>
    <Lineup t={t} lang={+zh}/>
    <DataFeature t={t}/>
    <ResearchSection/>
    <section className="hp-press" id="news">
      <div className="hp-heading"><h2>{t('Latest news','最新动态')}</h2><a href="#/news" className="hp-link">{t('All news','全部动态')}<ArrowUpRight/></a></div>
      <div className="hp-stories">{news.map(story=><a href={story.href} target="_blank" rel="noopener noreferrer" key={story.id}>
        <figure><OptimizedImage src={story.image} sizes="(max-width:760px) 90vw,30vw" alt=""/></figure>
        <time dateTime={story.date}>{story.date.replaceAll('-','.')}</time>
        <h3>{translate(story.title)}</h3>
      </a>)}</div>
    </section>
    <ContactPaper label={t('Contact us','联系我们')}/>
  </div>
}
