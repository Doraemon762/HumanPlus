import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useSiteLanguage } from '../../i18n'
import './ProductCarouselControls.css'

export default function ProductCarouselControls({ carousel, showArrows = true }) {
  const { index, select } = carousel
  const zh = useSiteLanguage() === 'zh'
  if (!showArrows) return null

  return <div className="hp-carousel-arrows" ref={carousel.arrows}>
    <button type="button" aria-label={zh ? '上一款产品' : 'Previous product'}
      onClick={() => select(index - 1)}>
      <span aria-hidden="true"><ArrowLeft /></span>
    </button>
    <button type="button" aria-label={zh ? '下一款产品' : 'Next product'}
      onClick={() => select(index + 1)}>
      <span aria-hidden="true"><ArrowRight /></span>
    </button>
  </div>
}
