import { headers as getHeaders } from 'next/headers.js'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@/payload.config'
import { renderStaticTeethChart, toothByNum } from '@/lib/teethChart'
import PrintButton from './PrintButton'
import './ticket.css'

const TYPE: Record<string, string> = { single: 'Single crown(s)', bridge: 'Bridge' }

function formatDate(v?: string | null) {
  if (!v) return ''
  return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

function toothLabel(n: number) {
  const t = toothByNum(n)
  return t ? `${n} (FDI ${t.fdi})` : String(n)
}

export default async function WorkTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect(`/admin/login?redirect=/lab-orders/${id}/ticket`)
  }

  const order = await payload.findByID({ collection: 'lab-orders', id, depth: 0 }).catch(() => null)
  if (!order) notFound()

  return (
    <div className="ticket-page">
      <div className="ticket-actions">
        <a href={`/admin/collections/lab-orders/${id}`}>← Back to order in admin</a>
        <PrintButton />
      </div>
      <div className="ticket-head">
        <h1>Lab work ticket</h1>
        <p>Order #{order.id}</p>
      </div>
      <dl className="ticket-meta">
        <div>
          <dt>Patient</dt>
          <dd>{order.patient}</dd>
        </div>
        <div>
          <dt>Dentist</dt>
          <dd>{order.dentist}</dd>
        </div>
        <div>
          <dt>Clinic</dt>
          <dd>
            {order.clinic}
            {order.address ? `, ${order.address}` : ''}
          </dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd>
            {order.phone}
            {order.email ? ` · ${order.email}` : ''}
          </dd>
        </div>
        <div>
          <dt>Delivery date</dt>
          <dd>{formatDate(order.deliveryDate) || '—'}</dd>
        </div>
        <div>
          <dt>Due date</dt>
          <dd>{formatDate(order.dueDate) || '—'}</dd>
        </div>
      </dl>

      {order.items?.map((item, i) => {
        const teeth = (item.teeth ?? []).map((t) => t.number).sort((a, b) => a - b)
        const pontic = (item.ponticTeeth ?? []).map((t) => t.number)
        return (
          <div className="ticket-item" key={item.id ?? i}>
            <div>
              <h2>Item {i + 1}</h2>
              <dl>
                <div>
                  <dt>Teeth</dt>
                  <dd>{teeth.length ? teeth.map(toothLabel).join(', ') : '—'}</dd>
                </div>
                <div>
                  <dt>Type</dt>
                  <dd>{(item.type && TYPE[item.type]) || '—'}</dd>
                </div>
                {pontic.length > 0 && (
                  <div>
                    <dt>Missing teeth</dt>
                    <dd>{pontic.map(toothLabel).join(', ')}</dd>
                  </div>
                )}
                <div>
                  <dt>Products</dt>
                  <dd>
                    {item.products?.length
                      ? item.products.map((p) => `${p.category}: ${p.option}`).join('; ')
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt>Shade</dt>
                  <dd>{item.shade || '—'}</dd>
                </div>
              </dl>
            </div>
            <div
              className="ticket-chart"
              dangerouslySetInnerHTML={{ __html: renderStaticTeethChart({ selected: teeth, pontic }) }}
            />
          </div>
        )
      })}

      {(order.notes || order.orthodonticNotes) && (
        <div className="ticket-notes">
          {order.notes && (
            <>
              <h3>Instructions</h3>
              <p>{order.notes}</p>
            </>
          )}
          {order.orthodonticNotes && (
            <>
              <h3>Orthodontic instructions</h3>
              <p>{order.orthodonticNotes}</p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
