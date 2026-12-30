import { useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import OptimizedImage from '../components/ui/OptimizedImage'
import HardwareDirectory from '../components/sections/HardwareDirectory'
import ProductCarouselControls from '../components/ui/ProductCarouselControls'
import useProductCarousel from '../hooks/useProductCarousel'
import useSectionLink from '../hooks/useSectionLink'
import { toHref } from '../hooks/useHashRoute'
import { useSiteLanguage } from '../i18n'
import { products } from '../data/studioProducts'
import './ProductsPage.css'

const detailLink = id => toHref('/hardware/' + id)

function accessory(id) {
  const { image, alt } = products.find(product => product.id === id)
  return { id, image, alt, href: detailLink(id), label: ['Explore ' + id.toUpperCase(), '查看 ' + id.toUpperCase()] }
}

const pairings = [
  {
    id: 'pico',
    image: 'images/products/pico-4-ultra.png',
    alt: ['PICO 4 Ultra headset', 'PICO 4 Ultra 头显'],
    href: toHref('/contact'),
    label: ['Check compatibility', '确认头显兼容性'],
    description: [
      'Already using a PICO headset? Pair it with WEAVE to capture full-body motion along with the headset’s global position',
      '已有 PICO 头显？搭配 WEAVE，可同步采集全身动作和头显的全局位置',
    ],
  },
  {
    ...accessory('glove'),
    description: [
      'WEAVE captures full-body motion while GLOVE tracks hand and finger movements',
      'WEAVE 捕捉全身动作，GLOVE 同步记录手部姿态和手指屈伸',
    ],
  },
  {
    ...accessory('cap'),
    description: [
      'WEAVE captures full-body motion while CAP records head movement and first-person stereo video',
      'WEAVE 捕捉全身动作，CAP 同步记录头部姿态和第一视角立体视频',
    ],
  },
]

function useTabKeys(count, selected, select) {
  const tabs = useRef([])

  function onTabKey(event) {
    const next = {
      ArrowRight: (selected + 1) % count,
      ArrowLeft: (selected + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key]
    if (next == null) return
    event.preventDefault()
    select(next)
    tabs.current[next].focus({ preventScroll: true })
  }
  return { tabs, onTabKey }
}

function ProductGallery({ lang }) {
  const carousel = useProductCarousel(products.length)
  const { index: selected, select: setSelected } = carousel
  const { tabs, onTabKey } = useTabKeys(products.length, selected, setSelected)
  return <section {...carousel.regionProps} className="hp-lineup hp-carousel" aria-labelledby="hp-lineup-title"
    aria-roledescription={lang ? '轮播图' : 'carousel'}>
    <h1 id="hp-lineup-title" className="sr-only">{lang ? '硬件产品' : 'Hardware'}</h1>
    <div className="hp-lineup-controls hp-carousel-controls">
      <div className="hp-lineup-tabs" role="tablist" aria-labelledby="hp-lineup-title" onKeyDown={onTabKey}>
        {products.map(({ id }, index) => (
          <button key={id} type="button" role="tab" id={'hp-tab-' + id} data-product-index={index}
            ref={el => { tabs.current[index] = el }}
            aria-controls={'hp-panel-' + id} aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)}>
            {id.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
    <div className="hp-lineup-stage" aria-live={carousel.rotating ? 'off' : 'polite'}>
      {products.map(({ id, image, category, description, alt }, index) => (
        <div key={id} role="tabpanel" id={'hp-panel-' + id} aria-labelledby={'hp-tab-' + id}
          className={'hp-lineup-panel hp-lineup-' + id} aria-hidden={selected !== index}
          inert={selected !== index ? '' : undefined}>
          <div className="hp-lineup-copy">
            <p className="hp-lineup-category">{category[lang]}</p>
            <h2>{id.toUpperCase()}</h2>
            <p className="hp-lineup-intro">{description[lang]}</p>
            <div className="hp-lineup-actions">
              <a href={detailLink(id)} className="hp-hardware-action">
                {lang ? '了解 ' : 'Explore '}{id.toUpperCase()}<ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="hp-lineup-art">
            <OptimizedImage src={image} alt={alt[lang]} draggable={false}
              sizes="(max-width: 760px) 86vw, 48vw" loading="eager" fetchPriority={index ? 'low' : 'high'} />
          </div>
        </div>
      ))}
    </div>
    <ProductCarouselControls carousel={carousel}/>
  </section>
}

function DevicePairings({ lang }) {
  const [selected, setSelected] = useState(0)
  const { tabs, onTabKey } = useTabKeys(pairings.length, selected, setSelected)
  useSectionLink('pairings')

  const suit = products.find(product => product.id === 'weave')
  const explore = lang ? '查看 ' : 'Explore '

  return <section id="pairings" className="hp-guide" aria-labelledby="hp-guide-title">
    <header>
      <h2 id="hp-guide-title">{lang ? '设备搭配' : 'Device pairings'}</h2>
      <a href={toHref('/contact')} className="hp-hardware-contact">
        {lang ? '联系我们' : 'Contact us'}<ArrowUpRight aria-hidden="true" />
      </a>
    </header>
    <div className="hp-guide-layout">
      <div className="hp-guide-art">
        <a className="hp-guide-product hp-guide-weave" href={detailLink('weave')} aria-label={explore + 'WEAVE'}>
          <OptimizedImage src={suit.image} alt={suit.alt[lang]} sizes="(max-width: 767px) 51vw, 30vw" />
        </a>
        <Plus aria-hidden="true" />
        <div className="hp-guide-devices">
          {pairings.map(({ id, image, alt, href, label }, index) => (
            <a key={id} href={href} className={'hp-guide-product hp-guide-' + id}
              aria-label={label[lang]} aria-hidden={selected !== index} tabIndex={selected === index ? 0 : -1}>
              <OptimizedImage src={image} alt={alt[lang]} sizes="(max-width: 767px) 26vw, 15vw" />
            </a>
          ))}
        </div>
      </div>
      <div className="hp-guide-options">
        <div role="tablist" className="hp-guide-tabs" aria-label={lang ? '搭配 WEAVE 的设备' : 'Pair with WEAVE'}
          onKeyDown={onTabKey} style={{ '--selection': selected }}>
          {pairings.map(({ id }, index) => (
            <button key={id} type="button" role="tab" id={'pair-tab-' + id}
              ref={el => { tabs.current[index] = el }} aria-controls={'pair-panel-' + id}
              aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
              onClick={() => setSelected(index)}>
              {id.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="hp-guide-panels">
          {pairings.map(({ id, href, label, description }, index) => (
            <div key={id} role="tabpanel" id={'pair-panel-' + id} aria-labelledby={'pair-tab-' + id}
              aria-hidden={selected !== index} inert={selected === index ? undefined : ''}>
              <h3>WEAVE + {id.toUpperCase()}</h3>
              <p>{description[lang]}</p>
              <div className="hp-guide-links">
                <a href={detailLink('weave')}>{explore}WEAVE<ArrowUpRight aria-hidden="true" /></a>
                <a href={href}>{label[lang]}<ArrowUpRight aria-hidden="true" /></a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
}

export default function ProductsPage() {
  const lang = useSiteLanguage() === 'zh' ? 1 : 0

  return <div className="hp-hardware">
    <ProductGallery lang={lang} />
    <HardwareDirectory />
    <DevicePairings lang={lang} />
  </div>
}
