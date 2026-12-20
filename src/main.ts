import { approach, tableCenter } from './tableGlobe'
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { V, clamp, PI, mesh } from './craft'
import { woods, christmasTree, prepareSpruce } from './pines'
import { landscape, presents, snowman } from './village'
import { chalet } from './chalet'
import { magic } from './magic'
import { pond } from './pond'
import { cabin, installExterior } from './lodge'
import { lens } from './lens'
import { cabinDoor } from './door'
import { MusicBox } from './music'

const el = <K extends HTMLElement = HTMLButtonElement>(id: string) => document.getElementById(id) as K
const canvas = document.querySelector('canvas')!,
  letter = document.querySelector('dialog')!
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const music = new MusicBox()
const poolView = 12
const inRoom = (i: number) => i >= 6 && i < poolView
const snowViews = [1, 2, 3, 4, 5, poolView]
const roomViews = [7, 8, 9, 10, 11]
function sound(enabled: boolean) {
  music.set(enabled)
  if (enabled && document.body.dataset.mode === 'inside')
    music.environment(inRoom(Number(document.body.dataset.scene)) ? 'home' : 'snow')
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
  el('progress').textContent = '等第一片雪落下'
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer),
    reflections = pmrem.fromScene(room, 0.04)
  world.environment = reflections.texture
  world.environmentIntensity = 0.118
  room.dispose()
  pmrem.dispose()
  const moon = new T.DirectionalLight('#b6cfff', 1.05)
  moon.position.set(-6, 8, -6)
  moon.castShadow = true
  moon.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
  Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 24 })
  moon.shadow.intensity = 0.63
  moon.shadow.normalBias = 0.018
  moon.shadow.bias = -0.00034
  world.add(moon, new T.HemisphereLight('#a6bcf6', '#9091bd', 0.64))
  const fog = (world.fog = new T.FogExp2('#627eaa', 0.032))
  const spruce = prepareSpruce(mobile).catch(() => console.warn('Using low-detail firs'))
  landscape(world)
  await spruce
  woods(world)
  const pool = pond(world, !mobile && renderer.extensions.has('EXT_color_buffer_float'))
  const house = chalet(world),
    tree = christmasTree(world),
    lights = magic(world, mobile),
    man = snowman(world),
    boxes = presents(world, true)
  tree.g.scale.set(0.985, 0.91, 0.985)
  const proxy = mesh(
    lights.g,
    new T.CylinderGeometry(0.38, 1.32, 3.98, 16),
    new T.MeshBasicMaterial({ visible: false }),
    0,
    1.8,
    0,
  )
  proxy.castShadow = false
  // The lantern and the small gaps between parcels belong to the gift pile.
  const giftHit = mesh(boxes.g, new T.BoxGeometry(2.12, 0.31, 0.84), proxy.material, 0, 0.161, 0.011)
  giftHit.castShadow = false
  const glintHit = mesh(boxes.g, new T.SphereGeometry(0.187, 8, 6), proxy.material, 0.06, 0.526, 0.255)
  glintHit.castShadow = false
  const places = [
    {
      name: '雪国全景',
      target: V(0, 1.478, 0),
      distance: 6.46,
      span: 9.521,
      width: 9.9,
      angle: 0,
      lift: 0.103,
      group: null,
    },
    {
      name: '圣诞小屋',
      target: V(-2.063, 1.664, -0.768),
      distance: 4.76,
      span: 6.77,
      width: 5.8,
      angle: 0.384,
      lift: 0.078,
      group: house.g,
    },
    {
      name: '圣诞树',
      target: V(1.48, 2.03, 0.18),
      distance: 4.84,
      span: 7.889,
      width: 4.44,
      angle: -0.147,
      lift: 0.032,
      group: tree.g,
    },
    {
      name: '星光树',
      target: V(4.16, 1.74, -1.52),
      distance: 4.64,
      span: 6.227,
      width: 3.83,
      angle: -0.026,
      lift: 0.116,
      group: lights.g,
    },
    {
      name: '雪人',
      target: V(-1.712, 0.67, 2.646),
      distance: 2.36,
      span: 2.29,
      width: 1.85,
      angle: 0.37,
      lift: 0.075,
      group: man,
    },
    {
      name: '拆礼物',
      target: V(1.38, 0.315, 1.53),
      distance: 2.36,
      span: 2.28,
      width: 3.11,
      angle: -0.08,
      lift: 0.31,
      group: boxes.g,
    },
  ]
  const post = await optical
  el('progress').textContent = '正在点亮小屋的灯'
  await installExterior(world, house.g, post.pedestal)
  type Home = Awaited<ReturnType<typeof cabin>>
  let home: Home | undefined
  let preparing: Promise<Home> | undefined
  let disposed = false
  function prepareHome() {
    return (preparing ??= cabin(world, post.dome, mobile, post.pedestal, post.inset)
      .then((result) => {
        if (disposed) {
          releaseScene(result.room)
          result.photo.dispose()
          throw Error('Closed')
        }
        home = result
        ;[home.stone, home.view, home.keepsake, home.tree, home.cradle].forEach((group, i) => {
          places[7 + i].group = group
        })
        return result
      })
      .catch((error) => {
        preparing = undefined
        throw error
      }))
  }
  const door = cabinDoor(async (url) => {
    const room = await prepareHome()
    await room.setPortrait(url)
  })
  places.push(
    {
      name: '小屋全景',
      target: V(0.35, 1.61, -2.95),
      angle: 0,
      lift: 0,
      distance: 7.32,
      span: 7.64,
      width: 12.5,
      group: null,
    },
    {
      name: '壁炉',
      target: V(0, 1.74, -3.23),
      angle: -0.08,
      lift: 0,
      distance: 3.46,
      span: 4.77,
      width: 4.18,
      group: null,
    },
    {
      name: '窗外的雪',
      target: V(-3.85, 1.78, -0.37),
      angle: 1.11,
      lift: 0,
      distance: 3.51,
      span: 4.09,
      width: 3.83,
      group: null,
    },
    {
      name: '纪念相框',
      target: V(2.81, 1.102, 0.517),
      angle: -0.64,
      lift: 0.065,
      distance: 1.19,
      span: 0.992,
      width: 0.91,
      group: null,
    },
    {
      name: '炉边的树',
      target: V(1.974, 1.53, -3.028),
      angle: -0.255,
      lift: 0.059,
      distance: 3.51,
      span: 3.96,
      width: 2.94,
      group: null,
    },
    {
      name: '小花生的摇篮',
      target: V(1.923, 0.808, 0.099),
      angle: -0.32,
      lift: 0.235,
      distance: 2.29,
      span: 2.99,
      width: 2.02,
      group: null,
    },
    {
      name: '星光池塘',
      target: V(2.08, 0.24, 3.49),
      angle: -0.36,
      lift: 0.36,
      distance: 2.86,
      span: 2.74,
      width: 3.84,
      group: pool.shore,
    },
  )
  const fullscreen = el('fullscreen')
  if (document.fullscreenEnabled) {
    fullscreen.hidden = false
    fullscreen.onclick = () => {
      void (
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
      ).catch(() => {})
    }
  }
  let prior = 0,
    photoFrom = 6
  const saved = new Map<number, number[]>()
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
    if (inRoom(i)) {
      if (i === 6) {
        eye.set(0.74, 1.62, 4.59)
        const aim = o.target.clone().add(V(-az * 7.6, elv * 5, 0))
        return { eye, aim, fov: degrees(Math.max(0.444, 0.795 / Math.max(0.465, ratio)) / mag) }
      }
      eye.x = clamp(eye.x, -3.17, 3.38)
      eye.z = clamp(eye.z, -1.2, 4.42)
      eye.y = clamp(eye.y, 0.974, 3.18)
      return {
        eye,
        aim: o.target.clone(),
        fov: degrees((Math.max(o.span, o.width / ratio) * 0.5) / o.distance),
      }
    }
    eye.y = Math.max(0.58, eye.y)
    eye.z = Math.max(eye.z, 2.52)
    if (eye.distanceTo(center) > 6.84) eye.sub(center).setLength(6.84).add(center)
    if (Math.hypot(eye.x + 1.712, eye.z - 2.646) < 0.69) eye.z = 3.74
    if (i === poolView) eye.y = Math.max(0.784, eye.y)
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
    document.body.dataset.scene = moving ? '' : String(selected)
    el('view').disabled = ![1, 5].includes(selected)
    if (selected === 1) el('view').textContent = '打开木门'
    el('exit').textContent = inRoom(selected) ? '出门' : '← 球外'
    el('exit').setAttribute('aria-label', inRoom(selected) ? '回到门口' : '返回水晶球外')
    el('reset').textContent = selected ? '全景' : '复位'
    el('reset').disabled = selected === 0 && yaw === 0 && zoom === 1 && pitch === 0
    el('hint').textContent =
      selected === 5
        ? '轻点礼物，打开给 JoJo 的信'
        : selected
          ? '拖动观察 · ' + (mobile ? '双指缩放' : '滚轮缩放') + ' · 点全景返回'
          : '轻点景物靠近 · 拖动环顾 · ' + (mobile ? '双指缩放' : '滚轮缩放')
    if (selected === 1) el('hint').textContent = '轻点木门，进屋暖一暖'
    if (selected === 3) el('hint').textContent = '再点星光树，看星光散开又聚拢'
    if (inRoom(selected)) {
      el('hint').textContent =
        selected === 6
          ? '轻点景物靠近 · 点茶几上的水晶球回到球外'
          : selected === 9
            ? ''
            : '拖动观察 · 返回小屋全景'
      el('reset').textContent = selected === 6 ? '复位' : '返回'
    }
    canvas.style.cursor = inside ? 'grab' : 'pointer'
  }
  let unwrapping = false,
    matched = false
  function go(toInside: boolean, index = 0) {
    if (moving || unwrapping || door?.dialog.open) return
    if (toInside && !inside && !preparing)
      void prepareHome().catch(() => {
        /* retry at the door */
      })
    if (selected === 1 && index === 1 && toInside) index = 6
    if (toInside && inRoom(index) && !inRoom(selected) && door?.locked) {
      door.ask(() => go(true, index))
      return
    }
    if (toInside && inRoom(index) && !home) {
      el('hint').textContent = '正在点亮壁炉…'
      void prepareHome()
        .then(() => {
          if (!moving && inside && selected === 1) go(true, index)
        })
        .catch(() => {
          el('hint').textContent = '小屋还没准备好，轻点木门重试'
        })
      return
    }
    if (inside && selected === 9 && index === 9) index = 6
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
    if (toInside && index === 3 && selected === 3) {
      lights.scatter()
      music.chime([76, 79, 84], 0.17)
      return
    }
    prior = selected
    if (index === 9 && inRoom(prior) && prior !== 9) photoFrom = prior
    if (index === 6 && prior === 9) index = photoFrom
    if (inRoom(prior) || prior === 1 || prior === 0) saved.set(prior, [az, elv, mag])
    moving = true
    destination = toInside
    selected = index
    startAt = performance.now()
    from = travel
    duration = reduced ? 400 : inside === toInside ? 1320 : toInside ? 4300 : 2850
    if (inRoom(prior) !== inRoom(selected)) duration = reduced ? 520 : 2840
    if (!toInside && inRoom(prior)) {
      matched = false
      duration = reduced ? 380 : 2380
      music.chime([79, 83, 86], 0.16)
    }
    oldPos.copy(camera.position)
    oldLook.copy(target)
    oldFov = camera.fov
    oldA = aperture
    yaw = pitch = az = elv = 0
    zoom = mag = 1
    if (
      prior !== index &&
      saved.has(index) &&
      ((prior === 9 && index === photoFrom) ||
        (index === 6 && prior > 6) ||
        (index === 1 && inRoom(prior)) ||
        (index === 0 && prior > 0 && toInside))
    ) {
      ;[yaw, pitch, zoom] = saved.get(index)!
      az = yaw
      elv = pitch
      mag = zoom
    }
    lastTouch = time

    if (inRoom(prior) !== inRoom(index) || toInside !== inside)
      music.environment(inRoom(index) ? 'home' : toInside ? 'snow' : 'desk', duration / 1000)
    if (index === 9) music.chime([79])
    else if (toInside === inside && index !== 6) music.chime(index === 3 ? [76, 79, 84] : [72, 79], 0.17)
    updateUI()
  }
  function back() {
    if (inRoom(selected)) go(true, selected === 6 ? 1 : 6)
    else go(selected > 0)
  }
  el('enter').onclick = () => go(true)
  el('exit').onclick = () => (inRoom(selected) ? go(true, 1) : go(false))
  el('reset').onclick = () => go(true, inRoom(selected) ? 6 : 0)
  el('view').onclick = () => go(true, selected === 1 ? 6 : 5)
  function step(direction: 1 | -1) {
    const sights = inRoom(selected) ? roomViews : snowViews
    const current = sights.indexOf(selected)
    const start = current === -1 && direction === -1 ? 0 : current
    go(true, sights[(start + direction + sights.length) % sights.length])
  }
  el('next').onclick = () => step(1)
  el('previous').onclick = () => step(-1)
  const tableExit = places.length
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
      if (!group || inRoom(i) !== inRoom(selected)) return
      const hits = ray.intersectObject(group).filter((h) => h.object instanceof T.Mesh)
      if (hits.length && hits[0].distance < nearest) {
        index = i
        nearest = hits[0].distance
      }
    })
    if (inRoom(selected)) {
      // The miniature is an exit action, never a stop in the sightseeing carousel.
      const point = tableCenter.clone().project(camera)
      if (Math.abs(point.z) < 1 && Math.abs(point.x) < 1.35 && Math.abs(point.y) < 1.35) {
        const hit = ray.intersectObject(home!.globe)[0]
        if (hit && hit.distance < nearest) return tableExit
        const dx = (pointer.x - point.x) * innerWidth * 0.5
        const dy = (pointer.y - point.y) * innerHeight * 0.5
        if (mobile && Math.hypot(dx, dy) < 23 && camera.position.distanceTo(tableCenter) < nearest)
          return tableExit
      }
      const screen = V(2.81, 1.102, 0.517).project(camera)
      if (
        index < 0 &&
        screen.z < 1 &&
        Math.hypot((pointer.x - screen.x) * innerWidth, (pointer.y - screen.y) * innerHeight) < 65
      )
        return 9
      return index
    }
    if (index < 0 && mobile) {
      // On a phone the narrow gap under the scarf is smaller than a fingertip.
      // Expand only into empty space, preserving actual hits on other objects.
      for (const h of [0.395, 0.82, 1.065]) {
        const point = man.localToWorld(V(0, h, 0)).project(camera)
        if (point.z > 1 || point.z < -1) continue
        const dist = Math.hypot((pointer.x - point.x) * innerWidth, (pointer.y - point.y) * innerHeight) * 0.5
        if (dist < 27) return 4
      }
      // Treat narrow spaces between parcels as part of the group.
      for (const offset of [-0.81, -0.42, 0, 0.45, 0.86]) {
        const point = boxes.g.localToWorld(V(offset, 0.206, 0.061)).project(camera)
        if (point.z > 1 || point.z < -1) continue
        if (Math.hypot((pointer.x - point.x) * innerWidth, (pointer.y - point.y) * innerHeight) < 44) return 5
      }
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
    if (selected === 9) return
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
    if (selected === 9) return
    const limit = inRoom(selected)
      ? selected === 6
        ? 0.86
        : 0.24
      : inside
        ? selected === 3
          ? 0.35
          : selected === 1
            ? 0.7
            : 0.87
        : 1.14
    yaw = clamp(yaw - dx * 0.0058, -limit, limit)
    if (inside)
      pitch = clamp(
        pitch + dy * (selected === 6 ? -0.004 : 0.004),
        inRoom(selected) ? -0.135 : -0.17,
        inRoom(selected) ? 0.17 : 0.43,
      )
    el('reset').disabled = false
  }
  canvas.onpointerup = (e) => {
    if (!touches.delete(e.pointerId)) return
    canvas.style.cursor = 'grab'
    if (moved < 7 && !moving && !touches.size) {
      const i = pick(e.clientX, e.clientY)
      if (i === tableExit) go(false)
      else if (i >= 0) go(true, i)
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
      if (
        moving ||
        letter.open ||
        door?.dialog.open ||
        (e.target instanceof HTMLInputElement && e.key !== 'Escape')
      )
        return
      if (e.key === 'Escape' && inside) back()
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
    const leavingTable = moving && !destination && inRoom(prior)
    let shift = 0,
      tableFocus = 0,
      freeze = false,
      dissolve = 0
    let indoor = inRoom(selected),
      threshold = 0
    house.hinge.rotation.y = 0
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
      aperture = T.MathUtils.lerp(oldA, selected === 3 ? 0.32 : selected ? 0.976 : 0.27, k)
      if (leavingTable) {
        // Match the little globe's radius, orientation and off-centre framing
        // to the opening shot, then let the two surroundings crossfade.
        const cut = reduced ? 0 : 0.69
        travel = 0
        aperture = 0
        if (!matched && u < 1) {
          indoor = true
          const amount = reduced ? 0 : T.MathUtils.smoothstep(u, 0, cut)
          const factor = oldPos.distanceTo(tableCenter) / approach.length()
          const dolly = factor > 1.01 ? (factor - factor ** (1 - amount)) / (factor - 1) : amount
          camera.position.lerpVectors(oldPos, tableCenter.clone().add(approach), dolly)
          // Aim independently from the dolly so a long focus distance
          // cannot drag the little globe sideways as we approach.
          const direction = tableCenter.clone().sub(camera.position).normalize()
          target
            .subVectors(oldLook, oldPos)
            .normalize()
            .lerp(direction, reduced ? 0 : T.MathUtils.smoothstep(u, 0, cut * 0.84))
            .add(camera.position)
          camera.fov = T.MathUtils.lerp(oldFov, outsideFov(), amount)
          shift = 0.088 * amount
          tableFocus = T.MathUtils.smoothstep(amount, 0.48, 1)
          if (u >= cut) matched = freeze = true
        } else {
          indoor = false
          camera.position.copy(outside)
          target.copy(center)
          camera.fov = outsideFov()
          dissolve = 1 - T.MathUtils.smoothstep(u, cut, 1)
        }
      } else if (inRoom(prior) !== inRoom(selected)) {
        const entering = inRoom(selected),
          s = entering ? u : 1 - u
        indoor = s >= 0.66
        threshold = T.MathUtils.smoothstep(s, 0.44, 0.66) * (1 - T.MathUtils.smoothstep(s, 0.66, 0.94))
        const ext = entering ? oldPos : pose.eye,
          view = entering ? oldLook : pose.aim
        const roomEye = entering ? pose.eye : oldPos,
          roomAim = entering ? pose.aim : oldLook
        if (!indoor) {
          const t = T.MathUtils.smoothstep(s, 0, 0.72)
          camera.position.lerpVectors(ext, V(-1.133, 1.129, -0.032), t)
          target.lerpVectors(view, V(-1.516, 1.112, -0.559), t)
          house.hinge.rotation.y = -1.42 * T.MathUtils.smoothstep(s, 0.17, 0.59)
        } else {
          const t = T.MathUtils.smoothstep(s, 0.56, 1)
          camera.position.lerpVectors(V(0, 1.57, 4.71), roomEye, t)
          target.lerpVectors(V(0, 1.5, -2), roomAim, t)
        }
      }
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
    if (shift) {
      camera.projectionMatrix.elements[9] = -shift
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    }
    camera.updateMatrixWorld()
    const d = camera.position.distanceTo(center)
    const flash =
      moving && !leavingTable && from !== +destination
        ? Math.exp(-Math.pow((d - 7.45) / 1.15, 2)) * (reduced ? 0.1 : 1)
        : 0
    if (flash > 0.46 && !crossing) {
      music.chime([79, 83, 86, 91], 0.095)
      crossing = true
    }
    if (!moving) crossing = false
    const outer = indoor ? 0 : T.MathUtils.smoothstep(d, 7.01, 10)
    fog.density = T.MathUtils.lerp(0.009, 0.048, travel)
    lights.tick(time, canvas.height * 0.5 * camera.projectionMatrix.elements[5])
    tree.tick(time)
    house.tick(time, canvas.height * 0.5 * camera.projectionMatrix.elements[5])
    pool.tick(time)
    boxes.tick(unwrapping || letter.open, dt, camera.position)
    if (indoor) home!.tick(time)
    post.render(
      time,
      outer,
      flash,
      1 + travel * 0.76,
      tableFocus ? camera.position.distanceTo(tableCenter) : camera.position.distanceTo(target),
      indoor ? 0 : aperture,
      indoor ? home!.room : world,
      threshold,
      freeze,
      dissolve,
      tableFocus,
    )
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
  function releaseScene(...scenes: T.Scene[]) {
    const all = new Set<T.Material | T.BufferGeometry | T.Texture | T.InstancedMesh>()

    for (const scene of scenes)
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
  }
  function dispose() {
    renderer.setAnimationLoop(null)
    events.abort()
    music.dispose()
    door?.dispose()
    pool.dispose()
    const stand = post.dispose()
    disposed = true
    home?.photo.dispose()
    releaseScene(world, stand, ...(home ? [home.room] : []))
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
