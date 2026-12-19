import * as T from 'three'
import { garland } from './pines'
import { PI, tau, group, mesh, ball, ring, dark, gold, light, red, pine, glow, batch, lamp } from './craft'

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

// The shell, masonry, mullions and porch come from village.blend.
// The moving part follows the stone arch, pivoting about its left jamb.
export function chalet(world: T.Scene) {
  const g = group(world, -2.408, 0, -1.783)
  g.rotation.y = 0.63
  const hinge = group(g, -0.398, 0, 1.502)
  const door = group(hinge, 0.398, 0, 0)
  const radius = 0.401
  const back = new T.Shape()
  back.moveTo(-radius, 0.296)
  back.lineTo(radius, 0.296)
  back.absarc(0, 1.32, radius, 0, PI, false)
  back.closePath()
  mesh(g, new T.ShapeGeometry(back), light, 0, 0, 1.445)
  mesh(door, new T.ShapeGeometry(back), dark, 0, 0, -0.022)
  const portal = group(hinge, 0.398, 0, -1.502)
  portal.name = 'Portal'
  wreath(door, 0, 1.252, 0.062, 0.211)
  batch(hinge)
  for (const s of [-1, 1]) {
    glow(g, s * 0.92, 0.337, 2.074, 0.642, 0.73)
    glow(g, s * 0.73, 1.32, 1.74, 0.67, 0.82)
    glow(g, s * 1.17, 1.11, 1.478, 1.78, 0.41, '#ffab53')
    for (let j = 0; j < 8; j++)
      glow(g, s * (j + 0.25) * 0.226, 3.381 - j * 0.191, 1.687, 0.362, 0.28, '#ffc376')
  }
  glow(g, 0, 2.678, 1.468, 1.17, 0.31)
  lamp(g, 0, 1.49, 2.153, 2.18, 2.5, '#ffad63')
  lamp(g, -1.24, 1.2, 1.732, 0.83, 1.971, '#ffbf73')
  lamp(g, 0.036, 2.713, 2.206, 1.891, 2.732, '#ffb469')
  const vapour = [
    [0.976, 4.19, -0.786],
    [-0.699, 4.096, -1.142],
  ].map(([x, y, z]) => {
    const chimney = group(g, x, y, z)
    return Array.from({ length: 19 }, () => glow(chimney, 0, 0, 0, 0.41, 0.2, '#bbbed3'))
  })
  return {
    g,
    hinge,
    tick: (t: number) =>
      vapour.forEach((mist, id) =>
        mist.forEach((s, i) => {
          const u = (t * (0.192 + 0.024 * id) + i / mist.length) % 1
          s.position.set(-u * 0.815 + Math.sin(u * 11 + t + id) * u * 0.254, 0.062 + u * 2.241, -u * 0.37)
          s.scale.setScalar(0.258 + u * 0.91)
          s.material.opacity = 0.41 * (1 - u)
        }),
      ),
  }
}
