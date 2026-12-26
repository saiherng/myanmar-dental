import type { Block } from 'payload'

// Each block holds its own section's content directly, so editing a page in
// the admin (Pages) shows real fields right there instead of empty markers.
// Collections that are genuinely growing lists (Products, Clinics, Equipment,
// Materials) stay as their own collections and are looked up by slug at
// render time — only their section's intro copy lives on the block.

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Hero blocks' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Myanmar’s digital dental lab.',
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      defaultValue:
        'Crowns, veneers, aligners and dentures, designed on screen and made by our own team. Plus clinics and dental supply since 1997.',
    },
    {
      type: 'row',
      fields: [
        { name: 'appointmentLabel', type: 'text', defaultValue: 'Book an appointment' },
        {
          name: 'appointmentHref',
          type: 'text',
          defaultValue: 'https://myanmar-dental.com/appointment.html',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'primaryCtaLabel', type: 'text', defaultValue: 'Send a lab order' },
        { name: 'primaryCtaHref', type: 'text', defaultValue: '/lab-order' },
      ],
    },
    {
      name: 'signPhoto',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: { description: 'Backlit clinic sign photo.' },
    },
    {
      name: 'roomPhoto',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: { description: 'Treatment room photo.' },
    },
    {
      name: 'ways',
      label: 'Three-way links band',
      type: 'array',
      minRows: 1,
      maxRows: 3,
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'body', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
      ],
      defaultValue: [
        { label: 'Dental Lab', body: 'Crowns, aligners and dentures', href: '/#lab' },
        { label: 'Clinics', body: 'Find a branch near you', href: '/#clinics' },
        { label: 'Trading', body: 'Equipment and materials', href: '/trading' },
      ],
    },
  ],
}

export const ScannerBlock: Block = {
  slug: 'scanner',
  labels: { singular: 'Scanner (3D, fixed design)', plural: 'Scanner blocks' },
  fields: [
    {
      name: 'panels',
      type: 'array',
      label: 'Step panels (shown one at a time while scrolling)',
      minRows: 5,
      maxRows: 5,
      fields: [
        {
          name: 'navLabel',
          type: 'text',
          required: true,
          admin: { description: 'Short label for the step-nav button, e.g. "Overview".' },
        },
        { name: 'title', type: 'text', required: true },
        {
          name: 'body',
          type: 'textarea',
          admin: { description: 'Optional if this panel is carried by its bullet list instead.' },
        },
        {
          name: 'bullets',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true, admin: { description: 'Shown in bold, e.g. "White light".' } },
            { name: 'text', type: 'text', required: true, admin: { description: 'Follows the label, e.g. "records shape and colour."' } },
            { name: 'dotColor', type: 'text', required: true, admin: { description: 'Hex color for the bullet dot, e.g. #fff.' } },
          ],
        },
      ],
      defaultValue: [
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
    },
    {
      name: 'disclaimer',
      type: 'textarea',
      defaultValue:
        'Details from 3Shape. Dx Plus availability varies by country. Teeth are shown as an illustration.',
    },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', type: 'text', defaultValue: 'Ask about TRIOS 6' },
        { name: 'ctaHref', type: 'text', defaultValue: '#contact' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Scanner silhouette photos (drive the 3D model shape)',
      fields: [
        { name: 'photo1', type: 'upload', relationTo: 'media', required: true },
        { name: 'photo2', type: 'upload', relationTo: 'media', required: true },
        { name: 'photo3', type: 'upload', relationTo: 'media', required: true },
        { name: 'photo4', type: 'upload', relationTo: 'media', required: true },
        {
          name: 'teethTexture',
          type: 'upload',
          relationTo: 'media',
          required: true,
          admin: { description: 'Teeth photo used as the colour map on the scanned model.' },
        },
      ],
    },
  ],
}

