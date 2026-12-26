import type { OrderCatalog } from '@/payload-types'
import LabOrderForm from './LabOrderForm'

export default function LabOrderSection({ orderCatalog }: { orderCatalog: OrderCatalog[] }) {
  return (
    <section id="lab-order">
      <LabOrderForm orderCatalog={orderCatalog} />
    </section>
  )
}
