'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'

export function WorkTicketLink() {
  const { id } = useDocumentInfo()
  if (!id) return null

  return (
    <Button el="anchor" url={`/lab-orders/${id}/ticket`} newTab buttonStyle="secondary" size="small">
      View work ticket
    </Button>
  )
}
