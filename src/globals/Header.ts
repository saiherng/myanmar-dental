import type { GlobalConfig } from 'payload'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: {
    description: 'The top menu bar.',
    group: 'Site content',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'navLinks',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
      ],
      defaultValue: [
        { label: 'Dental Lab', href: '/#lab' },
        { label: 'Clinics', href: '/#clinics' },
        { label: 'Trading', href: '/trading' },
        { label: 'About Us', href: '/about' },
      ],
    },
    {
      name: 'phoneNumber',
      type: 'text',
      admin: {
        description: 'As displayed, e.g. "01 545869". The tel: link is built from this.',
      },
      defaultValue: '01 545869',
    },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', type: 'text', defaultValue: 'Book now' },
        {
          name: 'ctaHref',
          type: 'text',
          defaultValue: 'https://myanmar-dental.com/appointment.html',
        },
      ],
    },
  ],
}
