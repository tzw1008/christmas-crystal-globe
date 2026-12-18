import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export const PI = Math.PI,
  tau = 2 * PI
let seed = 12252026
export function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const between = (a: number, b: number) => a + (b - a) * rand()
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const clamp = T.MathUtils.clamp
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function surface(color: string, metalness = 0, roughness = 0.76, map: T.Texture | null = null) {
  return new T.MeshStandardMaterial({ color, metalness, roughness, map })
}
export const lit = (color: string, power = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) })
export const snow = surface('#edf5ff', 0.02, 0.84),
  dark = surface('#291920'),
  pine = surface('#123f36'),
  red = surface('#b11021', 0.17, 0.38),
  gold = surface('#ffbd55', 0.7, 0.28)
export const flame = lit('#ffb358', 3.6),
  light = lit('#ffd89a', 6)
export const timber = surface(
  '#996045',
  0,
  0.68,
  paint(256, 128, (c) => {
    c.fillStyle = '#f0e6dd'
    c.fillRect(0, 0, 256, 128)
    for (let i = 0; i < 400; i++) {
      const y = rand() * 128
      c.strokeStyle = 'rgba(68,24,6,' + rand() * 0.32 + ')'
      c.beginPath()
      c.moveTo(0, y)
      c.bezierCurveTo(85, y - 4, 140, y + 5, 256, y)
      c.stroke()
    }
  }),
)
export function group(p: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  p.add(g)
  g.position.set(x, y, z)
  return g
}
type Mat = T.Material
const unit = new T.BoxGeometry(),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.095),
  orb = new T.SphereGeometry(1, 16, 12),
  bead = new T.SphereGeometry(1, 8, 6)
export function mesh(p: T.Object3D, geo: T.BufferGeometry, m: Mat, x = 0, y = 0, z = 0) {
  const a = new T.Mesh(geo, m)
  a.position.set(x, y, z)
  a.castShadow = !(m instanceof T.MeshBasicMaterial)
  a.receiveShadow = true
  p.add(a)
  return a
}
export function box(
  p: T.Object3D,
  m: Mat,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = false,
) {
  const a = mesh(p, r ? round : unit, m, x, y, z)
  a.scale.set(w, h, d)
  return a
}
export function ball(p: T.Object3D, m: Mat, x: number, y: number, z: number, w: number, h = w, d = w) {
  const a = mesh(p, w < 0.112 ? bead : orb, m, x, y, z)
  a.scale.set(w, h, d)
  return a
}
const cylinders = new Map<string, T.CylinderGeometry>()
export function cyl(
  p: T.Object3D,
  m: Mat,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  t = 1,
  n = 20,
) {
  const key = t + '-' + n
  if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(t, 1, 1, n))
  const a = mesh(p, cylinders.get(key)!, m, x, y, z)
  a.scale.set(r, h, r)
  return a
}
export function stick(p: T.Object3D, m: Mat, a: T.Vector3, b: T.Vector3, r: number, t = 1) {
  const mid = a.clone().lerp(b, 0.5),
    o = cyl(p, m, mid.x, mid.y, mid.z, r, a.distanceTo(b), t, 8)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  return o
}
export function rope(p: T.Object3D, m: Mat, points: T.Vector3[], r: number, n = 32) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points), n, r, 6), m)
}
export function ring(p: T.Object3D, m: Mat, x: number, y: number, z: number, r: number, d: number) {
  return mesh(p, new T.TorusGeometry(r, d, 10, 48), m, x, y, z)
}
// Batch repeated parts in the local coordinates of each separately selectable model.
export function batch(root: T.Group) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map<string, T.Mesh[]>()
  root.traverse((o) => {
    if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh || o.material.transparent) return
    const key = o.geometry.id + '-' + o.material.id
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key)!.push(o)
  })
  for (const list of sets.values()) {
    if (list.length < 2) continue
    const m = list[0],
      b = new T.InstancedMesh(m.geometry, m.material, list.length)
    b.castShadow = m.castShadow
    b.receiveShadow = true
    list.forEach((o, i) => {
      b.setMatrixAt(i, inv.clone().multiply(o.matrixWorld))
      o.removeFromParent()
    })
    root.add(b)
  }
}
const halo = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [r, a] of [
    [0, 1],
    [0.075, 0.72],
    [0.2, 0.27],
    [0.42, 0.1],
    [1, 0],
  ])
    g.addColorStop(r, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
export function glow(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  size: number,
  opacity = 0.55,
  color = '#ff923c',
) {
  const a = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  )
  a.position.set(x, y, z)
  a.scale.setScalar(size)
  p.add(a)
  return a
}
export function lamp(
  p: T.Object3D,
  x: number,
  y: number,
  z: number,
  power: number,
  reach: number,
  color = '#ff9c44',
) {
  const l = new T.PointLight(color, power, reach, 1.7)
  l.position.set(x, y, z)
  p.add(l)
  return l
}
export function star(p: T.Object3D, x: number, y: number, z: number, size: number) {
  const g = group(p, x, y, z),
    v: number[] = []
  for (let i = 0; i < 10; i++) {
    const pt = (j: number) => [
      Math.sin((j * PI) / 5) * (j % 2 ? 0.44 : 1),
      Math.cos((j * PI) / 5) * (j % 2 ? 0.44 : 1),
      0,
    ]
    for (const s of [-1, 1]) v.push(0, 0, 0.25 * s, ...pt(i), ...pt(i + 1))
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.computeVertexNormals()
  const m = surface('#ffbd51', 0.4, 0.35)
  m.emissive.set('#ff9c28').multiplyScalar(1.65)
  m.side = T.DoubleSide
  mesh(g, geo, m)
  g.add(
    new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: new T.Color(7, 5, 2) })),
  )
  glow(g, 0, 0, 0.27, 6, 0.65)
  g.scale.setScalar(size)
  return g
}
