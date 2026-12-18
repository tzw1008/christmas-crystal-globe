import * as T from 'three'
import {
  V,
  PI,
  rand,
  between,
  group,
  mesh,
  box,
  cyl,
  stick,
  ball,
  ring,
  rope,
  timber,
  snow,
  dark,
  gold,
  light,
  red,
  surface,
  glow,
  batch,
  lamp,
  paint,
} from './craft'

export function snowman(world: T.Scene) {
  const g = group(world, -1.68, -0.034, 3.02)
  g.rotation.y = 0.38
  ball(g, snow, 0, 0.35, 0, 0.411, 0.405, 0.39)
  ball(g, snow, 0, 0.93, 0, 0.303, 0.293, 0.296)
  const hat = group(g, -0.034, 1.104, 0)
  hat.rotation.z = 0.236
  cyl(hat, dark, 0, 0.19, 0, 0.224, 0.35, 1.13)
  cyl(hat, red, 0, 0.094, 0, 0.236, 0.11, 1.03)
  cyl(hat, dark, 0, 0, 0, 0.349, 0.055)
  ball(hat, snow, 0, 0.363, 0, 0.261, 0.052, 0.258)
  ring(g, red, 0, 0.699, 0, 0.247, 0.064).rotation.x = PI / 2
  rope(
    g,
    red,
    [V(0.1, 0.709, 0.228), V(0.158, 0.571, 0.313), V(0.24, 0.287, 0.34), V(0.27, 0.26, 0.33)],
    0.052,
  )
  for (const z of [0.298, 0.334]) ring(g, gold, 0.239, z, 0.337, 0.052, 0.008).rotation.z = 0.22
  for (const s of [-1, 1]) {
    ball(g, dark, s * 0.102, 0.987, 0.276, 0.033, 0.039, 0.024)
    ball(g, light, s * 0.102 - 0.008, 0.996, 0.298, 0.007)
    ball(g, surface('#f19b8a'), s * 0.156, 0.9, 0.249, 0.047, 0.022, 0.012)
    stick(g, timber, V(0.28 * s, 0.47, 0), V(0.646 * s, 0.77, 0.09), 0.027, 0.63)
    stick(g, timber, V(0.527 * s, 0.66, 0.065), V(0.538 * s, 0.804, 0.067), 0.019, 0.7)
  }
  stick(g, surface('#ff6918'), V(0, 0.933, 0.28), V(-0.034, 0.925, 0.49), 0.05, 0.03)
  for (let i = -3; i <= 3; i++) ball(g, dark, i * 0.035, 0.819 + i * i * 0.004, 0.274 - i * i * 0.001, 0.012)
  for (const y of [0.24, 0.39, 0.535]) ball(g, dark, 0, y, 0.399 - (y - 0.35) ** 2 * 1.3, 0.035)
  batch(g)
  return g
}
export function presents(world: T.Scene) {
  const g = group(world, 1.38, 0, 1.82)
  const hero = group(g),
    lid = group(hero),
    inside = group(hero)
  const shine = glow(inside, 0, 0.39, 0, 1.8, 1.3, '#ffcc7e')
  const paper = [red, surface('#02746a'), surface('#f6d196'), surface('#8a0a23')]
  for (const [i, [x, z, w, h]] of [
    [-1, -0.47, 0.41, 0.39],
    [-0.57, 0.01, 0.46, 0.52],
    [-0.05, -0.17, 0.47, 0.31],
    [0.48, -0.115, 0.52, 0.606],
    [1, -0.36, 0.49, 0.33],
    [0.06, 0.255, 0.416, 0.376],
    [0.55, 0.293, 0.26, 0.26],
    [-0.828, 0.38, 0.295, 0.31],
  ].entries()) {
    const a = i === 5 ? hero : group(g)
    a.position.set(x, 0.005, z)
    a.rotation.y = between(-0.51, 0.51)
    const m = paper[i % 4],
      r = i % 4 === 2 ? red : gold
    const top = i === 5 ? lid : a
    box(a, m, 0, h * 0.439, 0, w, h * 0.878, w, true)
    box(top, m, 0, h * 0.92, 0, w * 1.058, h * 0.215, w * 1.058, true)
    for (const j of [0, 1]) {
      box(a, r, 0, h * 0.44, 0, w * 0.176, h * 0.882, w * 1.014).rotation.y = (j * PI) / 2
      box(top, r, 0, h * 0.92, 0, w * 0.176, h * 0.229, w * 1.069).rotation.y = (j * PI) / 2
    }
    for (const s of [-1, 1]) {
      const loop = ring(top, r, s * w * 0.13, h * 1.135, 0, w * 0.104, w * 0.027)
      loop.rotation.z = s * 0.445
      loop.scale.x = 1.54
      loop.scale.z = 2.8
    }
  }
  // Leave the hinged lid outside the static instance batch.
  box(inside, light, 0, 0.339, 0, 0.392, 0.011, 0.392)
  inside.visible = false
  lid.removeFromParent()
  inside.removeFromParent()
  batch(g)
  hero.add(lid, inside)
  let amount = 0
  return {
    g,
    tick(open: boolean, dt: number) {
      amount = Math.min(1, Math.max(0, amount + (open ? 1 : -1) * dt * 1.7))
      const k = amount * amount * (3 - 2 * amount)
      lid.position.set(0, 0.395 * k, -0.266 * k)
      lid.rotation.set(-0.47 * k, 0.29 * k, -0.37 * k)
      inside.visible = k > 0.015
      shine.material.opacity = k * 1.53
    },
  }
}
function lantern(g: T.Group, x: number, z: number, h: number) {
  const a = group(g, x, 0, z)
  cyl(a, dark, 0, h / 2, 0, 0.047, h, 0.67)
  cyl(a, dark, 0, 0.159, 0, 0.105, 0.343, 0.67)
  for (const y of [0.3, h - 0.15, h, h + 0.343]) cyl(a, gold, 0, y, 0, y < h ? 0.065 : 0.181, 0.045, 1, 8)
  cyl(a, light, 0, h + 0.165, 0, 0.106, 0.307, 1.35, 4)
  for (let i = 0; i < 4; i++)
    stick(
      a,
      dark,
      V(Math.sin((i * PI) / 2) * 0.117, h, Math.cos((i * PI) / 2) * 0.117),
      V(Math.sin((i * PI) / 2) * 0.167, h + 0.345, Math.cos((i * PI) / 2) * 0.167),
      0.018,
    )
  cyl(a, dark, 0, h + 0.454, 0, 0.25, 0.187, 0.12, 6)
  cyl(a, snow, 0, h + 0.5, 0, 0.218, 0.161, 0.155, 6)
  ball(a, gold, 0, h + 0.61, 0, 0.046)
  glow(a, 0, h + 0.19, 0.083, 1.53, 0.85)
  lamp(a, 0, h + 0.138, 0.165, 2.18, 3.56)
}
export function landscape(world: T.Scene) {
  const g = group(world)
  const plane = new T.PlaneGeometry(50, 50, 184, 184)
  plane.rotateX(-PI / 2)
  const pos = plane.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      r = Math.hypot(x, z)
    const h =
      0.076 * Math.sin(x * 2.3 + z) * Math.sin(z * 2.6) +
      0.135 * Math.sin(z * 1.6 + x * 0.3) +
      0.095 * Math.cos(x * 4 + z * 1.1)
    const shore = Math.hypot((x - 2.11) / 1.92, (z - 4.296) / 1.26)
    if (shore < 1.1) {
      pos.setY(i, -0.046)
      continue
    }
    pos.setY(
      i,
      h * T.MathUtils.smoothstep(r, 2.9, 5.9) +
        between(-0.018, 0.012) +
        Math.min(0.69, Math.max(0, r - 6) * 0.11),
    )
  }
  plane.computeVertexNormals()
  const shadow = paint(1536, 1536, (c) => {
    c.fillStyle = '#dee9ff'
    c.fillRect(0, 0, 1536, 1536)
    c.translate(768, 768)
    c.scale(1536 / 50, 1536 / 50)
    function shade(x: number, z: number, w: number, d: number, a: number) {
      c.save()
      c.translate(x, z)
      c.scale(w, d)
      const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      gradient.addColorStop(0, 'rgba(10,19,46,' + a + ')')
      gradient.addColorStop(1, 'rgba(32,51,101,0)')
      c.fillStyle = gradient
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    shade(-2, -0.7, 3.6, 3, 0.92)
    shade(1.5, 0.55, 2.7, 2.3, 0.86)
    shade(1.4, 1.8, 1.95, 0.82, 0.89)
    shade(-1.68, 3.02, 0.83, 0.54, 0.9)
    shade(-3.37, 2.78, 0.38, 0.33, 0.76)
    shade(3.18, 2.16, 0.39, 0.39, 0.82)
    for (let i = 0; i < 64; i++) {
      const a = (2 * PI * i) / 64
      shade(6.5 * Math.sin(a), -6.5 * Math.cos(a), 2.5, 2.75, Math.cos(a) < -0.7 ? 0.083 : 0.35)
    }
    for (let i = 0; i < 375; i++)
      shade(between(-8, 8), between(-8, 8), between(0.13, 1.2), between(0.16, 0.73), 0.118)
  })
  const ice = surface('#c6d8ff', 0.04, 0.8, shadow)
  ice.bumpMap = paint(256, 256, (c) => {
    for (let i = 0; i < 65536; i++) {
      c.fillStyle = rand() < 0.5 ? '#777' : '#999'
      c.fillRect(i % 256, i >> 8, 1, 1)
    }
  })
  ice.bumpMap.wrapS = ice.bumpMap.wrapT = T.RepeatWrapping
  ice.bumpMap.repeat.set(31, 31)
  ice.bumpScale = 0.036
  mesh(g, plane, ice).castShadow = false
  for (let i = 0; i < 85; i++) {
    const a = rand() * PI * 2,
      r = between(5.3, 8.5)
    if (Math.cos(a) > 0.62) continue
    ball(
      g,
      snow,
      Math.sin(a) * r,
      -0.096,
      Math.cos(a) * r,
      between(0.54, 1.34),
      between(0.16, 0.53),
      between(0.5, 1),
    )
  }
  for (const s of [-1, 1]) {
    const a = group(g, s * (s === 1 ? 3.72 : 3.32), 0, s === 1 ? 2.56 : 3.66)
    a.rotation.y = s * 0.49
    for (let i = -1; i <= 1; i++) {
      box(a, timber, i * 0.89, 0.316, 0, 0.105, 0.75, 0.126, true)
      ball(a, snow, i * 0.89, 0.704, 0, 0.093, 0.062, 0.097)
    }
    for (const y of [0.24, 0.51]) {
      box(a, timber, 0, y, 0.026, 2.09, 0.091, 0.092, true)
      box(a, snow, 0, y + 0.059, 0.024, 2.112, 0.046, 0.116, true)
    }
  }
  lantern(g, -3.37, 2.782, 1.62)
  lantern(g, 3.18, 2.16, 1.285)
  lamp(g, -1.77, 1.26, 1.17, 3.6, 3.45)
  lamp(g, 1.5, 0.56, 2.61, 1.45, 2.34)
  lamp(g, 1.61, 3.18, 1.05, 2.3, 3.1)
  const print = surface('#a4b4d8')
  // Footsteps from the porch
  for (let i = 0; i < 11; i++) {
    const z = 1.24 + i * 0.308,
      x = -1.64 + 1.39 * Math.sin(i * 0.138) + (i % 2 ? 0.109 : -0.109)
    ball(g, print, x, 0.004, z, 0.071, 0.014, 0.139).rotation.y = 0.38
  }
  // Snow catches along fence rails
  for (const s of [-1, 1])
    for (let i = 0; i < 17; i++) {
      const u = i / 8 - 1
      ball(
        g,
        snow,
        s * (s === 1 ? 3.72 : 3.32) + 0.88 * u,
        0.596,
        (s === 1 ? 2.56 : 3.66) - s * 0.47 * u,
        0.104,
        between(0.014, 0.046),
        0.056,
      )
    }
  batch(g)
}
