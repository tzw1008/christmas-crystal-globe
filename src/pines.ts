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
} from './craft'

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
  const green = new T.Color(festive ? '#16523a' : '#163740'),
    white = new T.Color('#eef6ff')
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
    near = fir(false, true)
  function tree(x: number, z: number, h: number, detail: boolean) {
    const g = group(forest, x, -0.15, z)
    g.rotation.y = rand() * tau
    g.scale.set(h * between(0.64, 0.89), h, h * 0.75)
    mesh(g, detail ? near : far, needles)
    cyl(g, timber, 0, 0.445, 0, 0.027, 0.89, 0.22, 7)
  }
  for (let i = 0; i < 57; i++) {
    const a = between(-1.9, 1.9),
      r = between(9.5, 16)
    const h = between(2.4, 5.72)
    const x = Math.sin(a) * r,
      z = -Math.cos(a) * r
    tree(x, z, x > 3 && x / (6.2 - z) < 0.73 ? h * 0.42 : h, false)
  }
  for (const [x, z, h] of [
    [-5, 0.4, 4.5],
    [-4.8, -2.3, 5.7],
    [-3.7, -4.65, 4.8],
    [-1.5, -5.3, 3.9],
    [0.2, -4.8, 3.1],
    [2.01, -5.42, 3.2],
    [5.95, -2.5, 3.16],
    [5.55, 0.65, 4.4],
    [4.95, 2.1, 2.65],
    [-4.6, 2.7, 2.15],
  ])
    tree(x, z, h, true)
  batch(forest)
}
export function christmasTree(world: T.Scene, indoor = false) {
  const g = group(world, 1.48, 0, 0.18),
    h = 4.88
  mesh(g, fir(true, true, indoor), needles).scale.setScalar(h)
  cyl(g, timber, 0, h * 0.45, 0, 0.14, h * 0.9, 0.16)
  const bulbs = [lit('#ffbb59', 5), lit('#ffe2a0', 5), lit('#ff4216', 3), lit('#ffe4ac', 7)]
  const curve: T.Vector3[] = []
  for (let i = 0; i <= 208; i++) {
    const u = i / 208,
      a = u * tau * 7.25,
      r = 1.5 * (1 - u) + 0.063,
      y = 0.52 + 4.13 * u - 0.09 * Math.sin(4 * a)
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    curve.push(V(x, y, z))
    if (i % 5 === 0) {
      ball(g, i % 10 ? gold : red, x, y - 0.055, z, between(0.065, 0.106))
      cyl(g, gold, x, y + 0.045, z, 0.034, 0.045)
    } else ball(g, bulbs[i % 4], x, y, z, between(0.021, 0.042))
    if (i % 7 === 1) glow(g, x, y, z, 0.68, 0.46)
  }
  rope(g, gold, curve, 0.009, 390)
  const wire: T.Vector3[] = []
  for (let i = 0; i < 274; i++) {
    const u = i / 273,
      a = u * tau * 9.5 + 1,
      r = 1.37 * (1 - u) + 0.106 + 0.052 * Math.sin(a * 5)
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
