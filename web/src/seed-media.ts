import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'
import config from './payload.config'
import type { Product } from './payload-types'

/**
 * Uploads the images extracted from the original index.html (see
 * scripts/extract-images.mjs output, copied into .seed-assets/) into the
 * media collection, then wires them into Header/Footer/Hero/Scanner globals
 * and creates the real Products/Equipment/ClinicGallery documents.
 *
 * Run with: npm run seed:media
 * Safe to re-run: it reuses already-uploaded media by filename, and skips
 * collections that already have documents.
 */

const dirname = path.dirname(fileURLToPath(import.meta.url))
const assetsDir = path.resolve(dirname, '../.seed-assets')

type ManifestEntry = {
  index: number
  id: string | null
  alt: string | null
  class: string | null
  filename: string
}

async function main() {
  const manifest: ManifestEntry[] = JSON.parse(
    fs.readFileSync(path.join(assetsDir, 'manifest.json'), 'utf8'),
  )

  const payload = await getPayload({ config })

  // 1. Upload every unique file once, keyed by filename.
  const mediaIdByFilename = new Map<string, number>()
  const uniqueByFilename = new Map<string, ManifestEntry>()
  for (const entry of manifest) {
    if (!uniqueByFilename.has(entry.filename)) uniqueByFilename.set(entry.filename, entry)
  }

  for (const entry of uniqueByFilename.values()) {
    const existing = await payload.find({
      collection: 'media',
      where: { filename: { equals: entry.filename } },
      limit: 1,
    })
    if (existing.docs.length) {
      mediaIdByFilename.set(entry.filename, Number(existing.docs[0].id))
      console.log(`Media already uploaded: ${entry.filename}`)
      continue
    }
    const alt = entry.alt || entry.id || entry.filename
    const created = await payload.create({
      collection: 'media',
      data: { alt },
      filePath: path.join(assetsDir, entry.filename),
    })
    mediaIdByFilename.set(entry.filename, Number(created.id))
    console.log(`Uploaded: ${entry.filename} (alt="${alt}")`)
  }

  const id = (filename: string) => {
    const found = mediaIdByFilename.get(filename)
    if (!found) throw new Error(`No uploaded media for ${filename}`)
    return found
  }

  const logo = id('shwe-denti-co-ltd-c5eb6ee0c1.png')
  const heroRoom = id('treatment-room-with-a-dental-chair-instruments-and-a-laptop-ab91672792.webp')
  const heroSign = id('backlit-aryu-dental-care-sign-39691979e2.webp')
  const sc0 = id('sc0-5618a54613.webp')
  const sc1 = id('sc1-ea993bf1fd.webp')
  const sc2 = id('sc2-f66e9da448.webp')
  const sc3 = id('sc3-1929e5447a.webp')
  const scT = id('sct-3b8f1e9985.webp')

  // 2. Globals.
  await payload.updateGlobal({ slug: 'header', data: { logo } })
  await payload.updateGlobal({ slug: 'footer', data: { logo } })
  console.log('Updated Header and Footer globals with the logo.')

  // 3. Products.
  const productsCount = await payload.count({ collection: 'products' })
  if (productsCount.totalDocs === 0) {
    const products: { filename: string; title: string; description: string; style: Product['style'] }[] = [
      {
        filename: 'fcz-posterior-bridges-e5868861c1.webp',
        title: 'FCZ posterior bridges',
        description: 'CAD/CAM full-contour zirconia for back teeth.',
        style: 'feat cut',
      },
      {
        filename: 'full-contour-zirconia-fcz-e4cea7e5f7.webp',
        title: 'Full Contour Zirconia (FCZ)',
        description: 'CAD/CAM system. High-translucent, multi-layered.',
        style: 'wide mint cut',
      },
      {
        filename: 'ca-clear-aligners-20ed0059d7.webp',
        title: 'CA Clear Aligners',
        description: 'Nearly invisible, removable aligners.',
        style: 'clear',
      },
      {
        filename: 'bio-tone-denture-base-3a72ce0ad4.webp',
        title: 'Bio-Tone denture base',
        description: 'Japanese material. Flexible base with zero monomer.',
        style: 'tint',
      },
      {
        filename: 'porcelain-fused-to-zirconia-99d959d41f.webp',
        title: 'Porcelain Fused to Zirconia',
        description: 'CAD/CAM system.',
        style: 'dark',
      },
      {
        filename: 'porcelain-fused-to-co-cr-816ea4e5c4.webp',
        title: 'Porcelain Fused to Co-Cr',
        description: 'Be and Ni free ceramic alloy.',
        style: 'plum fade',
      },
      {
        filename: 'cad-cam-milled-bridges-9ec0e443a8.webp',
        title: 'CAD/CAM milled bridges',
        description: 'Designed on screen and milled from a solid block.',
        style: 'dark fade',
      },
      {
        filename: 'acry-tone-denture-base-81d2f7fd46.webp',
        title: 'Acry-Tone denture base',
        description: 'Japanese material. Non-clasp acrylic with 5 times less monomer.',
        style: 'tint metal fade',
      },
    ]
    for (const [i, p] of products.entries()) {
      await payload.create({
        collection: 'products',
        data: {
          title: p.title,
          description: p.description,
          photo: id(p.filename),
          style: p.style,
          order: i,
        },
      })
    }
    console.log(`Seeded ${products.length} products document(s)`)
  } else {
    console.log(`Skipping products: already has ${productsCount.totalDocs} document(s)`)
  }

  // 5. Equipment.
  const equipmentCount = await payload.count({ collection: 'equipment' })
  if (equipmentCount.totalDocs === 0) {
    const scanners = 'Intraoral scanners'
    const furnaces = 'Furnaces and milling machines'
    const equipment = [
      {
        filename: '3shape-trios-6-e5f3184b17.webp',
        group: scanners,
        title: '3Shape TRIOS 6',
        description: 'Wireless intraoral scanner. Weighs 308 g and needs no calibration.',
        isLead: true,
        link: '/#contact',
        linkLabel: 'Ask for a quote',
      },
      {
        filename: '3shape-trios-4-wireless-61f3b836e5.webp',
        group: scanners,
        title: '3Shape TRIOS 4 Wireless',
        description: 'Cordless intraoral scanner with design software.',
        link: '/#contact',
        linkLabel: 'Ask for a quote',
      },
      {
        filename: '3shape-trios-4-wired-4c4c3c490c.webp',
        group: scanners,
        title: '3Shape TRIOS 4 Wired',
        description: 'Intraoral scanner with wired pod.',
        link: '/#contact',
        linkLabel: 'Ask for a quote',
      },
      {
        filename: '3shape-trios-pod-scanner-a47b9d28ac.webp',
        group: scanners,
        title: '3Shape TRIOS pod scanner',
        description: 'Intraoral scanner with handle grip.',
        link: '/#contact',
        linkLabel: 'Ask for a quote',
      },
      {
        filename: 'vita-vacumat-6000-m-4daa4ce0ce.webp',
        group: furnaces,
        title: 'VITA VACUMAT 6000 M',
        description: 'Firing furnace for dental ceramics.',
        link: 'https://myanmar-dental.com/equipment_details.html?product=695885611',
        linkLabel: 'View details',
        openInNewTab: true,
      },
      {
        filename: 'dgshape-dwx-53d-0c49222f77.webp',
        group: furnaces,
        title: 'DGSHAPE DWX-53D',
        description: '5-axis dental milling machine.',
        link: '/#contact',
        linkLabel: 'Ask for a quote',
      },
      {
        filename: 'roland-dwx-51d-21b080176c.webp',
        group: furnaces,
        title: 'Roland DWX-51D',
        description: '5-axis dental milling machine.',
        link: '/#contact',
        linkLabel: 'Ask for a quote',
      },
    ]
    for (const [i, e] of equipment.entries()) {
      await payload.create({
        collection: 'equipment',
        data: {
          group: e.group,
          title: e.title,
          description: e.description,
          photo: id(e.filename),
          isLead: Boolean(e.isLead),
          linkLabel: e.linkLabel,
          link: e.link,
          openInNewTab: Boolean(e.openInNewTab),
          order: i,
        },
      })
    }
    console.log(`Seeded ${equipment.length} equipment document(s)`)
  } else {
    console.log(`Skipping equipment: already has ${equipmentCount.totalDocs} document(s)`)
  }

  // 6. Pages.
  const pagesCount = await payload.count({ collection: 'pages' })
  if (pagesCount.totalDocs === 0) {
    const clinicGallery = [
      {
        filename: 'aryu-dental-care-waiting-lounge-with-soft-chairs-low-tables--b410dfca88.webp',
        alt: 'ARYU Dental Care waiting lounge with soft chairs, low tables and palms',
        variant: 'plain' as const,
      },
      {
        filename: 'backlit-aryu-dental-care-sign-56756122d8.webp',
        alt: 'Backlit ARYU Dental Care sign',
        variant: 'sign' as const,
      },
      {
        filename: 'treatment-room-with-a-dental-chair-instruments-and-a-laptop-2566bc16ad.webp',
        alt: 'Treatment room with a dental chair, instruments and a laptop',
        variant: 'room' as const,
      },
    ]

    await payload.create({
      collection: 'pages',
      data: {
        title: 'Home',
        slug: 'home',
        layout: [
          {
            blockType: 'hero',
            heading: 'Myanmar’s digital dental lab.',
            body: 'Crowns, veneers, aligners and dentures, designed on screen and made by our own team. Plus clinics and dental supply since 1997.',
            appointmentLabel: 'Book an appointment',
            appointmentHref: 'https://myanmar-dental.com/appointment.html',
            primaryCtaLabel: 'Send a lab order',
            primaryCtaHref: '/lab-order',
            signPhoto: heroSign,
            roomPhoto: heroRoom,
            ways: [
              { label: 'Dental Lab', body: 'Crowns, aligners and dentures', href: '/#lab' },
              { label: 'Clinics', body: 'Find a branch near you', href: '/#clinics' },
              { label: 'Trading', body: 'Equipment and materials', href: '/trading' },
            ],
          },
          {
            blockType: 'scanner',
            panels: [
              {
                navLabel: 'Overview',
                title: 'Inside the newest dental scanners',
                body: 'A scanner takes a digital impression, so there’s no putty tray. The latest models, like the 3Shape TRIOS 6, can also help your dentist look for early problems.',
              },
              {
                navLabel: 'Wireless',
                title: 'No cable in the way',
                body: 'TRIOS 6 is wireless, weighs 308 g and needs no calibration, so it’s easy to move between treatment rooms.',
              },
              {
                navLabel: 'Light',
                title: 'Three kinds of light, one pass',
                body: '',
                bullets: [
                  { label: 'White light', text: 'records shape and colour.', dotColor: '#fff' },
                  { label: 'Fluorescence', text: 'shows signs of plaque and surface decay.', dotColor: '#a98bff' },
                  { label: 'Near-infrared', text: 'helps show decay between teeth.', dotColor: '#ff7d8c' },
                ],
              },
              {
                navLabel: 'Detail',
                title: 'Up to 110% higher resolution',
                body: 'That’s 3Shape’s own figure against its other TRIOS scanners. Smart alignment and gentle vibration guide the dentist while scanning.',
              },
              {
                navLabel: 'AI',
                title: 'AI that flags what to check',
                body: 'With separate Dx Plus software, AI helps point out surface decay, plaque, tooth wear and gum recession. Your dentist still makes the diagnosis.',
              },
            ],
            disclaimer:
              'Details from 3Shape. Dx Plus availability varies by country. Teeth are shown as an illustration.',
            ctaLabel: 'Ask about TRIOS 6',
            ctaHref: '#contact',
            photo1: sc0,
            photo2: sc1,
            photo3: sc2,
            photo4: sc3,
            teethTexture: scT,
          },
          {
            blockType: 'labCrown',
            heading: 'Your crown, built in our dental lab',
            steps: [
              { label: 'Scan', description: 'A digital impression replaces the putty tray.' },
              { label: 'Design', description: 'A technician shapes it to fit your bite.' },
              { label: 'Mill', description: 'Carved from a solid block to match the design.' },
              { label: 'Finish', description: 'Polished, checked and ready to fit.' },
            ],
          },
          {
            blockType: 'productTiles',
            heading: 'What We Make',
            ctaLabel: 'Send a lab order',
            ctaHref: '/lab-order',
            labInfoText: '3D printing and milling.',
            labAddress: '513-A, Than Thu Mar Road, Thingangyun.',
            labPhones: [{ number: '01 703487' }, { number: '09 73013094' }],
          },
          {
            blockType: 'treatments',
            heading: 'Treatments',
            items: [
              { title: 'Cosmetic dentistry', description: 'Treatment for a healthier, more confident smile.' },
              { title: 'Restorative dentistry', description: 'Root canal therapy, all-ceramic crowns and bridges.' },
              { title: 'Oral surgery', description: 'Wisdom tooth extraction and other surgical procedures.' },
              {
                title: 'Dental implants',
                description: 'Planned with implant software, with fully guided or conventional placement.',
              },
              { title: 'Periodontal care', description: 'Gum disease treatment and maintenance.' },
              { title: 'Orthodontics', description: 'Braces and clear aligners.' },
            ],
          },
          {
            blockType: 'clinics',
            heading: 'Find your clinic',
            galleryHeading: 'A look at our clinics',
            gallery: clinicGallery.map((g) => ({ photo: id(g.filename), alt: g.alt, variant: g.variant })),
          },
        ],
      },
    })
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Trading',
        slug: 'trading',
        layout: [
          {
            blockType: 'tradingCatalog',
            heading: 'Equip your practice',
            body: 'Authorized reseller of 3Shape dental products. We also supply milling machines, VITA furnaces and materials, sourced from Japan, Germany, Switzerland, the USA and Denmark.',
          },
        ],
      },
    })
    await payload.create({
      collection: 'pages',
      data: { title: 'Lab order', slug: 'lab-order', layout: [{ blockType: 'labOrderForm' }] },
    })
    console.log('Seeded 3 pages document(s)')
  } else {
    console.log(`Skipping pages: already has ${pagesCount.totalDocs} document(s)`)
  }

  console.log('Media seed complete.')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
