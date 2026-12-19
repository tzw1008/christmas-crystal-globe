import * as T from 'three'
import { PI, tau, paint, V, group, mesh, ball, cyl, gold, red, surface, batch } from './craft'

function engraved() {
  return paint(4096, 256, (c) => {
    c.fillStyle = '#391912'
    c.fillRect(0, 0, 4096, 256)
    for (let i = 0; i < 22000; i++) {
      c.fillStyle = 'rgba(255,196,96,.077)'
      c.fillRect(Math.random() * 4096, Math.random() * 256, Math.random() * 8, 1)
    }
    c.translate(2048, 128)
    function flake(x: number, y: number, r: number) {
      c.save()
      c.translate(x, y)
      c.lineWidth = 2.6
      c.strokeStyle = '#ffce7e'
      for (let j = 0; j < 6; j++) {
        c.rotate(PI / 3)
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(0, r)
        for (const s of [-1, 1]) {
          c.moveTo(0, r * 0.53)
          c.lineTo(s * r * 0.22, r * 0.78)
        }
        c.stroke()
      }
      c.restore()
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 13; i++) {
        const x = s * (390 + 128 * i)
        flake(x, 0, i % 2 ? 28 : 48)
        c.strokeStyle = '#d8a157'
        c.lineWidth = 1.8
        for (const a of [-1, 1]) {
          c.beginPath()
          c.moveTo(x - 65, a * 16)
          c.bezierCurveTo(x - 26, a * 147, x + 41, a * 116, x + 65, a * 16)
          c.stroke()
          c.beginPath()
          c.arc(x, a * 69, 14, 0.3, 5.6)
          c.stroke()
        }
      }
    }
    const gradient = c.createLinearGradient(0, -115, 0, 115)
    for (const [i, v] of ['#a66936', '#815129', '#583524', '#482513', '#b97d3f'].entries())
      gradient.addColorStop(i / 4, v)
    for (const n of [0, 9, 16]) {
      c.fillStyle = n === 9 ? '#492213' : n === 0 ? '#da9e4d' : gradient
      c.beginPath()
      c.roundRect(-306 + n, -101 + n, 612 - 2 * n, 202 - 2 * n, 66 - n)
      c.fill()
    }
    flake(-250, 0, 31)
    flake(250, 0, 31)
    c.fillStyle = '#fff2bd'
    c.textAlign = 'center'
    c.shadowColor = '#ffc064'
    c.shadowBlur = 10
    c.font = '85px "Great Vibes",cursive'
    c.fillText('JoJo’s Winter', 0, 11, 419)
    c.font = '24px Georgia,serif'
    c.fillText('C H R I S T M A S   ·   2 0 2 6', 0, 61)
  })
}
export function stand() {
  const scene = new T.Scene(),
    g = group(scene)
  g.name = 'Body'
  const brass = surface('#d89645', 0.69, 0.3),
    wine = surface('#750b16', 0.243, 0.36),
    ebony = surface('#381a11', 0.24, 0.36)
  const wood = surface('#fff4df', 0.33, 0.396, engraved())
  wood.emissiveMap = wood.map
  wood.emissive.setScalar(0.25)
  mesh(g, new T.CylinderGeometry(6.195, 6.69, 1.88, 144, 1, true), wood, 0, -1.75, 0).rotation.y = PI
  for (const [y, r, h, m] of [
    [-0.23, 6.28, 0.434, wine],
    [-0.63, 6.29, 0.395, wine],
    [-0.81, 6.33, 0.091, brass],
    [-0.048, 6.3, 0.084, gold],
    [-2.68, 6.75, 0.132, brass],
    [-2.83, 6.86, 0.194, ebony],
    [-2.995, 6.84, 0.106, brass],
    [-3.13, 6.733, 0.226, ebony],
  ] as const)
    mesh(g, new T.CylinderGeometry(r, r, h, 144, 1, true), m, 0, y, 0)
  for (const y of [-0.093, -0.739, -2.71, -3]) {
    const o = mesh(g, new T.TorusGeometry(y < -2 ? 6.796 : 6.28, 0.064, 10, 90, PI - 0.419), brass, 0, y, 0)
    o.rotation.x = PI / 2
    o.rotation.z = 0.2095
  }
  for (let i = -30; i <= 30; i++)
    ball(g, brass, 6.747 * Math.sin((tau * i) / 144), -2.68, 6.747 * Math.cos((tau * i) / 144), 0.068)
  const bow = group(g, 4.06, -0.55, 4.909)
  bow.rotation.y = 0.68
  bow.rotation.z = -0.17
  const velvet = new T.MeshPhysicalMaterial({
    color: '#78091d',
    roughness: 0.76,
    sheen: 0.78,
    sheenColor: '#db5d41',
    sheenRoughness: 0.55,
  })
  velvet.side = T.DoubleSide
  for (const s of [-1, 1]) {
    for (const loop of [true, false]) {
      const geo = new T.PlaneGeometry(1, 1, 36, 12),
        coords = geo.attributes.position
      for (let i = 0; i < coords.count; i++) {
        const u = coords.getX(i) + 0.5,
          v = coords.getY(i)
        const a = u * tau
        const p = loop
          ? V(
              s * (0.058 + 0.81 * (1 - Math.cos(a))),
              0.32 * (1 - Math.cos(a)) + v * (0.43 + 0.54 * (1 - Math.cos(a))),
              0.35 * Math.sin(a) + 0.2 - 0.35 * v * v + 0.076 * Math.cos(v * 12),
            )
          : V(
              s * (0.16 + u * 0.78 + 0.641 * v + 0.128 * Math.sin(u * 6)),
              u * (-1.865 + 0.546 * Math.abs(v)),
              0.11 + 0.512 * u + 0.166 * Math.sin(u * 5) + 0.082 * Math.cos(v * 7),
            )
        coords.setXYZ(i, p.x, p.y, p.z)
      }
      geo.computeVertexNormals()
      mesh(bow, geo, velvet)
    }
  }
  ball(bow, wine, 0, 0, 0.36, 0.416, 0.35, 0.29)
  cyl(bow, gold, 0, 0, 0.39, 0.37, 0.282, 1, 28).rotation.z = PI / 2
  batch(g)
  g.scale.y = 0.836
  g.position.y = -0.37
  scene.add(new T.HemisphereLight('#eee3ff', '#ff8844', 0.45))
  for (const [x, y, z, col, i] of [
    [8, 3, 5, '#ffad59', 2.9],
    [-7, 4, 4, '#ffd5aa', 1.84],
    [1, 2, 6, '#fff6de', 0.42],
  ] as const) {
    const l = new T.DirectionalLight(col, i)
    l.position.set(x, y, z)
    scene.add(l)
  }
  return scene
}
