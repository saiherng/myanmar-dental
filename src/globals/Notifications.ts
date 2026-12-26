import type { GlobalConfig } from 'payload'

export const Notifications: GlobalConfig = {
  slug: 'notifications',
  admin: {
    description: 'Where form submissions on the site get emailed to.',
    group: 'Site content',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'labOrderNotifyEmails',
      label: 'Lab order notifications',
      type: 'array',
      minRows: 1,
      fields: [{ name: 'email', type: 'email', required: true }],
      admin: {
        description: 'Everyone who receives an email when a new lab order is submitted.',
      },
    },
    {
      name: 'contactNotifyEmails',
      label: 'Contact form notifications',
      type: 'array',
      fields: [{ name: 'email', type: 'email', required: true }],
      admin: {
        description:
          'Everyone who receives an email when the "Contact us" form is submitted. Leave empty to use the lab order notification addresses above.',
      },
    },
    // Superseded by the array fields above (which allow more than one
    // address); kept, unused, rather than dropped.
    { name: 'labOrderNotifyEmail', type: 'email', admin: { hidden: true } },
    { name: 'contactNotifyEmail', type: 'email', admin: { hidden: true } },
  ],
}
