// @ts-nocheck
// Ported near-verbatim from the original index.html's lab-order-page script:
// the teeth-chart SVG geometry, the multi-item order builder and its
// validation are unchanged. The two differences from the original are (a)
// the product catalog now comes from the order-catalog collection instead
// of a hardcoded object, and (b) on submit the order is also POSTed to the
// lab-orders collection (so staff see it in /admin and get emailed), not
// just copied to the clipboard as before.
//
// This mounts once per page load and is never truly unmounted, so — unlike
// the other ported scripts — it does not bother removing every listener on
// cleanup; it only guards against React Strict Mode's dev-only
// double-invoke re-running the whole setup twice on the same DOM.
'use client'

import { useEffect, useRef } from 'react'
import type { OrderCatalog } from '@/payload-types'

export default function LabOrderForm({ orderCatalog }: { orderCatalog: OrderCatalog[] }) {
  const mountedRef = useRef(false)

  useEffect(() => {
    const page = document.getElementById('lab-order')
    if (!page || mountedRef.current) return
    mountedRef.current = true

    const q = (i) => document.getElementById(i)
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches
    const form = q('form'),
      review = q('review')

    const G = Object.fromEntries(orderCatalog.map((c) => [c.groupName, c.options.map((o) => o.label)]))
    const ORTHO = new Set(orderCatalog.filter((c) => c.isOrthodontic).map((c) => c.groupName))
    let n = 0
    const opt = (t, g) => `<label><input type="radio" name="${g}" id="p${n++}" data-g="${g}" value="${t}"><span>${t}</span></label>`
    q('prods').innerHTML = Object.entries(G)
      .map(
        ([g, l], i) =>
          `<div class="cat" role="radiogroup" aria-labelledby="g${i}"><div class="cath"><h3 id="g${i}">${g}</h3><button type="button" data-clear="${g}" aria-label="Clear ${g}" hidden>Clear</button></div><div class="opts">${l.map((t) => opt(t, g)).join('')}</div></div>`,
      )
      .join('')
    q('shades').innerHTML = 'A1 A2 A3 A3.5 A4 B1 B2 B3 B4 C1 C2 C3 C4 D2 D3 D4'
      .split(' ')
      .map((s) => `<option value="${s}">`)
      .join('')
    /* teeth: numbers 1-16 run from the patient's upper right to upper left, 17-32 from lower left to lower right */
    const NAME = ['central incisor', 'lateral incisor', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar', 'third molar'],
      SZ = {
        u: [
          [8.5, 7],
          [6.8, 6.2],
          [7.6, 8.2],
          [7.1, 9.2],
          [6.8, 8.9],
          [10.3, 11],
          [9.6, 10.7],
          [8.5, 9.4],
        ],
        l: [
          [6.2, 6.3],
          [6.5, 6.6],
          [7, 7.9],
          [7.1, 7.7],
          [7.4, 8.4],
          [11.1, 10.4],
          [10.5, 10],
          [9.7, 9.1],
        ],
      },
      A = 20
    const hull = (p) => {
      p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const h = (l) => {
        const o = []
        for (const c of l) {
          while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (c[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (c[0] - o[o.length - 2][0]) <= 0)
            o.pop()
          o.push(c)
        }
        o.pop()
        return o
      }
      return h(p).concat(h(p.reverse()))
    }
    const D = (p, z = 1) => 'M' + p.map((c) => c[0].toFixed(2) + ' ' + c[1].toFixed(2)).join('L') + (z ? 'Z' : '')
    const T = []
    for (const a of ['u', 'l']) {
      const sum = SZ[a].reduce((s, c) => s + c[0], 0),
        ea = a === 'u' ? 34 : 33,
        eb = 43
      let pts = [[0, 0, 0]]
      for (let i = 1; i <= 400; i++) {
        const t = (i / 400) * (Math.PI / 2),
          x = ea * Math.sin(t),
          y = eb * (1 - Math.cos(t)),
          l = pts[i - 1]
        pts.push([x, y, l[2] + Math.hypot(x - l[0], y - l[1])])
      }
      const k = sum / pts[400][2]
      let run = 0
      SZ[a].forEach(([w, d], i) => {
        const at = (run + w / 2) / k
        run += w
        const j = Math.max(1, pts.findIndex((p) => p[2] >= at)),
          p = pts[j],
          o = pts[j - 1],
          tx = p[0] - o[0],
          ty = p[1] - o[1],
          L = Math.hypot(tx, ty)
        for (const side of [-1, 1]) {
          const up = a === 'u',
            num = up ? (side < 0 ? 8 - i : 9 + i) : side < 0 ? 25 + i : 24 - i
          T.push({
            a,
            i,
            num,
            fdi: (up ? (side < 0 ? 1 : 2) : side < 0 ? 4 : 3) * 10 + i + 1,
            name: `${up ? 'Upper' : 'Lower'} ${side < 0 ? 'right' : 'left'} ${NAME[i]}`,
            w,
            d,
            x: p[0] * k * side,
            y: p[1] * k,
            t: [(tx / L) * side, ty / L],
            v: [(ty / L) * side, -tx / L],
          })
        }
      })
    }
    T.sort((a, b) => a.num - b.num)
    function draw(o) {
      const flip = o.a === 'l',
        mid = flip ? 80 : 27,
        Y = (y) => (flip ? 107 - y : y),
        front = o.i < 2,
        can = o.i === 2,
        pre = o.i === 3 || o.i === 4,
        lob = pre ? 2 : o.i === 5 && flip ? 5 : 4,
        seed = o.num * 1.7
      const pt = (r, s, z, th) => {
        const c = Math.cos(th),
          n = Math.sin(th),
          e = front ? 0.8 : pre ? 0.92 : 0.74,
          b = 1 + (z > -1 && r < 0.8 && !front ? 0.13 * Math.cos(lob * th + (lob === 4 ? Math.PI : lob === 5 ? 0.6 : 0)) + 0.035 * Math.sin(3 * th + seed) : 0)
        let u = (Math.sign(c) * Math.abs(c) ** e * o.w) / 2 * 0.965 * s * b,
          v = (Math.sign(n) * Math.abs(n) ** e * o.d) / 2 * r * b
        if (front || can) u *= 1 + 0.1 * (v / o.d)
        if (can && n > 0) v *= 1 + 0.1 * n
        let x = o.x + u * o.t[0] + v * o.v[0],
          y = Y(o.y + u * o.t[1] + v * o.v[1])
        const f = 1 + z * 0.0125
        return [x * f, mid + (y - mid) * f]
      }
      const R = front
        ? [
            [0.8, 0.78, -7.5],
            [1, 1, -3],
            [0.72, 0.96, -0.6],
            [0.4, 0.93, 0.3],
            [0.13, 0.88, 0.7],
          ]
        : can
          ? [
              [0.82, 0.8, -8],
              [1, 1, -3.4],
              [0.74, 0.8, -0.8],
              [0.42, 0.5, 0.6],
              [0.12, 0.16, 1.3],
            ]
          : [
              [0.84, 0.84, -6.5],
              [1, 1, -2.8],
              [0.84, 0.84, -0.4],
              [0.56, 0.56, 0.3],
              [0.3, 0.3, -0.3],
              [0.08, 0.1, -0.8],
            ]
      const ring = R.map(([r, s, z]) => Array.from({ length: A }, (_, k) => pt(r, s, z, (k / A) * Math.PI * 2))),
        col = (k, a, b) => D(ring.slice(a, b).map((r) => r[k]), 0)
      let wall = '',
        mesh = ''
      for (let k = 0; k < A; k++) {
        wall += col(k, 0, 3)
        mesh += col(k, 2, R.length)
      }
      wall += D(ring[0]) + D(ring[0].map((c, k) => [(c[0] + ring[1][k][0]) / 2, (c[1] + ring[1][k][1]) / 2]))
      for (let j = 2; j < R.length; j++) mesh += D(ring[j])
      o.cx = o.x
      o.cy = Y(o.y)
      const off = o.d / 2 + 4.3,
        lx = o.x + o.v[0] * off,
        ly = Y(o.y + o.v[1] * off),
        h = hull([...ring[0], ...ring[1]]),
        near = [0, 1, 2, 3, 4, 5].map((k) => [lx + 2.6 * Math.cos(k), ly + 2.6 * Math.sin(k)])
      return `<g class="th" id="t${o.num}" role="checkbox" aria-checked="false" tabindex="-1" aria-label="${o.name}, tooth ${o.num}, FDI ${o.fdi}"><title>${o.name}, ${o.num} (FDI ${o.fdi})</title><path class="body" d="${D(h)}"/><path class="wall" d="${wall}"/><path class="mesh" d="${mesh}"/><path class="rim" d="${D(ring[1])}"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${o.num}</text><path class="hit" d="${D(hull([...h, ...near]))}"/></g>`
    }
    const svg = q('teeth')
    svg.setAttribute('viewBox', '-49.5 -12 99 131')
    svg.innerHTML =
      `<text class="big" x="0" y="31">Upper</text><text class="big" x="0" y="77">Lower</text><text class="side" x="-31" y="53.5">Right</text><text class="side" x="31" y="53.5">Left</text>` +
      T.map(draw).join('') +
      '<g id="links"></g>'
    /* an order is a list of items; each item has its own teeth, crown or bridge, one product per category, and shade */
    const blank = () => ({ teeth: [], type: '', pontic: [], prod: {}, shade: '' }),
      TYPE = { single: 'Single crowns', bridge: 'Bridge' },
      CATS = Object.keys(G)
    let items = [blank()],
      cur = 0
    const cursor = { u: 1, l: 17 },
      it = () => items[cur],
      el = (o) => q('t' + o.num),
      by = (n) => T.find((o) => o.num === n),
      asc = (l) => [...l].sort((a, b) => a - b),
      names = (x) => CATS.map((g) => x.prod[g]).filter(Boolean)
    const onlyOrtho = (x) => names(x).length && CATS.every((g) => ORTHO.has(g) || !x.prod[g]),
      needsType = (x) => !!x.prod.PFM || (!!x.prod['CAD CAM'] && !/Abutment/.test(x.prod['CAD CAM'])),
      empty = (x) => !x.teeth.length && !names(x).length
    const next = (a, b) => b - a === 1 && !(a === 16 && b === 17),
      say = (i, m) => {
        q('e-' + i).textContent = m
      }
    function paint() {
      const x = it(),
        many = items.length > 1
      T.forEach((o) => {
        const e = el(o),
          on = x.teeth.includes(o.num),
          other = items.some((y, i) => i !== cur && y.teeth.includes(o.num))
        e.setAttribute('aria-checked', on)
        e.classList.toggle('other', other && !on)
        e.classList.toggle('pontic', on && x.type === 'bridge' && x.pontic.includes(o.num))
        e.tabIndex = cursor[o.a] === o.num ? 0 : -1
      })
      q('links').innerHTML = items
        .map((y, i) =>
          y.type !== 'bridge'
            ? ''
            : asc(y.teeth)
                .map((n, j, l) =>
                  j && next(l[j - 1], n)
                    ? `<path class="${i === cur ? 'now' : ''}" d="M${by(l[j - 1]).cx.toFixed(1)} ${by(l[j - 1]).cy.toFixed(1)}L${by(n).cx.toFixed(1)} ${by(n).cy.toFixed(1)}"/>`
                    : '',
                )
                .join(''),
        )
        .join('')
      const part = (a, t) => {
          const l = asc(x.teeth).filter((n) => by(n).a === a)
          return l.length ? `<span><b>${t}:</b> ${l.length === 16 ? 'all 16 teeth' : l.join(', ')}</span>` : ''
        },
        both = x.teeth.filter((n) => items.some((y, i) => i !== cur && y.teeth.includes(n)))
      q('hint').textContent = many ? `Tap the teeth for item ${cur + 1}.` : 'Tap the teeth, then choose what to make for them.'
      q('picked').innerHTML =
        (part('u', 'Upper') + part('l', 'Lower') || 'No teeth selected yet') +
        (both.length ? `<span class="also">${asc(both).join(', ')} also in another item</span>` : '')
      q('bar').innerHTML = items
        .map(
          (y, i) =>
            `<button type="button" data-item="${i}" aria-pressed="${i === cur}"><b>Item ${i + 1}</b><span>${
              y.teeth.length ? (y.teeth.length > 8 ? y.teeth.length + ' teeth' : (y.teeth.length > 1 ? 'Teeth ' : 'Tooth ') + asc(y.teeth).join(', ')) : 'No teeth yet'
            }</span><span>${names(y).join(', ') || 'No product yet'}</span></button>`,
        )
        .join('')
      form.querySelectorAll('input[type=radio]').forEach((e) => (e.checked = e.name === 'type' ? x.type === e.value : x.prod[e.dataset.g] === e.value))
      form.querySelectorAll('[data-clear]').forEach((b) => (b.hidden = b.dataset.clear === 'type' ? !x.type : !x.prod[b.dataset.clear]))
      q('pontics').hidden = x.type !== 'bridge' || x.teeth.length < 2
      q('plist').innerHTML = asc(x.teeth)
        .map((n) => `<button type="button" data-p="${n}" aria-pressed="${x.pontic.includes(n)}">${n}</button>`)
        .join('')
      q('iname').textContent = many ? `Item ${cur + 1}` : 'What should we make?'
      q('remove').hidden = !many
      if (q('o-shade').value !== x.shade) q('o-shade').value = x.shade
      q('onotes').hidden = !items.some((y) => y.prod.Orthodontic)
    }
    const edit0 = () => {
        if (!review.hidden) {
          review.hidden = true
          form.hidden = false
        }
      },
      setTeeth = (l) => {
        const x = it()
        x.teeth = l
        x.pontic = x.pontic.filter((n) => l.includes(n))
        if (l.length) say('teeth', '')
        say('type', '')
        edit0()
        paint()
      }
    const flip = (o) => {
        cursor[o.a] = o.num
        const l = it().teeth
        setTeeth(l.includes(o.num) ? l.filter((n) => n !== o.num) : [...l, o.num])
      },
      of = (e) => {
        const g = e.target.closest('.th')
        return g && T.find((o) => 't' + o.num === g.id)
      }
    svg.addEventListener('click', (e) => {
      const o = of(e)
      o && flip(o)
    })
    svg.addEventListener('keydown', (e) => {
      const o = of(e)
      if (!o) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        flip(o)
        return
      }
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (!d) return
      e.preventDefault()
      const x = by(o.num + (o.a === 'u' ? d : -d))
      if (x && x.a === o.a) {
        cursor[x.a] = x.num
        paint()
        el(x).focus()
      }
    })
    document.querySelector('.pick').addEventListener('click', (e) => {
      const b = e.target.closest('button')
      if (!b) return
      const a = b.dataset.arch,
        l = it().teeth
      if (!a) return setTeeth([])
      const all = T.filter((o) => o.a === a).map((o) => o.num)
      setTeeth(all.every((n) => l.includes(n)) ? l.filter((n) => !all.includes(n)) : [...new Set([...l, ...all])])
    })
    const wipe = () => ['teeth', 'type', 'prods'].forEach((i) => say(i, '')),
      chartTop = () => {
        if (innerWidth <= 800) document.querySelector('.chart').scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
      }
    const go = (i) => {
      cur = i
      wipe()
      paint()
    }
    q('bar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-item]')
      if (b) {
        const i = +b.dataset.item
        go(i)
        q('bar').children[i].focus({ preventScroll: true })
      }
    })
    const more = () => {
      items.push(blank())
      go(items.length - 1)
      if (innerWidth > 800) q('itembox').scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
      else chartTop()
    }
    ;[q('add'), q('add2')].forEach((b) => b.addEventListener('click', more))
    q('remove').addEventListener('click', () => {
      items.splice(cur, 1)
      go(Math.max(0, cur - 1))
      q('bar').children[cur].focus()
    })
    q('plist').addEventListener('click', (e) => {
      const n = +e.target.dataset.p
      if (!n) return
      const x = it()
      x.pontic = x.pontic.includes(n) ? x.pontic.filter((v) => v !== n) : [...x.pontic, n]
      paint()
      q('plist').querySelector(`[data-p="${n}"]`).focus()
    })
    form.addEventListener('click', (e) => {
      const g = e.target.dataset?.clear
      if (!g) return
      const f = form.querySelector(g === 'type' ? 'input[name=type]:checked' : `input[name="${g}"]:checked`)
      g === 'type' ? (it().type = '') : delete it().prod[g]
      paint()
      f?.focus({ preventScroll: true })
    })
    const fields = () => [...form.querySelectorAll('input:not([type=radio]):not(#o-shade),textarea')]
    form.addEventListener('input', (e) => {
      const t = e.target
      if (t.type === 'radio') {
        t.name === 'type' ? (it().type = t.value) : (it().prod[t.dataset.g] = t.value)
        say(t.name === 'type' ? 'type' : 'prods', '')
        paint()
        return
      }
      if (t.id === 'o-shade') {
        it().shade = t.value.trim()
        return
      }
      const x = q('e-' + t.id.slice(2))
      if (x && t.value.trim()) {
        x.textContent = ''
        t.removeAttribute('aria-invalid')
      }
    })
    paint()
    /* checks */
    function check(x) {
      const t = asc(x.teeth),
        e: Record<string, string> = {}
      if (!names(x).length) e.prods = 'Choose at least one product for this item.'
      if (!t.length && !onlyOrtho(x)) e.teeth = 'Select at least one tooth for this item.'
      if (needsType(x) && !x.type) e.type = 'Choose single crowns or a bridge.'
      if (x.type === 'bridge') {
        if (t.length < 2) e.type = 'A bridge needs at least two teeth. Select them on the chart.'
        else if (t.some((n, i) => i && !next(t[i - 1], n)))
          e.type = 'Bridge teeth must be next to each other. Include the missing teeth, or add another item for a separate bridge.'
        else if (x.pontic.length === t.length) e.type = 'At least one tooth must support the bridge. Unmark one of the missing teeth.'
      }
      return e
    }
    const val = (i) => q('o-' + i).value.trim(),
      day = (v) => (v ? new Date(v + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '')
    let text = ''
    let orderPayload: Record<string, unknown> | null = null
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      wipe()
      if (items.some((x) => !empty(x))) {
        const keep = it()
        items = items.filter((x) => !empty(x))
        cur = Math.max(0, items.indexOf(keep))
      }
      const bad = []
      const w = items.findIndex((x) => Object.keys(check(x)).length)
      if (w >= 0) {
        cur = w
        const c = check(items[w])
        Object.entries(c).forEach(([i, m]) => say(i, m))
        bad.push(c.teeth ? el(by(cursor.u)) : c.type ? form.querySelector('input[name=type]') : q('p0'))
      }
      paint()
      const need = (i, m) => {
        const x = q('o-' + i)
        say(i, m)
        m ? x.setAttribute('aria-invalid', 'true') : x.removeAttribute('aria-invalid')
        if (m) bad.push(x)
      }
      ;[
        ['dentist', 'Enter the dentist’s name.'],
        ['patient', 'Enter the patient’s name.'],
        ['phone', 'Enter a phone number we can call.'],
        ['clinic', 'Enter the clinic’s name.'],
      ].forEach(([i, m]) => need(i, val(i) ? '' : m))
      need('email', val('email') && !q('o-email').checkValidity() ? 'Check the email address, for example name@clinic.com.' : '')
      if (bad.length) {
        bad[0].focus({ preventScroll: true })
        bad[0].scrollIntoView({ block: 'center' })
        return
      }
      const tooth = (n) => `${n} (FDI ${by(n).fdi})`,
        groups = [
          ...items.map((x, i) => [
            'Item ' + (i + 1),
            [
              ['Teeth', asc(x.teeth).map(tooth).join(', ')],
              ['Type', TYPE[x.type] || ''],
              ['Missing teeth', x.type === 'bridge' ? asc(x.pontic).map(tooth).join(', ') : ''],
              ...CATS.map((g) => [g, x.prod[g] || '']),
              ['Shade', x.shade],
            ],
          ]),
          [
            'Order details',
            [
              ['Dentist', val('dentist')],
              ['Patient', val('patient')],
              ['Phone', val('phone')],
              ['Email', val('email')],
              ['Clinic', val('clinic')],
              ['Clinic address', val('address')],
              ['Instructions', val('notes')],
              ['Orthodontic instructions', q('onotes').hidden ? '' : val('onotes')],
              ['Delivery date', day(q('o-deliver').value)],
              ['Due date', day(q('o-due').value)],
            ],
          ],
        ].map(([t, l]) => [t, l.filter((v) => v[1])])
      text = 'LAB ORDER, Shwe Denti\n\n' + groups.map(([t, l]) => t + '\n' + l.map((v) => v[0] + ': ' + v[1]).join('\n')).join('\n\n')
      const mk = (t, c?) => {
        const n = document.createElement(t)
        if (c) n.textContent = c
        return n
      }
      q('sum').replaceChildren(
        ...groups.flatMap(([t, l]) => {
          const d = mk('dl')
          l.forEach((v) => {
            const g = mk('div')
            g.append(mk('dt', v[0]), mk('dd', v[1]))
            d.append(g)
          })
          return [mk('h3', t), d]
        }),
      )
      q('copied').textContent = ''
      q('copytext')?.remove()
      form.hidden = true
      review.hidden = false
      top0(review)
      review.querySelector('h2').focus({ preventScroll: true })

      // Build the structured order for Payload. Sending it is a separate,
      // explicit step (the "Send order" button below) rather than firing
      // automatically here, so it's clear to the dentist whether it went out.
      orderPayload = {
        status: 'new',
        items: items.map((x) => ({
          teeth: x.teeth.map((number) => ({ number })),
          type: x.type || undefined,
          ponticTeeth: x.pontic.map((number) => ({ number })),
          products: CATS.filter((g) => x.prod[g]).map((category) => ({ category, option: x.prod[category] })),
          shade: x.shade || undefined,
        })),
        dentist: val('dentist'),
        patient: val('patient'),
        phone: val('phone'),
        email: val('email') || undefined,
        clinic: val('clinic'),
        address: val('address') || undefined,
        notes: val('notes') || undefined,
        orthodonticNotes: q('onotes').hidden ? undefined : val('onotes') || undefined,
        deliveryDate: q('o-deliver').value || undefined,
        dueDate: q('o-due').value || undefined,
      }
      const send = q('send') as HTMLButtonElement | null
      if (send) {
        send.disabled = false
        send.textContent = 'Send order'
      }
      const status = q('submit-status')
      if (status) status.textContent = ''
    })
    const top0 = (x) => {
      const y = innerWidth > 800 ? 0 : x.getBoundingClientRect().top + scrollY - 112
      scrollTo({ top: y, behavior: 'instant' })
    }
    q('edit').addEventListener('click', () => {
      review.hidden = true
      form.hidden = false
      top0(form)
    })
    q('send').addEventListener('click', async () => {
      const send = q('send') as HTMLButtonElement
      const status = q('submit-status')
      if (!orderPayload || send.disabled) return
      send.disabled = true
      send.textContent = 'Sending…'
      try {
        const r = await fetch('/api/lab-orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderPayload),
        })
        if (r.ok) {
          if (status) status.textContent = 'Sent to the lab.'
          send.textContent = 'Sent'
        } else {
          if (status) status.textContent = 'Could not send automatically — please copy the order below and send it directly, or try again.'
          send.disabled = false
          send.textContent = 'Send order'
        }
      } catch {
        if (status) status.textContent = 'Could not send automatically — please copy the order below and send it directly, or try again.'
        send.disabled = false
        send.textContent = 'Send order'
      }
    })
    q('copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text)
        q('copied').textContent = 'Copied. Paste it into your message to the lab.'
      } catch {
        let a = q('copytext')
        if (!a) {
          a = document.createElement('textarea')
          a.id = 'copytext'
          a.readOnly = true
          a.setAttribute('aria-label', 'Order text')
          review.append(a)
        }
        a.value = text
        a.focus()
        a.select()
        q('copied').textContent = 'Copying is blocked here. The order text is selected below, so you can copy it yourself.'
      }
    })
  }, [orderCatalog])

  return (
    <>
      <div className="chart">
        <a className="back" href="/">
          Back to website
        </a>
        <h1>Send a lab order</h1>
        <p id="hint">Tap each tooth this order is for.</p>
        <svg id="teeth" role="group" aria-label="Teeth chart" aria-describedby="hint"></svg>
        <div className="below">
          <div className="pick">
            <button type="button" data-arch="u">
              All upper
            </button>
            <button type="button" data-arch="l">
              All lower
            </button>
            <button type="button" data-arch="">
              Clear
            </button>
          </div>
          <p id="picked" aria-live="polite"></p>
        </div>
        <p className="err" id="e-teeth" role="alert" style={{ color: '#ffb3cb' }}></p>
      </div>
      <form id="form" noValidate autoComplete="on">
        <fieldset>
          <legend>Order items</legend>
          <p className="one">
            Each item is what you need for the teeth you pick. If other teeth need a different material, add another
            item.
          </p>
          <div className="items">
            <div id="bar" role="group" aria-label="Order items"></div>
            <button type="button" id="add">
              Add another item
            </button>
          </div>
          <div id="itembox">
            <div className="cath">
              <h2 id="iname">What should we make?</h2>
              <button type="button" id="remove" hidden>
                Remove item
              </button>
            </div>
            <div className="cat" role="radiogroup" aria-labelledby="g-type">
              <div className="cath">
                <h3 id="g-type">Single crown or bridge</h3>
                <button type="button" data-clear="type" aria-label="Clear single crown or bridge" hidden>
                  Clear
                </button>
              </div>
              <div className="opts">
                <label>
                  <input type="radio" name="type" value="single" />
                  <span>Single crown for each tooth</span>
                </label>
                <label>
                  <input type="radio" name="type" value="bridge" />
                  <span>Bridge joining the teeth</span>
                </label>
              </div>
              <div id="pontics" hidden>
                <p>
                  Which of these teeth are missing? <small>(pontics, optional)</small>
                </p>
                <div id="plist" role="group" aria-label="Missing teeth"></div>
              </div>
              <p className="err" id="e-type" role="alert"></p>
            </div>
            <p className="one pc">Then choose one from each category you need.</p>
            <div id="prods"></div>
            <p className="err" id="e-prods" role="alert"></p>
            <div className="f" style={{ marginTop: 22 }}>
              <label htmlFor="o-shade">Shade for this item</label>
              <input id="o-shade" list="shades" autoComplete="off" />
              <datalist id="shades"></datalist>
            </div>
            <button type="button" id="add2">
              Add another item
            </button>
          </div>
        </fieldset>
        <fieldset>
          <legend>Instructions</legend>
          <div className="two">
            <div className="f wide">
              <label htmlFor="o-notes">Specific instructions</label>
              <textarea id="o-notes"></textarea>
            </div>
            <div className="f wide" id="onotes" hidden>
              <label htmlFor="o-onotes">Specific instructions for orthodontic work</label>
              <textarea id="o-onotes"></textarea>
            </div>
          </div>
        </fieldset>
        <fieldset>
          <legend>Dates</legend>
          <div className="two">
            <div className="f">
              <label htmlFor="o-deliver">Delivery date</label>
              <input id="o-deliver" type="date" />
            </div>
            <div className="f">
              <label htmlFor="o-due">Due date</label>
              <input id="o-due" type="date" />
            </div>
          </div>
        </fieldset>
        <fieldset>
          <legend>Dentist and patient</legend>
          <div className="two">
            <div className="f">
              <label htmlFor="o-dentist">Dentist name</label>
              <input id="o-dentist" autoComplete="name" required aria-describedby="e-dentist" />
              <p className="err" id="e-dentist"></p>
            </div>
            <div className="f">
              <label htmlFor="o-patient">Patient name</label>
              <input id="o-patient" autoComplete="off" required aria-describedby="e-patient" />
              <p className="err" id="e-patient"></p>
            </div>
            <div className="f">
              <label htmlFor="o-phone">Phone</label>
              <input id="o-phone" type="tel" autoComplete="tel" required aria-describedby="e-phone" />
              <p className="err" id="e-phone"></p>
            </div>
            <div className="f">
              <label htmlFor="o-email">
                Email <small>(optional)</small>
              </label>
              <input id="o-email" type="email" autoComplete="email" aria-describedby="e-email" />
              <p className="err" id="e-email"></p>
            </div>
            <div className="f wide">
              <label htmlFor="o-clinic">Clinic name</label>
              <input id="o-clinic" autoComplete="organization" required aria-describedby="e-clinic" />
              <p className="err" id="e-clinic"></p>
            </div>
            <div className="f wide">
              <label htmlFor="o-address">
                Clinic address <small>(optional)</small>
              </label>
              <input id="o-address" autoComplete="street-address" />
            </div>
          </div>
        </fieldset>
        <button className="btn" type="submit">
          Review order
        </button>
      </form>
      <div id="review" hidden>
        <h2 tabIndex={-1}>Your order is ready to send</h2>
        <div className="how">
          <p>Click "Send order" to send this to the lab electronically. You can also copy it below to send by message, or call and read it out.</p>
          <p>
            Lab: <a href="tel:+951703487">01 703487</a> or <a href="tel:+95973013094">09 73013094</a>
          </p>
          <p id="submit-status" role="status"></p>
        </div>
        <div id="sum"></div>
        <button className="btn" type="button" id="send">
          Send order
        </button>
        <button className="btn line" type="button" id="copy">
          Copy order
        </button>
        <button className="btn line" type="button" id="edit">
          Edit order
        </button>
        <p id="copied" role="status"></p>
      </div>
    </>
  )
}
