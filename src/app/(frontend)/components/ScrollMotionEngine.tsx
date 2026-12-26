// @ts-nocheck
// Ported near-verbatim from the original index.html's final scroll-motion
// script. Works out how far each part has scrolled into place and eases a
// --p custom property towards it; the CSS in site.css reads --p to animate.
'use client'

import { useEffect } from 'react'

export default function ScrollMotionEngine() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return

    const root = document.documentElement,
      $$ = (q) => [...document.querySelectorAll(q)],
      cl = (v) => Math.min(1, Math.max(0, v))
    const parts = [
      ['.tiles li', 1, 0.42],
      ['.trt li', 1, 0.7],
      ['.town', 1, 0.6],
      ['.zoom', 0.85, 0.12],
      ['.cat-row', 1, 0.5],
    ].flatMap(([q, a, b]) => $$(q).map((e) => ({ e, a, b, p: -1 })))
    const room = document.querySelector('.hero .room')
    if (room) parts.push({ e: room, p: -1, thru: 1 })
    let run = false,
      last = 0
    function frame(t) {
      const H = innerHeight,
        k = 1 - Math.exp(-Math.min(60, t - last || 16) / 90)
      last = t
      let busy = false
      const end = scrollY + H >= root.scrollHeight - 2,
        m = parts.map((o) => o.e.getBoundingClientRect())
      parts.forEach((o, i) => {
        const r = m[i]
        if (!r.height) return
        const v = o.thru ? cl((H - r.top) / (H + r.height)) : end && r.top < H ? 1 : cl((o.a - r.top / H) / (o.a - o.b))
        if (o.p < 0 || r.bottom < -200 || r.top > H + 200) o.p = v
        else {
          o.p += (v - o.p) * k
          if (Math.abs(v - o.p) > 0.0015) busy = true
          else o.p = v
        }
        const s = o.p.toFixed(4)
        if (s !== o.s) o.e.style.setProperty('--p', (o.s = s))
      })
      if (busy) requestAnimationFrame(frame)
      else run = false
    }
    const go = () => {
      if (!run) {
        run = true
        last = performance.now()
        requestAnimationFrame(frame)
      }
    }
    const heads = $$(
      '#range h2,.trt h2,#clinics>h2,.kit-top h2,.kit-section-head h2,#contact h2,.ft-cta h2',
    ).filter((h) => h.getBoundingClientRect().top > innerHeight)
    heads.forEach((h) => h.classList.add('wait'))
    const io = new IntersectionObserver(
      (l) =>
        l.forEach((x) => {
          if (x.isIntersecting) {
            x.target.classList.remove('wait')
            io.unobserve(x.target)
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    heads.forEach((h) => io.observe(h))
    // products lean towards the pointer
    const pointerHandlers: Array<[Element, (e: PointerEvent) => void]> = []
    if (matchMedia('(hover:hover)').matches)
      $$('.tiles li').forEach((l) => {
        const h = (e: PointerEvent) => {
          const r = l.getBoundingClientRect()
          l.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2))
          l.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2))
        }
        l.addEventListener('pointermove', h)
        pointerHandlers.push([l, h])
      })
    root.classList.add('move')
    addEventListener('scroll', go, { passive: true })
    addEventListener('resize', go)
    go()

    return () => {
      removeEventListener('scroll', go)
      removeEventListener('resize', go)
      io.disconnect()
      pointerHandlers.forEach(([l, h]) => l.removeEventListener('pointermove', h))
      root.classList.remove('move')
    }
  }, [])

  return null
}
