import type { CollectionConfig } from 'payload'

export const OrderCatalog: CollectionConfig = {
  slug: 'order-catalog',
  admin: {
    useAsTitle: 'groupName',
    defaultColumns: ['groupName', 'order'],
    description:
      'Product categories offered in the lab-order form (e.g. "CAD CAM", "PFM"). Each group lets the dentist pick one option per order item. The groups literally named "CAD CAM" and "PFM" trigger the single-crown-or-bridge question in the form (a crown needs it, an implant abutment does not); renaming either group requires a developer to update that logic too.',
    group: 'Lab orders',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'groupName',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Shown as the category heading in the order form, e.g. "CAD CAM".',
      },
    },
    {
      name: 'isOrthodontic',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Orthodontic items do not require tooth selection or a single/bridge choice in the order form.',
      },
    },
    {
      name: 'options',
      type: 'array',
      label: 'Products in this category',
      minRows: 1,
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
    },
  ],
}
