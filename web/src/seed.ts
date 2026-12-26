import 'dotenv/config'
import { getPayload } from 'payload'
import config from './payload.config'

/**
 * One-off content seed, ported straight from the original index.html.
 * Run with: npm run seed
 * Safe to re-run: it skips any collection that already has documents.
 */

const clinics = [
  {
    township: 'Bahan',
    name: 'Main clinic',
    address: 'No. 37, U Chit Maung Road, Bahan Township',
    phones: [{ number: '01 545869' }, { number: '09 5047457' }],
    order: 0,
  },
  {
    township: 'Bahan',
    name: 'Digital Dental Care Centre',
    address: 'No. 133, West Horse Race Course Road, Bahan Township',
    phones: [{ number: '09 251277727' }],
    order: 1,
  },
  {
    township: 'Bahan',
    name: 'SSC Hospital',
    address: 'Shwegondine Specialist Centre, No. 7, East Shwegondine Road, Bahan Township. Ext. 112',
    phones: [
      { number: '09 73005681' },
      { number: '01 541457' },
      { number: '01 544116' },
      { number: '01 545909' },
    ],
    order: 2,
  },
  {
    township: 'North Dagon',
    name: 'Pinlon Hospital',
    address: 'No. 9/1, Sayarsan Road, 27th Ward, North Dagon Township. Ext. 204',
    phones: [{ number: '09 73038156' }, { number: '01 581615' }, { number: '01 581329' }],
    order: 0,
  },
  {
    township: 'North Okkalapa',
    name: 'OSC Hospital',
    address: 'No. 137, Thudhamma Road, North Okkalapa Township',
    phones: [{ number: '01 545869' }, { number: '09 5047457' }],
    order: 0,
  },
]

const orderCatalog = [
  {
    groupName: 'CAD CAM',
    order: 0,
    options: [
      { label: 'VITA MARK II (All Ceramic)' },
      { label: 'Implant Customized Abutment' },
      { label: 'BruxZir Zirconia (USA)' },
      { label: 'China Zirconia (PFZ)' },
      { label: 'Implant Hybrid Screw-Retained Crown' },
      { label: 'VITA ENAMIC (Hybrid Ceramic)' },
      { label: 'KATANA Zirconia (Japan)' },
      { label: 'China Zirconia (Solid)' },
    ],
  },
  {
    groupName: 'PFM',
    order: 1,
    options: [
      { label: 'Vita VMK Master CAD/CAM Designed PFM (Germany)' },
      { label: 'Noritake CAD/CAM Designed PFM (Japan)' },
      { label: 'Noritake Conventional PFM (Japan)' },
    ],
  },
  {
    groupName: 'Removable',
    order: 2,
    options: [
      { label: 'CAD/CAM Designed Cast Denture' },
      { label: 'Fully Digital Denture' },
      { label: 'Valplast Flexible Denture (Made in USA)' },
      { label: 'Acry-Tone Non Clasp Denture (Made in Japan)' },
    ],
  },
  {
    groupName: 'Orthodontic',
    order: 3,
    isOrthodontic: true,
    options: [
      { label: 'Clear-Aligner (SCHEU Germany)' },
      { label: 'Clear Aligner' },
      { label: 'Indirect Bonding Tray' },
    ],
  },
]

// The Pages (Home/Trading/Lab order) are seeded by seed-media.ts instead,
// since their blocks need uploaded photos (hero/scanner/clinic gallery).

async function seed() {
  const payload = await getPayload({ config })

  for (const [slug, docs] of [
    ['clinics', clinics],
    ['order-catalog', orderCatalog],
  ] as const) {
    const existing = await payload.count({ collection: slug })
    if (existing.totalDocs > 0) {
      console.log(`Skipping ${slug}: already has ${existing.totalDocs} document(s)`)
      continue
    }
    for (const data of docs) {
      await payload.create({ collection: slug, data })
    }
    console.log(`Seeded ${docs.length} ${slug} document(s)`)
  }

  console.log('Seed complete. Run `npm run seed:media` next for photos, products, equipment and the pages.')
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
