import * as T from 'three'
import { garland } from './pines'
import {
  V,
  rand,
  between,
  PI,
  tau,
  group,
  mesh,
  box,
  cyl,
  stick,
  ball,
  ring,
  timber,
  snow,
  dark,
  gold,
  light,
  red,
  pine,
  surface,
  glow,
  batch,
  paint,
} from './craft'
const plaster = surface('#e3bba0'),
  oak = surface('#69321f'),
  stone = surface('#83716c')
const glass = new T.MeshBasicMaterial({
  map: paint(128, 128, (c) => {
    const grad = c.createRadialGradient(64, 87, 2, 64, 68, 87)
    grad.addColorStop(0, '#ffedb0')
    grad.addColorStop(0.6, '#ffb84b')
    grad.addColorStop(1, '#ca5523')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
    // Small candlelit silhouettes behind the mullions.
    c.fillStyle = '#a8512b'
    for (const [x, y, h] of [
      [29, 119, 26],
      [92, 118, 18],
      [102, 118, 28],
    ]) {
      c.fillRect(x - 4, y - h, 8, h)
      c.fillStyle = '#fff2ab'
      c.beginPath()
      c.ellipse(x, y - h - 5, 2.5, 5, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#a8512b'
    }
    c.fillRect(0, 117, 128, 11)
    c.fillStyle = '#a4412a'
    for (let i = 0; i < 2; i++) {
      c.beginPath()
      c.moveTo(i * 128, 0)
      c.lineTo(i * 128, 128)
      c.quadraticCurveTo(64 + (i ? 1 : -1) * 35, 93, i * 128, 64)
      c.lineTo(i ? 85 : 43, 0)
      c.fill()
    }
  }),
  color: new T.Color(1.9, 1.65, 1.43),
})
function windowPane(p: T.Group, x: number, y: number, z: number, w: number, h: number, angle = 0) {
  const g = group(p, x, y, z)
  g.rotation.y = angle
  box(g, oak, 0, 0, 0, w + 0.16, h + 0.15, 0.126, true)
  box(g, glass, 0, 0, 0.07, w, h, 0.036)
  for (const s of [-1, 1]) {
    box(g, timber, s * (w / 2 + 0.035), 0, 0.095, 0.07, h + 0.13, 0.075)
    box(g, timber, 0, (s * h) / 2, 0.089, w + 0.18, 0.066, 0.086)
  }
  box(g, timber, 0, 0, 0.097, 0.046, h, 0.04)
  box(g, timber, 0, 0.035, 0.097, w, 0.045, 0.04)
  box(g, snow, 0, -h / 2 + 0.018, 0.166, w + 0.24, 0.082, 0.174, true)
  for (let i = 0; i < 8; i++)
    ball(g, snow, ((i - 3.5) * w) / 7, -h / 2 + 0.04, 0.2, 0.082, between(0.03, 0.073), 0.074)
  glow(g, 0, 0, 0.14, w * 2.8, 0.38)
}
function wreath(g: T.Group, x: number, y: number, z: number, r: number) {
  const a = group(g, x, y, z)
  garland(group(a, 0, 0, r * 0.17), r)
  ring(a, pine, 0, 0, 0, r, r * 0.21)
  for (let i = 0; i < 32; i++) {
    const b = (i * tau) / 32,
      px = Math.cos(b) * r,
      py = Math.sin(b) * r
    ball(a, pine, px, py, 0.01, r * 0.29, r * 0.25, r * 0.24)
    if (i % 3 === 1) ball(a, i % 2 ? red : gold, px, py, r * 0.21, r * 0.14)
  }
  for (const s of [-1, 1]) ball(a, red, s * 0.068, r, 0.084, 0.082, 0.051, 0.021).rotation.z = s * 0.34
}
function roof(g: T.Group, w: number, rise: number, depth: number, y: number, z: number) {
  const tri = new T.Shape()
  tri.moveTo(-w, 0)
  tri.lineTo(0, rise)
  tri.lineTo(w, 0)
  mesh(g, new T.ExtrudeGeometry(tri, { depth, bevelEnabled: false }), plaster, 0, y, z - depth / 2)
  const len = Math.hypot(w, rise),
    angle = Math.atan2(rise, w)
  for (const s of [-1, 1]) {
    const a = group(g, (s * w) / 2, y + rise / 2, z)
    a.rotation.z = -s * angle
    box(a, oak, 0, 0, 0, len + 0.53, 0.2, depth + 0.72, true)
    box(a, snow, 0, 0.139, 0, len + 0.54, 0.225, depth + 0.72, true)
    for (const side of [-1, 1]) {
      const front = side * (depth / 2 + 0.35)
      box(a, timber, 0, -0.031, front, len + 0.55, 0.18, 0.135, true)
      for (let i = 0; i < 20; i++) {
        const x = (i / 19 - 0.5) * (len + 0.4)
        if (side < 0 || w < 0.6)
          ball(a, snow, x, 0.143, front, 0.122, between(0.065, 0.119), between(0.06, 0.129))
        if (i % 2 === 0 && side > 0) {
          ball(a, light, x, -0.112, front + 0.082, 0.033)
          if (i % 4 === 0) glow(a, x, -0.114, front + 0.11, 0.54, 0.36)
        }
        if (rand() < 0.26) cyl(a, snow, x, 0.02, front + 0.048, 0.008, between(0.14, 0.31), 4, 6)
      }
    }
    for (let i = 0; i < 19; i++)
      ball(
        a,
        snow,
        s * (len / 2 + 0.2),
        0.096,
        (i / 18 - 0.5) * (depth + 0.5),
        0.128,
        between(0.09, 0.167),
        0.172,
      )
  }
  box(g, snow, 0, y + rise + 0.176, z, 0.4, 0.226, depth + 0.78, true)
}
export function chalet(world: T.Scene) {
  const g = group(world, -2.02, 0, -1.06)
  g.rotation.y = 0.16
  box(g, plaster, 0, 1.02, 0, 3.55, 2, 2.35)
  for (let i = 0; i < 14; i++) box(g, timber, 0, 0.5 + i * 0.108, 1.17, 3.57, 0.104, 0.064, true)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = s * (0.13 + i * 0.201)
      for (let j = 0; j < 3; j++) box(g, stone, x, 0.06 + j * 0.14, 1.2, 0.195, 0.138, 0.176, true)
    }
    for (const z of [-1.19, 1.19]) box(g, oak, 1.73 * s, 1.04, z, 0.18, 2.06, 0.18)
    for (const z of [-0.59, 0.58]) windowPane(g, s * 1.78, 1.13, z, 0.62, 0.78, (s * PI) / 2)
    windowPane(g, s * 1.19, 1.09, 1.224, 0.652, 0.84)
    windowPane(g, s * 1.04, 1.1, -1.19, 0.64, 0.84, PI)
  }
  roof(g, 1.8, 1.69, 2.41, 1.98, 0)
  for (const s of [-1, 1]) {
    box(g, oak, 0, 2.055, s * 1.24, 3.46, 0.14, 0.15)
    for (const x of [-0.49, 0, 0.49]) box(g, timber, x, 2.65, s * 1.237, 0.095, x === 0 ? 1.89 : 1.08, 0.118)
  }
  windowPane(g, 0, 2.68, 1.29, 0.6, 0.63)
  windowPane(g, 0, 2.68, -1.29, 0.6, 0.63, PI)
  // Fir garland and berries along the gable
  for (const s of [-1, 1])
    for (let i = 0; i < 44; i++) {
      const u = i / 43,
        x = s * (1.78 * u),
        y = 3.56 - 1.684 * u
      ball(g, pine, x, y, 1.533, 0.094, 0.061, 0.077).rotation.z = -s * 0.765
      if (i % 4 === 0) ball(g, i % 8 ? gold : red, x, y, 1.616, 0.039)
    }
  // Recessed entry, pitched porch and timber braces
  box(g, oak, 0, 1, 1.287, 1.08, 1.9, 0.22, true)
  const hinge = new T.Group()
  hinge.position.set(-0.423, 0, 1.413)
  const door = group(hinge, 0.423, 0, -1.413)
  box(g, light, 0, 1, 1.398, 0.822, 1.515, 0.006)
  for (let i = 0; i < 9; i++) box(door, timber, (i - 4) * 0.094, 1, 1.413, 0.091, 1.54, 0.08, true)
  for (const y of [0.56, 1.37]) box(door, dark, -0.29, y, 1.46, 0.27, 0.042, 0.03)
  ball(door, gold, 0.285, 0.898, 1.5, 0.064)
  wreath(door, 0, 1.265, 1.485, 0.226)
  for (let i = 0; i < 3; i++) {
    box(g, stone, 0, 0.047 + i * 0.107, 1.745 - i * 0.107, 1.59 - i * 0.12, 0.135, 0.92 - i * 0.17, true)
    box(g, snow, 0, 0.116 + i * 0.107, 2.13 - i * 0.19, 1.59 - i * 0.12, 0.043, 0.158, true)
  }
  for (const s of [-1, 1]) {
    box(g, oak, s * 0.59, 1.04, 1.82, 0.1, 1.74, 0.1)
    stick(g, timber, V(s * 0.59, 1.44, 1.82), V(s * 0.2, 1.96, 1.82), 0.061)
    cyl(g, dark, s * 0.7, 1.34, 1.5, 0.107, 0.3, 0.88, 6)
    cyl(g, light, s * 0.7, 1.34, 1.5, 0.111, 0.216, 0.91, 6)
    glow(g, s * 0.7, 1.34, 1.635, 0.76, 0.9)
  }
  roof(g, 0.68, 0.465, 0.483, 1.85, 1.56)
  // A small side dormer
  const dormer = group(g, -1.25, 2.64, 0)
  dormer.rotation.y = -PI / 2
  box(dormer, plaster, 0, 0, 0, 0.91, 0.83, 0.77)
  roof(dormer, 0.46, 0.46, 0.77, 0.385, 0)
  windowPane(dormer, 0, 0.062, 0.397, 0.42, 0.445)
  const chimney = group(g, 0.94, 3.21, -0.46)
  box(chimney, stone, 0, 0, 0, 0.413, 1.49, 0.474)
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 2; i++)
      box(chimney, timber, (i - 0.5) * 0.212, j * 0.136 - 0.236, 0.23, 0.207, 0.129, 0.061, true)
  box(chimney, oak, 0, 0.703, 0, 0.53, 0.144, 0.58, true)
  box(chimney, snow, 0, 0.81, 0, 0.557, 0.107, 0.59, true)
  box(chimney, dark, 0, 0.852, 0, 0.321, 0.05, 0.342)
  for (let i = 0; i < 10; i++) {
    const a = cyl(
      g,
      timber,
      -1.67 + (i % 4) * 0.18,
      0.12 + Math.floor(i / 4) * 0.177,
      1.55,
      0.095,
      0.567,
      1,
      9,
    )
    a.rotation.x = PI / 2
  }
  batch(g)
  batch(hinge)
  g.add(hinge)
  const mist = Array.from({ length: 18 }, () => glow(chimney, 0, 0, 0, 0.5, 0.15, '#aab9db'))
  return {
    g,
    hinge,
    tick: (t: number) =>
      mist.forEach((s, i) => {
        const u = (t * 0.187 + i / mist.length) % 1
        s.position.set(-u * 0.85 + Math.sin(u * 10 + t) * u * 0.235, 0.87 + u * 2.8, -0.55 * u)
        s.scale.setScalar(0.37 + u * 1.51)
        s.material.opacity = 0.52 * (1 - u)
      }),
  }
}
