import type { CollectionConfig } from 'payload'
import { sectionBlocks } from '../blocks/sectionBlocks'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug'],
    description:
      'Each page\'s layout: add, remove and reorder its sections. The homepage uses slug "home" (served at /); every other page is served at /<slug>.',
    group: 'Pages',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'The URL path, e.g. "trading" for /trading. Use "home" for the homepage (/).',
      },
    },
    {
      name: 'layout',
      type: 'blocks',
      minRows: 1,
      labels: { singular: 'Section', plural: 'Sections' },
      blocks: sectionBlocks,
    },
  ],
}
