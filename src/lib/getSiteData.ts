import { getPayload } from 'payload'
import config from '../payload.config'

// Fetches everything any page's blocks might need. Small site, one page per
// request, so fetching the superset every time is simpler than figuring out
// per-page which block types are present before fetching. Section copy
// (Hero, Scanner, Treatments, etc.) lives directly on each page's blocks, so
// only Header/Footer (shared chrome) and the growing-list collections are
// fetched here.
export async function getPageData() {
  const payload = await getPayload({ config })

  const [header, footer, products, clinics, equipment, materials, orderCatalog] = await Promise.all([
    payload.findGlobal({ slug: 'header' }),
    payload.findGlobal({ slug: 'footer' }),
    payload.find({ collection: 'products', sort: 'order', limit: 100 }),
    payload.find({ collection: 'clinics', sort: 'township,order', limit: 100 }),
    payload.find({ collection: 'equipment', sort: 'order', limit: 100 }),
    payload.find({ collection: 'materials', sort: 'order', limit: 100 }),
    payload.find({ collection: 'order-catalog', sort: 'order', limit: 100 }),
  ])

  return {
    header,
    footer,
    products: products.docs,
    clinics: clinics.docs,
    equipment: equipment.docs,
    materials: materials.docs,
    orderCatalog: orderCatalog.docs,
  }
}

export async function getPageBySlug(slug: string) {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  return result.docs[0] ?? null
}

export type PageData = Awaited<ReturnType<typeof getPageData>>
