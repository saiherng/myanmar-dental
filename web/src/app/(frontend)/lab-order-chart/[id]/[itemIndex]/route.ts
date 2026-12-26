import { getPayload } from 'payload'
import config from '@/payload.config'
import { renderTeethChartPng } from '@/lib/teethChart'

/**
 * Serves one order item's teeth-chart diagram as a PNG. Deliberately public
 * (no login check): email clients fetch email images from their own servers
 * with no cookies/auth, so this has to be reachable without a session. It
 * only exposes which teeth were selected for a given order id/item index —
 * no patient name, contact info or other PII.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; itemIndex: string }> },
) {
  const { id, itemIndex } = await params
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const order = await payload.findByID({ collection: 'lab-orders', id, depth: 0 }).catch(() => null)
  const item = order?.items?.[Number(itemIndex)]
  if (!item) {
    return new Response('Not found', { status: 404 })
  }

  const selected = (item.teeth ?? []).map((t) => t.number)
  const pontic = (item.ponticTeeth ?? []).map((t) => t.number)
  const png = await renderTeethChartPng({ selected, pontic })

  return new Response(png, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
