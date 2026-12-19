import * as T from 'three'
import {
  rand,
  between,
  tau,
  V,
  group,
  mesh,
  ball,
  star,
  cyl,
  timber,
  red,
  gold,
  lit,
  glow,
  rope,
  batch,
  paint,
  snow,
} from './craft'

import { load } from './models'

let prototype: T.Group | undefined
let forestModel: T.Group
// One anti-aliased cutout is shared by all the crossed twig sprays. Its
// generated needles keep the silhouette airy even when viewed from the side.
export async function prepareSpruce(small: boolean) {
  const model = await load('spruce.glb.gz')
  const tips = paint(256, 512, (c) => {
    let seed = 1225
    function jitter() {
      seed = Math.imul(48271, seed) >>> 0
      return seed / 4294967296
    }
    function blade(x: number, y: number, X: number, Y: number, w: number, hue: string) {
      c.fillStyle = hue
      c.beginPath()
      c.moveTo(x - w, y)
      c.lineTo(x + w, y)
      c.quadraticCurveTo(0.5 * (x + X) + w, 0.5 * (y + Y), X, Y)
      c.quadraticCurveTo(0.5 * (x + X) - w, 0.5 * (y + Y) + w, x - w, y)
      c.fill()
    }
    function twig(x: number, y: number, X: number, Y: number, k: number) {
      blade(x, y, X, Y, k * 8, '#624d26')
      for (let i = 0; i < 70; i++) {
        const f = i / 71
        const a = x + (X - x) * f,
          b = y + (Y - y) * f
        const l = (0.62 + 0.44 * jitter()) * k * (1.13 - 0.49 * f)
        const side = (i % 2 ? 1 : -1) * l
        const g = 21 + Math.floor(21 * jitter() + f * 8)
        blade(
          a,
          b,
          a + (X - x) * 0.184 + side * (12 + 27 * jitter()),
          b - (22 + 42 * jitter()) * l,
          3.3 * k,
          'hsl(' + (115 + jitter() * 45) + ' 43% ' + g + '%)',
        )
      }
    }
    for (let j = 0; j < 12; j++) {
      const y = 501 - j * 31
      for (const s of [-1, 1]) twig(128, y, 128 + s * (83 - j * 3), y - 81 - 45 * jitter(), 0.91)
    }
    twig(128, 512, 128, 36, 1.15)
  })
  tips.anisotropy = 2
  const green = new T.MeshStandardMaterial({
    map: tips,
    side: T.DoubleSide,
    alphaTest: 0.31,
    roughness: 0.87,
  })
  const snowLod = new Map<string, T.BufferGeometry>()
  for (const o of [...model.children])
    if (o instanceof T.Mesh) {
      if (o.name.startsWith('Distant')) {
        snowLod.set(o.name.slice(7), o.geometry)
        o.removeFromParent()
        continue
      }
      o.material = o.material.name === 'Spruce' ? green : snow
      o.castShadow = o.receiveShadow = true
    }
  prototype = model
  forestModel = model.clone()
  const lower = new Map<T.BufferGeometry, T.BufferGeometry>()
  const firMaterial = green.clone()
  firMaterial.color.set('#82a7ae')
  const powder = snow.clone()
  powder.color.set('#c3d8ee')
  for (const branch of forestModel.children)
    if (branch instanceof T.Mesh) {
      const original = branch.geometry as T.BufferGeometry
      const isSpray = branch.material === green
      branch.material = isSpray ? firMaterial : powder
      let geo = lower.get(original)
      if (!geo) {
        geo = isSpray ? original.clone() : (snowLod.get(branch.name.replace(/[0-9]+$/, '')) ?? original)
        // Thin the needle sprays and use seven-sided caps at forest scale.
        if (isSpray && original.index) {
          const tris = Array.from(original.index.array)
          geo.setIndex(tris.filter((_, i) => Math.floor(i / 12) % (small ? 3 : 2) === 0))
        }
        lower.set(original, geo)
      }
      branch.geometry = geo
    }
}

function plant(parent: T.Group, indoor = false, forest = false) {
  if (!prototype) return
  const crown = group(parent)
  if (forest) crown.scale.set(0.204, 0.216, 0.204)
  for (const o of (forest ? forestModel : prototype).children) {
    if (!(o instanceof T.Mesh)) continue
    if (o.material === snow && indoor) continue

    crown.add(o.clone())
  }
}

