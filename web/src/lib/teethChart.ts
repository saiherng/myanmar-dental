// @ts-nocheck
// Pure tooth-chart geometry, ported verbatim from the original index.html's
// lab-order script and factored out so it can be shared between the
// interactive order form (LabOrderForm.tsx) and the read-only per-order
// work-ticket view, without duplicating this math in both places.
// Numbers 1-16 run from the patient's upper right to upper left, 17-32 from
// lower left to lower right (standard universal numbering), with FDI also
// computed per tooth.

import sharp from 'sharp'

export type ToothGeom = {
  a: 'u' | 'l'
  i: number
  num: number
  fdi: number
  name: string
  w: number
  d: number
  x: number
  y: number
  t: [number, number]
  v: [number, number]
  cx: number
  cy: number
  markup: string
}

const NAME = ['central incisor', 'lateral incisor', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar', 'third molar']
const SZ = {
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
}
const A = 20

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

function buildTeeth(): Omit<ToothGeom, 'markup'>[] {
  const T: Omit<ToothGeom, 'markup'>[] = []
  for (const a of ['u', 'l'] as const) {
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
          cx: 0,
          cy: 0,
        })
      }
    })
  }
  T.sort((a, b) => a.num - b.num)
  return T
}

function draw(o: Omit<ToothGeom, 'markup'>) {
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
  return {
    lx,
    ly,
    markup: `<path class="body" d="${D(h)}"/><path class="wall" d="${wall}"/><path class="mesh" d="${mesh}"/><path class="rim" d="${D(ring[1])}"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${o.num}</text><path class="hit" d="${D(hull([...h, ...near]))}"/>`,
  }
}

function build(): ToothGeom[] {
  const base = buildTeeth()
  return base.map((o) => {
    const { markup } = draw(o)
    return { ...o, markup }
  })
}

/** All 32 teeth, numbered 1-32 (universal numbering), with precomputed SVG path markup. */
export const TEETH: ToothGeom[] = build()

export function toothByNum(num: number): ToothGeom | undefined {
  return TEETH.find((t) => t.num === num)
}

// Inline copy of the chart colors from ticket.css's `.ticket-chart svg ...`
// rules. Kept here too (not just in that stylesheet) so this SVG is fully
// self-contained and renders correctly wherever a page stylesheet can't
// reach it — e.g. rasterized to a PNG for an email (see emailTicket.ts).
const CHART_STYLE = `
text{font:600 3.5px Figtree,system-ui,sans-serif;fill:#c9b8e6;text-anchor:middle;dominant-baseline:central}
.big{font:600 5px Figtree,system-ui,sans-serif;fill:#fff}
.side{fill:#b39ddb}
.th .body{fill:#3a2268}
.th .wall{fill:none;stroke:#9d7fe0;stroke-width:.16;opacity:.55}
.th .mesh{fill:none;stroke:#cdb8f7;stroke-width:.2;stroke-linejoin:round}
.th .rim{fill:none;stroke:#e6dcf7;stroke-width:.36}
.th .hit{fill:transparent}
.th[aria-checked="true"] .body{fill:#a8efca}
.th[aria-checked="true"] .wall{stroke:#1f7a55}
.th[aria-checked="true"] .mesh{stroke:#1f6f4e}
.th[aria-checked="true"] .rim{stroke:#fff}
.th[aria-checked="true"] text{fill:#a8efca;font-weight:600}
.th.pontic .body{fill:#5f9e86}
.th.pontic .rim{stroke-dasharray:1.1 .8}
`

/**
 * Renders a static (non-interactive) teeth chart as a self-contained SVG
 * string (styles and a background are inline), with the given tooth numbers
 * highlighted. Used by both the per-order work-ticket page and the
 * new-order notification email (as a rasterized PNG, see emailTicket.ts).
 */
export function renderStaticTeethChart(opts: { selected?: number[]; pontic?: number[]; pixelSize?: number } = {}): string {
  const selected = new Set(opts.selected ?? [])
  const pontic = new Set(opts.pontic ?? [])
  const groups = TEETH.map((o) => {
    const classes = ['th']
    if (pontic.has(o.num)) classes.push('pontic')
    return `<g class="${classes.join(' ')}" aria-checked="${selected.has(o.num)}">${o.markup}</g>`
  }).join('')
  const size = opts.pixelSize
  const sizeAttrs = size ? ` width="${size}" height="${Math.round((size * 131) / 99)}"` : ''
  return (
    `<svg viewBox="-49.5 -12 99 131"${sizeAttrs} role="img" aria-label="Teeth chart" xmlns="http://www.w3.org/2000/svg">` +
    `<style>${CHART_STYLE}</style>` +
    `<rect x="-49.5" y="-12" width="99" height="131" fill="#2a1650"/>` +
    `<text class="big" x="0" y="31">Upper</text><text class="big" x="0" y="77">Lower</text>` +
    `<text class="side" x="-31" y="53.5">Right</text><text class="side" x="31" y="53.5">Left</text>` +
    groups +
    `</svg>`
  )
}

/**
 * Rasterizes the chart to a PNG buffer. Used to serve the chart as a real
 * image URL for the new-order notification email — most email clients
 * (Gmail included) don't render inline SVG and also block `data:` image
 * URIs outright, so the chart has to be an actual fetchable image, not
 * embedded directly in the email HTML.
 */
export async function renderTeethChartPng(opts: { selected?: number[]; pontic?: number[] } = {}): Promise<Buffer> {
  const svg = renderStaticTeethChart({ ...opts, pixelSize: 480 })
  return sharp(Buffer.from(svg)).png().toBuffer()
}
