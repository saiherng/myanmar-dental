import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'style', 'order'],
    description: 'The "What We Make" product tiles.',
    group: 'Site content',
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
      name: 'style',
      type: 'select',
      required: true,
      defaultValue: 'default',
      options: [
        { label: 'Default (1x1, light tint)', value: 'default' },
        { label: 'Feature, cut-out photo (2x2)', value: 'feat cut' },
        { label: 'Wide, mint, cut-out photo (2 wide)', value: 'wide mint cut' },
        { label: 'Clear', value: 'clear' },
        { label: 'Tint', value: 'tint' },
        { label: 'Dark', value: 'dark' },
        { label: 'Plum, faded spacing', value: 'plum fade' },
        { label: 'Dark, faded spacing', value: 'dark fade' },
        { label: 'Tint, metal photo, faded spacing', value: 'tint metal fade' },
      ],
      admin: {
        description:
          'A design-system style preset for the tile (size, background and photo treatment together). These match the site\'s existing visual styles — ask a developer before adding a new one.',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
    },
  ],
}