export const LabCrownBlock: Block = {
  slug: 'labCrown',
  labels: { singular: 'Crown animation (3D, fixed design)', plural: 'Crown animation blocks' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Your crown, built in our dental lab',
    },
    {
      name: 'steps',
      type: 'array',
      label: 'Steps',
      minRows: 4,
      maxRows: 4,
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'description', type: 'text', required: true },
      ],
      defaultValue: [
        { label: 'Scan', description: 'A digital impression replaces the putty tray.' },
        { label: 'Design', description: 'A technician shapes it to fit your bite.' },
        { label: 'Mill', description: 'Carved from a solid block to match the design.' },
        { label: 'Finish', description: 'Polished, checked and ready to fit.' },
      ],
    },
  ],
}

export const ProductTilesBlock: Block = {
  slug: 'productTiles',
  labels: { singular: 'What We Make (product tiles)', plural: 'What We Make blocks' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'What We Make' },
    { name: 'ctaLabel', type: 'text', defaultValue: 'Send a lab order' },
    { name: 'ctaHref', type: 'text', defaultValue: '/lab-order' },
    { name: 'labInfoText', type: 'text', defaultValue: '3D printing and milling.' },
    { name: 'labAddress', type: 'text', defaultValue: '513-A, Than Thu Mar Road, Thingangyun.' },
    {
      name: 'labPhones',
      type: 'array',
      fields: [{ name: 'number', type: 'text', required: true }],
      defaultValue: [{ number: '01 703487' }, { number: '09 73013094' }],
    },
  ],
}

export const TreatmentsBlock: Block = {
  slug: 'treatments',
  labels: { singular: 'Treatments', plural: 'Treatments blocks' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Treatments' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
  ],
}

export const ClinicsBlock: Block = {
  slug: 'clinics',
  labels: { singular: 'Clinics', plural: 'Clinics blocks' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Find your clinic' },
    { name: 'galleryHeading', type: 'text', defaultValue: 'A look at our clinics' },
    {
      name: 'gallery',
      label: 'Clinic photos',
      type: 'array',
      fields: [
        { name: 'photo', type: 'upload', relationTo: 'media', required: true },
        { name: 'alt', type: 'text', required: true },
        {
          name: 'variant',
          type: 'select',
          defaultValue: 'plain',
          options: [
            { label: 'Plain (tall, spans two rows)', value: 'plain' },
            { label: 'Sign (wide)', value: 'sign' },
            { label: 'Room (medium)', value: 'room' },
          ],
        },
      ],
      admin: {
        description:
          'Photos shown in the clinic photo gallery / lightbox. The "Plain" variant should normally be first (it spans two rows).',
      },
    },
  ],
}

export const TradingCatalogBlock: Block = {
  slug: 'tradingCatalog',
  labels: { singular: 'Trading catalog (equipment & materials)', plural: 'Trading catalog blocks' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Equip your practice' },
    {
      name: 'body',
      type: 'textarea',
      defaultValue:
        'Authorized reseller of 3Shape dental products, sourced from Japan, Germany, Switzerland, the USA and Denmark.',
      admin: { description: 'Intro shown above both catalog sections.' },
    },
    {
      name: 'equipmentHeading',
      label: 'Equipment section heading',
      type: 'text',
      defaultValue: 'Equipment',
    },
    {
      name: 'equipmentIntro',
      label: 'Equipment section intro',
      type: 'textarea',
      admin: { description: 'Short line shown above the equipment list.' },
    },
    {
      name: 'equipmentCategories',
      label: 'Equipment categories',
      type: 'array',
      admin: {
        description:
          'Each row is a category shown on the page, numbered in the order you put them here. Leave empty to list every equipment item, grouped by its own category.',
      },
      fields: [
        { name: 'label', label: 'Category name', type: 'text', required: true },
        {
          name: 'items',
          label: 'Equipment in this category',
          type: 'relationship',
          relationTo: 'equipment',
          hasMany: true,
          required: true,
          admin: { description: 'Pick which equipment to show here, and drag to set their order.' },
        },
      ],
    },
    {
      name: 'materialsHeading',
      label: 'Materials section heading',
      type: 'text',
      defaultValue: 'Materials',
    },
    {
      name: 'materialsIntro',
      label: 'Materials section intro',
      type: 'textarea',
      admin: { description: 'Short line shown above the materials list.' },
    },
    {
      name: 'materialsCategories',
      label: 'Materials categories',
      type: 'array',
      admin: {
        description:
          'Each row is a category shown on the page, numbered in the order you put them here. Leave empty to list every material, grouped by its own category.',
      },
      fields: [
        { name: 'label', label: 'Category name', type: 'text', required: true },
        {
          name: 'items',
          label: 'Materials in this category',
          type: 'relationship',
          relationTo: 'materials',
          hasMany: true,
          required: true,
          admin: { description: 'Pick which materials to show here, and drag to set their order.' },
        },
      ],
    },
  ],
}

