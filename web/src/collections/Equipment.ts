import type { CollectionConfig } from 'payload'

export const Equipment: CollectionConfig = {
  slug: 'equipment',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'group', 'isLead', 'order'],
    description: 'The Trading page\'s equipment catalog.',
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
          'Items are grouped under this heading, e.g. "Intraoral scanners" or "Furnaces and milling machines".',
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
        description: 'Where the item\'s button points, e.g. "/#contact" or "/lab-order".',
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
