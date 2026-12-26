import { toothByNum } from './teethChart'
import type { LabOrder } from '../payload-types'

const TYPE: Record<string, string> = { single: 'Single crown(s)', bridge: 'Bridge' }

function toothLabel(n: number) {
  const t = toothByNum(n)
  return t ? `${n} (FDI ${t.fdi})` : String(n)
}

function formatDate(v?: string | null) {
  if (!v) return ''
  return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

const row = (label: string, value: string) =>
  value
    ? `<tr><td style="padding:6px 0;color:#5f5175;width:130px;vertical-align:top;font:14px Arial,sans-serif">${label}</td><td style="padding:6px 0;font-weight:bold;vertical-align:top;font:14px Arial,sans-serif">${value}</td></tr>`
    : ''

/**
 * Builds the HTML body for the "new lab order" notification email: the same
 * information as the printable work-ticket page, with each item's teeth
 * diagram embedded as a PNG (most email clients don't render inline SVG
 * reliably, so the chart is rasterized with sharp rather than embedded live).
 */
export async function buildOrderEmailHtml(doc: LabOrder, siteUrl: string): Promise<string> {
  const itemsHtml = (doc.items ?? []).map((item, i) => {
    const teeth = (item.teeth ?? []).map((t) => t.number).sort((a, b) => a - b)
    const pontic = (item.ponticTeeth ?? []).map((t) => t.number)
    const products = item.products?.length
      ? item.products.map((p) => `${p.category}: ${p.option}`).join('; ')
      : ''
    return `
      <tr>
        <td style="padding:20px 0;border-top:1px solid #9b80c455" colspan="2">
          <h2 style="font:bold 16px Arial,sans-serif;margin:0 0 10px;color:#2a1650">Item ${i + 1}</h2>
          <table role="presentation" style="border-collapse:collapse;margin-bottom:12px">
            ${row('Teeth', teeth.length ? teeth.map(toothLabel).join(', ') : '—')}
            ${row('Type', (item.type && TYPE[item.type]) || '—')}
            ${pontic.length ? row('Missing teeth', pontic.map(toothLabel).join(', ')) : ''}
            ${row('Products', products || '—')}
            ${row('Shade', item.shade || '—')}
          </table>
          <img src="${siteUrl}/lab-order-chart/${doc.id}/${i}" width="240" alt="Teeth chart for item ${i + 1}" style="display:block;border-radius:12px" />
        </td>
      </tr>
    `
  })

  const notesHtml =
    doc.notes || doc.orthodonticNotes
      ? `<tr><td colspan="2" style="padding:20px 0;background:#f5effd;border-radius:12px;font:14px Arial,sans-serif;color:#2a1650">
          ${doc.notes ? `<p style="margin:0 0 8px"><strong>Instructions:</strong> ${doc.notes}</p>` : ''}
          ${doc.orthodonticNotes ? `<p style="margin:0"><strong>Orthodontic instructions:</strong> ${doc.orthodonticNotes}</p>` : ''}
        </td></tr>`
      : ''

  return `
    <div style="font-family:Arial,sans-serif;color:#2a1650;max-width:640px;margin:0 auto">
      <h1 style="font-size:20px;margin:0 0 4px">New lab order</h1>
      <p style="color:#5f5175;margin:0 0 20px;font-size:14px">Order #${doc.id}</p>
      <table role="presentation" style="width:100%;border-collapse:collapse;margin-bottom:8px">
        ${row('Patient', doc.patient)}
        ${row('Dentist', doc.dentist)}
        ${row('Clinic', doc.address ? `${doc.clinic}, ${doc.address}` : doc.clinic)}
        ${row('Contact', doc.email ? `${doc.phone} &middot; ${doc.email}` : doc.phone)}
        ${row('Delivery date', formatDate(doc.deliveryDate) || '—')}
        ${row('Due date', formatDate(doc.dueDate) || '—')}
        ${itemsHtml.join('')}
        ${notesHtml}
      </table>
      <p style="margin-top:24px;font:14px Arial,sans-serif">
        <a href="${siteUrl}/admin/collections/lab-orders/${doc.id}" style="color:#7a2fb5;font-weight:bold;text-decoration:none">View in admin</a>
        &nbsp;&middot;&nbsp;
        <a href="${siteUrl}/lab-orders/${doc.id}/ticket" style="color:#7a2fb5;font-weight:bold;text-decoration:none">View work ticket</a>
      </p>
    </div>
  `
}
