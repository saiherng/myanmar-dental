'use client'

import { useRef, useState } from 'react'
import type { Media } from '@/payload-types'
import type { ClinicGalleryItem } from '@/lib/blockTypes'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

export default function ClinicPhotoGallery({ gallery }: { gallery: ClinicGalleryItem[] }) {
  const [at, setAt] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const open = (i: number) => {
    setAt(i)
    dialogRef.current?.showModal()
  }
  const go = (delta: number) => {
    setAt((v) => (v + delta + gallery.length) % gallery.length)
  }
  const close = () => dialogRef.current?.close()

  const current = gallery[at]

  return (
    <>
      <div className="gal">
        {gallery.map((g, i) => (
          <figure key={g.id ?? i}>
            <button
              type="button"
              className={`zoom${g.variant !== 'plain' ? ` ${g.variant}` : ''}`}
              onClick={() => open(i)}
            >
              <img src={mediaUrl(g.photo)} alt={g.alt} />
            </button>
          </figure>
        ))}
      </div>
      <dialog
        id="photo"
        aria-label="Clinic photos"
        ref={dialogRef}
        onClick={(e) => {
          const target = e.target as HTMLElement
          if (target === dialogRef.current || target.closest('.shut')) close()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault()
            go(-1)
          } else if (e.key === 'ArrowRight') {
            e.preventDefault()
            go(1)
          }
        }}
      >
        {current && <img src={mediaUrl(current.photo)} alt={current.alt} />}
        <div>
          <button type="button" className="btn" onClick={() => go(-1)}>
            Previous
          </button>
          <button type="button" className="btn" onClick={() => go(1)}>
            Next
          </button>
          <button type="button" className="btn shut" onClick={close}>
            Close
          </button>
        </div>
      </dialog>
    </>
  )
}
