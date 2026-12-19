import * as T from 'three'
import { paint } from './craft'

// Coordinates in metres, shared by the albedo and bounce-light atlases.
function atlas(warm: boolean) {
  const size = 1024
  return paint(size, size, (c) => {
    c.fillStyle = warm ? 'black' : '#c2cee9'
    c.fillRect(0, 0, size, size)
    c.translate(size / 2, size / 2)
    c.scale(size / 14, -size / 14)
    function pool(x: number, z: number, w: number, h: number, tint: string, angle = 0) {
      c.save()
      c.translate(x, z)
      c.rotate(angle)
      c.scale(w, h)
      const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      shade.addColorStop(0, tint)
      shade.addColorStop(0.38, tint.slice(0, 7) + '66')
      shade.addColorStop(1, tint.slice(0, 7) + '00')
      c.fillStyle = shade
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    if (warm) {
      c.globalCompositeOperation = 'lighter'
      pool(-1.16, 0.516, 0.84, 1.65, '#ffa763da', -0.55)
      pool(-2.705, 0.493, 0.549, 1.291, '#ffb96db5', -0.34)
      pool(-0.46, -0.251, 0.442, 1.342, '#ffae62a1', -0.39)
      pool(-3.372, 2.791, 1.595, 1.415, '#ffaf62b2')
      pool(5.219, -0.363, 1.377, 0.897, '#ffc072ba')
      for (const [x, z] of [
        [0.36, 1.672],
        [1.653, 2.098],
        [2.636, 1.544],
        [-1.935, 0.445],
        [-0.497, -0.711],
      ])
        pool(x, z, 0.552, 0.473, '#ffad4af5')
      pool(1.47, 1.11, 1.95, 1.52, '#f9a33ea2')
      pool(4.16, -1.344, 1.378, 1.35, '#ffb573c7')
      return
    }
    const horizon = c.createLinearGradient(0, -6, 0, 4)
    horizon.addColorStop(0, '#50678d')
    horizon.addColorStop(0.49, '#7c97b9')
    horizon.addColorStop(0.89, '#d9e5fc')
    horizon.addColorStop(1, '#ebf4ff')
    c.fillStyle = horizon
    c.fillRect(-7, -7, 14, 14)
    let seed = 47
    for (let i = 0; i < 3300; i++) {
      const jitter = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
      const x = jitter() * 14 - 7,
        z = jitter() * 13 - 6
      const radius = 0.073 + 0.317 * jitter()
      const shade = c.createRadialGradient(x, z, 0, x, z, radius)
      shade.addColorStop(0, '#1a326711')
      shade.addColorStop(1, '#18274400')
      c.fillStyle = shade
      c.fillRect(x - radius, z - radius, 2 * radius, 2 * radius)
    }
    for (const [x, z, w, h] of [
      [3.27, 2.793, 0.54, 0.37],
      [0.643, 3.11, 0.43, 0.27],
      [3.938, 3.411, 0.41, 0.32],
      [-2.17, -1.68, 3.48, 2.931],
      [1.5, 0.214, 2.154, 1.747],
      [1.38, 1.58, 2.16, 0.83],
      [-1.712, 2.646, 0.829, 0.43],
      [-3.37, 2.79, 0.394, 0.314],
      [5.219, -0.363, 0.398, 0.366],
      [-4.631, 1.05, 1.93, 1.616],
      [5.3, 0.68, 2.343, 1.98],
    ])
      pool(x, z, w, h, '#232338df')
    for (const [x, z, w, h] of [
      [-1.712, 2.646, 0.516, 0.363],
      [1.36, 1.562, 1.57, 0.479],
      [-1.526, 0.193, 0.984, 0.534],
    ])
      pool(x, z, w, h, '#171a36fe')
  })
}
export function snowfield(item: T.Mesh) {
  const pos = item.geometry.getAttribute('position')
  const uv = new T.BufferAttribute(new Float32Array(pos.count * 2), 2)
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / 14, 0.5 + pos.getZ(i) / 14)
  item.geometry.setAttribute('uv', uv)
  const grain = paint(256, 256, (c) => {
    let seed = 31
    const d = c.createImageData(256, 256)
    for (let i = 0; i < d.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const v = seed >>> 24
      d.data.set([v, v, v, 255], i)
    }
    c.putImageData(d, 0, 0)
  })
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.repeat.setScalar(7)
  grain.colorSpace = T.NoColorSpace
  item.material = new T.MeshStandardMaterial({
    map: atlas(false),
    bumpMap: grain,
    bumpScale: 0.041,
    roughness: 0.67,
    emissiveMap: atlas(true),
    emissive: '#ffebda',
    emissiveIntensity: 0.715,
  })
  item.receiveShadow = true
}
