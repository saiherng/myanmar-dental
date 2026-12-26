'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Header as HeaderDoc, Media } from '@/payload-types'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

function telHref(displayNumber: string) {
  const digits = displayNumber.replace(/ /g, '').slice(1)
  return `tel:+95${digits}`
}

export default function Header({ header }: { header: HeaderDoc }) {
  const [open, setOpen] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const logoHref = pathname === '/' ? '#home' : '/'

  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!barRef.current?.contains(target) || target.closest('a')) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className={`bar${open ? ' open' : ''}`} ref={barRef}>
      <a className="logo" href={logoHref} aria-label="Shwe Denti Co.,Ltd., home">
        <img src={mediaUrl(header.logo)} alt="Shwe Denti Co.,Ltd." />
      </a>
      <div className="menu" id="menu">
        <nav className="links" aria-label="Main">
          {header.navLinks?.map((l, i) => (
            <a key={i} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        {header.phoneNumber && (
          <a className="tel" href={telHref(header.phoneNumber)} aria-label={`Call ${header.phoneNumber}`}>
            {header.phoneNumber}
          </a>
        )}
      </div>
      <a className="cta" href={header.ctaHref || undefined} target="_blank" rel="noopener">
        {header.ctaLabel}
      </a>
      <button
        type="button"
        className="burger"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <i></i>
      </button>
    </div>
  )
}
