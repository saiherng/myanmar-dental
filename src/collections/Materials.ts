import type { CollectionConfig } from 'payload'

export const Materials: CollectionConfig = {
  slug: 'materials',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'group', 'isLead', 'order'],
    description: 'The trading page\'s materials catalog.',
    group: 'Site content',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'group',
      type: 'text',
      required: true,
      admin: {
        description:
          'Items are grouped under this heading, e.g. "Milling blocks" or "Ceramics and ingots".',
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'link',
      type: 'text',
      label: 'Button link (href)',
      admin: {
        description: 'Where the item\'s button points, e.g. "/#contact".',
      },
    },
    {
      name: 'linkLabel',
      type: 'text',
      defaultValue: 'Ask for a quote',
    },
    {
      name: 'openInNewTab',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'isLead',
      type: 'checkbox',
      label: 'Lead item (full-width feature)',
      defaultValue: false,
      admin: {
        description: 'Only one item should normally be the lead item.',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
    },
  ],
}
