import type { GlobalConfig } from 'payload'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: {
    description: 'The footer, including the "Have a case for our lab?" call-to-action band.',
    group: 'Site content',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'ctaHeading', type: 'text', defaultValue: 'Have a case for our lab?' },
        { name: 'ctaLabel', type: 'text', defaultValue: 'Send a lab order' },
        { name: 'ctaHref', type: 'text', defaultValue: '/lab-order' },
      ],
    },
    {
      name: 'contactForm',
      label: 'Contact form',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', defaultValue: 'Send us a message' },
        {
          name: 'intro',
          type: 'textarea',
          defaultValue: "Tell us what you need and we'll get back to you.",
        },
        { name: 'buttonLabel', type: 'text', defaultValue: 'Send message' },
      ],
    },
    {
      name: 'tagline',
      type: 'text',
      defaultValue: 'Dental lab, clinics and dental supply in Yangon since 1997.',
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'exploreLinks',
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
        { label: 'Contact us', href: '/#contact' },
      ],
    },
    {
      name: 'labColumn',
      label: 'Dental Lab column',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', defaultValue: 'Dental Lab' },
        {
          name: 'address',
          type: 'text',
          defaultValue: '513-A, Than Thu Mar Road, Thingangyun Township',
        },
        {
          name: 'phones',
          type: 'array',
          fields: [{ name: 'number', type: 'text', required: true }],
          defaultValue: [{ number: '01 703487' }, { number: '09 73013094' }],
        },
      ],
    },
    {
      name: 'officeColumn',
      label: 'Head office column',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', defaultValue: 'Head office' },
        {
          name: 'address',
          type: 'text',
          defaultValue: 'No. 37, U Chit Maung Road, Bahan Township',
        },
        {
          name: 'phones',
          type: 'array',
          fields: [{ name: 'number', type: 'text', required: true }],
          defaultValue: [{ number: '01 545869' }],
        },
        {
          name: 'links',
          label: 'Facebook / other links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', required: true },
          ],
          defaultValue: [
            {
              label: 'Clinic on Facebook',
              href: 'https://www.facebook.com/profile.php?id=100069833869911',
            },
            {
              label: 'ARYU Dental Care on Facebook',
              href: 'https://www.facebook.com/people/ARYU-Dental-Care/100085015150548/',
            },
          ],
        },
      ],
    },
    {
      name: 'copyright',
      type: 'text',
      defaultValue: '© 2026 Shwe Denti Co.,Ltd.',
    },
  ],
}
