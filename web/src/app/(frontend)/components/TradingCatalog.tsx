import type { Media } from '@/payload-types'
import TradingIndex from './TradingIndex'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

function mediaAlt(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.alt ? m.alt : ''
}

function slugify(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export type CatalogItem = {
  id: string | number
  title: string
  description: string
  photo: Media | number | null | undefined
  link?: string | null
  linkLabel?: string | null
  openInNewTab?: boolean | null
}

export type CatalogGroup = {
  label: string
  items: CatalogItem[]
}

// Renders one catalog (equipment or materials) as a numbered, grouped index:
// the caller decides the categories and what's in each (either picked by an
// admin, or grouped automatically as a fallback). idPrefix keeps DOM ids
// unique when two catalogs are rendered on the same page.
export default function TradingCatalog({
  groups,
  idPrefix = '',
}: {
  groups: CatalogGroup[]
  idPrefix?: string
}) {
  const nonEmpty = groups.filter((g) => g.items.length > 0)

  if (nonEmpty.length === 0) {
    return <p className="cat-empty">Nothing added to the catalog yet.</p>
  }

  const idFor = (label: string) => (idPrefix ? `${idPrefix}-${slugify(label)}` : slugify(label))
  const navGroups = nonEmpty.map((g) => ({ slug: idFor(g.label), label: g.label }))

  return (
    <div className="cat-wrap">
      <TradingIndex groups={navGroups} />
      <div className="cat-list">
        {nonEmpty.map((g, i) => {
          const slug = idFor(g.label)
          return (
            <section key={slug} id={`cat-${slug}`} className="cat-group">
              <div className="cat-head">
                <span className="cat-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{g.label}</h3>
              </div>
              <div className="cat-rows">
                {g.items.map((item) => (
                  <article key={item.id} className="cat-row">
                    <img src={mediaUrl(item.photo)} alt={mediaAlt(item.photo)} />
                    <div className="cat-body">
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                    </div>
                    <a
                      className="cat-link"
                      href={item.link || '/#contact'}
                      target={item.openInNewTab ? '_blank' : undefined}
                      rel={item.openInNewTab ? 'noopener' : undefined}
                    >
                      {item.linkLabel}
                    </a>
                  </article>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