// Each whorl has asymmetric boughs, a draped snow surface and a fringe of needles.
function fir(festive: boolean, near: boolean, indoor = false) {
  const verts: number[] = [],
    colors: number[] = [],
    idx: number[] = []
  const vertex = (p: T.Vector3, c: T.Color) => {
    verts.push(p.x, p.y, p.z)
    colors.push(c.r, c.g, c.b)
    return verts.length / 3 - 1
  }
  const green = new T.Color(festive ? '#16523a' : '#557489'),
    white = new T.Color(near ? '#eef6ff' : '#c5d9ef')
  const tiers = festive ? 10 : near ? 11 : 8
  for (let l = 0; l < tiers; l++) {
    const f = l / tiers,
      count = Math.round((1 - 0.52 * f) * (festive ? 18 : near ? 12 : 8)),
      start = rand() * tau
    for (let j = 0; j < count; j++) {
      const a = start + ((j + rand() * 0.18) * tau) / count,
        r = (1 - f) * between(0.266, 0.346),
        y = 0.12 + 0.85 * f + between(-0.018, 0.018)
      const point = (u: number, w: number, h: number) => {
        const d = r * u,
          b = w * (0.029 + 0.046 * (1 - f)) * Math.sin(0.07 + u * 2.94)
        return V(
          Math.sin(a) * d + Math.cos(a) * b,
          y +
            0.092 * (1 - u) * (1 - 0.5 * f) +
            r * (0.094 * Math.sin(u * 5) - 0.128 * u) +
            h * (0.014 + 0.031 * (1 - f)) * Math.sin(0.28 + u * 2.72),
          Math.cos(a) * d - Math.sin(a) * b,
        )
      }
      const tone = green.clone().multiplyScalar(between(0.48, 1.4))
      const steps = near ? 7 : 4,
        seg = near ? 8 : 5
      for (let s = 0; s < 2; s++) {
        if (s && (indoor || rand() < (festive ? 0.44 : 0.18))) continue
        const base = verts.length / 3,
          k = between(0.78, 1.03)
        for (let i = 0; i <= steps; i++) {
          const u = i / steps
          for (let q = 0; q < seg; q++) {
            const ang = (q * tau) / seg,
              co = Math.cos(ang),
              si = Math.sin(ang)
            const p = point(
              u * (s ? k : 1),
              co * (s ? 0.7 : between(0.75, 1.32)),
              s ? 0.55 + 0.51 * si + rand() * 0.165 : si * 0.72,
            )
            const c = (s ? white : tone).clone().multiplyScalar((0.46 + 0.54 * u) * (0.8 + 0.2 * si))
            vertex(p, c)
            if (i > 0) {
              const a = base + (i - 1) * seg + q,
                b = base + (i - 1) * seg + ((q + 1) % seg)
              idx.push(a, b, a + seg, b, b + seg, a + seg)
            }
          }
        }
      }
      for (let n = 0; n < (festive ? 220 : near ? 38 : 0); n++) {
        const u = rand() * 0.9 + 0.05,
          w = between(-1.18, 1.18),
          h = between(-0.65, 0.5),
          c = tone.clone().multiplyScalar(between(0.35, 1.65))
        const i = vertex(point(u, w, h), c)
        vertex(point(u + 0.042, w + 0.09, h - 0.18), c)
        vertex(point(u + between(0.045, 0.17), w * 1.55, h - between(0.12, 0.6)), c)
        idx.push(i, i + 1, i + 2)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}
const needles = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.9 })
export function woods(world: T.Scene) {
  const forest = group(world)
  const far = fir(false, false),
    near = prototype ? far : fir(false, true)
  function tree(x: number, z: number, h: number, detail: boolean) {
    const g = group(forest, x, -0.15, z)
    g.rotation.y = rand() * tau
    g.scale.set(h * between(0.64, 0.89), h, h * 0.75)
    if (detail && prototype) plant(g, false, true)
    else mesh(g, detail ? near : far, needles)
    cyl(g, timber, 0, 0.494, 0, 0.031, 0.988, 0.127, 7)
  }
  for (let i = 0; i < 57; i++) {
    const a = between(-1.9, 1.9),
      r = between(9.5, 16)
    const h = between(2.4, 5.72)
    const x = Math.sin(a) * r,
      z = -Math.cos(a) * r
    tree(x, z, x > 3 ? h * 1.21 : h, false)
  }
  for (const [x, z, h] of [
    [-5, 0.4, 4.5],
    [-4.8, -2.3, 5.7],
    [-3.7, -4.65, 4.8],
    [-1.5, -5.3, 3.9],
    [0.2, -4.8, 3.1],
    [2.01, -5.42, 3.2],
    [5.95, -2.5, 3.16],
    [6.523, -1.07, 5.746],
    [6.81, 2.14, 3.17],
    [3.781, -4.64, 3.42],
    [5.786, -4.197, 5.34],
    [7.177, -3.863, 5.8],
    [-6.179, -3.144, 6.54],
    [-5.486, 1.941, 4.87],
    [1.01, -6.02, 4.44],
    [-4.619, 2.669, 3.496],
  ])
    tree(x, z, h, true)
  batch(forest)
}
export function christmasTree(world: T.Scene, indoor = false) {
  const g = group(world, 1.48, 0, 0.18),
    h = 4.88
  if (prototype) plant(g, indoor)
  else mesh(g, fir(true, true, indoor), needles).scale.setScalar(h)
  cyl(g, timber, 0, h * 0.491, 0, 0.14, h * 0.982, 0.16)
  const bulbs = [lit('#ffbb59', 5), lit('#ffe2a0', 5), lit('#ff4216', 3), lit('#ffe4ac', 7)]
  const curve: T.Vector3[] = []
  for (let i = 0; i <= 208; i++) {
    const u = i / 208,
      a = u * tau * 7.25,
      r = 1.5 * (1 - u) + 0.085 + 0.029 * Math.sin(3 * a),
      y = 0.52 + 4.13 * u - 0.09 * Math.sin(4 * a)
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    curve.push(V(x, y, z))
    if (i % 5 === 0) {
      ball(g, i % 10 ? gold : red, x, y - 0.055, z, between(0.08, 0.125))
      cyl(g, gold, x, y + 0.045, z, 0.034, 0.045)
    } else ball(g, bulbs[i % 4], x, y, z, between(0.021, 0.042))
    if (i % 7 === 1) glow(g, x, y, z, 0.66, 0.58)
  }
  rope(g, gold, curve, 0.009, 390)
  const wire: T.Vector3[] = []
  for (let i = 0; i < 274; i++) {
    const u = i / 273,
      a = u * tau * 9.5 + 1,
      r = 1.44 * (1 - u) + 0.115 + 0.052 * Math.sin(a * 5)
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      y = 0.643 + u * 3.88 + 0.091 * Math.cos(a * 2)
    wire.push(V(x, y, z))
    ball(g, bulbs[i % 2], x, y, z, 0.021)
  }
  rope(g, gold, wire, 0.005, 367)
  const palette = ['#ffbb59', '#ffe2a0', '#ff4216', '#ffe4ac'].map((c) => new T.Color(c))
  const top = star(g, 0, 4.93, 0, 0.396)
  batch(g)
  return {
    g,
    tick: (t: number) => {
      top.rotation.y = Math.sin(t * 0.83) * 0.4
      bulbs.forEach((b, i) =>
        b.color.copy(palette[i]).multiplyScalar(3.55 + 2.35 * Math.sin(t * 2.6 + i * 2.2)),
      )
    },
  }
}

// Link the same Nordmann sprays into the two wreaths and the mantel swag.
export function garland(root: T.Group, radius: number, swag = false) {
  const branch = prototype?.children.find((o) => o instanceof T.Mesh && o.material !== snow)
  if (!(branch instanceof T.Mesh)) return
  const n = swag ? 55 : 48
  const g = group(root)
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n
    const x = swag ? (i / (n - 1) - 0.5) * 3.26 : radius * Math.cos(a)
    const y = swag ? -0.124 * Math.sin(3.7 * x) ** 2 : radius * Math.sin(a)
    const o = branch.clone()
    o.position.set(x, y, 0)
    o.rotation.set(-0.12, Math.PI * 0.5, 0)
    o.rotateOnWorldAxis(V(0, 0, 1), (swag ? 0 : a + Math.PI * 0.5) + 0.66 * Math.sin(2.4 * i))
    o.scale.setScalar(radius * (0.51 + 0.091 * Math.cos(i * 3.1)))
    g.add(o)
  }
  batch(g)
}
