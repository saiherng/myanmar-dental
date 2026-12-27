import type { CollectionConfig } from 'payload'
import { buildOrderEmailHtml } from '../lib/emailTicket'
import { phoneText, requiredText } from '../lib/validators'

export const LabOrders: CollectionConfig = {
  slug: 'lab-orders',
  defaultSort: '-createdAt',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['status', 'patient', 'clinic', 'summary', 'dueDate', 'createdAt'],
    listSearchableFields: ['patient', 'dentist', 'clinic', 'phone'],
    description: 'Lab orders submitted through the order form on the site.',
    group: 'Lab orders',
    components: {
      edit: {
        beforeDocumentControls: ['/components/WorkTicketLink#WorkTicketLink'],
      },
    },
  },
  access: {
    // The order form submits without the dentist logging in.
    create: () => true,
    // Only logged-in staff (admin users) can see submitted orders.
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'In progress', value: 'in-progress' },
        { label: 'Done', value: 'done' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'title',
      type: 'text',
      admin: { hidden: true },
      hooks: {
        beforeChange: [
          ({ siblingData }) => [siblingData.patient, siblingData.clinic].filter(Boolean).join(' — '),
        ],
      },
    },
    {
      name: 'summary',
      type: 'text',
      virtual: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
      hooks: {
        afterRead: [
          ({ data }) => {
            const items = data?.items as
              | { teeth?: { number: number }[]; products?: { option: string }[] }[]
              | undefined
            if (!items?.length) return ''
            const describe = (item: (typeof items)[number]) => {
              const teeth = item.teeth
                ?.map((t) => t.number)
                .sort((a, b) => a - b)
                .join(', ')
              const products = item.products?.map((p) => p.option).join(', ')
              return [teeth ? `Tooth ${teeth}` : null, products || null].filter(Boolean).join(' — ') || 'Item'
            }
            const first = describe(items[0])
            return items.length > 1 ? `${first} (+${items.length - 1} more)` : first
          },
        ],
      },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Order items',
      minRows: 1,
      admin: {
        description: 'One entry per crown, bridge, denture, aligner, etc. in this order.',
      },
      fields: [
        {
          name: 'teeth',
          type: 'array',
          label: 'Teeth (FDI-mapped tooth numbers, 1-32)',
          fields: [
            {
              name: 'number',
              type: 'number',
              required: true,
              min: 1,
              max: 32,
            },
          ],
        },
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Single crown(s)', value: 'single' },
            { label: 'Bridge', value: 'bridge' },
          ],
        },
        {
          name: 'ponticTeeth',
          type: 'array',
          label: 'Missing / bridge pontic teeth',
          fields: [
            {
              name: 'number',
              type: 'number',
              required: true,
              min: 1,
              max: 32,
            },
          ],
        },
        {
          name: 'products',
          type: 'array',
          label: 'Chosen products',
          admin: {
            description: 'One chosen option per product category for this item.',
          },
          fields: [
            {
              name: 'category',
              type: 'text',
              required: true,
              maxLength: 200,
            },
            {
              name: 'option',
              type: 'text',
              required: true,
              maxLength: 200,
            },
          ],
        },
        {
          name: 'shade',
          type: 'text',
          maxLength: 50,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'dentist',
          type: 'text',
          required: true,
          maxLength: 200,
          validate: requiredText,
        },
        {
          name: 'patient',
          type: 'text',
          required: true,
          maxLength: 200,
          validate: requiredText,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'phone',
          type: 'text',
          required: true,
          maxLength: 30,
          validate: phoneText,
        },
        {
          name: 'email',
          type: 'email',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'clinic',
          type: 'text',
          required: true,
          maxLength: 200,
          validate: requiredText,
        },
        {
          name: 'address',
          type: 'text',
          maxLength: 300,
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Instructions',
      maxLength: 5000,
    },
    {
      name: 'orthodonticNotes',
      type: 'textarea',
      maxLength: 5000,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'deliveryDate',
          type: 'date',
          admin: {
            date: { pickerAppearance: 'dayOnly' },
          },
        },
        {
          name: 'dueDate',
          type: 'date',
          admin: {
            date: { pickerAppearance: 'dayOnly' },
          },
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return

        const siteUrl = process.env.SITE_URL || 'http://localhost:3000'
        try {
          const notifications = await req.payload.findGlobal({ slug: 'notifications' })
          const to = notifications.labOrderNotifyEmails?.map((e) => e.email)
          const html = await buildOrderEmailHtml(doc, siteUrl)
          await req.payload.sendEmail({
            to: to && to.length > 0 ? to : undefined,
            subject: `New lab order: ${doc.patient} (${doc.clinic})`,
            html,
            text: [
              `Dentist: ${doc.dentist}`,
              `Patient: ${doc.patient}`,
              `Phone: ${doc.phone}`,
              `Clinic: ${doc.clinic}`,
              `Items: ${doc.items?.length ?? 0}`,
              '',
              `View the work ticket: ${siteUrl}/lab-orders/${doc.id}/ticket`,
              `View it in the admin panel: ${siteUrl}/admin/collections/lab-orders/${doc.id}`,
            ].join('\n'),
          })
        } catch (err) {
          req.payload.logger.error({ err, msg: 'Failed to send lab order notification email' })
        }
      },
    ],
  },
}
