import type { Media } from '@/payload-types'
import type { HeroBlockData } from '@/lib/blockTypes'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

function mediaAlt(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.alt ? m.alt : ''
}

export default function Hero({ hero }: { hero: HeroBlockData }) {
  return (
    <>
      <header className="hero" id="home">
        <div className="say">
          <h1 dangerouslySetInnerHTML={{ __html: hero.heading }} />
          <p>{hero.body}</p>
          <a className="btn dark" href={hero.appointmentHref || undefined} target="_blank" rel="noopener">
            {hero.appointmentLabel}
          </a>
          <a className="btn line" href={hero.primaryCtaHref || '/lab-order'}>
            {hero.primaryCtaLabel}
          </a>
        </div>
        <div className="room">
          <div className="shot">
            <img src={mediaUrl(hero.roomPhoto)} alt={mediaAlt(hero.roomPhoto)} />
          </div>
          <div className="shot sign">
            <img src={mediaUrl(hero.signPhoto)} alt={mediaAlt(hero.signPhoto)} />
          </div>
        </div>
      </header>
      <div className="ways">
        {hero.ways?.map((w, i) => (
          <a key={i} href={w.href}>
            <b>{w.label}</b>
            {w.body}
          </a>
        ))}
      </div>
    </>
  )
}
