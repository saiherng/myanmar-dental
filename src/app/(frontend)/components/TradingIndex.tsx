'use client'

import { useEffect, useState } from 'react'

export default function TradingIndex({ groups }: { groups: { slug: string; label: string }[] }) {
  const [active, setActive] = useState(groups[0]?.slug)

  useEffect(() => {
    const sections = groups
      .map((g) => document.getElementById(`cat-${g.slug}`))
      .filter((e): e is HTMLElement => !!e)
    if (!sections.length) return

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (!visible.length) return
        const top = visible.reduce((a, b) => (a.boundingClientRect.top < b.boundingClientRect.top ? a : b))
        setActive(top.target.id.replace('cat-', ''))
      },
      { rootMargin: '-15% 0px -70% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [groups])

  if (groups.length === 0) return null

  return (
    <nav className="cat-index" aria-label="Catalog categories">
      {groups.map((g) => (
        <a key={g.slug} href={`#cat-${g.slug}`} aria-current={g.slug === active}>
          {g.label}
        </a>
      ))}
    </nav>
  )
}
