import type { CollectionConfig } from 'payload'

export const Clinics: CollectionConfig = {
  slug: 'clinics',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'township', 'order'],
    description:
      'The clinic directory shown under "Find your clinic". Townships are listed alphabetically; clinics within a township use the "order" field.',
    group: 'Site content',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'township',
      type: 'text',
      required: true,
      admin: {
        description: 'Clinics are grouped and listed under this heading, e.g. "Bahan".',
      },
    },
    {
      name: 'address',
      type: 'text',
      required: true,
    },
    {
      name: 'phones',
      type: 'array',
      label: 'Phone numbers',
      minRows: 1,
      fields: [
        {
          name: 'number',
          type: 'text',
          required: true,
          admin: {
            description: 'As displayed, e.g. "01 545869" or "09 73005681".',
          },
        },
      ],
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Lower numbers show first, within the same township.',
      },
    },
  ],
}
