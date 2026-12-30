import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Globe2, Menu, X } from 'lucide-react'
import { useSiteLanguage, setSiteLanguage } from '../../i18n'
import { site } from '../../data/site'
import { products } from '../../data/studioProducts'
import OptimizedImage from '../ui/OptimizedImage'
import './StudioNav.css'

export default function Nav({path}) {
  const zh = useSiteLanguage() === 'zh'
  const t = (en, cn) => zh ? cn : en
  const [scrolled, setScrolled] = useState(false)
  const [panel, setPanel] = useState(null)
  const bar = useRef(null)
  const hardwareArea = useRef(null)
  const hardware = useRef(null)
  const hamburger = useRef(null)
  const timer = useRef()
  const sheet = useRef(null)
  const overview = path === '/hardware' || path === '/products'
  const mobile = panel === 'mobile' || panel === 'mobile-catalogue'
  const mobileProducts = !overview || panel === 'mobile-catalogue'
  const gallery = panel === 'preview' || panel === 'products'
  const currentLink = path === '/research' ? '#/about' : '#' + path
  const links = [
    ['#/dataset', t('Dataset', '数据集')],
    ['#/about',t('About','关于我们')], ['#/contact/joinus', t('Careers','加入我们')],
  ]
  const hide = useCallback(() => {
    clearTimeout(timer.current)
    setPanel(null)
  }, [])
  function enterHardware(e) {
    if (overview || e.pointerType !== 'mouse') return
    clearTimeout(timer.current)
    if (!panel) {
      // Reverse an in-progress exit without waiting for a second hover.
      if (sheet.current?.getAnimations?.().length) {
        setPanel('preview')
        return
      }
      // Passing across the navigation shouldn't open the catalogue.
      timer.current = setTimeout(() => setPanel('preview'), 300)
    }
  }
  function toggleHardware() {
    clearTimeout(timer.current)
    // A first click pins a hover preview. Only a second click dismisses it.
    setPanel(panel === 'products' ? null : 'products')
  }
  function leaveHardware(e) {
    if (e.pointerType !== 'mouse') return
    clearTimeout(timer.current)
    if (panel !== 'preview') return
    const towardProducts = e.movementY > 0 && e.clientY < bar.current.getBoundingClientRect().bottom
    timer.current = setTimeout(() => {
      if (!hardwareArea.current?.querySelector('.hp-mega :focus-visible')) setPanel(null)
    }, towardProducts ? 320 : 160)
  }
  function focusProduct(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    clearTimeout(timer.current)
    setPanel('products')
    const last = e.key === 'ArrowUp'
    requestAnimationFrame(() => {
      const items = hardwareArea.current?.querySelectorAll('.hp-mega a')
      if (items?.length) items[last ? items.length - 1 : 0].focus()
    })
  }
  useEffect(() => {
    const scroll = () => {
      setScrolled(window.scrollY > 12)
      clearTimeout(timer.current)
    }
    const breakpoint = window.matchMedia('(max-width: 930px)')
    scroll()
    window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('blur',hide)
    breakpoint.addEventListener('change', hide)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('scroll',scroll)
      window.removeEventListener('blur',hide)
      breakpoint.removeEventListener('change', hide)
    }
  }, [hide])
  useEffect(() => {
    const activeArea = mobile ? bar : hardwareArea
    const outside = e => { if (panel && !activeArea.current?.contains(e.target)) hide() }
    const escape = e => {
      if (e.key !== 'Escape') return
      hide()
      if (!panel) return
      const trigger = mobile ? hamburger : hardware
      trigger.current?.focus({ preventScroll: true })
    }
    if (gallery) window.addEventListener('scroll', hide, { passive: true })
    window.addEventListener('pointerdown',outside)
    window.addEventListener('focusin',outside)
    window.addEventListener('keydown',escape)
    return () => {
      window.removeEventListener('scroll', hide)
      window.removeEventListener('pointerdown',outside)
      window.removeEventListener('focusin',outside)
      window.removeEventListener('keydown',escape)
    }
  }, [panel, mobile, gallery, hide])
  useEffect(hide,[path, hide])
  useEffect(() => {
    if (!mobile) return
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = before }
  },[mobile])
  const closeOrTop = e => {
    const a = e.target.closest('a')
    if (!a) return
    hide()
    if (a.hash === '#'+path && !e.metaKey && !e.ctrlKey) window.scrollTo({top:0,behavior:'instant'})
  }
  return <header ref={bar} className={'site-nav hp-bar'+((path==='/' || overview) && !scrolled && !panel?' hp-clear':'')}
    onClick={closeOrTop}
    data-gallery={gallery}
    onPointerMove={panel === 'preview' ? e => {
      // Allow a slow diagonal path across the other links to the far products.
      if (e.movementY > 0 && !hardwareArea.current?.contains(e.target)) leaveHardware(e)
    } : undefined}>
    <div className="hp-bar-main">
      <a href="#/" className="hp-wordmark" aria-label={t('HumanPlus home','HumanPlus 首页')}>
        <OptimizedImage src={site.logo} alt="HumanPlus" loading="eager" sizes="132px"/>
      </a>
      <nav className="hp-nav" aria-label={t('Main','主导航')}>
        <a href="#/" aria-current={path === '/' ? 'page' : undefined}>{t('Home','首页')}</a>
        <div ref={hardwareArea} className="hp-nav-hardware" onPointerEnter={enterHardware} onPointerLeave={leaveHardware}
          onFocus={() => clearTimeout(timer.current)}>
          {!overview && <a href="#/hardware" aria-current={path.startsWith('/hardware/')?'page':undefined}
            onKeyDown={focusProduct}>{t('Hardware','硬件产品')}</a>}
          <button ref={hardware} type="button" aria-expanded={gallery} aria-controls="hp-catalogue"
            aria-current={overview ? 'page' : undefined}
            aria-label={overview ? undefined : t('Hardware menu','硬件产品菜单')} onClick={toggleHardware} onKeyDown={focusProduct}>
            {overview && t('Hardware','硬件产品')}
            <ChevronDown size={16} aria-hidden="true"/>
          </button>
          <div id="hp-catalogue" className="hp-mega" aria-hidden={!gallery} inert={gallery ? undefined : ''} data-lenis-prevent>
            <div className="hp-mega-sheet" ref={sheet}>
              {products.map(p => <a key={p.id} href={'#/hardware/'+p.id}>
                <OptimizedImage src={p.image} sizes="175px" alt="" loading="eager" fetchPriority="low"/>
                <strong>{p.id.toUpperCase()}</strong><span>{p.category[+zh]}</span></a>)}
            </div>
          </div>
        </div>
        {links.map(([href,label])=><a key={href} href={href} aria-current={href===currentLink?'page':undefined}>{label}</a>)}
      </nav>
      <div className="hp-actions">
        <button className="hp-language" aria-label={t('切换为中文','Switch to English')} onClick={()=>setSiteLanguage(zh?'en':'zh')}>
          <Globe2 size={17} strokeWidth={1.65}/>{zh?'EN':'中文'}</button>
        <a className="hp-contact" href="#/contact">{t('Contact us','联系我们')}<ArrowUpRight size={16} strokeWidth={1.75}/></a>
        <button className="hp-burger" ref={hamburger} aria-controls="hp-mobile-nav" onClick={()=>setPanel(mobile?null:'mobile')}
          aria-expanded={mobile} aria-label={mobile?t('Close menu','关闭菜单'):t('Open menu','打开菜单')}>{mobile?<X/>:<Menu/>}</button>
      </div>
    </div>
    <nav id="hp-mobile-nav" className="hp-drawer" aria-hidden={!mobile} inert={mobile ? undefined : ''}
      aria-label={t('Mobile navigation','移动导航')} data-lenis-prevent>
      <a href="#/" aria-current={path === '/' ? 'page' : undefined}>{t('Home','首页')}</a>
      {overview ? <button type="button" aria-current="page" aria-expanded={mobileProducts} aria-controls="hp-mobile-catalogue"
        onClick={()=>setPanel(mobileProducts ? 'mobile' : 'mobile-catalogue')}>
        {t('Hardware','硬件产品')}<ChevronDown size={18} aria-hidden="true"/>
      </button> : <a href="#/hardware" aria-current={path.startsWith('/hardware/') ? 'page' : undefined}>{t('Hardware','硬件产品')}</a>}
      <div id="hp-mobile-catalogue" hidden={!mobileProducts}>{products.map(p=><a href={'#/hardware/'+p.id} key={p.id}><OptimizedImage src={p.image} alt="" sizes="76px"/>{p.id.toUpperCase()}</a>)}</div>
      {[...links,['#/news',t('News','新闻')],['#/contact',t('Contact us','联系我们')]].map(([href,label])=><a key={href} href={href} aria-current={href===currentLink?'page':undefined}>{label}</a>)}
    </nav>
  </header>
}
