import type { Product, Media } from '@/payload-types'
import type { ProductTilesBlockData } from '@/lib/blockTypes'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

function mediaAlt(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.alt ? m.alt : ''
}

export default function ProductTiles({
  products,
  range,
}: {
  products: Product[]
  range: ProductTilesBlockData
}) {
  return (
    <section id="range">
      <div className="make-top">
        <h2>{range?.heading}</h2>
        <a className="btn dark" href={range?.ctaHref || '/lab-order'}>
          {range?.ctaLabel}
        </a>
      </div>
      <ul className="tiles">
        {products.map((p) => (
          <li key={p.id} className={p.style === 'default' ? undefined : p.style}>
            {p.style === 'clear' && (
              <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
                <filter id="deepen" colorInterpolationFilters="sRGB">
                  <feComponentTransfer>
                    <feFuncR type="gamma" exponent={2.2} />
                    <feFuncG type="gamma" exponent={2.2} />
                    <feFuncB type="gamma" exponent={2.2} />
                  </feComponentTransfer>
                </filter>
              </svg>
            )}
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <div className="ph">
              <img src={mediaUrl(p.photo)} alt={mediaAlt(p.photo)} />
            </div>
          </li>
        ))}
      </ul>
      <p className="lab-info">
        <span>
          {range?.labInfoText} {range?.labAddress}
        </span>{' '}
        <span className="tels">
          {range?.labPhones?.map((ph: { number: string }, i: number) => (
            <a key={i} href={`tel:+95${ph.number.replace(/ /g, '').slice(1)}`}>
              {ph.number}
            </a>
          ))}
        </span>
      </p>
    </section>
  )
}
