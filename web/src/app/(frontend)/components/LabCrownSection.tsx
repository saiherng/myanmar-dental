// @ts-nocheck
// Ported near-verbatim from the original index.html's #lab crown animation script.
// The crown/stump/mill-rig geometry is pure procedural math with no CMS-driven
// content, so it is deliberately left untyped (THREE is loaded globally from a
// CDN script, see layout.tsx) rather than re-derived — that would risk subtle
// numerical bugs in math nobody can easily eyeball-check.
'use client'

import { useEffect } from 'react'
import type { LabCrownBlockData } from '@/lib/blockTypes'

export default function LabCrownSection({ labSection }: { labSection: LabCrownBlockData }) {
  useEffect(() => {
    const cleanupFns: Array<() => void> = []
    let cancelled = false

    const still = matchMedia('(prefers-reduced-motion:reduce)').matches
    const cl = (v) => Math.min(1, Math.max(0, v))
    const lab = document.getElementById('lab')
    const box = document.getElementById('gl')
    const li = document.querySelectorAll('#steps li')
    const cards = document.querySelectorAll('.c3')
    if (!lab || !box) return

    let T0 = 0
    const prog = () => (still ? 1 : cl(T0))
    function flat() {
      const p = prog()
      li.forEach((e, i) => e.classList.toggle('on', i === Math.min(3, (p * 4) | 0)))
      if (!still)
        cards.forEach((c, i) => {
          const t =
            1 -
            cl(
              (innerHeight -
                c.parentNode.getBoundingClientRect().top -
                (innerWidth > 800 ? i * 90 : c.offsetTop)) /
                (innerHeight * 0.6),
            )
          c.style.transform = `translateY(${t * 80}px) rotateX(${t * 35}deg) rotateY(${t * (i - 1) * -30}deg)`
        })
    }
    addEventListener('scroll', flat, { passive: true })
    cleanupFns.push(() => removeEventListener('scroll', flat))
    flat()

    const THREE = (window as any).THREE
    if (!THREE) return
    let R
    try {
      R = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch (e) {
      return
    }
    R.setPixelRatio(Math.min(2, devicePixelRatio))
    R.localClippingEnabled = true
    box.appendChild(R.domElement)
    cleanupFns.push(() => {
      try {
        box.removeChild(R.domElement)
      } catch {}
      R.dispose()
    })
    const S = new THREE.Scene(),
      C = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
    C.position.set(0, 3.1, 5.3)
    C.lookAt(0, 0.15, 0)
    // lower first molar: a barrel-shaped wall capped by five cusps whose ridges slope into a central groove
    const mix = (a, b, t) => a + (b - a) * t,
      smax = (a, b, k) => {
        const h = Math.max(k - Math.abs(a - b), 0) / k
        return Math.max(a, b) + h * h * k * 0.25
      },
      bell = (v, w) => Math.exp(-(v * v) / (w * w))
    // cusps: x, z, tip height (the two at the back of the list are the tongue side)
    const CU = [
      [-0.5, 0.5, 0.6],
      [0.2, 0.55, 0.58],
      [0.72, 0.27, 0.47],
      [-0.48, -0.5, 0.72],
      [0.42, -0.5, 0.68],
    ]
    const tooth = (cu, gr, ax, az, pw) => ({
      ax,
      az,
      pw,
      gr,
      cu: cu.map((c) => {
        const X = 0.06 - c[0],
          Z = -c[1] * 0.94,
          l = Math.hypot(X, Z)
        return [...c, X / l, Z / l]
      }),
    })
    let crease = 0
    function top(x, z) {
      const q = 1.09 / AT.ax
      let d = -9,
        e = -9
      for (const c of AT.cu) {
        const X = x - c[0],
          Z = z - c[1],
          a = X * c[3] + Z * c[4],
          b = X * c[4] - Z * c[3],
          A = a > 0 ? a * 0.66 : a * 0.42,
          B = b * (1.02 - 0.25 * bell(a, 0.3)),
          v = c[2] + 0.13 - Math.sqrt(A * A + B * B + 0.017) - 0.03 * bell(Math.abs(b) - 0.17 - 0.12 * a, 0.06) * cl(a / 0.3)
        if (v > d) {
          e = d
          d = v
        } else if (v > e) e = v
      }
      const m = 0.43 - Math.hypot((x * q + 0.87) * 1.15, Math.max(0, Math.abs(z) - 0.3) * 0.7),
        n = 0.38 - Math.hypot((x * q - 0.93) * 1.15, Math.max(0, Math.abs(z + 0.1) - 0.2) * 0.7)
      crease = bell(d - e, 0.07)
      d = smax(d, e, 0.055)
      d = smax(d, m, 0.09)
      return smax(d, n, 0.07)
    }
    // first molar (five cusps), second molar (squarer, four cusps, cross-shaped groove), third molar (small, round, uneven)
    const M1 = tooth(
        CU,
        [
          [1.68, 0.15, 0.085],
          [0.72, 0.13, 0.06],
          [-1.6, 0.16, 0.07],
        ],
        1.09,
        0.98,
        2.5,
      ),
      M2 = tooth(
        [
          [-0.47, 0.48, 0.55],
          [0.43, 0.49, 0.5],
          [-0.46, -0.47, 0.63],
          [0.44, -0.45, 0.55],
        ],
        [
          [1.58, 0.17, 0.1],
          [-1.56, 0.15, 0.06],
        ],
        1.02,
        0.95,
        3.1,
      ),
      M3 = tooth(
        [
          [-0.42, 0.38, 0.5],
          [0.22, 0.47, 0.4],
          [-0.24, -0.47, 0.47],
          [0.47, -0.25, 0.36],
          [0.6, 0.2, 0.3],
        ],
        [
          [1.9, 0.2, 0.09],
          [0.75, 0.17, 0.07],
          [-1.0, 0.2, 0.08],
        ],
        0.95,
        0.92,
        2.15,
      )
    let AT = M1
    function field(x, y, z, f) {
      const r = Math.pow(Math.pow(Math.abs(x) / AT.ax, AT.pw) + Math.pow(Math.abs(z) / AT.az, AT.pw), 1 / AT.pw),
        t = Math.atan2(z, x)
      let R = y < -0.12 ? 1 - 0.24 * Math.pow((-0.12 - y) / 0.82, 2) : 1 - 0.13 * Math.pow((y + 0.12) / 0.8, 2)
      const up = cl((y + 0.6) / 0.8)
      let g = 0
      for (const [a, w, k] of AT.gr) g += k * bell(t - a, w)
      R *= 1 - g * up * up * (3 - 2 * up) * f
      const H = mix(0.42 - 0.16 * r * r, top(x, z), f)
      return smax((r - R) * 0.93, (y - H) * 0.74, mix(0.5, 0.2, f))
    }
    const O = -0.25,
      hit = (t, p, f) => {
        const s = Math.sin(p),
          X = s * Math.cos(t),
          Y = Math.cos(p),
          Z = s * Math.sin(t)
        let r = 1.7
        for (let i = 0; i < 46; i++) {
          const d = field(X * r, O + Y * r, Z * r, f)
          r -= d * 0.7
          if (Math.abs(d) < 0.0012 || r < 0.05) break
        }
        return [X * r, O + Y * r, Z * r]
      }
    const edge = (t) => -0.93 + 0.07 * Math.cos(2 * t)
    function crown(N, M, f, which = M1) {
      AT = which
      const P = [],
        Nn = [],
        Cc = [],
        I = [],
        PM = []
      for (let i = 0; i < N; i++) {
        const t = (i / N) * Math.PI * 2
        let a = 1.3,
          b = 2.9
        for (let k = 0; k < 11; k++) {
          const m = (a + b) / 2
          hit(t, m, f)[1] > edge(t) ? (a = m) : (b = m)
        }
        PM.push((a + b) / 2)
      }
      const put = (p, n, c) => {
        P.push(...p)
        Nn.push(...n)
        Cc.push(...c)
      }
      const surf = (p) => {
        const h = 0.03,
          g = [
            field(p[0] + h, p[1], p[2], f) - field(p[0] - h, p[1], p[2], f),
            field(p[0], p[1] + h, p[2], f) - field(p[0], p[1] - h, p[2], f),
            field(p[0], p[1], p[2] + h, f) - field(p[0], p[1], p[2] - h, f),
          ],
          l = Math.hypot(...g) || 1
        field(p[0], p[1], p[2], f)
        const w = crease * cl((0.5 - p[1]) / 0.2) * cl((p[1] - 0.08) / 0.12) * cl(1.25 - Math.hypot(p[0], p[2]) * 1.5) * f * 0.42,
          neck = cl((-0.45 - p[1]) / 0.5) * 0.35
        put(
          p,
          g.map((v) => v / l),
          [mix(mix(0.95, 0.72, w), 0.86, neck), mix(mix(0.9, 0.6, w), 0.77, neck), mix(mix(0.79, 0.42, w), 0.6, neck)],
        )
      }
      surf(hit(0, 0.0001, f))
      for (let j = 1; j <= M; j++) for (let i = 0; i < N; i++) surf(hit((i / N) * Math.PI * 2, (PM[i] * j) / M, f))
      const at = (j, i) => 1 + (j - 1) * N + (i % N)
      for (let i = 0; i < N; i++) {
        I.push(0, at(1, i + 1), at(1, i))
        for (let j = 1; j < M; j++) {
          const a = at(j, i),
            b = at(j, i + 1),
            c = at(j + 1, i),
            d = at(j + 1, i + 1)
          I.push(a, b, c, b, d, c)
        }
      }
      // hollow underside
      const L = at(M, 0)
      let prev = L
      ;[
        [0.9, 0],
        [0.84, 0.35],
        [0.72, 0.85],
        [0.3, 0.95],
      ].forEach(([s, u]) => {
        const q = P.length / 3
        for (let i = 0; i < N; i++) {
          const o = (L + i) * 3,
            x = P[o],
            y = P[o + 1],
            z = P[o + 2],
            n = Math.hypot(x, z)
          put([x * s, y + u, z * s], [-x / n * 0.8, -0.6, -z / n * 0.8], [0.8, 0.74, 0.62])
        }
        for (let i = 0; i < N; i++) {
          const a = prev + i,
            b = prev + ((i + 1) % N),
            c = q + i,
            d = q + ((i + 1) % N)
          I.push(a, b, c, b, d, c)
        }
        prev = q
      })
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3))
      g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3))
      g.setIndex(I)
      return g
    }
    const NN = innerWidth > 800 ? 168 : 112,
      MM = innerWidth > 800 ? 84 : 58,
      g = crown(NN, MM, 1),
      g0 = crown(NN, MM, 0)
    const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 4),
      T = new THREE.Group()
    const solid = new THREE.Mesh(
      g,
      new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 55, specular: 0x4a4640, clippingPlanes: [cut], side: THREE.DoubleSide }),
    )
    const wire = new THREE.Mesh(crown(44, 20, 1), new THREE.MeshBasicMaterial({ color: 0xd3bcff, wireframe: true, transparent: true, opacity: 0.22 }))
    // stone model with the prepared tooth the crown sits on
    const die = (() => {
      const N = 96,
        P = [],
        I = [],
        R = [
          [0.001, 0.2],
          [0.3, 0.2],
          [0.5, 0.17],
          [0.6, 0.08],
          [0.64, -0.1],
          [0.7, -0.55],
          [0.74, -0.8],
          [0.8, -0.88],
          [0.93, -0.92],
          [0.97, -0.98],
          [0.93, -1.1],
          [0.95, -1.2],
          [1.15, -1.27],
          [1.32, -1.36],
          [1.38, -1.5],
          [1.38, -1.62],
          [0.001, -1.62],
        ]
      R.forEach(([r, y], j) => {
        for (let i = 0; i < N; i++) {
          const t = (i / N) * Math.PI * 2,
            c = Math.cos(t),
            s = Math.sin(t),
            e = j > 10 ? 0.72 : 0.88,
            sc = j >= 7 && j <= 10 ? 0.07 * Math.cos(2 * t) : 0
          P.push(
            Math.sign(c) * Math.pow(Math.abs(c), e) * r * 0.98,
            y + sc,
            Math.sign(s) * Math.pow(Math.abs(s), e) * r * 0.9,
          )
        }
      })
      for (let j = 0; j < R.length - 1; j++)
        for (let i = 0; i < N; i++) {
          const a = j * N + i,
            b = j * N + ((i + 1) % N),
            c = a + N,
            d = b + N
          I.push(a, b, c, b, d, c)
        }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
      g.setIndex(I)
      g.computeVertexNormals()
      return g
    })()
    const stump = new THREE.Mesh(die, new THREE.MeshPhongMaterial({ color: 0xcdb184, shininess: 12, specular: 0x2a2118, side: THREE.DoubleSide }))
    // mill step: a spinning bur circles the block and wears it down layer by layer, leaving the crown standing
    const FL = -1.15,
      rig = new THREE.Group(),
      bur = new THREE.Group(),
      spin = new THREE.Group()
    const block = (() => {
      const w = 1.3,
        h = 1.18,
        r = 0.32,
        s = new THREE.Shape()
      s.moveTo(-w + r, -h)
      s.lineTo(w - r, -h)
      s.quadraticCurveTo(w, -h, w, -h + r)
      s.lineTo(w, h - r)
      s.quadraticCurveTo(w, h, w - r, h)
      s.lineTo(-w + r, h)
      s.quadraticCurveTo(-w, h, -w, h - r)
      s.lineTo(-w, -h + r)
      s.quadraticCurveTo(-w, -h, -w + r, -h)
      const q = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 10 })
      q.rotateX(-Math.PI / 2)
      const m = new THREE.Mesh(q, new THREE.MeshPhongMaterial({ color: 0xe9e4ee, shininess: 8, specular: 0x1c1a20, transparent: true }))
      m.position.y = FL
      return m
    })()
    const steel = new THREE.MeshPhongMaterial({ color: 0xa9a6b8, shininess: 90, specular: 0x8a8894 }),
      cutter = new THREE.MeshPhongMaterial({ color: 0xd9b765, shininess: 90, specular: 0x8a7a50, flatShading: true }),
      rod = (a, b, h, y, m, n = 32) => {
        const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m)
        o.position.y = y
        return o
      }
    const holder = rod(0.42, 0.5, 0.45, FL - 0.225, steel),
      tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 6), cutter)
    tip.position.y = 0.09
    spin.add(tip, rod(0.1, 0.085, 0.36, 0.27, cutter, 5), rod(0.06, 0.06, 0.2, 0.53, steel), rod(0.2, 0.09, 0.16, 0.69, steel, 8))
    bur.add(spin, rod(0.26, 0.24, 0.5, 1.02, steel), rod(0.265, 0.265, 0.05, 0.95, new THREE.MeshBasicMaterial({ color: 0xa8efca })))
    const CH = 80,
      cp = new Float32Array(CH * 3).fill(-99),
      cv = new Float32Array(CH * 3),
      life = new Float32Array(CH),
      chips = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffffff, size: 0.045, transparent: true, opacity: 0.85 }))
    chips.geometry.setAttribute('position', new THREE.BufferAttribute(cp, 3))
    chips.frustumCulled = false
    rig.add(block, holder, bur, chips)
    let mt = 0
    function milling(b) {
      AT = M1
      const lv = mix(0.95, FL, cl((b - 0.07) / 0.85)),
        a = b * Math.PI * 12,
        c = Math.cos(a),
        s = Math.sin(a)
      block.scale.y = Math.max(0.001, lv - FL)
      block.visible = lv - FL > 0.004
      block.material.opacity = ez(b / 0.05)
      let lo = 0.4,
        hi = 1.3
      const wy = Math.min(0.2, Math.max(lv, -0.12))
      for (let i = 0; i < 10; i++) {
        const m = (lo + hi) / 2
        field(m * c, wy, m * s, 1) > 0 ? (hi = m) : (lo = m)
      }
      const out = hi + 0.12,
        k = ez((0.35 - lv) / 0.25),
        r = mix(out * (0.55 + 0.45 * Math.sin(b * 46)), out, k),
        x = r * c,
        z = r * s,
        y = Math.max(lv, r < hi ? top(x, z) + 0.02 : lv)
      bur.position.set(x, y + 1.1 * (1 - ez(b / 0.07)) + 1.1 * ez((b - 0.91) / 0.09), z)
      bur.scale.setScalar(Math.max(0.001, ez(b / 0.05) * (1 - ez((b - 0.93) / 0.07))))
      const h = Math.max(0.001, ez(b / 0.05) * (1 - ez((b - 0.9) / 0.08)))
      holder.scale.set(h, 1, h)
      const now = performance.now(),
        dt = Math.min(0.05, (now - mt) / 1000)
      mt = now
      spin.rotation.y = now * 0.03
      const cutting = b > 0.07 && b < 0.91
      for (let i = 0; i < CH; i++) {
        const o = i * 3
        life[i] -= dt
        if (life[i] <= 0) {
          if (cutting && Math.random() < 0.25) {
            const t = Math.random() * 6.283,
              v = 0.4 + Math.random() * 0.9
            life[i] = 0.35 + Math.random() * 0.45
            cp[o] = x
            cp[o + 1] = y + 0.04
            cp[o + 2] = z
            cv[o] = Math.cos(t) * v + c * 0.5
            cv[o + 1] = 0.6 + Math.random() * 1.1
            cv[o + 2] = Math.sin(t) * v + s * 0.5
          } else cp[o + 1] = -99
        } else {
          cv[o + 1] -= 4.5 * dt
          for (let j = 0; j < 3; j++) cp[o + j] += cv[o + j] * dt
        }
      }
      chips.geometry.attributes.position.needsUpdate = true
    }
    // design step colours: wireframe lines that share a model's own points, so they follow its surface as it changes
    const net = (geo, idx, c, o) => {
        const q = new THREE.BufferGeometry()
        q.setAttribute('position', geo.attributes.position)
        q.setIndex(idx)
        const l = new THREE.LineSegments(q, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o }))
        l.frustumCulled = false
        return l
      },
      behind = (m) => {
        m.polygonOffset = true
        m.polygonOffsetFactor = m.polygonOffsetUnits = 1
      }
    const stumpNet = net(
        die,
        (() => {
          const I = [],
            N = 96
          for (let j = 1; j < 16; j++)
            for (let i = 0; i < N; i++) {
              I.push(j * N + i, j * N + ((i + 1) % N))
              if (i % 4 === 0 && j < 15) I.push(j * N + i, (j + 1) * N + i)
            }
          return I
        })(),
        0xf5effd,
        0.5,
      ),
      // eslint-disable-next-line
      _behindCall = behind(stump.material)
    stump.add(stumpNet)
    const base = new THREE.GridHelper(5, 20, 0x4d3485, 0x3d2670)
    base.position.y = -2.1
    wire.visible = false
    T.add(solid, wire, rig, stump)
    S.add(T, base, new THREE.HemisphereLight(0xffffff, 0x6d5a78, 0.5))
    ;[
      [0xfff6e6, 0.43, -3, 4.5, 3],
      [0xffffff, 0.16, 3.5, 2, 2.5],
      [0xd8c6f6, 0.3, 2, 2, -4],
    ].forEach(([c, i, x, y, z]) => {
      const l = new THREE.DirectionalLight(c, i)
      l.position.set(x, y, z)
      S.add(l)
    })
    // scan step: three molars in the gum; a light sheet passes over and leaves the digital model behind it
    const row = new THREE.Group(),
      pReal = new THREE.Plane(),
      pScan = new THREE.Plane(),
      ph = (o, pl) => new THREE.MeshPhongMaterial({ side: THREE.DoubleSide, clippingPlanes: [pl], transparent: true, ...o })
    const gum = (() => {
      const A = 120,
        B = 28,
        P = [],
        I = []
      for (let i = 0; i <= A; i++) {
        const x = -3.35 + (6.7 * i) / A,
          e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 3.35, 8)), 0.5),
          up = 0.3 * (bell(x + 1, 0.2) + bell(x - 0.97, 0.2) + 0.5 * bell(Math.abs(x) - 3.1, 0.3)),
          y = -0.7 + up
        for (let j = 0; j <= B; j++) {
          const t = (j / B) * Math.PI,
            c = Math.cos(t),
            n = Math.sin(t)
          P.push(
            x,
            -1.75 + (y + 1.75) * Math.pow(n, 0.5) * (0.25 + 0.75 * e),
            Math.sign(c) * Math.pow(Math.abs(c), 0.8) * (1.22 - 0.1 * up) * (0.3 + 0.7 * e),
          )
        }
      }
      for (let i = 0; i < A; i++)
        for (let j = 0; j < B; j++) {
          const a = i * (B + 1) + j,
            b = a + B + 1
          I.push(a, b, a + 1, b, b + 1, a + 1)
        }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
      g.setIndex(I)
      g.computeVertexNormals()
      return g
    })()
    const mReal = ph({ vertexColors: true, color: 0xfffcf4, shininess: 70, specular: 0x4a4844 }, pReal),
      mGum = ph({ color: 0xd9868f, shininess: 35, specular: 0x3a2428 }, pReal),
      mScan = ph({ color: 0x9fdcc0, shininess: 45, specular: 0x335548 }, pScan),
      mGumS = ph({ color: 0x9a86d6, shininess: 20, specular: 0x2a2440 }, pScan),
      mNet = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.2, clippingPlanes: [pScan] })
    const reals = [0xfffcf4, 0xfff6e4, 0xf6ecd8].map((c) => {
      const m = mReal.clone()
      m.color.setHex(c)
      m.clippingPlanes = [pReal]
      return m
    })
    // x, height, scale, turn, lean sideways, lean forward
    ;[
      [M1, -2.06, 0.02, 1, 0.05, 0.02, 0],
      [M2, -0.01, -0.03, 0.97, -0.09, -0.03, 0.03],
      [M3, 1.86, -0.1, 0.93, 0.34, -0.1, -0.05],
    ].forEach(([k, x, y, z, a, b, c], i) => {
      const q = k === M1 ? g : crown((NN * 0.7) | 0, (MM * 0.7) | 0, 1, k),
        w = k === M1 ? wire.geometry : crown(40 + i * 2, 20, 1, k)
      ;[
        [q, reals[i]],
        [q, mScan],
        [w, mNet],
      ].forEach(([G, m], n) => {
        const o = new THREE.Mesh(G, m)
        o.position.set(x, y, 0)
        o.rotation.set(c, a, b)
        o.scale.setScalar(z * (n === 2 ? 1.004 : 1))
        row.add(o)
      })
    })
    row.add(new THREE.Mesh(gum, mGum), new THREE.Mesh(gum, mGumS))
    const sheet = new THREE.Mesh(
        new THREE.PlaneGeometry(3, 2.9),
        new THREE.MeshBasicMaterial({ color: 0xa8efca, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
      ),
      frame = new THREE.LineSegments(new THREE.EdgesGeometry(sheet.geometry), new THREE.LineBasicMaterial({ color: 0xa8efca, transparent: true }))
    ;[sheet, frame].forEach((o) => {
      o.rotation.y = Math.PI / 2
      o.position.y = -0.35
      row.add(o)
    })
    S.add(row)
    function scanning(q) {
      row.rotation.set(0.12, mix(-0.5, 0.5, ez(q)), 0)
      row.scale.setScalar(0.57 * kR * (1 + 0.08 * ez((q - 0.86) / 0.14)))
      row.position.y = 0.05
      row.updateMatrixWorld()
      const x = mix(-3.6, 3.6, ez((q - 0.08) / 0.7)),
        n = new THREE.Vector3(1, 0, 0),
        o = new THREE.Vector3(x, 0, 0).applyMatrix4(row.matrixWorld)
      n.transformDirection(row.matrixWorld)
      pReal.setFromNormalAndCoplanarPoint(n, o)
      pScan.setFromNormalAndCoplanarPoint(n.clone().negate(), o)
      const f = 1 - ez((q - 0.9) / 0.1),
        on = x > -3.55 && x < 3.55
      ;[...reals, mGum, mScan, mGumS].forEach((m) => (m.opacity = f))
      mNet.opacity = 0.2 * f
      sheet.visible = frame.visible = on
      sheet.position.x = frame.position.x = x
    }
    // design step: a smooth blank is shaped cusp by cusp; the coloured handles ride on the surface
    const live = g0.clone(),
      ap = live.attributes.position,
      an = live.attributes.normal,
      ac = live.attributes.color,
      A0 = g0.attributes,
      A1 = g.attributes,
      cad = new THREE.Group()
    const skin = new THREE.Mesh(live, new THREE.MeshPhongMaterial({ vertexColors: true, color: 0xa4f2e4, shininess: 45, specular: 0x335548, side: THREE.DoubleSide }))
    behind(skin.material)
    const skinNet = net(
      live,
      (() => {
        const I = [],
          at = (j, i) => 1 + (j - 1) * NN + (i % NN)
        for (let j = 3; j <= MM; j++)
          for (let i = 0; i < NN; i++) {
            if (j % 3 === 0) I.push(at(j, i), at(j, i + 1))
            if (j < MM && (i % 8 === 0 || (i % 4 === 0 && j > MM * 0.3))) I.push(at(j, i), at(j + 1, i))
          }
        return I
      })(),
      0x17583d,
      0.65,
    )
    cad.add(skin, skinNet)
    const near = (x, z) => {
      let b = 0,
        m = 9
      for (let i = 0; i <= NN * ((MM * 0.8) | 0); i++) {
        const y = A1.position.getY(i)
        if (y < -0.2) continue
        const d = Math.hypot(A1.position.getX(i) - x, A1.position.getZ(i) - z)
        if (d < m) {
          m = d
          b = i
        }
      }
      return b
    }
    const pins = [
      [-0.52, -0.62, 0xff7a1f],
      [0.45, -0.62, 0xff7a1f],
      [-0.4, -0.36, 0xe55fd6],
      [0.38, -0.36, 0xe55fd6],
      [-0.12, -0.02, 0x25d3dc],
      [0.2, -0.04, 0x25d3dc],
      [0.46, -0.02, 0x25d3dc],
      [-0.36, 0.3, 0x8b2be0],
      [0.22, 0.33, 0x8b2be0],
      [0.6, 0.14, 0x8b2be0],
      [-0.5, 0.6, 0x6a6cf0],
      [0.28, 0.66, 0x6a6cf0],
      [0.86, 0.3, 0x6a6cf0],
      [-0.92, 0.05, 0x7cc4ff],
    ].map(([x, z, c], i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), new THREE.MeshPhongMaterial({ color: c, shininess: 80, specular: 0x888888 }))
      m.userData = { v: near(x, z), d: i / 14 }
      cad.add(m)
      return m
    })
    T.add(cad)
    const W = new Float32Array(ap.count)
    for (let i = 0; i < ap.count; i++) {
      const x = A1.position.getX(i),
        z = A1.position.getZ(i)
      let s = 0,
        w = 0
      CU.forEach((c, j) => {
        const k = Math.exp(-((x - c[0]) ** 2 + (z - c[1]) ** 2) / 0.12) + 1e-6
        s += k * [1, 2, 3, 0, 4][j]
        w += k
      })
      W[i] = s / w / 4
    }
    let last = -1
    const ez = (v) => {
      v = cl(v)
      return v * v * (3 - 2 * v)
    }
    function design(q) {
      if (Math.abs(q - last) < 0.004) return
      last = q
      for (let i = 0; i < ap.count; i++) {
        const t = ez((q - 0.12 - W[i] * 0.42) / 0.3),
          o = i * 3
        for (let k = 0; k < 3; k++) {
          ap.array[o + k] = mix(A0.position.array[o + k], A1.position.array[o + k], t)
          an.array[o + k] = mix(A0.normal.array[o + k], A1.normal.array[o + k], t)
          ac.array[o + k] = mix(A0.color.array[o + k], A1.color.array[o + k], t)
        }
      }
      ap.needsUpdate = an.needsUpdate = ac.needsUpdate = true
      pins.forEach((m) => {
        const v = m.userData.v
        m.position.set(ap.getX(v), ap.getY(v) + 0.015, ap.getZ(v))
        m.scale.setScalar(Math.max(0.001, ez((q - m.userData.d * 0.35) / 0.08) * (1 - ez((q - 0.93) / 0.07))))
      })
    }
    let kT = 1,
      kR = 1,
      lw = 0,
      lh = 0
    function size() {
      const w = box.clientWidth,
        H = box.clientHeight || 360
      if (w === lw && H === lh) return
      lw = w
      lh = H
      R.setSize(w, H)
      C.aspect = w / H
      const tall = w / H < 1.05
      C.position.set(0, tall ? 4.3 : 3.6, tall ? 6.4 : 5.6)
      C.lookAt(0, -0.22, 0)
      C.updateProjectionMatrix()
      // size the models to the space there is, so they fill a narrow phone view without touching the edges
      const vh = 2 * C.position.distanceTo(new THREE.Vector3(0, -0.22, 0)) * Math.tan((17.5 * Math.PI) / 180),
        vw = (vh * w) / H
      kT = innerWidth > 800 ? Math.min(1, vw / 3.2) : Math.min(1.45, (vw * 0.64) / 2.35, vh / 4.05)
      base.position.y = -2.1 * Math.max(1, kT)
      kR = innerWidth > 800 ? Math.min(1, vw / 4) : Math.min(1.25, vw / 4.15, vh / 2.6)
      draw()
    }
    let sm = prog()
    function draw() {
      const p = sm
      T.rotation.y = -0.35 + Math.sin(p * Math.PI * 2) * 0.25 + p * Math.PI * 2
      const scan = p < 0.25,
        des = p >= 0.25 && p < 0.5,
        mill = p >= 0.5 && p < 0.78
      cad.visible = des
      if (des) design((p - 0.25) / 0.25)
      T.rotation.x = 0.1 + (des ? 0.38 * Math.sin(((p - 0.25) / 0.25) * Math.PI) : 0) + 0.26 * ez((p - 0.86) / 0.14)
      solid.visible = !scan && !des
      rig.visible = mill
      if (mill) milling(cl((p - 0.5) / 0.28))
      row.visible = scan
      if (scan) scanning(p / 0.25)
      stump.visible = des || p >= 0.79
      stumpNet.visible = des
      stump.material.color.setHex(des ? 0x9a86d6 : 0xcdb184)
      stump.material.transparent = p >= 0.79 && p < 0.84
      stump.material.opacity = p >= 0.79 ? ez((p - 0.79) / 0.04) : 1
      solid.position.y = 0.75 * ez((p - 0.77) / 0.035) * (1 - ez((p - 0.83) / 0.08))
      solid.material.shininess = p > 0.78 ? 130 : 40
      solid.material.specular.setHex(p > 0.78 ? 0x8d8880 : 0x2c2a26)
      T.scale.setScalar(kT * (des ? mix(0.72, 1.02, ez((p - 0.25) / 0.035)) : 1.02))
      R.render(S, C)
    }
    addEventListener('resize', size)
    cleanupFns.push(() => removeEventListener('resize', size))
    size()
    // wait on the first frame until the section fills most of the screen; start over after it has left the screen
    let was = performance.now(),
      going = false
    ;(function loop() {
      if (cancelled) return
      requestAnimationFrame(loop)
      const r = lab.getBoundingClientRect()
      if (still) return
      if (r.bottom <= 0 || r.top > innerHeight) {
        going = false
        T0 = 0
        return
      }
      if (!going && r.top < innerHeight * 0.35 && r.bottom > innerHeight * 0.5) going = true
      const now = performance.now(),
        dt = Math.min(100, now - was)
      was = now
      if (going) T0 = (T0 + dt / 20000) % 1.15
      sm = prog()
      flat()
      draw()
    })()

    return () => {
      cancelled = true
      cleanupFns.forEach((fn) => fn())
    }
  }, [])

  return (
    <section id="lab">
      <div id="stage">
        <div className="copy">
          <h2>{labSection.heading}</h2>
          <ol id="steps">
            {labSection.steps?.map((s, i) => (
              <li key={i}>
                <b>{s.label}</b>
                <span>{s.description}</span>
              </li>
            ))}
          </ol>
        </div>
        <div
          id="gl"
          role="img"
          aria-label="A 3D animation of a crown being scanned, designed, milled from a block and finished"
        ></div>
      </div>
    </section>
  )
}
