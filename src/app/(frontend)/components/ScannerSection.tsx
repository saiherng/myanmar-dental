// @ts-nocheck
// Ported near-verbatim from the original index.html's #scanner script, which
// builds 3D solids from the silhouette/alpha of the sc0-sc3 photos and a
// teeth-texture shader. Left untyped (THREE loaded globally, see layout.tsx)
// for the same reason as LabCrownSection.
'use client'

import { useEffect } from 'react'
import type { Media } from '@/payload-types'
import type { ScannerBlockData } from '@/lib/blockTypes'

function mediaUrl(m: Media | number | null | undefined) {
  return typeof m === 'object' && m?.url ? m.url : ''
}

export default function ScannerSection({ scanner }: { scanner: ScannerBlockData }) {
  useEffect(() => {
    let cancelled = false
    const cleanupFns: Array<() => void> = []

    ;(async () => {
      const sec = document.getElementById('scanner')
      if (
        !sec ||
        !(window as any).THREE ||
        matchMedia('(prefers-reduced-motion:reduce)').matches ||
        innerHeight < (innerWidth > 800 ? 540 : 620)
      )
        return
      const THREE = (window as any).THREE
      const cv = sec.querySelector('canvas')
      let R
      try {
        R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true })
      } catch (e) {
        return
      }
      const imgs = ['sc0', 'sc1', 'sc2', 'sc3', 'scT'].map((i) => document.getElementById(i))
      if (imgs.some((i) => !i)) return
      try {
        await Promise.all(imgs.map((i: any) => i.decode()))
      } catch (e) {
        return
      }
      if (cancelled) return
      R.setPixelRatio(Math.min(2, devicePixelRatio))
      const S = new THREE.Scene(),
        C = new THREE.PerspectiveCamera(28, 1, 0.1, 80)
      C.position.z = 20.05
      S.add(new THREE.HemisphereLight(0xffffff, 0xc8b8ee, 0.84))
      const key = new THREE.DirectionalLight(0xffffff, 0.27)
      key.position.set(-4, 6, 9)
      S.add(key)
      const tex = (i) => {
        const t = new THREE.Texture(i)
        t.minFilter = THREE.LinearFilter
        t.generateMipmaps = false
        t.needsUpdate = true
        return t
      }
      // turn a side-on photo into a solid: each column of the outline becomes a rounded cross-section, with the photo projected on
      function solid(img, L) {
        const W = img.naturalWidth,
          H = img.naturalHeight,
          c = document.createElement('canvas')
        c.width = W
        c.height = H
        const x = c.getContext('2d')
        x.drawImage(img, 0, 0)
        const d = x.getImageData(0, 0, W, H).data,
          N = 180,
          M = 40,
          k = L / W,
          P = [],
          U = [],
          I = []
        let lo = [],
          hi = []
        for (let i = 0; i <= N; i++) {
          const X = Math.round(2 + ((W - 5) * i) / N)
          let a = -1,
            b = -1
          for (let y = 0; y < H; y++)
            if (d[(y * W + X) * 4 + 3] > 150) {
              if (a < 0) a = y
              b = y
            }
          if (a < 0) {
            a = lo[i - 1] ?? H / 2
            b = hi[i - 1] ?? H / 2
          }
          lo.push(a)
          hi.push(b)
        }
        const sm = (v) =>
          v.map((_, i) => {
            let s = 0,
              n = 0
            for (let j = -2; j <= 2; j++)
              if (v[i + j] !== undefined) {
                s += v[i + j]
                n++
              }
            return s / n
          })
        lo = sm(lo)
        hi = sm(hi)
        for (let i = 0; i <= N; i++) {
          const X = 2 + ((W - 5) * i) / N,
            m = (lo[i] + hi[i]) / 2,
            h = Math.max(0.5, (hi[i] - lo[i]) / 2),
            end = Math.min(1, 0.35 + Math.min(i, N - i) / 7)
          for (let j = 0; j <= M; j++) {
            const t = (j / M) * Math.PI * 2,
              cs = Math.cos(t),
              sn = Math.sin(t),
              e = 0.8,
              y = Math.sign(cs) * Math.pow(Math.abs(cs), e) * h * end,
              z = Math.sign(sn) * Math.pow(Math.abs(sn), e) * h * 0.86 * end
            P.push((X - W / 2) * k, (H / 2 - m + y) * k, z * k)
            U.push(X / W, 1 - (m - y * Math.max(0.2, (h - 3) / h)) / H)
          }
        }
        for (let i = 0; i < N; i++)
          for (let j = 0; j < M; j++) {
            const a = i * (M + 1) + j,
              b = a + M + 1
            I.push(a, a + 1, b, b, a + 1, b + 1)
          }
        for (const [r, f] of [
          [0, 1],
          [N, 0],
        ]) {
          const c2 = P.length / 3,
            b = r * (M + 1)
          P.push(P[b * 3], (H / 2 - (lo[r] + hi[r]) / 2) * k, 0)
          U.push(U[b * 2], 1 - (lo[r] + hi[r]) / 2 / H)
          for (let j = 0; j < M; j++) f ? I.push(c2, b + j + 1, b + j) : I.push(c2, b + j, b + j + 1)
        }
        const g = new THREE.BufferGeometry()
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
        g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2))
        g.setIndex(I)
        g.computeVertexNormals()
        return new THREE.Mesh(g, new THREE.MeshPhongMaterial({ map: tex(img), specular: 0x333344, shininess: 40, side: THREE.DoubleSide }))
      }
      const D = Math.PI / 180,
        world = new THREE.Group()
      S.add(world)
      const fan = [
        [-1.4, -2.3, 0.8, 19.1, 6.51],
        [0.06, -0.6, 0.2, 32.3, 6.07],
        [2.16, 0.1, -0.5, 43.5, 7.54],
        [3.27, 1.45, -1.2, 58.3, 5.89],
      ]
      const sc = fan.map((f, i) => {
        const m = solid(imgs[i], f[4])
        m.rotation.order = 'ZYX'
        world.add(m)
        return m
      })
      // teeth: point cloud before the scan reaches them, full detail after, colour map at the end
      const tw = 6.6,
        th = (tw * imgs[4].naturalHeight) / imgs[4].naturalWidth,
        tu = { map: { value: tex(imgs[4]) }, wipe: { value: -0.4 }, glow: { value: 0 }, heat: { value: 0 }, a: { value: 0 } }
      const teeth = new THREE.Mesh(
        new THREE.PlaneGeometry(tw, th),
        new THREE.ShaderMaterial({
          uniforms: tu,
          transparent: true,
          depthWrite: false,
          vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `uniform sampler2D map;uniform float wipe,glow,heat,a;varying vec2 v;
float g(vec2 c,float r){vec2 d=(v-c)*vec2(1.71,1.);return exp(-dot(d,d)/(r*r));}
void main(){vec4 t=texture2D(map,v);vec2 n=vec2(62.,36.),q=(floor(v*n)+.5)/n,f=(fract(v*n)-.5);vec4 c=texture2D(map,q);float dot_=1.-smoothstep(.26,.36,length(f));
vec4 cloud=vec4(c.rgb*vec3(.66,1.,.82),c.a*dot_*.75);float s=1.-smoothstep(wipe-.05,wipe+.05,v.x);vec4 o=mix(cloud,t,s);
float w=exp(-pow((v.x-wipe+.09)/.07,2.)),p=exp(-pow((v.x-wipe)/.07,2.)),r=exp(-pow((v.x-wipe-.09)/.07,2.));
o.rgb+=glow*(vec3(1.)*w*.14+vec3(.45,.3,1.)*p*.6+vec3(1.,.3,.4)*r*.6);
float h=g(vec2(.17,.3),.15)*.95+g(vec2(.38,.5),.1)*.55+g(vec2(.57,.6),.14)*.8+g(vec2(.84,.77),.12)*.6;h=clamp(h,0.,1.);
vec3 m=mix(vec3(.45,.85,.72),vec3(1.,.86,.35),smoothstep(.2,.55,h));m=mix(m,vec3(1.,.36,.36),smoothstep(.6,.92,h));
o.rgb=mix(o.rgb,m*(.35+.75*dot(t.rgb,vec3(.333))),heat*.8);gl_FragColor=vec4(o.rgb,o.a*a);}`,
        }),
      )
      world.add(teeth)
      teeth.renderOrder = 1
      const beam = new THREE.Group()
      world.add(beam)
      const cones = [
        [-0.62, 0xffffff],
        [0, 0x8f6cff],
        [0.62, 0xff5f72],
      ].map(([o, c]) => {
        const g = new THREE.ConeGeometry(0.42, 1, 40, 1, true)
        g.translate(0, -0.5, 0)
        const k = [],
          col = new THREE.Color(c),
          p = g.attributes.position
        for (let i = 0; i < p.count; i++) {
          const f = p.getY(i) > -0.5 ? 1 : 0.12
          k.push(col.r * f, col.g * f, col.b * f)
        }
        g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3))
        const m = new THREE.Mesh(
          g,
          new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0 }),
        )
        m.userData.o = o
        beam.add(m)
        m.renderOrder = 2
        return m
      })
      const cl = (v) => Math.min(1, Math.max(0, v)),
        ez = (v) => {
          v = cl(v)
          return v * v * (3 - 2 * v)
        },
        mx = (a, b, t) => a + (b - a) * t
      // main scanner poses: x, y, z, turn x, turn y, turn z (degrees), size
      const K = [
        [-1.4, -2.3, 0.8, 0, 0, -19.1, 1],
        [0, 0.2, 2, 34, -46, 14, 1.12],
        [1.5, 1.95, 1, 16, -24, 36, 1],
        [3.35, 2.75, 1, 10, -18, 50, 1],
        [1.2, 2.7, -1.2, -20, 36, -10, 0.9],
      ]
      let small = false
      const Ks = [K[0], [0, 0.4, 1.6, 30, -40, 14, 1.12], [1.2, 1.75, 0.8, 16, -20, 28, 1], [3.9, 2, 0.8, 10, -16, 26, 1], [0.9, 2.35, -1.2, -16, 30, -10, 0.85]]
      function pose(p) {
        const q = p * 4,
          i = Math.min(3, Math.floor(q)),
          t = ez((q - i - 0.12) / 0.76),
          k = small ? Ks : K,
          a = k[i],
          b = k[i + 1],
          v = a.map((n, j) => mx(n, b[j], t)),
          m = sc[0]
        if (i === 1) v[3] += Math.sin(t * Math.PI) * -40
        m.position.set(v[0], v[1], v[2])
        m.rotation.set(v[3] * D, v[4] * D, v[5] * D)
        m.scale.setScalar(v[6])
        const go2 = ez((q - 0.1) / 0.85)
        sc.forEach((s, j) => {
          if (!j) return
          const f = fan[j]
          s.visible = go2 < 0.995
          s.position.set(f[0] + go2 * (9 + j * 2), f[1] + go2 * (5 - j), f[2] - go2 * 8)
          s.rotation.set(go2 * -50 * D, go2 * 70 * D, (-f[3] + go2 * 35) * D)
        })
        world.rotation.y = (1 - ez(q / 0.9)) * 0 + mx(-0.5, 0, ez(enter + 0.05)) + Math.sin(p * Math.PI * 2) * 0.06
        world.rotation.x = mx(0.28, 0, ez(enter))
        const T = ez((q - 1.35) / 0.5)
        tu.a.value = T
        teeth.visible = T > 0.01
        const last = ez((q - 3.2) / 0.7)
        teeth.position.set(mx(-0.1, 0, last), mx(-2.2 - (1 - T) * 1.2, -1.2, last), mx(-0.2, 0.8, last))
        teeth.rotation.set(-0.12, mx(-0.1, 0.16, last), 0)
        m.updateMatrix()
        const tip = new THREE.Vector3(-fan[0][4] * 0.455, -0.22, 0).applyMatrix4(m.matrix),
          on = ez((q - 1.75) / 0.25) * (1 - ez((q - 3.05) / 0.2))
        tu.wipe.value =
          q > 3.05
            ? mx((tip.x - teeth.position.x) / tw + 0.5, 1.3, ez((q - 3.02) / 0.2))
            : mx(-0.4, (tip.x - teeth.position.x) / tw + 0.5, ez((q - 1.6) / 0.35))
        tu.glow.value = on
        tu.heat.value = ez((q - 3.45) / 0.45)
        beam.position.copy(tip)
        beam.visible = on > 0.01
        const u = cl((tip.x - teeth.position.x) / tw + 0.5),
          len = Math.max(0.6, tip.y - (teeth.position.y + (u - 0.42) * th * 0.75))
        cones.forEach((c) => {
          c.scale.set(1.15, len, 1.15)
          c.rotation.z = Math.atan2(c.userData.o, len)
          c.material.opacity = on * 0.62
        })
      }
      const pan = sec.querySelectorAll('.sc-panels>div'),
        but = sec.querySelectorAll('.sc-nav button')
      let cur = 0,
        want = 0,
        enter = 0,
        now = -1,
        ne = 0
      function read() {
        const r = sec.getBoundingClientRect(),
          H = innerHeight
        want = cl(-r.top / (r.height - H))
        ne = cl((H - r.top) / H)
        const i = Math.round(want * 4)
        if (i !== now) {
          now = i
          pan.forEach((e, j) => e.classList.toggle('on', j === i))
          but.forEach((e, j) => e.setAttribute('aria-current', String(j === i)))
        }
        return r.bottom > 0 && r.top < H
      }
      const navClick = (b, i) => () =>
        scrollTo({ top: scrollY + sec.getBoundingClientRect().top + ((sec as HTMLElement).offsetHeight - innerHeight) * (i / 4) })
      const navHandlers: Array<[Element, () => void]> = []
      but.forEach((b, i) => {
        const h = navClick(b, i)
        b.addEventListener('click', h)
        navHandlers.push([b, h])
      })
      cleanupFns.push(() => navHandlers.forEach(([b, h]) => b.removeEventListener('click', h)))
      function size() {
        const w = cv.clientWidth,
          h = cv.clientHeight
        if (!w) return
        R.setSize(w, h, false)
        C.aspect = w / h
        C.updateProjectionMatrix()
        const V = (10 * (w > 1364 ? w * 0.7 + 409 : w)) / h
        small = innerWidth <= 800
        const all = (q, f) => [...sec.querySelectorAll(q)].map(f)
        ;(sec as HTMLElement).style.setProperty('--foot', sec.querySelector('.sc-foot').offsetHeight + 'px')
        pan.forEach((e) => {
          const t = e.querySelector('.ttl')
          e.style.setProperty('--t', t.offsetTop + t.offsetHeight + 'px')
        })
        const top = Math.max(...all('.ttl', (e) => e.offsetTop + e.offsetHeight)) - (innerWidth > 800 ? 46 : 2),
          room = (Math.min(...all('.bod', (e) => e.offsetTop)) - top) / h * 10,
          s = small ? Math.min(V / 10, room / 7.9) : Math.min((V * 0.56) / 10.2, 0.88)
        world.scale.setScalar(s)
        world.position.set(small ? 0 : V * 0.205, small ? 5 - (top / h) * 10 - room + 4 * s : 0.1, 0)
        kick = 1
      }
      let kick = 1,
        run = false
      function frame() {
        if (cancelled) return
        const vis = read()
        if (!vis) {
          run = false
          return
        }
        const a = want - cur,
          b = ne - enter
        if (Math.abs(a) > 0.0004 || Math.abs(b) > 0.002 || kick) {
          cur += a * 0.13
          enter += b * 0.15
          if (kick) {
            kick = 0
          }
          pose(cur)
          R.render(S, C)
          requestAnimationFrame(frame)
        } else run = false
      }
      const goFrame = () => {
        if (!run) {
          run = true
          requestAnimationFrame(frame)
        }
      }
      sec.classList.add('live')
      cleanupFns.push(() => sec.classList.remove('live'))
      dispatchEvent(new Event('resize'))
      size()
      ;(document as any).fonts &&
        (document as any).fonts.ready.then(() => {
          if (cancelled) return
          size()
          goFrame()
        })
      const onResize = () => {
        size()
        goFrame()
      }
      addEventListener('resize', onResize)
      addEventListener('scroll', goFrame, { passive: true })
      cleanupFns.push(() => {
        removeEventListener('resize', onResize)
        removeEventListener('scroll', goFrame)
      })
      goFrame()
    })()

    return () => {
      cancelled = true
      cleanupFns.forEach((fn) => fn())
    }
  }, [])

  const panels = scanner.panels ?? []

  return (
    <section id="scanner">
      <div className="sc-stage">
        <canvas aria-hidden="true"></canvas>
        <div className="sc-copy">
          <div className="sc-panels">
            {panels.map((panel, i) => (
              <div key={i} className={i === 0 ? 'on' : undefined}>
                {i === 0 ? <h2 className="ttl">{panel.title}</h2> : <h3 className="ttl">{panel.title}</h3>}
                <div className="bod">
                  {i === 0 && (
                    <img
                      className="sc-still"
                      id="sc0"
                      src={mediaUrl(scanner.photo1)}
                      alt="3Shape TRIOS 6 wireless intraoral scanner"
                    />
                  )}
                  {panel.body && <p>{panel.body}</p>}
                  {panel.bullets && panel.bullets.length > 0 && (
                    <ul>
                      {panel.bullets.map((b, j) => (
                        <li key={j} style={{ ['--dot' as any]: b.dotColor }}>
                          <b>{b.label}</b> {b.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="sc-foot">
            <div className="sc-nav" role="group" aria-label="Scanner features">
              {panels.map((p, i) => (
                <button key={i} type="button" aria-current={i === 0}>
                  {p.navLabel}
                </button>
              ))}
            </div>
            <p className="sc-note">{scanner.disclaimer}</p>
            <a className="btn" href={scanner.ctaHref || '#contact'}>
              {scanner.ctaLabel}
            </a>
          </div>
        </div>
        <div hidden>
          <img id="sc1" src={mediaUrl(scanner.photo2)} alt="" />
          <img id="sc2" src={mediaUrl(scanner.photo3)} alt="" />
          <img id="sc3" src={mediaUrl(scanner.photo4)} alt="" />
          <img id="scT" src={mediaUrl(scanner.teethTexture)} alt="" />
        </div>
      </div>
    </section>
  )
}
