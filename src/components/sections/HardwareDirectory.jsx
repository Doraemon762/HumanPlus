import { products } from '../../data/studioProducts'
import { toHref } from '../../hooks/useHashRoute'
import { useSiteLanguage } from '../../i18n'
import OptimizedImage from '../ui/OptimizedImage'
import './HardwareDirectory.css'

export default function HardwareDirectory() {
  const zh = useSiteLanguage() === 'zh'

  return <section className="hp-directory" aria-labelledby="hp-directory-title">
    <h2 id="hp-directory-title">{zh ? '全部产品' : 'All products'}</h2>
    <div className="hp-directory-grid">
      {products.map(({ id, image, category }) => (
        <a key={id} className="hp-directory-item" href={toHref('/hardware/' + id)}>
          <h3>{id.toUpperCase()}</h3>
          <p>{category[zh ? 1 : 0]}</p>
          <div className={'hp-directory-image hp-directory-' + id}>
            <OptimizedImage src={image} alt="" sizes="(max-width: 900px) 38vw, 20vw" />
          </div>
          <span>{zh ? '查看详情' : 'View details'}</span>
        </a>
      ))}
    </div>
  </section>
}
