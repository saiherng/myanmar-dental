// @ts-nocheck
// Ported near-verbatim from the original about-us.html's own scroll-motion
// script (separate from the site-wide ScrollMotionEngine, since this page's
// pinned year odometer needs its own per-part callback). Works out how far
// each part has scrolled into place and eases a --p custom property towards
// it; one part (.yrs) is pinned and drives the rolling year digits instead.
'use client'

import { useEffect } from 'react'

export default function AboutScrollEngine({ years }: { years: string[] }) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return

    const $$ = (q) => [...document.querySelectorAll(q)]
    const cl = (v) => Math.min(1, Math.max(0, v))

    const parts = []
    ;[
      ['.ab-photo', 0.95, 0.12],
      ['.ab-aim p', 0.85, 0.12],
      ['.ab-do li', 1, 0.5],
      ['.ab-two>div', 1, 0.3],
      ['.ab-end figure', 1, 0.3],
      ['.ab-side figure', 1, 0.4],
    ].forEach(([q, a, b]) => $$(q).forEach((e) => parts.push({ e, a, b, p: -1 })))

    // the years: rolls the digits, swaps the text and wipes in the next picture
    const yrsEl = document.querySelector('.yrs')
    if (yrsEl) {
      const Y = years.map((y) =>
        [...String(y === 'Today' ? Math.max(2026, new Date().getFullYear()) : y)].map(Number),
      )
      const D = $$('.odo span')
      const R = $$('.yr')
      const ez = (v) => v * v * (3 - 2 * v)
      parts.push({
        e: yrsEl,
        p: -1,
        pin: 1,
        fn(p) {
          const q = p * 3
          const s = [0, 1, 2, 3].map((i) => (i ? ez(cl((q - i + 0.8) / 0.6)) : 1))
          const n = s[1] + s[2] + s[3]
          const k = Math.min(2, Math.floor(n))
          const f = n - k
          D.forEach((d, i) => {
            d.style.transform = `translateY(${-(Y[k][i] + (Y[k + 1][i] - Y[k][i]) * f).toFixed(3)}em)`
          })
          R.forEach((r, i) => {
            const d = i - n
            r.style.setProperty('--s', s[i].toFixed(3))
            r.style.setProperty('--o', cl(1 - Math.abs(d) * 2.2).toFixed(3))
            r.style.setProperty('--d', d.toFixed(3))
          })
        },
      })
    }

    let run = false
    let last = 0
    function frame(t) {
      const H = innerHeight
      const k = 1 - Math.exp(-Math.min(60, t - last || 16) / 90)
      last = t
      let busy = false
      const end = scrollY + H >= document.documentElement.scrollHeight - 2
      const m = parts.map((o) => o.e.getBoundingClientRect())
      parts.forEach((o, i) => {
        const r = m[i]
        if (!r.height) return
        const v = o.pin
          ? cl(-r.top / (r.height - H))
          : o.thru
            ? cl((H - r.top) / (H + r.height))
            : end && r.top < H
              ? 1
              : cl((o.a - r.top / H) / (o.a - o.b))
        if (o.p < 0 || r.bottom < -200 || r.top > H + 200) o.p = v
        else {
          o.p += (v - o.p) * k
          if (Math.abs(v - o.p) > 0.0015) busy = true
          else o.p = v
        }
        const s = o.p.toFixed(4)
        if (s !== o.s) {
          o.e.style.setProperty('--p', (o.s = s))
          o.fn?.(o.p)
        }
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
    addEventListener('scroll', go, { passive: true })
    addEventListener('resize', go)
    go()

    return () => {
      removeEventListener('scroll', go)
      removeEventListener('resize', go)
    }
  }, [years])

  return null
}
