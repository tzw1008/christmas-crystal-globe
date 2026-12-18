import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { V, clamp, PI, mesh } from './craft'
import { woods, christmasTree } from './pines'
import { landscape, presents, snowman } from './village'
import { chalet } from './chalet'
import { magic } from './magic'
import { pond } from './pond'
import { lens } from './lens'
import { MusicBox } from './music'

const el = <K extends HTMLElement = HTMLButtonElement>(id: string) => document.getElementById(id) as K
const canvas = document.querySelector('canvas')!,
  letter = document.querySelector('dialog')!
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const music = new MusicBox()
function sound(enabled: boolean) {
  music.set(enabled)
  el('sound').setAttribute('aria-pressed', String(music.enabled))
  el('sound').setAttribute('aria-label', music.enabled ? '关闭音乐' : '开启音乐')
}
let chosen = false
el('sound').onclick = () => {
  chosen = true
  sound(!music.enabled)
}
el<HTMLInputElement>('volume').oninput = (e) => {
  chosen = true
  music.adjust(+(e.target as HTMLInputElement).value / 100)
  if (!music.enabled) sound(true)
}
el('close').onclick = () => letter.close()
function error() {
  document.body.dataset.mode = 'loading'
  el('loading').innerHTML = '雪国暂时无法点亮，请检查 WebGL 2 支持和网络。<button>重新加载</button>'
  el('loading').querySelector('button')!.onclick = () => location.reload()
}
async function start() {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.035, 100)
  const optical = lens(renderer, world, camera, mobile)
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer),
    reflections = pmrem.fromScene(room, 0.04)
  world.environment = reflections.texture
  world.environmentIntensity = 0.118
  room.dispose()
  pmrem.dispose()
  const moon = new T.DirectionalLight('#8db3ff', 0.99)
  moon.position.set(-5, 9, -4)
  moon.castShadow = true
  moon.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
  Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 24 })
  moon.shadow.normalBias = 0.018
  moon.shadow.bias = -0.00034
  world.add(moon, new T.HemisphereLight('#8ca7f4', '#8679a8', 0.465))
  const fog = (world.fog = new T.FogExp2('#627eaa', 0.032))
  landscape(world)
  woods(world)
  const pool = pond(world, !mobile && renderer.extensions.has('EXT_color_buffer_float'))
  const house = chalet(world),
    tree = christmasTree(world),
    lights = magic(world, mobile),
    man = snowman(world),
    boxes = presents(world)
  const proxy = mesh(
    lights.g,
    new T.CylinderGeometry(0.38, 1.32, 3.98, 16),
    new T.MeshBasicMaterial({ visible: false }),
    0,
    1.8,
    0,
  )
  proxy.castShadow = false
  const places = [
    {
      name: '雪国全景',
      target: V(0, 1.69, 0),
      distance: 6.46,
      span: 9.095,
      width: 9.9,
      angle: 0,
      lift: 0.116,
      group: null,
    },
    {
      name: '圣诞小屋',
      target: V(-1.98, 1.58, -0.48),
      distance: 4.76,
      span: 7.126,
      width: 5.8,
      angle: 0.46,
      lift: 0.17,
      group: house.g,
    },
    {
      name: '圣诞树',
      target: V(1.48, 2.03, 0.18),
      distance: 4.84,
      span: 7.72,
      width: 4.44,
      angle: -0.147,
      lift: 0.032,
      group: tree.g,
    },
    {
      name: '星光树',
      target: V(4.16, 1.74, -1.52),
      distance: 4.64,
      span: 5.83,
      width: 3.83,
      angle: 0.035,
      lift: 0.116,
      group: lights.g,
    },
    {
      name: '雪人',
      target: V(-1.68, 0.67, 3.02),
      distance: 2.36,
      span: 2.29,
      width: 1.85,
      angle: 0.37,
      lift: 0.075,
      group: man,
    },
    {
      name: '拆礼物',
      target: V(1.38, 0.315, 1.82),
      distance: 2.36,
      span: 2.28,
      width: 3.11,
      angle: -0.08,
      lift: 0.31,
      group: boxes.g,
    },
  ]
  const post = await optical
  let ratio = 1,
    quality = 1,
    frames = 0,
    began = performance.now()
  function resize() {
    const w = innerWidth,
      h = innerHeight
    ratio = w / h
    const scale =
      Math.min(
        Math.max(devicePixelRatio, mobile ? 1 : 1.35),
        mobile ? 1.75 : 1.55,
        Math.sqrt((mobile ? 1.2e6 : 2.65e6) / (w * h)),
      ) * quality
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false)
    camera.aspect = ratio
    post.resize(canvas.width, canvas.height)
  }
  resize()
  let yaw = 0,
    pitch = 0,
    zoom = 1,
    az = 0,
    elv = 0,
    mag = 1,
    selected = 0,
    time = 0,
    last = performance.now(),
    lastTouch = -20
  let moving = false,
    travel = 0,
    inside = false,
    destination = false,
    from = 0,
    startAt = 0,
    duration = 0,
    aperture = 0
  const center = V(0, 3.16, 0),
    target = center.clone(),
    oldPos = V(),
    oldLook = V()
  let oldFov = 0,
    oldA = 0
  const outsideDistance = 28
  const degrees = (tan: number) => (Math.atan(tan) * 360) / PI
  function outsideFov() {
    return degrees(7 / Math.sqrt(28 ** 2 - 49) / Math.min(0.747, 0.924 * ratio))
  }
  function position(i: number) {
    const o = places[i],
      d = o.distance / mag
    const angle = o.angle + az,
      tilt = o.lift + elv
    const eye = o.target
      .clone()
      .add(
        V(Math.sin(angle) * Math.cos(tilt), Math.sin(tilt), Math.cos(angle) * Math.cos(tilt)).multiplyScalar(
          d,
        ),
      )
    eye.y = Math.max(0.58, eye.y)
    eye.z = Math.max(eye.z, 2.52)
    if (eye.distanceTo(center) > 6.84) eye.sub(center).setLength(6.84).add(center)
    if (Math.hypot(eye.x + 1.68, eye.z - 3.02) < 0.69) eye.z = 3.74
    if (i === 3) eye.x = clamp(eye.x, 3.74, 4.46)
    return {
      eye,
      aim: o.target.clone(),
      fov: degrees((Math.max(o.span, o.width / ratio) * 0.5) / o.distance),
    }
  }
  function updateUI() {
    document.body.dataset.mode = moving ? 'travel' : inside ? 'inside' : 'outside'
    el('view').textContent = places[selected].name
    el('view').disabled = selected !== 5
    el('reset').textContent = selected ? '全景' : '复位'
    el('reset').disabled = selected === 0 && yaw === 0 && zoom === 1 && pitch === 0
    el('hint').textContent =
      selected === 5
        ? '轻点礼物，打开给 JoJo 的信'
        : selected
          ? '拖动观察 · ' + (mobile ? '双指缩放' : '滚轮缩放') + ' · 点全景返回'
          : '轻点景物靠近 · 拖动环顾 · ' + (mobile ? '双指缩放' : '滚轮缩放')
    canvas.style.cursor = inside ? 'grab' : 'pointer'
  }
  let unwrapping = false
  function go(toInside: boolean, index = 0) {
    if (moving || unwrapping) return
    if (!chosen) {
      chosen = true
      sound(true)
    }
    if (inside && selected === 5 && index === 5 && toInside) {
      unwrapping = true
      music.chime([76, 79, 83, 84], 0.23)
      setTimeout(
        () => {
          letter.showModal()
          unwrapping = false
        },
        reduced ? 0 : 840,
      )
      return
    }
    moving = true
    destination = toInside
    selected = index
    startAt = performance.now()
    from = travel
    duration = reduced ? 400 : inside === toInside ? 1320 : toInside ? 4300 : 2850
    oldPos.copy(camera.position)
    oldLook.copy(target)
    oldFov = camera.fov
    oldA = aperture
    yaw = pitch = az = elv = 0
    zoom = mag = 1
    lastTouch = time
    if (index === 3) lights.scatter()
    music.chime(toInside === inside ? [72 + index, 79 + index] : toInside ? [76, 83, 88] : [83, 76, 72], 0.17)
    updateUI()
  }
  el('enter').onclick = () => go(true)
  el('exit').onclick = () => go(false)
  el('reset').onclick = () => go(true)
  el('view').onclick = () => go(true, 5)
  el('next').onclick = () => go(true, (selected % 5) + 1)
  el('previous').onclick = () => go(true, selected < 2 ? 5 : selected - 1)
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  function pick(x: number, y: number) {
    pointer.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2 - (inside ? 0 : 0.088))
    ray.setFromCamera(pointer, camera)
    if (!inside) {
      const r = (7 / Math.sqrt(28 ** 2 - 49)) * camera.projectionMatrix.elements[5]
      return ray.ray.intersectsSphere(new T.Sphere(center, 7)) ||
        (Math.abs(pointer.x) * ratio < r && pointer.y < -0.41 * r && pointer.y > -1.28 * r)
        ? 0
        : -1
    }
    let nearest = Infinity,
      index = -1
    places.forEach(({ group }, i) => {
      if (!group) return
      const hits = ray.intersectObject(group).filter((h) => h.object instanceof T.Mesh)
      if (hits.length && hits[0].distance < nearest) {
        index = i
        nearest = hits[0].distance
      }
    })
    if (index < 0 && mobile) {
      // A finger covers several particles. Only expand into empty screen space.
      const tip = V(4.16, 3.78, -1.52).project(camera),
        base = V(4.16, 0.17, -1.52).project(camera)
      const u = clamp((pointer.y - base.y) / (tip.y - base.y), 0, 1)
      const x = T.MathUtils.lerp(base.x, tip.x, u),
        y = T.MathUtils.lerp(base.y, tip.y, u)
      if (Math.hypot((pointer.x - x) * innerWidth, (pointer.y - y) * innerHeight) < 52) index = 3
    }
    return index
  }
  const touches = new Map<number, T.Vector2>()
  const distance = () => {
    const [a, b] = touches.values()
    return a.distanceTo(b)
  }
  let moved = 0
  function magnify(f: number) {
    zoom = clamp(zoom * f, inside ? 0.84 : 0.94, inside ? 1.54 : 1.1)
    lastTouch = time
    el('reset').disabled = false
  }
  canvas.onpointerdown = (e) => {
    if (moving || unwrapping || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
    moved = touches.size > 1 ? 99 : 0
    lastTouch = time
    canvas.style.cursor = 'grabbing'
  }
  canvas.onpointermove = (e) => {
    if (moving) return
    const p = touches.get(e.pointerId)
    if (!p) {
      if (e.pointerType === 'mouse')
        canvas.style.cursor = pick(e.clientX, e.clientY) >= 0 ? 'pointer' : 'grab'
      return
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y,
      prev = touches.size === 2 ? distance() : 0
    moved += Math.hypot(dx, dy)
    p.set(e.clientX, e.clientY)
    lastTouch = time
    if (prev) {
      magnify(distance() / prev)
      return
    }
    const limit = inside ? (selected === 3 ? 0.35 : selected === 1 ? 0.7 : 0.87) : 1.14
    yaw = clamp(yaw - dx * 0.0058, -limit, limit)
    if (inside) pitch = clamp(pitch + dy * 0.004, -0.17, 0.43)
    el('reset').disabled = false
  }
  canvas.onpointerup = (e) => {
    if (!touches.delete(e.pointerId)) return
    canvas.style.cursor = 'grab'
    if (moved < 7 && !moving && !touches.size) {
      const i = pick(e.clientX, e.clientY)
      if (i >= 0) go(true, i)
    }
  }
  canvas.onlostpointercapture = (e) => touches.delete(e.pointerId)
  canvas.onwheel = (e) => {
    e.preventDefault()
    if (!moving) magnify(Math.exp(-clamp(e.deltaY, -180, 180) * 0.0012))
  }
  const events = new AbortController(),
    options = { signal: events.signal }
  window.addEventListener('resize', resize, options)
  window.addEventListener(
    'keydown',
    (e) => {
      if (moving || letter.open || (e.target instanceof HTMLInputElement && e.key !== 'Escape')) return
      if (e.key === 'Escape' && inside) go(selected > 0)
      if (e.key === 'ArrowRight' && inside) el('next').click()
      if (e.key === 'ArrowLeft' && inside) el('previous').click()
      if (e.key === 'Enter' && e.target === document.body && !inside) go(true)
    },
    options,
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      music.pause(document.hidden)
      began = last = performance.now()
      frames = 0
    },
    options,
  )
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      renderer.setAnimationLoop(null)
      error()
    },
    options,
  )
  canvas.addEventListener('webglcontextrestored', () => location.reload(), options)
  let crossing = false
  function draw(now: number) {
    const dt = clamp((now - last) / 1000, 0, 0.1)
    last = now
    time += dt
    if (!moving && !inside && !reduced && time - lastTouch > 5)
      yaw = clamp(yaw + 0.024 * Math.cos(time * 0.19) * dt, -1.14, 1.14)
    const damping = 1 - Math.exp(-dt * 8)
    az += (yaw - az) * damping
    elv += (pitch - elv) * damping
    mag += (zoom - mag) * damping
    const outside = V(Math.sin(az) * Math.cos(0.146), Math.sin(0.146), Math.cos(az) * Math.cos(0.146))
      .multiplyScalar(outsideDistance)
      .add(center)
    const pose = position(selected)
    if (moving) {
      const u = clamp((now - startAt) / duration, 0, 1),
        k = u * u * (3 - 2 * u)
      travel = T.MathUtils.lerp(from, +destination, k)
      const end = destination ? pose.eye : outside,
        aim = destination ? pose.aim : center
      const f = destination ? pose.fov : outsideFov()
      const lensMix = from === +destination ? k : destination ? k ** 2.24 : 1 - (1 - k) ** 2.24
      camera.fov = T.MathUtils.lerp(oldFov, f, lensMix)
      camera.position.lerpVectors(oldPos, end, k)
      target.lerpVectors(oldLook, aim, k)
      aperture = T.MathUtils.lerp(oldA, selected ? 0.87 : 0, k)
      if (u === 1) {
        inside = destination
        moving = false
        updateUI()
      }
    } else {
      camera.position.copy(inside ? pose.eye : outside)
      target.copy(inside ? pose.aim : center)
      camera.fov = inside ? pose.fov : outsideFov() / mag
    }
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const d = camera.position.distanceTo(center)
    const flash =
      moving && from !== +destination ? Math.exp(-Math.pow((d - 7.45) / 1.15, 2)) * (reduced ? 0.1 : 1) : 0
    if (flash > 0.46 && !crossing) {
      music.chime([79, 83, 86, 91], 0.095)
      crossing = true
    }
    if (!moving) crossing = false
    const outer = T.MathUtils.smoothstep(d, 7.01, 10)
    fog.density = T.MathUtils.lerp(0.008, 0.034, travel)
    lights.tick(time, canvas.height * 0.5 * camera.projectionMatrix.elements[5])
    tree.tick(time)
    house.tick(time)
    pool.tick(time)
    boxes.tick(unwrapping || letter.open, dt)
    post.render(time, outer, flash, 1 + travel * 0.76, camera.position.distanceTo(target), aperture)
    moon.shadow.autoUpdate = false
    frames++
    if (now - began > 3200 && !document.hidden) {
      if ((frames * 1000) / (now - began) < 29 && quality > 0.61) {
        quality *= 0.83
        resize()
      }
      frames = 0
      began = now
    }
  }
  draw(performance.now())
  updateUI()
  renderer.setAnimationLoop(draw)
  function dispose() {
    renderer.setAnimationLoop(null)
    events.abort()
    music.dispose()
    pool.dispose()
    const stand = post.dispose()
    const all = new Set<T.Material | T.BufferGeometry | T.Texture | T.InstancedMesh>()
    for (const scene of [world, stand])
      scene.traverse((a) => {
        if (a instanceof T.InstancedMesh) all.add(a)
        if (a instanceof T.Mesh || a instanceof T.Points || a instanceof T.Sprite || a instanceof T.Line) {
          all.add(a.geometry)
          for (const m of [a.material].flat()) {
            all.add(m)
            for (const x of Object.values(m)) if (x instanceof T.Texture) all.add(x)
          }
        }
      })
    all.forEach((x) => x.dispose())
    moon.shadow.dispose()
    reflections.dispose()
    renderer.dispose()
  }
  window.addEventListener(
    'pagehide',
    (e) => {
      if (!e.persisted) dispose()
    },
    options,
  )
  if (import.meta.hot)
    import.meta.hot.dispose(() => {
      dispose()
      location.reload()
    })
}
start().catch((e) => {
  console.error(e)
  error()
})
