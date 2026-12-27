import type { CollectionConfig } from 'payload'
import { phoneText, requiredText, requiredTextarea } from '../lib/validators'

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 0;color:#5f5175;width:100px;vertical-align:top;font:14px Arial,sans-serif">${label}</td><td style="padding:6px 0;font-weight:bold;vertical-align:top;font:14px Arial,sans-serif">${escapeHtml(value)}</td></tr>`

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  defaultSort: '-createdAt',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'phone', 'createdAt'],
    listSearchableFields: ['name', 'email', 'phone', 'message'],
    description: 'Messages submitted through the "Contact us" form on the site.',
    group: 'Site content',
  },
  access: {
    // The contact form submits without logging in.
    create: () => true,
    // Only logged-in staff (admin users) can see submitted messages.
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 200, validate: requiredText },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', maxLength: 30, validate: phoneText },
    { name: 'message', type: 'textarea', required: true, maxLength: 5000, validate: requiredTextarea },
  ],
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return

        const siteUrl = process.env.SITE_URL || 'http://localhost:3000'
        try {
          const notifications = await req.payload.findGlobal({ slug: 'notifications' })
          const contactEmails = notifications.contactNotifyEmails?.map((e) => e.email) ?? []
          const labOrderEmails = notifications.labOrderNotifyEmails?.map((e) => e.email) ?? []
          const to = contactEmails.length > 0 ? contactEmails : labOrderEmails
          const html = `
            <div style="font-family:Arial,sans-serif;color:#2a1650;max-width:640px;margin:0 auto">
              <h1 style="font-size:20px;margin:0 0 20px">New contact message</h1>
              <table role="presentation" style="width:100%;border-collapse:collapse">
                ${row('Name', doc.name)}
                ${row('Email', doc.email)}
                ${doc.phone ? row('Phone', doc.phone) : ''}
              </table>
              <p style="margin:20px 0 6px;color:#5f5175;font:14px Arial,sans-serif">Message</p>
              <p style="white-space:pre-wrap;font:14px Arial,sans-serif;margin:0">${escapeHtml(doc.message)}</p>
              <p style="margin-top:24px;font:14px Arial,sans-serif">
                <a href="${siteUrl}/admin/collections/contact-messages/${doc.id}" style="color:#7a2fb5;font-weight:bold;text-decoration:none">View in admin</a>
              </p>
            </div>
          `
          await req.payload.sendEmail({
            to: to.length > 0 ? to : undefined,
            subject: `New contact message from ${doc.name}`,
            html,
            text: [
              `Name: ${doc.name}`,
              `Email: ${doc.email}`,
              doc.phone ? `Phone: ${doc.phone}` : '',
              '',
              doc.message,
            ]
              .filter(Boolean)
              .join('\n'),
          })
        } catch (err) {
          req.payload.logger.error({ err, msg: 'Failed to send contact message notification email' })
        }
      },
    ],
  },
}