export const LabOrderFormBlock: Block = {
  slug: 'labOrderForm',
  labels: { singular: 'Lab order form (fixed design)', plural: 'Lab order form blocks' },
  fields: [],
}

export const AboutBlock: Block = {
  slug: 'about',
  labels: { singular: 'About Us', plural: 'About Us blocks' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'About Us',
      admin: { description: 'Hero headline (h1), shown word by word as the page loads.' },
    },
    {
      name: 'intro',
      type: 'textarea',
      required: true,
      admin: { description: 'Hero intro line, under the headline.' },
    },
    {
      name: 'quote',
      label: 'Aim statement',
      type: 'textarea',
      admin: {
        description:
          'Bold statement shown on its own full-width panel; fills in word by word while scrolling.',
      },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: { description: 'Hero team photo, clipped in from the margins on scroll.' },
    },
    {
      name: 'milestones',
      label: 'Timeline (pinned-scroll years)',
      type: 'array',
      minRows: 4,
      maxRows: 4,
      admin: {
        description:
          'Exactly 4 stops: the page pins and rolls a giant year number through them like an odometer. The last stop is always "Today" and shows the real clinic directory instead of a photo.',
      },
      fields: [
        { name: 'year', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        { name: 'detail', type: 'textarea' },
        { name: 'photo', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'missionHeading',
      label: 'Commitments heading',
      type: 'text',
      defaultValue: 'How we look after you',
    },
    { name: 'missionBody', type: 'textarea', admin: { description: 'Not shown in the current design.' } },
    {
      name: 'commitments',
      label: 'Our commitments (fixed icons — keep 5, in this order)',
      type: 'array',
      minRows: 5,
      maxRows: 5,
      admin: {
        description:
          'Each row gets one of 5 fixed line-icons, in order: shield, scanner, layers, heart, calendar.',
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
    {
      name: 'commitmentsPhoto',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Photo shown beside the commitments list, sticky on desktop.' },
    },
    {
      name: 'educationHeading',
      label: 'First panel heading',
      type: 'text',
      defaultValue: 'We teach.',
    },
    { name: 'educationBody', type: 'textarea' },
    {
      name: 'educationPhotos',
      label: 'Education photos (not shown in the current design)',
      type: 'array',
      fields: [
        { name: 'photo', type: 'upload', relationTo: 'media', required: true },
        { name: 'alt', type: 'text', required: true },
      ],
    },
    {
      name: 'communityHeading',
      label: 'Second panel heading',
      type: 'text',
      defaultValue: 'We reach out.',
    },
    { name: 'communityBody', type: 'textarea' },
    {
      name: 'communityPhotos',
      label: 'Community photos (not shown in the current design)',
      type: 'array',
      fields: [
        { name: 'photo', type: 'upload', relationTo: 'media', required: true },
        { name: 'alt', type: 'text', required: true },
      ],
    },
    { name: 'closingHeading', type: 'text', defaultValue: 'Come and see us' },
    {
      name: 'closingPhoto',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Closing photo beside the "Come and see us" heading.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'bookingLabel', type: 'text', defaultValue: 'Book an appointment' },
        { name: 'bookingHref', type: 'text', defaultValue: 'https://myanmar-dental.com/appointment.html' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', type: 'text', defaultValue: 'Find your clinic' },
        { name: 'ctaHref', type: 'text', defaultValue: '/#clinics' },
      ],
    },
  ],
}

export const sectionBlocks = [
  HeroBlock,
  ScannerBlock,
  LabCrownBlock,
  ProductTilesBlock,
  TreatmentsBlock,
  ClinicsBlock,
  TradingCatalogBlock,
  LabOrderFormBlock,
  AboutBlock,
]
